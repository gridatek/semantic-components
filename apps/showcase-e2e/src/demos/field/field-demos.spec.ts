import { collectErrors, press } from '../../interaction';
import { box } from '../../looks';
import { expect, test } from '../../test';

const demo = (name: string) => `/demos/field/${name}-field-demo`;

let errors: string[];

test.beforeEach(({ page }) => {
  errors = collectErrors(page);
});

test.afterEach(() => {
  expect(errors).toEqual([]);
});

test('Usage: each control named by its label; the selects’ labels in line with the input’s', async ({
  page,
}) => {
  await page.goto('/demos/field/field-usage-demo');
  await expect(
    page.getByRole('textbox', { name: 'Name on Card' }),
  ).toBeVisible();
  await expect(
    page.getByRole('textbox', { name: 'Card Number' }),
  ).toHaveAccessibleDescription('Enter your 16-digit card number');
  // Nothing picked yet: the placeholders.
  await expect(page.getByRole('combobox', { name: 'Month' })).toHaveText('MM');
  await expect(page.getByRole('combobox', { name: 'Year' })).toHaveText('YYYY');
  await expect(
    page.getByRole('checkbox', { name: 'Same as shipping address' }),
  ).toBeChecked();
  const [month, cvv] = [
    await box(page.getByText('Month', { exact: true })),
    await box(page.getByText('CVV', { exact: true })),
  ];
  expect(Math.abs(month.y - cvv.y)).toBeLessThan(2);
});

test('Fieldset: named by its legend', async ({ page }) => {
  await page.goto(demo('fieldset'));
  await expect(
    page.getByRole('group', { name: 'Address Information' }),
  ).toBeVisible();
});

test('Radio: one picked, the arrows move it', async ({ page }) => {
  await page.goto(demo('radio'));
  const monthly = page.getByRole('radio', { name: 'Monthly ($9.99/month)' });
  await expect(monthly).toBeChecked();
  await monthly.focus();
  await press(page, 'ArrowDown');
  await expect(
    page.getByRole('radio', { name: 'Yearly ($99.99/year)' }),
  ).toBeChecked();
});

test('Choice card: a press on the card picks its radio', async ({ page }) => {
  await page.goto(demo('choice-card'));
  await page.getByText('Virtual Machine').click();
  await expect(
    page.getByRole('radio', { name: /Virtual Machine/ }),
  ).toBeChecked();
});

test('Switch: the whole row toggles it', async ({ page }) => {
  await page.goto(demo('switch'));
  const sw = page.getByRole('switch', { name: 'Multi-factor authentication' });
  await page.getByText('Multi-factor authentication').click();
  await expect(sw).toBeChecked();
});

test('Slider: its value in the description', async ({ page }) => {
  await page.goto(demo('slider'));
  await page.getByRole('slider', { name: 'Price limit' }).focus();
  await press(page, 'End');
  await expect(page.locator('[scFieldDescription]')).toContainText('1000');
});

test('Responsive: stacked when narrow, side by side when wide', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(demo('responsive'));
  const field = page.locator('[scField]').first();
  await expect(field).toHaveCSS('flex-direction', 'column');
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(field).toHaveCSS('flex-direction', 'row');
});

test('RTL: the placeholders, then the months as written (01 … 12), the picked one in the trigger', async ({
  page,
}) => {
  await page.goto(demo('rtl'));
  const month = page.getByRole('combobox', { name: 'الشهر' });
  await expect(month).toHaveText('الشهر');
  await expect(page.getByRole('combobox', { name: 'السنة' })).toHaveText(
    'السنة',
  );
  await month.click();
  const options = page.getByRole('option');
  await expect(options).toHaveCount(12);
  await expect(options.first()).toHaveText('01');
  await expect(options.last()).toHaveText('12');
  await page.getByRole('option', { name: '03' }).click();
  await expect(month).toHaveText('03');
});

test('Conditional control: a control in a block has its label and its errors, no error in the console', async ({
  page,
}) => {
  await page.goto(demo('conditional'));
  const country = page.getByRole('combobox', { name: 'Country' });
  const state = page.getByRole('combobox', { name: 'State or region' });
  await expect(state).toBeVisible();
  await expect(state).toHaveAccessibleDescription('');
  await state.focus();
  await country.focus();
  await expect(state).toHaveAccessibleDescription(
    'Enter your state or region.',
  );

  // Another control in its place: the same label, errors of its own.
  await country.selectOption('Morocco');
  const region = page.getByRole('textbox', { name: 'State or region' });
  await expect(region).toBeVisible();
  await expect(state).toHaveCount(0);
  await expect(region).toHaveAccessibleDescription('');
  await region.focus();
  await country.focus();
  await expect(region).toHaveAccessibleDescription(
    'Enter your state or region.',
  );
  await region.fill('Souss-Massa');
  await expect(region).toHaveAccessibleDescription('');
});
