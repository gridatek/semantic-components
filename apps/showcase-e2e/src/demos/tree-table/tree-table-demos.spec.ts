import { collectErrors, press } from '../../interaction';
import { expectRtl } from '../../rtl';
import { type Page, expect, test } from '../../test';

const demo = (name: string) => `/demos/tree-table/${name}-tree-table-demo`;
const grid = (page: Page, name = 'Files') =>
  page.getByRole('treegrid', { name });
const rows = (page: Page) => page.locator('tbody tr');
/** A row by its file's name — the toggle, hidden in a tree grid, isn't in it. */
const row = (page: Page, name: string) =>
  page.getByRole('row', {
    name: new RegExp(`(^|\\s)${name.replace(/\./g, '\\.')}\\s`),
  });

let errors: string[];

test.beforeEach(({ page }) => {
  errors = collectErrors(page);
});

test.afterEach(() => {
  expect(errors).toEqual([]);
});

test('File Explorer: a tree grid — levels, places, one tab stop', async ({
  page,
}) => {
  await page.goto(demo('basic'));
  await expect(grid(page)).toBeVisible();
  await expect(rows(page)).toHaveCount(4);
  const src = row(page, 'src');
  await expect(src).toHaveAttribute('aria-level', '1');
  await expect(src).toHaveAttribute('aria-posinset', '1');
  await expect(src).toHaveAttribute('aria-setsize', '4');
  await expect(src).toHaveAttribute('aria-expanded', 'false');
  await expect(row(page, 'package.json')).not.toHaveAttribute('aria-expanded');
  // One row in the tab order; the buttons and the rest out of it.
  await expect(page.locator('tbody [tabindex="0"]')).toHaveCount(1);
  await expect(src.locator('button')).toHaveAttribute('tabindex', '-1');

  await src.focus();
  await press(page, 'ArrowRight');
  await expect(src).toHaveAttribute('aria-expanded', 'true');
  await expect(rows(page)).toHaveCount(7);
  const app = row(page, 'app');
  await expect(app).toHaveAttribute('aria-level', '2');
  await expect(app).toHaveAttribute('aria-setsize', '3');

  await press(page, 'ArrowRight');
  await expect(app).toBeFocused();
  await expect(app).toHaveAttribute('tabindex', '0');
  await expect(src).toHaveAttribute('tabindex', '-1');
  await press(page, 'ArrowDown');
  await expect(row(page, 'main.ts')).toBeFocused();
  await press(page, 'ArrowLeft');
  await expect(src).toBeFocused();
  await press(page, 'ArrowLeft');
  await expect(src).toHaveAttribute('aria-expanded', 'false');
  await expect(rows(page)).toHaveCount(4);
  await press(page, 'End');
  await expect(row(page, 'README.md')).toBeFocused();
  await press(page, 'Home');
  await expect(src).toBeFocused();
  await press(page, 'Enter');
  await expect(src).toHaveAttribute('aria-expanded', 'true');
});

test('File Explorer: the pointer opens a folder', async ({ page }) => {
  await page.goto(demo('basic'));
  await row(page, 'public').locator('button').click();
  await expect(row(page, 'logo.svg')).toBeVisible();
  await expect(row(page, 'public')).toHaveAttribute('aria-expanded', 'true');
});

test('Expand All: every folder, then none', async ({ page }) => {
  await page.goto(demo('expand-all'));
  const toggle = page.getByRole('button', { name: 'Expand all' });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(rows(page)).toHaveCount(11);
  const collapse = page.getByRole('button', { name: 'Collapse all' });
  await expect(collapse).toHaveAttribute('aria-expanded', 'true');
  await collapse.click();
  await expect(rows(page)).toHaveCount(4);
});

test('Selection: Space selects a folder with its files', async ({ page }) => {
  await page.goto(demo('selection'));
  const src = row(page, 'src');
  await expect(grid(page)).toHaveAttribute('aria-multiselectable', 'true');
  await src.focus();
  await press(page, 'ArrowRight');
  await press(page, ' ');
  await expect(src).toHaveAttribute('aria-selected', 'true');
  await expect(row(page, 'main.ts')).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText('6 selected')).toBeVisible();

  await press(page, 'ArrowDown');
  await press(page, ' ');
  await expect(row(page, 'app')).toHaveAttribute('aria-selected', 'false');
  await expect(page.getByText('3 selected')).toBeVisible();
  // Some of its files left: the folder's box half-ticked.
  await expect
    .poll(() =>
      page
        .getByRole('checkbox', { name: 'Select src' })
        .evaluate((box) => (box as HTMLInputElement).indeterminate),
    )
    .toBe(true);
});

