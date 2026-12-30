import { type Page, expect, test } from '../../test';

/**
 * What an app binds itself on a date picker's trigger in a field — `[attr.x]`,
 * which changes — and on its label: yours first, else the field's, and no id
 * twice nor one that isn't there.
 */
const demo = '/demos/date-picker/bindings-date-picker-demo';
const trigger = (page: Page) =>
  page.locator('[data-slot="date-picker-trigger"]');

const open = (page: Page, bindings: object = {}) =>
  page.goto(`${demo}?bindings=${encodeURIComponent(JSON.stringify(bindings))}`);
const bind = (page: Page, bindings: object) =>
  page.getByLabel('Bindings').fill(JSON.stringify(bindings));

/** Ids given twice, and `for`, `aria-labelledby` or `aria-describedby` at none. */
const wrongIds = (page: Page) =>
  page.locator('[data-slot="field"]').evaluate((field) => {
    const all = [...field.querySelectorAll('*'), field];
    const ids = all.map((element) => element.id).filter(Boolean);
    const used = all.flatMap((element) =>
      ['for', 'aria-labelledby', 'aria-describedby'].flatMap((name) =>
        (element.getAttribute(name) ?? '').split(' ').filter(Boolean),
      ),
    );
    return [
      ...ids.filter((id, index) => ids.indexOf(id) !== index),
      ...used.filter((id) => !document.getElementById(id)),
    ];
  });

test('Nothing bound: the field’s, its own id on its control alone', async ({
  page,
}) => {
  await open(page);
  await expect(trigger(page)).toHaveAccessibleName('Arrival Tomorrow');
  await expect(trigger(page)).toHaveAccessibleDescription('Your first night.');
  await expect(trigger(page)).toHaveAttribute('id', 'arrival');
  await expect(page.locator('[data-slot="field"]')).not.toHaveAttribute('id');
  await expect.poll(() => wrongIds(page)).toEqual([]);
});

test('Your id, changed then removed: the label follows', async ({ page }) => {
  await open(page, { id: 'one' });
  const label = page.getByText('Arrival', { exact: true });
  for (const id of ['one', 'two', undefined, 'three']) {
    await bind(page, { id });
    await expect(trigger(page)).toHaveAttribute('id', id ?? 'arrival');
    await expect(label).toHaveAttribute('for', id ?? 'arrival');
    await expect(trigger(page)).toHaveAccessibleName('Arrival Tomorrow');
    await expect.poll(() => wrongIds(page)).toEqual([]);
  }
});

test('The trigger follows the label’s [attr.id] as it changes and clears', async ({
  page,
}) => {
  const target = { id: 'check-in', for: 'check-in' };
  await open(page, { ...target, labelId: 'original' });
  const label = page.getByText('Arrival', { exact: true });
  for (const labelId of ['original', 'changed', undefined, 'restored']) {
    await bind(page, { ...target, labelId });
    await expect(label).toHaveAttribute('id', labelId ?? /^sc-label-/);
    await expect(trigger(page)).toHaveAccessibleName('Arrival Tomorrow');
    await expect.poll(() => wrongIds(page)).toEqual([]);
  }
});

test('Your name and description, equal to the field’s: still yours when the field’s change', async ({
  page,
}) => {
  await open(page);
  await expect(trigger(page)).toHaveAccessibleDescription('Your first night.');
  await expect(trigger(page)).toHaveAccessibleName('Arrival Tomorrow');
  const labelledBy = await trigger(page).getAttribute('aria-labelledby');
  await bind(page, { describedBy: 'hint', labelledBy });
  await bind(page, {
    describedBy: 'hint',
    labelledBy,
    more: true,
    secondFor: 'arrival',
  });
  await expect(page.getByText('From 3 pm.')).toBeVisible();
  await expect(trigger(page)).toHaveAccessibleDescription('Your first night.');
  await expect(trigger(page)).toHaveAccessibleName('Arrival Tomorrow');
  // Gone: the field's again.
  await bind(page, { more: true });
  await expect(trigger(page)).toHaveAccessibleDescription(
    'Your first night. From 3 pm.',
  );
  await expect(trigger(page)).toHaveAccessibleName('Arrival Tomorrow');
});

