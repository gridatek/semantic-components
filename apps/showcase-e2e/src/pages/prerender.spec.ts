import { expect, test } from '@playwright/test';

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
    await expect(page).toHaveTitle('Button - Semantic Components');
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
    ).toHaveAttribute('content', 'Button - Semantic Components');
    await expect(
      page.locator('head meta[property="og:image"]'),
    ).toHaveAttribute(
      'content',
      'https://semantic-components.com/images/og.png',
    );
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

  test('a demo route is not prerendered: the app renders it in the browser', async ({
    page,
  }) => {
    // JavaScript off: the client-rendered shell has no content of its own.
    await page.goto('/demos/button/button-usage-demo');
    await expect(page.locator('app-root')).toBeEmpty();
  });
});
