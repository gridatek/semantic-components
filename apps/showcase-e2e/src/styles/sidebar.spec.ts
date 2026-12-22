import { twMerge } from 'cn';
import { openStill } from '../looks';
import { expect, test } from '../test';
import { currentStyle, styleName } from './style';

test.describe('Sidebar in its style', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`the expanded ghost trigger shows a background only on hover in ${colorScheme} mode`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await openStill(page, '/demos/sidebar/sidebar-usage-demo');
      await expect(page.locator('html.dark')).toBeAttached({
        attached: colorScheme === 'dark',
      });
      const trigger = page.getByRole('button', {
        name: 'Sidebar',
        exact: true,
      });
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await expect(trigger).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await trigger.hover();
      await expect(trigger).not.toHaveCSS(
        'background-color',
        'rgba(0, 0, 0, 0)',
      );
    });
  }

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`the outline trigger looks the same open and closed in ${colorScheme} mode`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await openStill(page, '/demos/sidebar/floating-sidebar-demo');
      await expect(page.locator('html.dark')).toBeAttached({
        attached: colorScheme === 'dark',
      });
      const trigger = page.getByRole('button', {
        name: 'Sidebar',
        exact: true,
      });
      const toggle = async (expanded: boolean) => {
        await trigger.click();
        await expect(trigger).toHaveAttribute(
          'aria-expanded',
          String(expanded),
        );
        // At rest: the pointer off it.
        await page.mouse.move(0, 0);
        await expect
          .poll(() => trigger.evaluate((el) => el.matches(':hover')))
          .toBe(false);
      };
      await expect(trigger).toHaveAttribute('aria-expanded', 'true');
      await toggle(false);
      const closed = await trigger.evaluate(
        (el) => getComputedStyle(el).backgroundColor,
      );
      await toggle(true);
      await expect(trigger).toHaveCSS('background-color', closed);
    });
  }

  test(`the sidebar's parts have their style's classes`, async ({ page }) => {
    const styles = currentStyle();
    const style = styleName();
    await page.goto('/demos/sidebar/sidebar-usage-demo');
    for (const [target, wanted, what] of [
      [
        page.locator('[data-slot=sidebar-inner]'),
        styles.sidebar.inner,
        'inner',
      ],
      [
        page.locator('[data-slot=sidebar-header]'),
        styles.sidebar.header,
        'header',
      ],
      [
        page.locator('[data-slot=sidebar-content]'),
        styles.sidebar.content,
        'content',
      ],
      [
        page.locator('[data-slot=sidebar-group-label]'),
        styles.sidebar.groupLabel,
        'group label',
      ],
      [
        page.locator('[data-slot=sidebar-menu]').nth(1),
        styles.sidebar.menu,
        'menu',
      ],
      [
        page.getByRole('link', { name: 'Inbox' }),
        styles.sidebar.menuButton({}),
        'menu button',
      ],
      [
        page.locator('[data-slot=sidebar-inset]'),
        styles.sidebar.inset,
        'inset',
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
});
