import { expectNoA11yViolations } from '../axe';
import { fromOtherSite } from '../interaction';
import { type Locator, type Page, expect, test } from '../test';

test.describe('Customize Page', () => {
  // The largest page: in Firefox and WebKit, beside the other workers, it
  // takes more than the 5 s of an expect to show, and its tests more than 30 s.
  // (In a beforeEach: test.slow(callback) at the describe level marks the test
  // slow without tripling its timeout.)
  test.beforeEach(({ browserName }) => {
    test.slow(browserName !== 'chromium');
  });

  // One after the other, in one worker (Nx's style runs a file's tests side
  // by side): four of this page at once, beside other pages, froze WebKit's
  // pages for more than the 90 s of a test. 'default', not 'serial': a
  // failure doesn't skip the rest.
  test.describe.configure({ mode: 'default' });

  // To show, and to close (its leave animation, on WebKit's lagging clock).
  const shown = { timeout: 30_000 };

  /** A card brought into view, as a reader would before using it. */
  async function reach(card: Locator): Promise<void> {
    await card.scrollIntoViewIfNeeded(shown);
  }

  test('the style card picks a style, which reloads in it', async ({
    page,
  }) => {
    await page.goto('/customize');
    const style = page.getByRole('button', { name: /Style/ });
    await expect(style).toContainText('nova', { ignoreCase: true, ...shown });
    // Those the site can't change are there, not usable.
    await expect(
      page.getByRole('button', { name: /Icon Library/ }),
    ).toBeDisabled();
    await style.click();
    await expect(
      page.getByRole('menuitemradio', { name: 'Nova' }),
    ).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('menuitemradio', { name: 'Maia' }).click();
    // The page loads again, in it: a heavy page, slower in Firefox and WebKit.
    await expect(style).toContainText('maia', { ignoreCase: true, ...shown });
    await expect(
      page.getByRole('heading', { name: 'Contribution History' }),
    ).toBeVisible(shown);
  });

  /** A button of the options (the header has a Theme one, a preview a Reset one). */
  const card = (page: Page, option: RegExp) =>
    page
      .getByRole('region', { name: 'Options' })
      .getByRole('button', { name: option });

  /** Picks an option's value in its card's menu. */
  async function pick(page: Page, option: RegExp, value: string) {
    await card(page, option).click();
    await page.getByRole('menuitemradio', { name: value, exact: true }).click();
    await expect(card(page, option)).toContainText(value);
  }

  /** A variable of the page's theme, as the browser has it. */
  const variable = (page: Page, name: string) =>
    page.evaluate(
      (name) =>
        getComputedStyle(document.documentElement).getPropertyValue(name),
      name,
    );

  test('base color, theme, chart color, radius and fonts change the page at once, and are kept', async ({
    page,
  }) => {
    await page.goto('/customize');
    await expect(card(page, /^Theme/)).toBeVisible(shown);
    const names = ['--foreground', '--primary', '--chart-2', '--radius'];
    const look = () => Promise.all(names.map((name) => variable(page, name)));
    const before = await look();
    await pick(page, /^Base Color/, 'Stone');
    await pick(page, /^Theme/, 'Rose');
    await pick(page, /^Chart Color/, 'Blue');
    await pick(page, /^Radius/, 'Large');
    await pick(page, /^Font/, 'Inter');
    await pick(page, /^Heading/, 'Playfair Display');
    await expect(page.locator('html')).toHaveAttribute(
      'data-theme',
      'base-stone theme-rose chart-blue radius-large font-inter heading-playfair-display',
    );
    const after = await look();
    after.forEach((value, i) => expect(value).not.toBe(before[i]));
    await expect(page.locator('body')).toHaveCSS('font-family', /^"?Inter/);
    await expect(
      page.getByRole('heading', { name: 'Contribution History' }),
    ).toHaveCSS('font-family', /Playfair/);

    // On every page of the site, and the next time.
    await page.goto('/docs/components/button');
    await expect(page.locator('html')).toHaveAttribute(
      'data-theme',
      /theme-rose/,
    );
    expect(await look()).toEqual(after);
  });

  test('Shuffle draws a look, Reset gives the first one back', async ({
    page,
  }) => {
    await page.goto('/customize');
    const shuffle = page.getByRole('button', { name: 'Shuffle' });
    await expect(shuffle).toBeVisible(shown);
    await shuffle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', /\w/);
    const first = await page.locator('html').getAttribute('data-theme');
    // Another one: never twice the same.
    await shuffle.click();
    await expect(page.locator('html')).not.toHaveAttribute(
      'data-theme',
      first ?? '',
    );
    await card(page, /^Reset$/).click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme');
    await expect(card(page, /^Theme/)).toContainText('Neutral');
  });

  test('Get Code: the look, ready for an app', async ({ page }) => {
    await page.goto('/customize');
    await expect(card(page, /^Theme/)).toBeVisible(shown);
    await pick(page, /^Theme/, 'Rose');
    await pick(page, /^Font/, 'Inter');
    await page.getByRole('button', { name: 'Get Code' }).click();
    const dialog = page.getByRole('dialog', { name: 'Get Code' });
    await expect(dialog).toContainText(
      "import { nova } from '@semantic-components/styles/nova';",
    );
    await expect(dialog).toContainText('preset: { style: nova');
    const css = dialog.locator('pre').last();
    await expect(css).toContainText("@import '@fontsource-variable/inter';");
    // Both modes, and nothing of a base color not picked.
    await expect(css).toContainText(/:root \{\s*--primary: oklch/);
    await expect(css).toContainText(/\.dark \{\s*--primary: oklch/);
    await expect(css).not.toContainText('--background');
  });

  for (const mode of ['light', 'dark'] as const) {
    test(`every theme's text is readable, ${mode}: 4.5:1 on its backgrounds`, async ({
      page,
      baseURL,
    }) => {
      await page.context().addCookies([
        {
          name: 'sc-mode',
          value: mode,
          url: baseURL ?? 'http://localhost:4200',
        },
      ]);
      await page.goto('/typeset');
      await expect(page.locator('h1').first()).toBeVisible();
      const low = await page.evaluate(() => {
        const themes = [
          ...new Set(
            [...document.styleSheets]
              .flatMap((sheet) => {
                try {
                  return [...sheet.cssRules];
                } catch {
                  return []; // Another site's.
                }
              })
              .flatMap(
                (rule) =>
                  rule.cssText
                    .split('{')[0]
                    .match(/(?:base|theme)-[a-z]+(?=["'])/g) ?? [],
              ),
          ),
        ];
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d', { willReadFrequently: true })!;
        const luminance = (color: string) => {
          context.fillStyle = color;
          context.fillRect(0, 0, 1, 1);
          const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map(
            (value) => {
              const c = value / 255;
              return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
            },
          );
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const root = document.documentElement;
        const low: string[] = [];
        for (const theme of themes) {
          root.setAttribute('data-theme', theme);
          const color = (name: string) =>
            getComputedStyle(root).getPropertyValue(`--${name}`);
          for (const [text, background] of [
            ['foreground', 'background'],
            ['muted-foreground', 'muted'],
            ['primary', 'background'],
            ['primary-foreground', 'primary'],
            ['secondary-foreground', 'secondary'],
            ['accent-foreground', 'accent'],
            ['sidebar-primary-foreground', 'sidebar-primary'],
          ]) {
            const [a, b] = [
              luminance(color(text)),
              luminance(color(background)),
            ].sort((x, y) => y - x);
            const ratio = (a + 0.05) / (b + 0.05);
            if (ratio < 4.5) low.push(`${theme}: ${text} ${ratio.toFixed(2)}`);
          }
        }
        return { themes: themes.length, low };
      });
      expect(low).toEqual({ themes: 24, low: [] });
    });
  }

  test("the demos' placeholder links stay on this page (a bare # is the home page's)", async ({
    page,
  }) => {
    await page.goto('/customize');
    await expect(
      page.getByRole('link', { name: 'email settings' }),
    ).toBeVisible(shown);
    // Every link of the page's content that would leave for the home page.
    // As long as the page's first look: a read waits for WebKit's main thread,
    // busy on this page for seconds on CI.
    await expect
      .poll(
        () =>
          page
            .locator('main a[href]')
            .evaluateAll((links) =>
              (links as HTMLAnchorElement[])
                .filter((a) => a.pathname === '/')
                .map(
                  (a) => `${a.textContent?.trim()} (${a.getAttribute('href')})`,
                ),
            ),
        shown,
      )
      .toEqual([]);
  });

  test('SSR: the cards are drawn by the browser — the server sends a placeholder, not their HTML', async ({
    page,
  }) => {
    test.skip(!process.env['SSR'], 'The CI job `ssr` only');
    // The server's HTML: the options, not the cards. Drawn there and hydrated,
    // their 776 KB took WebKit on CI minutes (a scroll alone, 40 s).
    const html = await (await page.request.get('/customize')).text();
    expect(html).toContain('Base Color');
    expect(html).not.toMatch(/<app-preview-(?!cards)/);
    expect(html).toContain('data-preview-cards-placeholder');
    // In the browser: every card.
    await page.goto('/customize');
    await expect(page.locator('app-preview-not-found')).toBeAttached(shown);
    await expect(page.locator('[data-preview-cards-placeholder]')).toHaveCount(
      0,
    );
  });

  test('the cards are drawn a few at a time, shown as they come, and none moves', async ({
    page,
  }) => {
    // Each time cards are added: in which task (a timer counts them), how many
    // in all, and where each one is (its column, its row). All 64 drawn in one
    // task froze WebKit on CI for more than 20 s; in CSS columns, each card
    // added moved the others from column to column.
    await page.addInitScript(() => {
      const w = window as unknown as {
        drawn: { task: number; cards: number }[];
        places: Record<string, string>;
        moved: string[];
      };
      w.drawn = [];
      w.places = {};
      w.moved = [];
      let task = 0;
      setInterval(() => task++, 0);
      new MutationObserver(() => {
        const columns = [
          ...document.querySelectorAll('app-preview-card-columns > div'),
        ];
        let cards = 0;
        columns.forEach((column, c) =>
          [...column.children].forEach((card, r) => {
            cards++;
            const place = `${c}:${r}`;
            const name = card.tagName.toLowerCase();
            w.places[name] ??= place;
            if (w.places[name] !== place) w.moved.push(name);
          }),
        );
        if (cards && w.drawn.at(-1)?.cards !== cards)
          w.drawn.push({ task, cards });
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto('/customize');
    await expect(page.locator('app-preview-not-found')).toBeVisible(shown);
    const { drawn, moved } = await page.evaluate(() => {
      const w = window as unknown as {
        drawn: { task: number; cards: number }[];
        moved: string[];
      };
      return { drawn: w.drawn, moved: w.moved };
    });
    expect(new Set(drawn.map((d) => d.task)).size).toBeGreaterThanOrEqual(4);
    expect(drawn[0].cards).toBeLessThan(64);
    expect(drawn.at(-1)?.cards).toBe(64);
    expect(moved).toEqual([]);
  });

  /** The page's warnings and errors, but the ones expected. */
  function watchMessages(page: Page): string[] {
    const messages: string[] = [];
    page.on('console', (m) => {
      // The avatars are GitHub's, as in shadcn's demos.
      if (fromOtherSite(m, page)) return;
      if (m.type() === 'warning' || m.type() === 'error')
        messages.push(m.text().split('\n')[0]);
    });
    return messages;
  }

  // Two tests, not one: on CI, WebKit took more than the 180 s of a slow
  // test for both.
  test("shadcn's Create demos, both pages: the cards at work", async ({
    page,
  }) => {
    const messages = watchMessages(page);
    await page.goto('/customize');
    // A card from each page of shadcn's preview.
    await expect(
      page.getByRole('heading', { name: 'Recent Transactions' }),
    ).toBeVisible(shown);
    await expect(
      page.getByRole('heading', { name: 'Invoice #INV-2847' }),
    ).toBeVisible();
    // The scenes set the sliders; off disables them.
    const kitchen = page.locator('app-preview-kitchen-island');
    await reach(kitchen);
    await kitchen.getByRole('button', { name: 'Nightlight' }).click();
    await expect(
      kitchen.getByRole('slider', { name: 'Brightness' }),
    ).toHaveValue('15', shown);
    await kitchen.getByRole('switch', { name: 'Kitchen Island' }).click();
    await expect(
      kitchen.getByRole('slider', { name: 'Brightness' }),
    ).toBeDisabled(shown);
    expect(messages).toEqual([]);
  });

  test("shadcn's Create demos: a card's dialog opens on its first field and closes", async ({
    page,
  }) => {
    const messages = watchMessages(page);
    await page.goto('/customize');
    // Focus in it before the key: WebKit on CI still opens it when the key
    // would come.
    await reach(page.locator('app-preview-typography-specimen'));
    await page.getByRole('button', { name: 'Share Feedback' }).click();
    await expect(page.getByRole('dialog')).toBeVisible(shown);
    await expect
      .poll(
        () =>
          page.evaluate(
            () => !!document.activeElement?.closest('[role=dialog]'),
          ),
        shown,
      )
      .toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0, shown);
    expect(messages).toEqual([]);
  });

  test('Live Audio Waveform: draws while on screen, the page idle otherwise', async ({
    page,
  }) => {
    // Every animation frame asked for, counted.
    await page.addInitScript(() => {
      const w = window as unknown as { frames: number };
      w.frames = 0;
      const ask = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (callback) => {
        w.frames++;
        return ask(callback);
      };
    });
    const frames = () =>
      page.evaluate(() => (window as unknown as { frames: number }).frames);
    await page.goto('/customize');
    const waveform = page.getByRole('img', { name: 'Processing audio' });
    await expect(waveform).toBeAttached(shown);
    await expect(waveform).not.toBeInViewport();
    // Off screen, still processing: no frame drawn (a page of thousands of
    // elements laid out each frame froze WebKit on a busy runner). Once the
    // charts' entrance has played: a second with the page's own frames once
    // in a while, not one a frame.
    await expect
      .poll(async () => {
        const before = await frames();
        await page.waitForTimeout(1000); // eslint-disable-line playwright/no-wait-for-timeout
        return (await frames()) - before;
      }, shown)
      .toBeLessThan(5);
    // On screen: the wave moves.
    await waveform.scrollIntoViewIfNeeded();
    await expect
      .poll(async () => {
        const before = await frames();
        await page.waitForTimeout(500); // eslint-disable-line playwright/no-wait-for-timeout
        return (await frames()) - before;
      }, shown)
      .toBeGreaterThan(5);
    await expect
      .poll(() =>
        waveform.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
          const ctx = canvas.getContext('2d');
          if (!ctx || !canvas.width) return 0;
          const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
          let painted = 0;
          for (let i = 3; i < data.length; i += 4) if (data[i]) painted++;
          return painted;
        }),
      )
      .toBeGreaterThan(0);
  });

  test('no accessibility violations, light and dark', async ({ page }) => {
    // The largest page, checked twice: more than 30 s on CI in Firefox and
    // WebKit (slow there, above).
    await page.goto('/customize');
    await expectNoA11yViolations(page);
    await expectNoA11yViolations(page, { dark: true });
  });

  test('Nova, Sleep Report: each stack rounded at its top, whichever stage is there', async ({
    page,
    baseURL,
  }) => {
    await page.context().addCookies([
      {
        name: 'sc-style',
        value: 'nova',
        url: baseURL ?? 'http://localhost:4200',
      },
    ]);
    await page.goto('/customize');
    const plot = page.getByRole('group', {
      name: 'Sleep stages by hour, 10pm to 6am',
    });
    await plot.waitFor({ state: 'attached', ...shown });
    // Seen, it enters: scrolled to, as a reader would.
    await reach(page.locator('app-preview-sleep-report'));
    await plot.scrollIntoViewIfNeeded();
    await expect(plot).toBeVisible();
    // Per hour, the topmost drawn segment (the highest on screen): rounded.
    await expect
      .poll(
        () =>
          plot.evaluate((svg) => {
            const tops = new Map<string, { y: number; rx: string }>();
            for (const box of svg.querySelectorAll(
              '[data-slot=chart-bar] > svg',
            )) {
              const height = Number(box.getAttribute('height'));
              if (height <= 0) continue;
              const x = box.getAttribute('x') ?? '';
              const y = Number(box.getAttribute('y'));
              const rect = box.querySelector('rect');
              const rx = rect ? getComputedStyle(rect).rx : '0px';
              const top = tops.get(x);
              if (!top || y < top.y) tops.set(x, { y, rx });
            }
            // Square: no rx (auto) or 0px.
            return [...tops.values()].map((top) => parseFloat(top.rx) > 0);
          }),
        shown,
      )
      .toEqual([true, true, true, true, true, true, true, true, true]);
  });

  test('Weekly Fitness Summary: a bar chart — each day out of 100, its load on hover or with the keys', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/customize');
    const plot = page.getByRole('group', {
      name: 'Workout load by day, Monday to Sunday',
    });
    await plot.waitFor({ state: 'attached', ...shown });
    await reach(page.locator('app-preview-weekly-fitness-summary'));
    await plot.scrollIntoViewIfNeeded();
    // A bar per day, each over its track (the whole 0 to 100).
    const chart = page.locator('[data-slot=chart]', { has: plot });
    await expect(chart.locator('[data-slot=chart-bar] > svg')).toHaveCount(7);
    await expect(chart.locator('[data-slot=chart-bar] > rect')).toHaveCount(7);
    // Out of 100, not of the week's best day: Friday (91) short of its track.
    const friday = await chart.evaluate((element) => {
      const bar = element.querySelectorAll('[data-slot=chart-bar] > svg')[4];
      const track = element.querySelectorAll('[data-slot=chart-bar] > rect')[4];
      return (
        Number(bar.getAttribute('height')) /
        Number(track.getAttribute('height'))
      );
    });
    expect(friday).toBeCloseTo(0.91, 2);
    // The days' initials on top; their loads said by the tooltip.
    await expect(
      chart.locator('[data-slot=chart-category-axis] text').first(),
    ).toHaveText('M');
    // Focused again until it answers: on CI (WebKit, the largest page) the
    // first focus may come before the chart listens (still hydrating).
    const tooltip = page.locator('[data-slot=chart-tooltip]');
    await expect(async () => {
      await plot.blur();
      await plot.focus();
      await expect(tooltip).toContainText('Monday', { timeout: 2000 });
    }).toPass(shown);
    await expect(tooltip).toContainText('84%');
  });
});

test('Cover Art: its file input has one label, the drop area (WAVE: multiple form labels)', async ({
  page,
}) => {
  await page.goto('/customize');
  const input = page.locator('#preview-cover-art');
  await expect(input).toBeAttached({ timeout: 30_000 });
  expect(
    await input.evaluate((el: HTMLInputElement) =>
      [...(el.labels ?? [])].map((l) => l.textContent?.trim()),
    ),
  ).toEqual(['Choose cover art']);
});

test('Recent Transactions: a data table — its column names in a header row, out of sight (WAVE: layout table)', async ({
  page,
}) => {
  await page.goto('/customize');
  const table = page.getByRole('region', { name: 'Recent transactions' });
  await expect(table.getByRole('columnheader')).toHaveText(
    ['Type', 'Merchant', 'Date', 'Amount', 'Actions'],
    { timeout: 30_000 },
  );
  // Out of sight: the card looks as before.
  await expect(table.locator('thead')).toHaveClass(/\bsr-only\b/);
});
