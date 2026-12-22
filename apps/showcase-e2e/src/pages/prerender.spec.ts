import { BrowserContext, Page, expect, test } from '@playwright/test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The prerendered site (`nx build showcase -c prerender`, served as static
 * files): each page is its own HTML, with its title and its content, before
 * any script runs — what search engines and link previews read. JavaScript
 * off: only the HTML counts. Run against that build only (PRERENDER set,
 * BASE_URL its static server). See docs/seo.md.
 */
test.describe('Prerendered pages', () => {
  test.skip(!process.env['PRERENDER'], 'The prerendered build only');
  test.use({ javaScriptEnabled: false });

  test('the home page: its title and heading in the HTML', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Semantic Components');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test("a component's page: its own title, its heading, its sections", async ({
    page,
  }) => {
    await page.goto('/docs/components/button');
    await expect(page).toHaveTitle(
      'Angular Button component - Semantic Components',
    );
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button');
    await expect(
      page.getByRole('heading', { level: 2, name: 'API reference' }),
    ).toBeVisible();
  });

  test("a component's page: its description, canonical address and preview tags in the HTML", async ({
    page,
  }) => {
    await page.goto('/docs/components/button');
    await expect(page.locator('head meta[name="description"]')).toHaveAttribute(
      'content',
      /^A native button for an action/,
    );
    await expect(page.locator('head meta[name="description"]')).toHaveCount(1);
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://semantic-components.com/docs/components/button',
    );
    await expect(
      page.locator('head meta[property="og:title"]'),
    ).toHaveAttribute(
      'content',
      'Angular Button component - Semantic Components',
    );
    await expect(
      page.locator('head meta[property="og:image"]'),
    ).toHaveAttribute(
      'content',
      'https://semantic-components.com/images/og.png',
    );
  });

  test('llms.txt: the docs for AI tools — what the library is, then each page by its sidebar group', async ({
    page,
  }) => {
    const response = await page.request.get('/llms.txt');
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('text/plain');
    const text = await response.text();
    const lines = text.split('\n');
    expect(lines[0]).toBe('# Semantic Components');
    expect(text).toMatch(/^> .+/m);
    expect(text).toContain('[formField]');
    // The groups, in the sidebar's order.
    const groups = lines.filter((line) => line.startsWith('## '));
    expect(groups).toEqual([
      '## Overview',
      '## Packages',
      '## Guides',
      '## Components',
      '## Charts',
      '## Utilities',
      '## Recipes',
      '## AI Elements',
    ]);
    // A page: its name, its Markdown version, its description (its lead
    // paragraph).
    expect(text).toMatch(
      /^- \[Button\]\(https:\/\/semantic-components\.com\/docs\/components\/button\.md\): A native button for an action: .+$/m,
    );
    expect(text).toMatch(
      /^- \[Introduction\]\(https:\/\/semantic-components\.com\/docs\/overview\/introduction\.md\): .+$/m,
    );
    // Not the demos, the redirects nor "not found"; no HTML entity left.
    expect(text).not.toContain('/demos/');
    expect(text).not.toContain('404');
    expect(text).not.toMatch(/&(?:amp|apos|quot|#\d+);/);
    const entries = lines.filter((line) => line.startsWith('- ['));
    expect(entries.length).toBeGreaterThan(150);
  });

  test("a docs page's Markdown version: its text, its tables and every demo's whole code", async ({
    page,
  }) => {
    const response = await page.request.get('/docs/components/button.md');
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('markdown');
    const md = await response.text();
    expect(md).toMatch(
      /^---\ntitle: Button\ndescription: A native button for an action: .+\nurl: https:\/\/semantic-components\.com\/docs\/components\/button\n---\n/,
    );
    expect(md).toMatch(/^# Button$/m);
    expect(md).toMatch(/^## API reference$/m);
    expect(md).toContain('| Input | Type | Default | Description |');
    // Links: absolute, to the site's pages.
    expect(md).toMatch(/\]\(https:\/\/semantic-components\.com\/docs\//);

    // The code: in fences. A demo's is whole (the page shows the first lines).
    const fences = [...md.matchAll(/^```(\w*)\n([\s\S]*?)^```$/gm)];
    expect(fences.length).toBeGreaterThan(10);
    // A demo: a component, from its imports to its class.
    const demos = fences.filter(([, , code]) => code.includes('@Component('));
    expect(demos.length).toBeGreaterThan(10);
    for (const [, lang, code] of demos) {
      expect(lang).toBe('ts');
      expect(code).toContain('export class');
    }

    // Outside the code, no HTML left: no demo's markup, icon or button.
    const prose = md.replace(/^```[\s\S]*?^```$/gm, '');
    expect(prose).not.toMatch(/<(div|span|svg|button|pre|table)\b/);
    expect(prose).not.toMatch(/&(?:amp|apos|quot|lt|gt|#\d+);/);
  });

  test('robots.txt: a real file, pointing to the sitemap', async ({ page }) => {
    const response = await page.request.get('/robots.txt');
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('text/plain');
    const text = await response.text();
    expect(text).toContain('User-agent: *');
    expect(text).toContain(
      'Sitemap: https://semantic-components.com/sitemap.xml',
    );
  });

  test('sitemap.xml: every page, not the demos nor the redirects', async ({
    page,
  }) => {
    const response = await page.request.get('/sitemap.xml');
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('xml');
    const xml = await response.text();
    expect(xml).toContain(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    );
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(urls).toContain('https://semantic-components.com/');
    expect(urls).toContain(
      'https://semantic-components.com/docs/components/button',
    );
    expect(urls).toContain('https://semantic-components.com/customize');
    expect(urls.length).toBeGreaterThan(150);
    // A redirect (to the components' overview) and the demos aren't pages.
    expect(urls).not.toContain(
      'https://semantic-components.com/docs/components',
    );
    expect(urls.filter((url) => url.includes('/demos/'))).toEqual([]);
    expect(new Set(urls).size).toBe(urls.length);
  });

  test('each page is a file named as its address (button.html), not a folder: served without a slash, no redirect', () => {
    // Cloudflare Pages serves `button/index.html` at `/button/` only,
    // redirecting `/button` there — the address the app, the canonical link
    // and the sitemap use.
    const dist =
      process.env['PRERENDER_DIST'] ?? '../../dist/apps/showcase/browser';
    expect(existsSync(join(dist, 'docs/components/button.html'))).toBe(true);
    expect(existsSync(join(dist, 'customize.html'))).toBe(true);
    expect(existsSync(join(dist, 'docs/components/button/index.html'))).toBe(
      false,
    );
    expect(existsSync(join(dist, 'customize/index.html'))).toBe(false);
    expect(existsSync(join(dist, 'index.html'))).toBe(true);
  });

  test('the stylesheets: loaded before the first paint — no page drawn with part of its CSS', async ({
    page,
  }) => {
    // Critical CSS inlining (`media="print"`, swapped on load) drew the page
    // light, in a fallback font, before the rest: the dark mode and the
    // fonts came after, a flash.
    await page.goto('/');
    const sheets = page.locator('head link[rel="stylesheet"]');
    await expect(sheets.first()).toBeAttached();
    expect(
      await sheets.evaluateAll((links) =>
        links
          .filter((link) => (link.getAttribute('media') ?? 'all') !== 'all')
          .map((link) => link.getAttribute('href')),
      ),
    ).toEqual([]);
  });

  test('the font: preloaded, so the text isn’t drawn in a fallback first', async ({
    page,
  }) => {
    await page.goto('/docs/components/button');
    const preload = page.locator(
      'head link[rel="preload"][as="font"][type="font/woff2"][crossorigin]',
    );
    await expect(preload).toHaveCount(1);
    const href = (await preload.getAttribute('href')) ?? '';
    expect(href).toMatch(/^\/media\/geist-latin-wght-normal-[\w-]+\.woff2$/);
    expect((await page.request.get(href)).ok()).toBe(true);
  });

  test('the preloaded scripts: addresses from the root, whatever the page’s', async ({
    page,
  }) => {
    // Cloudflare copies them into a `Link` header, where `<base href="/">`
    // doesn't apply: a relative one is fetched under the page's address.
    await page.goto('/docs/components/button');
    const hrefs = await page
      .locator('link[rel="modulepreload"], script[src]')
      .evaluateAll((elements) =>
        elements.map((el) => el.getAttribute('href') ?? el.getAttribute('src')),
      );
    expect(hrefs.length).toBeGreaterThan(0);
    expect(hrefs.filter((href) => !href?.startsWith('/'))).toEqual([]);
  });

  test('structured data in the HTML: the library on the home page, the breadcrumb on a docs page', async ({
    page,
  }) => {
    const jsonLd = () =>
      page
        .locator('script[type="application/ld+json"]')
        .evaluate((script) => JSON.parse(script.textContent ?? '{}'));
    await page.goto('/');
    expect(JSON.stringify(await jsonLd())).toContain(
      '"codeRepository":"https://github.com/gridatek/semantic-components"',
    );
    await page.goto('/docs/components/button');
    const graph = (await jsonLd())['@graph'] as { '@type': string }[];
    expect(graph.map((node) => node['@type'])).toEqual(['BreadcrumbList']);
    expect(JSON.stringify(graph)).toContain(
      '"name":"Button","item":"https://semantic-components.com/docs/components/button"',
    );
  });

  test('an unknown address: a 404, with the "Page not found" page — not in the sitemap', async ({
    page,
  }) => {
    const response = await page.goto('/nope/unknown');
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeVisible();
    await expect(page.locator('head meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex',
    );
    const dist =
      process.env['PRERENDER_DIST'] ?? '../../dist/apps/showcase/browser';
    expect(existsSync(join(dist, '404.html'))).toBe(true);
    const sitemap = await (await page.request.get('/sitemap.xml')).text();
    expect(sitemap).not.toContain('404');
  });

  test("a chart's colours in the HTML: each bar's, one its chart defines — keys with capitals too (Dec, Jan…)", async ({
    page,
  }) => {
    // The server lowercases a CSS variable's name (`--color-Dec`): the
    // names are lowercase on both sides, or the bars are black until the
    // app runs.
    await page.goto('/');
    const chart = page
      .locator('[data-slot=chart]')
      .filter({ has: page.locator('svg[aria-label^="Contributions"]') });
    await expect(chart.locator('rect[fill^="var("]')).toHaveCount(5);
    const { defined, used } = await chart.evaluate((element) => ({
      defined: [
        ...(element.getAttribute('style') ?? '').matchAll(/(--[\w-]+):/g),
      ].map((m) => m[1]),
      used: [...element.querySelectorAll('rect[fill^="var("]')].map(
        (rect) => rect.getAttribute('fill')?.match(/var\((--[\w-]+)\)/)?.[1],
      ),
    }));
    expect(used).toEqual([
      '--color-dec',
      '--color-jan',
      '--color-feb',
      '--color-mar',
      '--color-apr',
    ]);
    for (const name of used) expect(defined).toContain(name);
  });

  test('code blocks: highlighted in the HTML of every page that has some, in every style', () => {
    // A page finished before its highlighter had loaded had plain code.
    const dist =
      process.env['PRERENDER_DIST'] ?? '../../dist/apps/showcase/browser';
    const pages = readdirSync(dist, { recursive: true, encoding: 'utf8' })
      .filter((name) => name.endsWith('.html'))
      .map((name) => ({ name, html: readFileSync(join(dist, name), 'utf8') }))
      .filter(({ html }) => html.includes('data-slot="code-block-content"'));
    expect(pages.length).toBeGreaterThan(100);
    expect(
      pages
        .filter(({ html }) => !html.includes('--shiki-light: #'))
        .map(({ name }) => name),
    ).toEqual([]);
  });

  test('an address that moved (a redirect): a page that leads to the new one, in any style', async ({
    page,
    context,
  }) => {
    await page.goto('/docs/overview');
    await expect(page).toHaveURL(/\/docs\/overview\/introduction$/);
    await context.addCookies([
      {
        name: 'sc-style',
        value: 'nova',
        url: test.info().project.use.baseURL ?? '',
      },
    ]);
    await page.goto('/docs/overview');
    await expect(page).toHaveURL(/\/docs\/overview\/introduction$/);
    await expect(page.locator('html')).toHaveAttribute('data-sc-style', 'nova');
  });

  test('a demo route is not prerendered: the app renders it in the browser', async ({
    page,
  }) => {
    // JavaScript off: the client-rendered shell has no content of its own.
    await page.goto('/demos/button/button-usage-demo');
    await expect(page.locator('app-root')).toBeEmpty();
  });
});

// Counts the prerendered content the page loses: its elements removed.
const watchRemovals = (page: Page) =>
  page.addInitScript(() => {
    const w = window as unknown as { removed: number };
    w.removed = 0;
    new MutationObserver((records) => {
      for (const record of records)
        for (const node of record.removedNodes)
          if (node instanceof Element && node.closest('body') === null)
            w.removed += node.querySelectorAll('h1, main').length;
    }).observe(document, { childList: true, subtree: true });
  });
const removed = (page: Page) =>
  page.evaluate(() => (window as unknown as { removed: number }).removed);

/**
 * A visitor with no saved choice sees the prerendered page as it is: the app
 * takes it over (hydration) instead of emptying it and drawing it again.
 * JavaScript on.
 */
test.describe('Prerendered pages: the app keeps them', () => {
  test.skip(!process.env['PRERENDER'], 'The prerendered build only');

  for (const path of ['/', '/docs/components/button', '/customize']) {
    test(`${path}: no saved choice — the page is kept, never drawn twice, and the console stays clean`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning')
          errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await watchRemovals(page);
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-hydrated', '', {
        timeout: 20_000,
      });
      expect(await removed(page)).toBe(0);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect(errors).toEqual([]);
    });
  }

  test('the style’s stylesheets: kept as the app starts — not loaded again, the text never resized', async ({
    page,
  }) => {
    // Each frame, the home page's badge's font size (Typeset's variables).
    await page.addInitScript(() => {
      const w = window as unknown as { sizes: Set<string> };
      w.sizes = new Set();
      const check = () => {
        const badge = document.querySelector('[class~="group/badge"]');
        if (badge) w.sizes.add(getComputedStyle(badge).fontSize);
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-hydrated', '', {
      timeout: 20_000,
    });
    await page.evaluate(
      () => new Promise((resolve) => setTimeout(resolve, 500)),
    );
    expect(
      await page.evaluate(() => [
        ...(window as unknown as { sizes: Set<string> }).sizes,
      ]),
    ).toEqual(['12px']);
  });

  test('a chart already drawn: kept as it is — its bars don’t vanish to enter again', async ({
    page,
  }) => {
    // Each frame, the shortest bar of the home page's chart.
    await page.addInitScript(() => {
      const w = window as unknown as { shortest: number };
      w.shortest = Number.POSITIVE_INFINITY;
      const check = () => {
        const bars = document.querySelectorAll(
          'svg[aria-label^="Contributions"] rect[fill^="var("]',
        );
        for (const bar of bars)
          w.shortest = Math.min(w.shortest, Number(bar.getAttribute('height')));
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-hydrated', '', {
      timeout: 20_000,
    });
    // An entrance would have run by now (its first frames).
    await expect(
      page.locator('svg[aria-label^="Contributions"] rect[fill^="var("]'),
    ).toHaveCount(5);
    await page.evaluate(
      () => new Promise((resolve) => setTimeout(resolve, 500)),
    );
    expect(
      await page.evaluate(
        () => (window as unknown as { shortest: number }).shortest,
      ),
    ).toBeGreaterThan(50);
  });

  // The mode and the theme: on <html>, set by the head script before the
  // first paint — the page's markup is the same, kept.
  for (const path of ['/', '/customize']) {
    test(`${path}: the dark mode and a theme saved — kept too, in them, the mode's icon right, the console clean`, async ({
      page,
      context,
    }) => {
      const url = test.info().project.use.baseURL ?? '';
      await context.addCookies([
        { name: 'sc-mode', value: 'dark', url },
        { name: 'sc-theme', value: 'blue', url },
      ]);
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning')
          errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await watchRemovals(page);
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-hydrated', '', {
        timeout: 20_000,
      });
      expect(await removed(page)).toBe(0);
      await expect(page.locator('html')).toHaveClass(/\bdark\b/);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'blue');
      // The header's mode button: the moon (dark), not the prerender's
      // monitor (system).
      const modeButton = page
        .getByRole('banner')
        .getByRole('button', { name: 'Theme' });
      await expect(modeButton.locator('svg')).toHaveCount(1);
      // Its attribute's case: the parser's (lowercase) or Angular's.
      await expect
        .poll(() =>
          modeButton
            .locator('svg')
            .evaluate((svg) =>
              svg.getAttributeNames().map((name) => name.toLowerCase()),
            ),
        )
        .toContain('simoonicon');
      expect(errors).toEqual([]);
    });
  }

  // Choices that change attributes and texts, not classes, or that nothing
  // reads any more: they don't cost the page.
  for (const [what, name, value] of [
    ['the style it is drawn in (lyra)', 'sc-style', 'lyra'],
    ['a style that does not exist', 'sc-style', 'gone'],
    ['the sidebar closed', 'sc-sidebar-state', 'false'],
    ["a demo's choice", 'sc-demo-view', 'grid'],
    ['a choice nothing reads', 'sc-gone', 'x'],
  ] as const) {
    test(`saved: ${what} — the page is kept, never drawn twice, the console clean`, async ({
      page,
      context,
    }) => {
      const url = test.info().project.use.baseURL ?? '';
      await context.addCookies([{ name, value, url }]);
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning')
          errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await watchRemovals(page);
      await page.goto('/docs/components/button');
      await expect(page.locator('html')).toHaveAttribute('data-hydrated', '', {
        timeout: 20_000,
      });
      expect(await removed(page)).toBe(0);
      await expect(
        page.getByRole('heading', { level: 1, name: 'Button' }),
      ).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute(
        'data-sc-style',
        'lyra',
      );
      expect(errors).toEqual([]);
    });
  }

  test('the sidebar saved closed: closed on the kept page, and its button opens it', async ({
    page,
    context,
  }) => {
    await context.addCookies([
      {
        name: 'sc-sidebar-state',
        value: 'false',
        url: test.info().project.use.baseURL ?? '',
      },
    ]);
    await page.goto('/docs/components/button');
    await expect(page.locator('html')).toHaveAttribute('data-hydrated', '', {
      timeout: 20_000,
    });
    const sidebar = page.locator('aside[data-slot="sidebar"]');
    const place = sidebar.locator('[data-slot="sidebar-gap"]');
    const trigger = page
      .getByRole('main')
      .getByRole('button', { name: 'Toggle Sidebar' });
    await expect(sidebar).toHaveAttribute('data-state', 'collapsed');
    await expect(place).toHaveCSS('width', '48px');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await trigger.click();
    await expect(sidebar).toHaveAttribute('data-state', 'expanded');
    await expect(place).toHaveCSS('width', '256px');
  });

  test('a style the server cannot read (no cookie, its copy only): the app draws the page itself, in it', async ({
    page,
  }) => {
    // The page comes in lyra: its classes can't be kept.
    await page.addInitScript(() => localStorage.setItem('sc-style', 'nova'));
    await page.goto('/docs/components/button');
    await expect(page.locator('html')).toHaveAttribute('data-sc-style', 'nova');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Button' }),
    ).toBeVisible();
    await expect(page.locator('html')).not.toHaveAttribute('data-hydrated');
  });

  test("the week's first day saved: the app draws the page itself — a kept calendar would mark another day", async ({
    page,
    context,
  }) => {
    await context.addCookies([
      {
        name: 'sc-first-day-of-week',
        value: 'mon',
        url: test.info().project.use.baseURL ?? '',
      },
    ]);
    await watchRemovals(page);
    await page.goto('/docs/components/calendar');
    await expect.poll(() => removed(page)).toBeGreaterThan(0);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Calendar' }),
    ).toBeVisible();
  });

  test('the client-rendered demo pages: drawn by the app, no hydration', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error' || message.type() === 'warning')
        errors.push(message.text());
    });
    await page.goto('/demos/button/button-usage-demo');
    await expect(page.locator('app-root button').first()).toBeVisible();
    await expect(page.locator('html')).not.toHaveAttribute('data-hydrated');
    expect(errors).toEqual([]);
  });
});

