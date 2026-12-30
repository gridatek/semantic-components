import { type Page, expect, test } from '../../test';

/**
 * A label's `for` written by hand, at its field's `id` or at its control's
 * own: the same as without.
 */
test.beforeEach(({ page }) => page.goto('/demos/label/own-for-label-demo'));

/** The control or a part of it. */
const focused = (page: Page, control: string) =>
  page.locator(`${control}:focus-within`);

test('An input: the field’s id is the input’s, alone', async ({ page }) => {
  const input = page.getByRole('textbox', { name: 'Email', exact: true });
  await expect(input).toHaveAttribute('id', 'email');
  await expect(page.locator('#email')).toHaveCount(1);
  await page.getByText('Email', { exact: true }).click();
  await expect(input).toBeFocused();
});

test('An app’s own field provider supports labels and focus', async ({
  page,
}) => {
  const date = page.locator('#custom-date');
  await expect(date).toHaveAccessibleName('Renewal');
  await page.getByText('Renewal', { exact: true }).click();
  await expect(date.getByRole('spinbutton').first()).toBeFocused();
});

test('A range with its own start id uses it for both labels', async ({
  page,
}) => {
  const range = page.locator('#booking');
  const first = range.getByRole('spinbutton').first();
  await expect(first).toHaveAttribute('id', 'start-first');
  await expect(range).toHaveAccessibleName('Booking Dates');
  for (const text of ['Booking', 'Dates']) {
    const label = page.getByText(text, { exact: true });
    await expect(label).toHaveAttribute('for', 'start-first');
    await label.click();
    await expect(first).toBeFocused();
    await first.blur();
  }
});

test('A range label reaches the start inside a child component', async ({
  page,
}) => {
  const range = page.locator('#trip');
  const label = page.getByText('Trip', { exact: true });
  const first = range.getByRole('spinbutton').first();
  await expect(range).toHaveAccessibleName('Trip');
  await expect(first).toHaveAttribute('id', 'trip-first');
  await expect(label).toHaveAttribute('for', 'trip-first');
  await label.click();
  await expect(first).toBeFocused();
});

for (const [slot, label, name] of [
  ['select-trigger', 'Fruit', 'Fruit'],
  ['combobox-trigger', 'City', 'City Pick'],
])
  test(`${slot}: named by the label, focused by a click on it, not opened`, async ({
    page,
  }) => {
    const trigger = page.locator(`[data-slot="${slot}"]`);
    await expect(trigger).toHaveAccessibleName(name);
    await page.getByText(label, { exact: true }).click();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

test('file-input-trigger: named by the label and its text', async ({
  page,
}) => {
  await expect(
    page.locator('[data-slot="file-input-trigger"]'),
  ).toHaveAccessibleName('Proof Browse');
});

for (const [slot, label] of [
  ['otp-input', 'Code'],
  ['range-slider', 'Price'],
  ['date-input', 'Birthday'],
  ['date-range-input', 'Stay'],
  ['listbox', 'Size'],
  ['segmented-control', 'Plan'],
  ['token-input-editor', 'Tags'],
  ['color-picker', 'Brand'],
])
  test(`${slot}: named by the label, focused by a click on it`, async ({
    page,
  }) => {
    const control = `[data-slot="${slot}"]`;
    // The first with that label: at the field's id.
    const field = page
      .locator('[data-slot="field"]')
      .filter({ has: page.getByText(label, { exact: true }) })
      .first();
    await expect(field.locator(control).first()).toHaveAccessibleName(label);
    await field.getByText(label, { exact: true }).click();
    await expect(focused(page, control)).toHaveCount(1);
  });

for (const [id, label] of [
  ['own-date', 'Birthday'],
  ['own-range', 'Stay'],
  ['own-listbox', 'Size'],
  ['own-segmented', 'Plan'],
  ['own-token', 'Tags'],
])
  test(`#${id}: named by the label at its own id, focused by a click on it`, async ({
    page,
  }) => {
    await expect(page.locator(`#${id}`)).toHaveAccessibleName(label);
    await page.locator(`[data-slot="label"][for="${id}"]`).click();
    await expect(focused(page, `#${id}`)).toHaveCount(1);
  });
