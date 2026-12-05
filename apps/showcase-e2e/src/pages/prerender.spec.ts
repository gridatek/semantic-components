import { BrowserContext, Page, expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';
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

  test('a demo route is not prerendered: the app renders it in the browser', async ({
    page,
  }) => {
    // JavaScript off: the client-rendered shell has no content of its own.
    await page.goto('/demos/button/button-usage-demo');
    await expect(page.locator('app-root')).toBeEmpty();
  });
});

/**
 * A visitor with no saved choice sees the prerendered page as it is: the app
 * takes it over (hydration) instead of emptying it and drawing it again.
 * JavaScript on.
 */
test.describe('Prerendered pages: the app keeps them', () => {
  test.skip(!process.env['PRERENDER'], 'The prerendered build only');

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

  test('a saved style: the app draws the page itself, in it', async ({
    page,
    context,
  }) => {
    // The style changes the parts' classes: the prerender's (lyra) can't be
    // kept.
    await context.addCookies([
      {
        name: 'sc-style',
        value: 'nova',
        url: test.info().project.use.baseURL ?? '',
      },
    ]);
    await page.goto('/docs/components/button');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Button' }),
    ).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-sc-style', 'nova');
    await expect(page.locator('html')).not.toHaveAttribute('data-hydrated');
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
 * The pages are prerendered in lyra; a visitor who chose another style
 * (`sc-style`) doesn't see them in it: the page stays hidden until the app has
 * drawn it in theirs. JavaScript on.
 */
test.describe('Prerendered pages: another style', () => {
  test.skip(!process.env['PRERENDER'], 'The prerendered build only');

  const chooseStyle = (context: BrowserContext, style: string) =>
    context.addCookies([
      {
        name: 'sc-style',
        value: style,
        url: test.info().project.use.baseURL ?? '',
      },
    ]);
  // The app doesn't start: what the prerendered HTML shows on its own.
  const withoutApp = (page: Page) =>
    page.route(/\/main-[^/]*\.js$/, (route) => route.abort());

  test("another style: the page is hidden while the app hasn't drawn it", async ({
    page,
    context,
  }) => {
    await chooseStyle(context, 'nova');
    await withoutApp(page);
    await page.goto('/docs/components/button');
    await expect(page.locator('app-root')).toHaveCSS('visibility', 'hidden');
  });

  test('another style, and the app never starts: shown after a moment', async ({
    page,
    context,
  }) => {
    await chooseStyle(context, 'nova');
    await withoutApp(page);
    await page.goto('/docs/components/button');
    await expect(page.locator('app-root')).toHaveCSS('visibility', 'visible', {
      timeout: 10_000,
    });
  });

  test('another style: shown once the app has drawn it, in that style', async ({
    page,
    context,
  }) => {
    await chooseStyle(context, 'nova');
    await page.goto('/docs/components/button');
    await expect(page.locator('app-root')).toHaveCSS('visibility', 'visible');
    await expect(page.locator('html')).toHaveAttribute('data-sc-style', 'nova');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Button' }),
    ).toBeVisible();
  });

  test('lyra, or no style chosen: shown at once', async ({ page, context }) => {
    await withoutApp(page);
    await page.goto('/docs/components/button');
    await expect(page.locator('app-root')).toHaveCSS('visibility', 'visible');

    await chooseStyle(context, 'lyra');
    await page.reload();
    await expect(page.locator('app-root')).toHaveCSS('visibility', 'visible');
  });
});
