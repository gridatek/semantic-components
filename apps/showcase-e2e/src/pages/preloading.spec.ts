import type { Request } from '@playwright/test';
import { saveData } from '../save-data';
import { type Page, expect, test } from '../test';

/**
 * The pages the header links to are ready before the click: their code loads
 * once the first page is up (`data: { preload: true }` on their routes).
 */

const script = /\.js(\?|$)/;

/** Opens a page; then waits until its scripts have all come: none for two seconds. */
async function open(page: Page, url: string) {
  // The header's star count: the pages load ahead once it has come.
  await page.route('https://api.github.com/repos/**', (route) =>
    route.fulfill({ json: { stargazers_count: 1 } }),
  );
  let loading = 0;
  let last = Date.now();
  const count = (by: number) => (request: Request) => {
    if (!script.test(request.url())) return;
    loading += by;
    last = Date.now();
  };
  page.on('request', count(1));
  page.on('requestfinished', count(-1));
  page.on('requestfailed', count(-1));
  await page.goto(url);
  await expect(page.locator('h1').first()).toBeVisible();
  await expect
    .poll(() => loading === 0 && Date.now() - last > 2000, { timeout: 30_000 })
    .toBe(true);
}

for (const { from, to, title } of [
  { from: '/typeset', to: '/docs/overview/get-started', title: 'Get started' },
  { from: '/typeset', to: '/components', title: 'Components' },
  { from: '/typeset', to: '/ai-elements', title: 'AI Elements' },
  { from: '/typeset', to: '/charts', title: 'Charts' },
  { from: '/charts', to: '/typeset', title: 'Typeset' },
  { from: '/typeset', to: '/customize', title: 'Customize' },
]) {
  test(`${to}: opens from the header without loading its code`, async ({
    page,
  }) => {
    // A phone: the menu has every link of the header.
    await page.setViewportSize({ width: 400, height: 800 });
    await open(page, from);

    // From here on, no script comes.
    await page.route(script, (route) => route.abort());
    const header = page.getByRole('banner').first();
    await header.getByRole('button', { name: /menu/i }).click();
    await header
      .locator(`a[href="${to}"]`)
      .filter({ visible: true })
      .first()
      .click();
    // The title is the new page's once it is there.
    await expect(page).toHaveTitle(new RegExp(`^${title} `));
    await expect(page).toHaveURL(to);
  });
}

test('a browser that saves data: nothing loads ahead', async ({ page }) => {
  await saveData(page);
  await page.setViewportSize({ width: 1440, height: 800 });
  await open(page, '/typeset');
  let asked = 0;
  page.on('request', (request) => {
    if (script.test(request.url())) asked++;
  });
  await page
    .getByRole('banner')
    .first()
    .getByRole('link', { name: 'Charts', exact: true })
    .click();
  await expect(page).toHaveURL(/\/charts$/);
  expect(asked).toBeGreaterThan(0);
});
