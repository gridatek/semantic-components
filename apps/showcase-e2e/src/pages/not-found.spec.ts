import { expect, test } from '@playwright/test';

/**
 * An address with no page: a "Page not found" page of its own, kept out of
 * search engines (noindex) — not the home page's HTML, nor the router's
 * error. The prerendered build serves it with a 404 status: prerender.spec.ts.
 */
test.describe('Page not found', () => {
  test('an unknown address: its own page, no error', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await page.goto('/nope/unknown');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeVisible();
    await expect(page).toHaveTitle('Page not found - Semantic Components');
    await expect(page).toHaveURL(/\/nope\/unknown$/);
    await expect(page.locator('head meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex',
    );
    // Ways back in.
    await expect(
      page.getByRole('main').getByRole('link', { name: 'Home' }),
    ).toHaveAttribute('href', '/');
    expect(errors.filter((error) => error.includes('NG04002'))).toEqual([]);
  });

  test('moving on to a real page: indexed again', async ({ page }) => {
    await page.goto('/nope/unknown');
    await expect(page.locator('head meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex',
    );
    await page.getByRole('main').getByRole('link', { name: 'Home' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('head meta[name="robots"]')).toHaveCount(0);
  });
});