test('Filtering: a match inside a folder keeps its folders', async ({
  page,
}) => {
  await page.goto(demo('filter'));
  const filter = page.getByRole('searchbox', { name: 'Filter files' });
  await filter.fill('routes');
  await expect(rows(page)).toHaveCount(3);
  await expect(row(page, 'app-routes.ts')).toBeVisible();
  await filter.fill('nothing like it');
  await expect(page.getByText('No files match.')).toBeVisible();
});

test('RTL: mirrored; ← opens, → closes', async ({ page }) => {
  await page.goto(demo('rtl'));
  const src = row(page, 'src');
  await expect(src).toBeVisible();
  await expectRtl(grid(page, 'الملفات'));
  await src.focus();
  await press(page, 'ArrowLeft');
  await expect(src).toHaveAttribute('aria-expanded', 'true');
  await press(page, 'ArrowRight');
  await expect(src).toHaveAttribute('aria-expanded', 'false');
});

test('Sorting: each folder sorted among itself, the tree kept', async ({
  page,
}) => {
  await page.goto(demo('sorting'));
  await expect(rows(page)).toHaveCount(12);
  const size = page.getByRole('columnheader', { name: 'Size' });
  await expect(size).toHaveAttribute('aria-sort', 'none');
  await size.getByRole('button').click();
  // Numbers: the largest first.
  await expect(size).toHaveAttribute('aria-sort', 'descending');
  await expect
    .poll(() =>
      rows(page).evaluateAll((all) =>
        all.map((r) => r.getAttribute('aria-level')),
      ),
    )
    .toEqual(['1', '2', '2', '1', '2', '2', '3', '3', '3', '2', '1', '1']);
  await expect(rows(page).nth(0)).toContainText('public');
  await expect(rows(page).nth(1)).toContainText('favicon.ico');
  await expect(rows(page).nth(3)).toContainText('src');
  await expect(rows(page).nth(4)).toContainText('styles.css');
  await expect(rows(page).nth(11)).toContainText('package.json');
});

test("a cell's text field keeps its keys: they move its caret, not the row", async ({
  page,
}) => {
  await page.goto(demo('basic'));
  await expect(rows(page)).toHaveCount(4);
  // A field of the app's, in a cell.
  await row(page, 'public')
    .locator('td')
    .nth(1)
    .evaluate((cell) => {
      const field = document.createElement('input');
      field.value = 'abc';
      cell.append(field);
    });
  const field = page.locator('tbody input');
  await field.focus();
  await press(page, 'End');
  await press(page, 'ArrowLeft');
  await expect(field).toBeFocused();
  await expect
    .poll(() => field.evaluate((input: HTMLInputElement) => input.selectionEnd))
    .toBe(2);
});

test('Loaded as a row opens: busy, then its files; asked for once', async ({
  page,
}) => {
  await page.goto(demo('loading'));
  const src = row(page, 'src');
  await expect(rows(page)).toHaveCount(3);
  // A folder says it opens before its files are known.
  await expect(src).toHaveAttribute('aria-expanded', 'false');
  // What the row and the status say on the way, seen as it happens: a slow
  // browser would look too late.
  await src.evaluate((element) => {
    const said: string[] = [];
    (window as unknown as { said: string[] }).said = said;
    const status = document.querySelector('[role="status"]');
    new MutationObserver(() =>
      said.push(`${element.ariaBusy} ${status?.textContent?.trim()}`),
    ).observe(document.body, {
      attributes: true,
      childList: true,
      characterData: true,
      subtree: true,
    });
  });
  await src.focus();
  await press(page, 'ArrowRight');
  await expect(src).toHaveAttribute('aria-expanded', 'true');
  await expect(rows(page)).toHaveCount(5);
  expect(
    await page.evaluate(() => (window as unknown as { said: string[] }).said),
  ).toContain('true Loading src');
  await expect(src).not.toHaveAttribute('aria-busy');
  await expect(page.getByRole('status')).toHaveText('src: 2 loaded');
  // The focus stayed on it, and it is still open: into it.
  await expect(src).toBeFocused();
  await press(page, 'ArrowRight');
  await expect(row(page, 'app')).toBeFocused();
  await press(page, 'ArrowRight');
  await expect(row(page, 'app.ts')).toHaveAttribute('aria-level', '3');
  // Closed and opened again: what is there already, at once.
  await press(page, 'ArrowLeft');
  await expect(row(page, 'app.ts')).toHaveCount(0);
  await press(page, 'ArrowRight');
  await expect(row(page, 'app.ts')).toBeVisible();
  await expect(row(page, 'app')).not.toHaveAttribute('aria-busy');
});

