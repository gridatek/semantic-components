import { type Page, expect, test } from '../test';

/**
 * The pages the header links to are ready before the click: their code loads
 * once the first page is up (`data: { preload: true }` on their routes).
 */

/** Waits until no script has been asked for in a second. */
async function scriptsSettled(page: Page) {
  let count = -1;
  await expect
    .poll(
      async () => {
        const before = count;
        count = await page.evaluate(
          () =>
            performance
              .getEntriesByType('resource')
              .filter((entry) => /\.js(\?|$)/.test(entry.name)).length,
        );
        return count === before;
      },
      { intervals: [1000], timeout: 30_000 },
    )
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
    await page.goto(from);
    await expect(page.locator('h1').first()).toBeVisible();
    await scriptsSettled(page);

    // From here on, no script comes.
    await page.route(/\.js(\?|$)/, (route) => route.abort());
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