test('Your aria-label: the name, alone; then the field’s again', async ({
  page,
}) => {
  await open(page, { label: 'Arrival date' });
  await expect(trigger(page)).toHaveAccessibleName('Arrival date');
  await bind(page, {});
  await expect(trigger(page)).toHaveAccessibleName('Arrival Tomorrow');
});

test('Labels tied by you, one or two: each read once, then the date', async ({
  page,
}) => {
  await open(page, { id: 'one', for: 'one' });
  await expect(trigger(page)).toHaveAccessibleName('Arrival Tomorrow');
  await expect.poll(() => wrongIds(page)).toEqual([]);
  await bind(page, { id: 'one', for: 'one', secondFor: 'one' });
  await expect(trigger(page)).toHaveAccessibleName('Arrival Date Tomorrow');
  await expect.poll(() => wrongIds(page)).toEqual([]);
  // The second is another's: not the trigger's.
  await bind(page, { id: 'one', for: 'one', secondFor: 'hint' });
  await expect(trigger(page)).toHaveAccessibleName('Arrival Tomorrow');
});

test('Your id made of the field’s: never its label’s too', async ({ page }) => {
  await open(page, { id: 'arrival-label' });
  await expect(trigger(page)).toHaveAttribute('id', 'arrival-label');
  await expect(trigger(page)).toHaveAccessibleName('Arrival Tomorrow');
  await expect.poll(() => wrongIds(page)).toEqual([]);
  // A typed input is the field's control: the trigger keeps your id.
  await bind(page, { id: 'arrival-label', typed: true });
  await expect(page.locator('[data-slot="date-input"]')).toHaveAccessibleName(
    'Arrival',
  );
  await expect(trigger(page)).toHaveAttribute('id', 'arrival-label');
  await expect.poll(() => wrongIds(page)).toEqual([]);
});

test('Empty: as if not bound', async ({ page }) => {
  await open(page, { id: '', labelledBy: '', describedBy: '', label: '' });
  for (const id of ['', 'one', '']) {
    await bind(page, { id, labelledBy: '', describedBy: '', label: '' });
    await expect(trigger(page)).toHaveAttribute('id', id || 'arrival');
    await expect(trigger(page)).toHaveAccessibleName('Arrival Tomorrow');
    await expect(trigger(page)).toHaveAccessibleDescription(
      'Your first night.',
    );
    await expect.poll(() => wrongIds(page)).toEqual([]);
  }
});

test('A typed input, two labels: named by both', async ({ page }) => {
  await open(page, { typed: true, secondFor: 'arrival-first' });
  await expect(page.locator('[data-slot="date-input"]')).toHaveAccessibleName(
    'Arrival Date',
  );
  await expect.poll(() => wrongIds(page)).toEqual([]);
});

test('A typed input that comes and goes: the field’s control while it is there', async ({
  page,
}) => {
  await open(page, { typed: true });
  const input = page
    .getByRole('group', { name: 'Arrival', exact: true })
    .last();
  for (const typed of [true, false, true]) {
    await bind(page, { typed });
    await expect(trigger(page)).toHaveAccessibleName(
      typed ? 'Tomorrow' : 'Arrival Tomorrow',
    );
    await expect.poll(() => wrongIds(page)).toEqual([]);
  }
  await page.getByText('Arrival', { exact: true }).click();
  await expect(input.getByRole('spinbutton').first()).toBeFocused();
});

test('The server’s HTML: the label at your id, before the page starts', async ({
  request,
}) => {
  test.skip(!process.env['SSR'], 'Rendered on the server only.');
  const bindings = encodeURIComponent(
    JSON.stringify({ id: 'one', labelId: 'arrival-name' }),
  );
  const html = await (await request.get(`${demo}?bindings=${bindings}`)).text();
  expect(html).toMatch(/<label[^>]* for="one"/);
  expect(html).toMatch(/<button[^>]* id="one"/);
  expect(html).toMatch(/<label[^>]* id="arrival-name"/);
  expect(html).toMatch(/<button[^>]* aria-labelledby="arrival-name one"/);
});