/**
 * Every page is built in the eight styles: lyra at its address, the others
 * under `_styles/<style>/`. `_worker.js` answers a page's address with the
 * one in the visitor's style (their `sc-style` cookie), so it needs a server
 * that runs it: Cloudflare's own, `wrangler pages dev`. See docs/seo.md.
 */
test.describe('Prerendered pages: another style', () => {
  test.skip(!process.env['PRERENDER'], 'The prerendered build only');

  const OTHER_STYLES = [
    'nova',
    'vega',
    'maia',
    'mira',
    'luma',
    'sera',
    'rhea',
  ] as const;
  const dist =
    process.env['PRERENDER_DIST'] ?? '../../dist/apps/showcase/browser';

  const chooseStyle = (context: BrowserContext, style: string) =>
    context.addCookies([
      {
        name: 'sc-style',
        value: style,
        url: test.info().project.use.baseURL ?? '',
      },
    ]);
  // Each style the page is shown in, frame by frame.
  const watchStyles = (page: Page) =>
    page.addInitScript(() => {
      const w = window as unknown as { styles: string[] };
      w.styles = [];
      const check = () => {
        const style = document.documentElement.getAttribute('data-sc-style');
        if (document.body && style && !w.styles.includes(style))
          w.styles.push(style);
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    });
  const styles = (page: Page) =>
    page.evaluate(() => (window as unknown as { styles: string[] }).styles);

  test('every page of the site is built in every style', async ({ page }) => {
    const sitemap = await (await page.request.get('/sitemap.xml')).text();
    const paths = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(
      ([, address]) => new URL(address).pathname,
    );
    expect(paths.length).toBeGreaterThan(150);
    for (const style of OTHER_STYLES)
      expect(
        paths.filter(
          (path) =>
            !existsSync(
              join(
                dist,
                '_styles',
                style,
                path === '/' ? 'index.html' : `${path}.html`,
              ),
            ),
        ),
      ).toEqual([]);
  });

  for (const [style, path] of [
    ...OTHER_STYLES.map((style) => [style, '/docs/components/button'] as const),
    ['nova', '/'],
    ['sera', '/docs/components/calendar'],
    ['luma', '/customize'],
  ] as const) {
    test(`${style} saved, ${path}: the page comes in it, kept — never lyra first, never drawn twice, the console clean`, async ({
      page,
      context,
    }) => {
      await chooseStyle(context, style);
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning')
          errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await watchRemovals(page);
      await watchStyles(page);
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('data-hydrated', '', {
        timeout: 20_000,
      });
      expect(await removed(page)).toBe(0);
      expect(await styles(page)).toEqual([style]);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      // The same address, for the visitor and for search engines.
      expect(new URL(page.url()).pathname).toBe(path);
      await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
        'href',
        new RegExp(`^https://semantic-components\\.com${path}$`),
      );
      expect(errors).toEqual([]);
    });
  }

  test('a style picked on /customize: the site comes back in it, kept', async ({
    page,
  }) => {
    await page.goto('/customize');
    await expect(page.locator('html')).toHaveAttribute('data-hydrated', '', {
      timeout: 20_000,
    });
    await watchRemovals(page);
    await watchStyles(page);
    await page.getByRole('button', { name: /Style/ }).click();
    await page.getByRole('menuitemradio', { name: 'Maia' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-sc-style', 'maia');
    await expect(page.locator('html')).toHaveAttribute('data-hydrated', '', {
      timeout: 20_000,
    });
    expect(await removed(page)).toBe(0);
    expect(await styles(page)).toEqual(['maia']);
  });

  test('a page asked again in another style: not the browser’s copy of the first', async ({
    page,
    context,
  }) => {
    await chooseStyle(context, 'nova');
    const response = await page.goto('/docs/components/button');
    expect(response?.headers()['vary']?.toLowerCase()).toContain('cookie');
    await expect(page.locator('html')).toHaveAttribute('data-sc-style', 'nova');
    await chooseStyle(context, 'sera');
    await watchStyles(page);
    await page.goto('/docs/components/button');
    await expect(page.locator('html')).toHaveAttribute('data-sc-style', 'sera');
    expect(await styles(page)).toEqual(['sera']);
  });

  test('an address ending with a slash: the page’s own, not the folder it is kept in', async ({
    page,
    context,
  }) => {
    await chooseStyle(context, 'nova');
    await page.goto('/docs/components/button/');
    await expect(page.locator('html')).toHaveAttribute('data-sc-style', 'nova');
    expect(new URL(page.url()).pathname).toBe('/docs/components/button');
  });

  test('an unknown address: a 404 still, in the style', async ({
    page,
    context,
  }) => {
    await chooseStyle(context, 'nova');
    const response = await page.request.get('/docs/components/nothing-here');
    expect(response.status()).toBe(404);
    const html = await response.text();
    expect(html).toContain('Page not found');
    expect(html).toContain('data-sc-style="nova"');
  });

  test('scripts, images, demos: served as files, the worker not called', async ({
    page,
  }) => {
    const { include, exclude } = JSON.parse(
      readFileSync(join(dist, '_routes.json'), 'utf8'),
    ) as { include: string[]; exclude: string[] };
    const matches = (rules: string[], path: string) =>
      rules.some((rule) =>
        new RegExp(
          `^${rule.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace('*', '.*')}$`,
        ).test(path),
      );
    const called = (paths: string[]) =>
      paths
        .filter((path) => matches(include, path))
        .filter((path) => !matches(exclude, path));
    await page.goto('/');
    const script = await page
      .locator('script[src^="/main-"]')
      .getAttribute('src');
    const pages = ['/', '/customize', '/docs/components/button'];
    expect(called(pages)).toEqual(pages);
    expect(
      called([
        String(script),
        '/favicon.svg',
        '/demos/button/button-usage-demo',
        '/docs/components/button.md',
      ]),
    ).toEqual([]);
  });
});
