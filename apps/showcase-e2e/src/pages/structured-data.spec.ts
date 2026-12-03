import { Page, expect, test } from '@playwright/test';

/**
 * Structured data (JSON-LD, schema.org) for search engines (docs/seo.md): the
 * library on the home page (WebSite, SoftwareSourceCode), and on a docs page
 * where it sits — the header's breadcrumb (BreadcrumbList).
 */
const site = 'https://semantic-components.com';

type Node = Record<string, unknown> & { '@type': string };

/** The page's JSON-LD nodes (its `@graph`). */
const nodes = (page: Page) =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLScriptElement>(
        'script[type="application/ld+json"]',
      ),
    ].flatMap((script) => {
      const data = JSON.parse(script.textContent ?? '{}');
      return data['@graph'] ?? [data];
    }),
  ) as Promise<Node[]>;

const ofType = (all: Node[], type: string) =>
  all.find((node) => node['@type'] === type);

test.describe('Structured data', () => {
  test('the home page: the site and the library', async ({ page }) => {
    await page.goto('/');
    await expect
      .poll(async () => ofType(await nodes(page), 'SoftwareSourceCode'))
      .toMatchObject({
        name: 'Semantic Components',
        url: `${site}/`,
        codeRepository: 'https://github.com/gridatek/semantic-components',
        programmingLanguage: 'TypeScript',
        runtimePlatform: 'Angular',
        license: 'https://opensource.org/licenses/MIT',
      });
    expect(ofType(await nodes(page), 'WebSite')).toMatchObject({
      name: 'Semantic Components',
      url: `${site}/`,
    });
    expect(ofType(await nodes(page), 'BreadcrumbList')).toBeUndefined();
  });

  test("a docs page: where it is, as the header's breadcrumb", async ({
    page,
  }) => {
    await page.goto('/docs/components/button');
    await expect
      .poll(async () => ofType(await nodes(page), 'BreadcrumbList'))
      .toEqual({
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Docs',
            item: `${site}/docs/overview/introduction`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Components',
            item: `${site}/docs/overview/components`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'Button',
            item: `${site}/docs/components/button`,
          },
        ],
      });
    // The library is the home page's.
    expect(ofType(await nodes(page), 'SoftwareSourceCode')).toBeUndefined();
    // One script, not one per page visited.
    await expect(
      page.locator('script[type="application/ld+json"]'),
    ).toHaveCount(1);
  });

  test('moving on to a page outside the docs: no breadcrumb left', async ({
    page,
  }) => {
    await page.goto('/docs/components/button');
    await expect
      .poll(async () => ofType(await nodes(page), 'BreadcrumbList'))
      .toBeTruthy();
    await page.evaluate(() =>
      document
        .querySelector<HTMLAnchorElement>('header a[href="/"], a[href="/"]')
        ?.click(),
    );
    await expect(page).toHaveURL(/\/$/);
    await expect
      .poll(async () => ofType(await nodes(page), 'SoftwareSourceCode'))
      .toBeTruthy();
    expect(ofType(await nodes(page), 'BreadcrumbList')).toBeUndefined();
  });
});
