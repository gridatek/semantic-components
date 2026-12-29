import { twMerge } from 'cn';
import { expect, test } from '../test';
import { currentStyle, styleName } from './style';

test.describe('Switch in its style', () => {
  test(`a switch has its style's classes`, async ({ page }) => {
    const styles = currentStyle();
    const style = styleName();
    await page.goto('/demos/switch/placement-switch-demo');
    for (const [target, wanted, what] of [
      [
        page.locator('input[scSwitch]').first(),
        `${styles.switch.track} ${styles.switch.thumb}`,
        'switch',
      ],
    ] as const) {
      const classes = twMerge(wanted).split(/\s+/).filter(Boolean);
      // Read until it has them all: the first render may not have them yet.
      await expect
        .poll(async () => {
          const have = new Set(
            ((await target.getAttribute('class')) ?? '').split(/\s+/),
          );
          return classes.filter((c) => !have.has(c));
        }, `${style} ${what} classes missing`)
        .toEqual([]);
    }
  });

  test('the thumb is centred: no part of a pixel left over for one side', async ({
    page,
  }) => {
    await page.goto('/demos/switch/sizes-switch-demo');
    const switches = page.locator('input[scSwitch]');
    await expect(switches).toHaveCount(2);
    for (const one of await switches.all()) {
      // What the track leaves the thumb: under half a pixel, or the same
      // whole pixels on each side.
      await expect
        .poll(() =>
          one.evaluate((track) => {
            const { height, borderTopWidth } = getComputedStyle(track);
            const thumb = getComputedStyle(track, '::before').height;
            const room =
              parseFloat(height) -
              2 * parseFloat(borderTopWidth) -
              parseFloat(thumb);
            return room % 2;
          }),
        )
        .toBeLessThan(0.5);
    }
  });
});
