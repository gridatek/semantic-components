import { workspaceRoot } from '@nx/devkit';
import { nxE2EPreset } from '@nx/playwright/preset';
import { defineConfig, devices } from '@playwright/test';

// For CI, you may want to set BASE_URL to the deployed application.
const baseURL = process.env['BASE_URL'] || 'http://localhost:4200';

/** The styles, a styles-… project each. */
const STYLE_NAMES = [
  'nova',
  'vega',
  'maia',
  'lyra',
  'mira',
  'luma',
  'sera',
  'rhea',
] as const;

/**
 * WebKit's projects: a check waits up to 20 s, not 5. Under load on CI it has
 * drawn no frame for 8 s, and what waits for one comes that late (a closed
 * dialog leaves once its animation has run). Nothing to see is stuck meanwhile:
 * no frame, nothing drawn. Chromium and Firefox keep the 5 s.
 */
const SLOW_FRAMES = { expect: { timeout: 20_000 } };

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// require('dotenv').config();

/**
 * See https://playwright.dev/docs/test-configuration.
 */
const preset = nxE2EPreset(__filename, { testDir: './src' });

export default defineConfig({
  ...preset,
  // On CI, four workers and the progress in the log. Nx's preset's CI default
  // is one worker: the showcase's suite then outgrew the csr job's 30 minutes,
  // and the html report alone printed nothing while it ran.
  workers: process.env['CI'] ? 4 : undefined,
  reporter: process.env['CI']
    ? [...(Array.isArray(preset.reporter) ? preset.reporter : []), ['line']]
    : preset.reporter,
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    baseURL,
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },
  /* Run your local dev server before starting the tests */
  webServer: {
    // SSR (the CI job `ssr`): the `ssr` build on its Node server. Otherwise, on
    // CI, the built app on a file server: the build step has made it (or the
    // nightly's build job, downloaded), so not built again — and the dev
    // server's Node crashes under the whole suite (a V8 fast-API bug).
    command: process.env['SSR']
      ? 'npx nx run showcase:serve-ssr'
      : process.env['CI']
        ? 'npx nx run showcase:serve-static --excludeTaskDependencies'
        : 'npx nx run showcase:serve',
    url: 'http://localhost:4200',
    reuseExistingServer: true,
    cwd: workspaceRoot,
  },
  // Projects by kind of test, each its folder (src/demos, src/pages,
  // src/styles): --project=demos runs one kind, and a CI job a group.
  //   demos, pages — behaviour and each docs page, in nova, desktop Chrome;
  //   styles-nova … styles-rhea — src/styles in that style (its cookie,
  //     from metadata.style in test.ts): classes, axe;
  //   mobile — on a phone: src/mobile (every page and demo at 360px: the
  //     screen, a demo's width in its frame, its overlays), and the
  //     @mobile tests of demos and pages.
  // ALL_BROWSERS (nightly) adds demos and pages in Firefox and WebKit, and an
  // iPhone.
  projects: [
    ...(['demos', 'pages'] as const).flatMap((kind) =>
      (process.env['ALL_BROWSERS']
        ? ([
            ['', devices['Desktop Chrome']],
            ['-firefox', devices['Desktop Firefox']],
            ['-webkit', devices['Desktop Safari']],
          ] as const)
        : ([['', devices['Desktop Chrome']]] as const)
      ).map(([suffix, device]) => ({
        name: kind + suffix,
        testDir: './src/' + kind,
        // Firefox and WebKit, twice the time: a docs page's axe run takes
        // 10–30 s on a 12-core machine, more on CI's 4 cores.
        ...(suffix && { timeout: 60_000 }),
        ...(suffix === '-webkit' && SLOW_FRAMES),
        use: {
          ...device,
          // Firefox's bounce-tracker guess: localhost sets its cookies (a
          // style, a theme) with no click first — a warning in the console
          // about the browser, not the page.
          ...(suffix === '-firefox' && {
            launchOptions: {
              firefoxUserPrefs: {
                'privacy.bounceTrackingProtection.mode': 0,
              },
            },
          }),
        },
        grepInvert: /@mobile/,
      })),
    ),
    ...STYLE_NAMES.map((style) => ({
      name: 'styles-' + style,
      testDir: './src/styles',
      use: { ...devices['Desktop Chrome'] },
      metadata: { style },
    })),
    ...(process.env['ALL_BROWSERS']
      ? ([
          ['mobile', devices['Pixel 7']],
          ['mobile-webkit', devices['iPhone 14']],
        ] as const)
      : ([['mobile', devices['Pixel 7']]] as const)
    ).map(([name, device]) => ({
      name,
      testDir: './src',
      testMatch: /(demos|pages|mobile)[/\\].*\.spec\.ts$/,
      use: { ...device },
      ...(name === 'mobile-webkit' && SLOW_FRAMES),
      grep: /@mobile/,
    })),
  ],
});
