import { saveData } from '../save-data';
import { type Page, expect, test } from '../test';

/**
 * The showcase's navigation bar (`app-navigation-progress`): a thin bar at the
 * top while a slow navigation runs, gone once the page is there.
 */

const bar = (page: Page) => page.locator('app-navigation-progress');

/** Shown: opaque, and grown past nothing. */
const shown = (page: Page) =>
  bar(page).evaluate((element) => {
    const style = getComputedStyle(element);
    const scale = new DOMMatrix(style.transform).a;
    return style.opacity === '1' && scale > 0;
  });

test('the first load: no bar — the page itself is loading, no click to answer', async ({
  page,
}) => {
  // Each frame: was the bar ever shown?
  await page.addInitScript(() => {
    const w = window as unknown as { barShown: boolean };
    w.barShown = false;
    const check = () => {
      const element = document.querySelector('app-navigation-progress');
      if (element) {
        const style = getComputedStyle(element);
        if (style.opacity === '1' && new DOMMatrix(style.transform).a > 0)
          w.barShown = true;
      }
      requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  });
  // The page's scripts slow: the first navigation lasts past the bar's delay.
  await page.route('**/*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.continue();
  });
  await page.goto('/docs/components/button');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Button' }),
  ).toBeVisible({ timeout: 30_000 });
  expect(
    await page.evaluate(
      () => (window as unknown as { barShown: boolean }).barShown,
    ),
  ).toBe(false);
});

test('a slow navigation: the bar shows while the page loads, then goes', async ({
  page,
}) => {
  await page.route('https://api.github.com/repos/**', (route) =>
    route.fulfill({ json: { stargazers_count: 1 } }),
  );
  await saveData(page);
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('/');
  await expect(bar(page)).toHaveAttribute('aria-hidden', 'true');
  await expect.poll(() => shown(page)).toBe(false);

  // The page picked is slow (its scripts held back a second each).
  await page.route('**/*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await route.continue();
  });
  await page
    .getByRole('banner')
    .getByRole('link', { name: 'Charts', exact: true })
    .click();
  await expect.poll(() => shown(page)).toBe(true);
  // Still on the page left: the bar says the click was heard.
  await expect(page).toHaveURL(/\/$/);

  // The built app loads the route's chunks one after another: a second each.
  await expect(page).toHaveURL(/\/charts$/, { timeout: 20_000 });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Charts');
  await expect.poll(() => shown(page)).toBe(false);
});
