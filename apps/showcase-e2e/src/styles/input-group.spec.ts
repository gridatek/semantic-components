import AxeBuilder from '@axe-core/playwright';
import { twMerge } from 'cn';
import { expect, test } from '../test';
import { currentStyle, styleName } from './style';

test.describe('Input Group in its style', () => {
  test(`the group has its style's classes`, async ({ page }) => {
    const styles = currentStyle();
    const style = styleName();
    await page.goto('/demos/input-group/input-group-usage-demo');
    const target = page.locator('[data-slot=input-group]');
    const classes = twMerge(styles.inputGroup).split(/\s+/).filter(Boolean);
    // Read until it has them all: the first render may not have them yet.
    await expect
      .poll(async () => {
        const have = new Set(
          ((await target.getAttribute('class')) ?? '').split(/\s+/),
        );
        return classes.filter((c) => !have.has(c));
      }, `${style} classes missing`)
      .toEqual([]);
  });

  test('disabled, its control dims, not the words beside it', async ({
    page,
  }) => {
    await page.goto('/demos/spinner/input-group-spinner-demo');
    const group = page
      .locator('[scInputGroup]')
      .filter({ hasText: 'Validating...' });
    const control = group.locator('[data-slot=control]');
    await control.evaluate((el: HTMLTextAreaElement) => (el.disabled = true));
    await expect(control).toHaveCSS('opacity', '0.5');
    await expect(group).toHaveCSS('opacity', '1');
    // Their contrast: 4.5:1.
    const { violations, passes } = await new AxeBuilder({ page })
      .include('[scInputGroupAddon][data-side=bottom]')
      .withRules(['color-contrast'])
      .analyze();
    expect(violations).toEqual([]);
    expect(passes).toHaveLength(1);
  });
});
