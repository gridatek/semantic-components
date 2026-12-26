import { collectErrors } from '../../interaction';
import { box } from '../../looks';
import { expectNoHorizontalScroll } from '../../mobile';
import { expectInlineOrder, expectRtl } from '../../rtl';
import { expect, test } from '../../test';

const demo = (name: string) => `/demos/badge/${name}-badge-demo`;

let errors: string[];

test.beforeEach(({ page }) => {
  errors = collectErrors(page);
});

test.afterEach(() => {
  expect(errors).toEqual([]);
});

test('Variants: each its own look', async ({ page }) => {
  await page.goto(demo('variants'));
  const badges = page.locator('[scBadge]');
  await expect(badges).toHaveText([
    'Default',
    'Secondary',
    'Destructive',
    'Success',
    'Warning',
    'Outline',
    'Ghost',
  ]);
  // Polled: under load (WebKit on CI) the looks were read before the styles
  // had landed — three alike.
  await expect
    .poll(async () => {
      const looks = await badges.evaluateAll((all) =>
        all.map((badge) => {
          const style = getComputedStyle(badge);
          return `${style.backgroundColor} ${style.color} ${style.borderColor}`;
        }),
      );
      return new Set(looks).size;
    })
    .toBe(7);
});

test('With Icon: less padding on the icon’s side', async ({ page }) => {
  await page.goto(demo('icon'));
  const verified = page.locator('[scBadge]', { hasText: 'Verified' });
  // Polled: under load the padding was read before the styles had landed.
  await expect
    .poll(() =>
      verified.evaluate((el) => {
        const style = getComputedStyle(el);
        return (
          parseFloat(style.paddingInlineEnd) -
          parseFloat(style.paddingInlineStart)
        );
      }),
    )
    .toBeGreaterThan(0);
});

test('With Spinner: the spinner a named status, turning', async ({ page }) => {
  await page.goto(demo('spinner'));
  // Icons are aria-hidden: the spinner by its attribute (as the Button spec).
  const spinners = page.locator('svg[role=status]');
  await expect(spinners).toHaveCount(2);
  await expect(spinners.first()).toHaveAttribute('aria-label', 'Loading');
  await expect(spinners.first()).not.toHaveCSS('animation-name', 'none');
});

test('Link: a link, followed', async ({ page }) => {
  await page.goto(demo('link'));
  await page.getByRole('link', { name: 'Open Link' }).click();
  await expect(page).toHaveURL(/\/docs\/components\/button$/);
});

test('Custom Colors: your classes over the style’s', async ({ page }) => {
  await page.goto(demo('colors'));
  const blue = page.locator('[scBadge]', { hasText: 'Blue' });
  await expect(blue).toHaveClass(/bg-blue-50/);
  await expect(blue).not.toHaveClass(/(^|s)bg-primary(s|$)/);
});

test('RTL: from the right, the icon at the start', async ({ page }) => {
  await page.goto(demo('rtl'));
  const badges = page.locator('[scBadge]');
  await expectRtl(badges.first());
  await expectInlineOrder([badges.first(), badges.nth(1), badges.nth(2)]);
  // The icon at the start: in the badge's right half.
  const verified = badges.nth(1);
  const [b, i] = [await box(verified), await box(verified.locator('svg'))];
  expect(i.x).toBeGreaterThan(b.x + b.width / 2);
});

test('On a phone: the demos fit @mobile', async ({ page }) => {
  for (const name of ['variants', 'icon', 'spinner', 'link', 'colors', 'rtl']) {
    await page.goto(demo(name));
    await expectNoHorizontalScroll(page);
  }
});
