import { expect, test } from '../../test';

/**
 * A control named by its field's label (`aria-labelledby`): by every label of
 * the field, whatever their ids — here one of yours, then the field's.
 */
const controls = {
  'select-trigger': 'First Second',
  'combobox-trigger': 'First Second Pick',
  'file-input-trigger': 'First Second Browse',
  'date-input': 'First Second',
  'date-range-input': 'First Second',
  'otp-input': 'First Second',
  'range-slider': 'First Second',
  listbox: 'First Second',
  'segmented-control': 'First Second',
  'token-input-editor': 'First Second',
  'color-picker': 'First Second',
};

for (const [slot, name] of Object.entries(controls))
  test(`${slot}: named by both labels of its field`, async ({ page }) => {
    await page.goto('/demos/label/two-labels-label-demo');
    const control = page.locator(
      `[data-slot="field"] > [data-slot="${slot}"], [data-slot="field"] > :not([data-slot="date-range-input"]) [data-slot="${slot}"]`,
    );
    await expect(control).toHaveCount(1);
    await expect(control).toHaveAccessibleName(name);
  });
