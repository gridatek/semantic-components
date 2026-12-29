import { collectErrors, focus, press } from '../../interaction';
import { expectNoHorizontalScroll } from '../../mobile';
import { expectInlineOrder, expectRtl } from '../../rtl';
import { expect, test } from '../../test';

const demo = (name: string) => `/demos/table/${name}-table-demo`;

let errors: string[];

test.beforeEach(({ page }) => {
  errors = collectErrors(page);
});

test.afterEach(() => {
  expect(errors).toEqual([]);
});

test('Usage: a table named by its caption, its columns by their headers', async ({
  page,
}) => {
  await page.goto('/demos/table/table-usage-demo');
  const table = page.getByRole('table', {
    name: 'A list of your recent invoices.',
  });
  await expect(table.getByRole('columnheader')).toHaveText([
    'Invoice',
    'Status',
    'Method',
    'Amount',
  ]);
  // The header row and seven invoices.
  await expect(table.getByRole('row')).toHaveCount(8);
  const row = table.getByRole('row', { name: /INV003/ });
  await expect(row.getByRole('rowheader', { name: 'INV003' })).toHaveAttribute(
    'scope',
    'row',
  );
  await expect(row.getByRole('cell')).toHaveText([
    'Unpaid',
    'Bank Transfer',
    '$350.00',
  ]);
});

test('Rows: highlighted on hover, no line below the last', async ({ page }) => {
  await page.goto('/demos/table/table-usage-demo');
  const rows = page.locator('tbody tr');
  const first = rows.first();
  const before = await first.evaluate(
    (row) => getComputedStyle(row).backgroundColor,
  );
  await first.hover();
  await expect
    .poll(() => first.evaluate((row) => getComputedStyle(row).backgroundColor))
    .not.toBe(before);
  await expect(rows.last()).toHaveCSS('border-bottom-width', '0px');
});

test('Footer: the total in the footer row, under the amounts', async ({
  page,
}) => {
  await page.goto(demo('footer'));
  const cells = page.locator('tfoot').getByRole('cell');
  await expect(cells).toHaveText(['Total', '$750.00']);
  await expect(cells.first()).toHaveAttribute('colspan', '3');
});

test('Scrolling: the container scrolls sideways, reached and moved by the keyboard', async ({
  page,
}) => {
  await page.goto(demo('scrolling'));
  const region = page.getByRole('region', { name: 'Orders' });
  await expect
    .poll(() => region.evaluate((el) => el.scrollWidth > el.clientWidth))
    .toBe(true);
  await focus(region);
  await press(page, 'ArrowRight');
  await press(page, 'ArrowRight');
  await expect
    .poll(() => region.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(0);
  await expectNoHorizontalScroll(page);
});

test('The container is a tab stop only while its table overflows', async ({
  page,
}) => {
  // Named by you: a region, at any width.
  await page.goto(demo('scrolling'));
  const orders = page.getByRole('region', { name: 'Orders' });
  await expect(orders).toHaveAttribute('tabindex', '0');

  // Not named: by the table's caption, once it scrolls.
  await page.setViewportSize({ width: 1000, height: 700 });
  await page.goto('/demos/table/table-usage-demo');
  const container = page.locator('[scTableContainer]');
  await expect(container).toBeVisible();
  await expect(container).not.toHaveAttribute('tabindex');
  await expect(container).not.toHaveAttribute('role');
  await page.setViewportSize({ width: 240, height: 700 });
  const invoices = page.getByRole('region', {
    name: 'A list of your recent invoices.',
  });
  await expect(invoices).toHaveAttribute('tabindex', '0');
  await page.setViewportSize({ width: 1000, height: 700 });
  await expect(container).not.toHaveAttribute('tabindex');
  await expect(container).not.toHaveAttribute('role');
});

test('RTL: the first column on the right', async ({ page }) => {
  await page.goto(demo('rtl'));
  const table = page.getByRole('table', { name: 'قائمة بفواتيرك الأخيرة.' });
  await expectRtl(table);
  const headers = table.getByRole('columnheader');
  await expectInlineOrder([headers.first(), headers.nth(1), headers.last()]);
});

test('On a phone: the demos fit; a wide table scrolls in its container @mobile', async ({
  page,
}) => {
  for (const name of ['footer', 'scrolling', 'rtl']) {
    await page.goto(demo(name));
    await expectNoHorizontalScroll(page);
  }
  await page.goto('/demos/table/table-usage-demo');
  await expectNoHorizontalScroll(page);
});
