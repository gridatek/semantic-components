import { type Locator } from '@playwright/test';
import { expect, test } from '../test';
import { currentStyle, styleName } from './style';

/** Read until it has them all: the first render may not have them yet. */
async function expectClasses(target: Locator, classes: string, what: string) {
  const wanted = classes.split(/\s+/).filter(Boolean);
  await expect
    .poll(async () => {
      const have = new Set(
        ((await target.getAttribute('class')) ?? '').split(/\s+/),
      );
      return wanted.filter((c) => !have.has(c));
    }, what)
    .toEqual([]);
}

test.describe('Table in its style', () => {
  test(`the table, its header cells, cells, caption and frame have their style's classes`, async ({
    page,
  }) => {
    const styles = currentStyle();
    const style = styleName();
    await page.goto('/demos/table/table-usage-demo');
    const table = page.getByRole('table');
    await expectClasses(table, styles.table.table, `${style} table`);
    await expectClasses(
      table.getByRole('rowheader').first(),
      styles.table.cell + ' text-start font-medium',
      style + ' row header',
    );
    // The second column: no class of the demo's own.
    await expectClasses(
      table.getByRole('columnheader').nth(1),
      styles.table.headerCell,
      `${style} header cell`,
    );
    await expectClasses(
      table.getByRole('cell').nth(1),
      styles.table.cell,
      `${style} cell`,
    );
    await expectClasses(
      table.locator('caption'),
      styles.table.caption,
      `${style} caption`,
    );

    await page.goto('/demos/table/scrolling-table-demo');
    await expectClasses(
      page.getByRole('region', { name: 'Orders' }),
      styles.frame,
      `${style} frame`,
    );
  });
});