test.describe('Cell by cell', () => {
  const cell = (page: Page, name: string, index: number) =>
    row(page, name).locator('td').nth(index);

  test('→ goes into a row, along it; ← back, out to the row, then up', async ({
    page,
  }) => {
    await page.goto(demo('cells'));
    const src = row(page, 'src');
    await src.focus();
    await press(page, 'ArrowRight');
    await expect(src).toHaveAttribute('aria-expanded', 'true');
    await expect(src).toBeFocused();
    await press(page, 'ArrowRight');
    await expect(cell(page, 'src', 0)).toBeFocused();
    await press(page, 'ArrowRight');
    await expect(cell(page, 'src', 1)).toBeFocused();
    // The same column, a row down and up.
    await press(page, 'ArrowDown');
    await expect(cell(page, 'app', 1)).toBeFocused();
    await press(page, 'ArrowUp');
    await expect(cell(page, 'src', 1)).toBeFocused();
    // The row's ends; the last one is the end.
    await press(page, 'End');
    await expect(cell(page, 'src', 3)).toBeFocused();
    await press(page, 'ArrowRight');
    await expect(cell(page, 'src', 3)).toBeFocused();
    await press(page, 'Home');
    await expect(cell(page, 'src', 0)).toBeFocused();
    await press(page, 'ArrowLeft');
    await expect(src).toBeFocused();
    await press(page, 'ArrowLeft');
    await expect(src).toHaveAttribute('aria-expanded', 'false');
  });

  test('the row and the cell in focus show it', async ({ page }) => {
    await page.goto(demo('cells'));
    const src = row(page, 'src');
    await src.focus();
    await press(page, 'ArrowRight');
    await expect(src).toHaveCSS('outline-style', 'solid');
    await expect(src).toHaveCSS('outline-width', '2px');
    await press(page, 'ArrowRight');
    await expect(cell(page, 'src', 0)).toHaveCSS('outline-style', 'solid');
    await expect(cell(page, 'src', 0)).toHaveCSS('outline-width', '2px');
  });

  test('one tab stop: the cell in focus, or its row', async ({ page }) => {
    await page.goto(demo('cells'));
    const stops = page.locator('tbody [tabindex="0"]');
    await expect(stops).toHaveCount(1);
    await row(page, 'public').focus();
    await press(page, 'ArrowRight');
    await press(page, 'ArrowRight');
    await expect(cell(page, 'public', 0)).toBeFocused();
    await expect(stops).toHaveCount(1);
    await expect(cell(page, 'public', 0)).toHaveAttribute('tabindex', '0');
    // Closed from the pointer, a row above: the stop is still there.
    await row(page, 'src').click();
    await expect(stops).toHaveCount(1);
  });

  test('Enter on a cell goes to its button, Escape back; without one, it opens the row', async ({
    page,
  }) => {
    await page.goto(demo('cells'));
    const src = row(page, 'src');
    await src.focus();
    await press(page, 'ArrowRight');
    await press(page, 'ArrowRight');
    await press(page, 'Enter');
    await expect(src).toHaveAttribute('aria-expanded', 'false');
    await press(page, 'End');
    await press(page, 'Enter');
    const download = page.getByRole('button', { name: 'Download src' });
    await expect(download).toBeFocused();
    await press(page, 'Enter');
    await expect(page.getByRole('status')).toHaveText('Downloaded src');
    await press(page, 'Escape');
    await expect(cell(page, 'src', 3)).toBeFocused();
    // From a button too, the arrows move between cells.
    await press(page, 'Enter');
    await press(page, 'ArrowDown');
    await expect(cell(page, 'public', 3)).toBeFocused();
  });

  test('a row focused in a cell and gone: the tab stop goes back to a row', async ({
    page,
  }) => {
    await page.goto(demo('cells'));
    const src = row(page, 'src');
    await src.focus();
    await press(page, 'ArrowRight');
    await press(page, 'ArrowRight');
    await press(page, 'ArrowDown');
    await expect(cell(page, 'app', 0)).toBeFocused();
    await src.locator('[scDataTableExpand]').click();
    await expect(rows(page)).toHaveCount(4);
    await expect(page.locator('tbody [tabindex="0"]')).toHaveCount(1);
  });
});
