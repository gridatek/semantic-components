import { Page, expect, test } from '@playwright/test';

/**
 * What search engines and link previews read of a page (docs/seo.md): its
 * description — the page's own lead paragraph, under its heading — its
 * canonical address, and the Open Graph / Twitter tags, kept up to date as
 * the app moves from page to page.
 */
const site = 'https://semantic-components.com';
const defaultDescription =
  'An accessible, semi-headless UI library for Angular: shadcn/ui’s eight styles, or your own, with Tailwind CSS.';

const meta = (page: Page, attr: 'name' | 'property', key: string) =>
  page.locator(`head meta[${attr}="${key}"]`);

test.describe('Page meta tags', () => {
  test("a page's description is its lead paragraph; its tags name the page", async ({
    page,
  }) => {
    await page.goto('/docs/components/button');
    await expect(page).toHaveTitle(
      'Angular Button component - Semantic Components',
    );

    const description =
      /^A native button for an action: submit, open, delete\. Six variants and eight sizes, .* use a Link\.$/;
    await expect(meta(page, 'name', 'description')).toHaveAttribute(
      'content',
      description,
    );
    await expect(meta(page, 'name', 'description')).toHaveCount(1);
    await expect(meta(page, 'property', 'og:description')).toHaveAttribute(
      'content',
      description,
    );
    await expect(meta(page, 'name', 'twitter:description')).toHaveAttribute(
      'content',
      description,
    );

    await expect(meta(page, 'property', 'og:title')).toHaveAttribute(
      'content',
      'Angular Button component - Semantic Components',
    );
    await expect(meta(page, 'name', 'twitter:title')).toHaveAttribute(
      'content',
      'Angular Button component - Semantic Components',
    );
    await expect(meta(page, 'property', 'og:url')).toHaveAttribute(
      'content',
      `${site}/docs/components/button`,
    );
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${site}/docs/components/button`,
    );
    await expect(page.locator('head link[rel="canonical"]')).toHaveCount(1);
    await expect(meta(page, 'property', 'og:type')).toHaveAttribute(
      'content',
      'website',
    );
    await expect(meta(page, 'property', 'og:site_name')).toHaveAttribute(
      'content',
      'Semantic Components',
    );
    await expect(meta(page, 'property', 'og:image')).toHaveAttribute(
      'content',
      `${site}/images/og.png`,
    );
    await expect(meta(page, 'name', 'twitter:card')).toHaveAttribute(
      'content',
      'summary_large_image',
    );
  });

  test('titles with the words people search: "Angular … component" for components, charts and AI elements; the other pages their name', async ({
    page,
  }) => {
    for (const [path, title] of [
      ['/docs/charts/area-chart', 'Angular Area Chart component'],
      ['/docs/ai-elements/chat', 'Angular Chat component'],
      // Not the same title as the Message component's page.
      ['/docs/ai-elements/message', 'Angular AI Message component'],
      ['/docs/components/message', 'Angular Message component'],
      // The docs' pages, not the same titles as the site's.
      ['/docs/overview/components', 'Components overview'],
      ['/components', 'Components'],
      ['/docs/guides/typeset', 'Typeset guide'],
      ['/typeset', 'Typeset'],
      ['/docs/overview/introduction', 'Introduction'],
    ]) {
      await page.goto(path);
      await expect(page).toHaveTitle(`${title} - Semantic Components`);
      await expect(meta(page, 'property', 'og:title')).toHaveAttribute(
        'content',
        `${title} - Semantic Components`,
      );
    }
    // The page's own heading stays its name.
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Introduction',
    );
  });

  test('the preview image is served', async ({ page }) => {
    const response = await page.request.get('/images/og.png');
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('image/png');
  });

  test('moving to another page in the app: its own tags', async ({ page }) => {
    await page.goto('/docs/components/button');
    await expect
      .poll(() => meta(page, 'name', 'description').getAttribute('content'))
      .toMatch(/^A native button/);

    await page.evaluate(() => {
      const link = document.querySelector<HTMLAnchorElement>(
        'a[href="/docs/overview/introduction"]',
      );
      link?.click();
    });
    await expect(page).toHaveURL(/\/docs\/overview\/introduction$/);
    await expect(page).toHaveTitle(/^Introduction/);
    await expect
      .poll(() => meta(page, 'name', 'description').getAttribute('content'))
      .toMatch(/^An accessible, semi-headless UI library for Angular/);
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${site}/docs/overview/introduction`,
    );
    await expect(meta(page, 'property', 'og:title')).toHaveAttribute(
      'content',
      /^Introduction/,
    );
  });

  test('a page with no lead paragraph: the site’s description', async ({
    page,
  }) => {
    // From the home page (its lead paragraph), by the header's link.
    await page.goto('/');
    await expect(meta(page, 'name', 'description')).toHaveAttribute(
      'content',
      /^Accessible components for modern Angular/,
    );

    await page.evaluate(() => {
      const link = document.querySelector<HTMLAnchorElement>(
        'header a[href="/customize"]',
      );
      link?.click();
    });
    // A heavy page to load.
    await expect(page).toHaveURL(/\/customize$/, { timeout: 20_000 });
    await expect
      .poll(() => meta(page, 'name', 'description').getAttribute('content'))
      .toBe(defaultDescription);
    await expect(meta(page, 'property', 'og:description')).toHaveAttribute(
      'content',
      defaultDescription,
    );
  });
});
