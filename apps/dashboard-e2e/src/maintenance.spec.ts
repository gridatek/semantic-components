import { expect, test } from '@playwright/test';

/** An empty state that is the whole page: its title is the page's `h1`, in the style's look. */
test('Maintenance: the empty state’s title is the page’s one h1', async ({
  page,
  baseURL,
}) => {
  await page
    .context()
    .addCookies([
      { name: 'dashboard-locale', value: 'en', url: baseURL ?? '' },
    ]);
  await page.goto('/auth/maintenance');
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toHaveText('Maintenance Mode!!!');
  await expect(title).toHaveClass(/(^| )font-heading( |$)/);
  await expect(page.getByRole('heading')).toHaveCount(1);
});
