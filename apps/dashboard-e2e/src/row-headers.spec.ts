import { expect, test } from '@playwright/test';

/** A row's name, a header of its own (`scTableRowHeader`), in the look of the cells beside it. */
for (const [path, name] of [
  ['/pages/pricing', 'Compare plans'],
  ['/pages/roles', 'Section'],
])
  test(`${path}: each row named by its header, padded as its cells`, async ({
    page,
    baseURL,
  }) => {
    await page
      .context()
      .addCookies([
        { name: 'dashboard-locale', value: 'en', url: baseURL ?? '' },
      ]);
    await page.goto(path);
    await expect(page.getByText(name, { exact: true }).first()).toBeVisible();
    const row = page
      .getByRole('row')
      .filter({ has: page.getByRole('rowheader') })
      .first();
    const header = row.getByRole('rowheader');
    await expect(header).toHaveAttribute('scope', 'row');
    await expect(row.getByRole('cell').first()).toHaveCSS('padding-top', '8px');
    await expect(header).toHaveCSS('padding-top', '8px');
    await expect(header).toHaveCSS('padding-left', '8px');
  });
