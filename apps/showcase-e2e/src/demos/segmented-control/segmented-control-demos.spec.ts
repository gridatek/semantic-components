import { collectErrors, focus, press } from '../../interaction';
import { box } from '../../looks';
import { type Page, expect, test } from '../../test';

const demo = (name: string) => `/demos/segmented-control/${name}-demo`;
const radio = (page: Page, name: string) =>
  page.getByRole('radio', { name, exact: true });
const indicator = (page: Page) =>
  page.locator('[data-slot=segmented-control-indicator]').first();
const picked = (page: Page) => page.getByTestId('picked');

/** The indicator's box against an item's (laid out, not animated). */
const over = (page: Page, name: string) =>
  expect
    .poll(async () => {
      const item = await radio(page, name).boundingBox();
      const box = await indicator(page).boundingBox();
      return (
        Math.abs((item?.x ?? 0) - (box?.x ?? 0)) < 1 &&
        Math.abs((item?.width ?? 0) - (box?.width ?? 0)) < 1
      );
    })
    .toBe(true);

async function open(page: Page, name: string) {
  await page.goto(demo(name));
  await expect(page.getByRole('radio').first()).toBeVisible();
}

let errors: string[];

test.beforeEach(({ page }) => {
  errors = collectErrors(page);
});

test.afterEach(() => {
  expect(errors).toEqual([]);
});

test.describe('Usage', () => {
  test.beforeEach(({ page }) => open(page, 'segmented-control-usage'));

  test('a radio group named by its field; the indicator on the checked', async ({
    page,
  }) => {
    await expect(page.getByRole('radiogroup', { name: 'View' })).toBeVisible();
    await expect(radio(page, 'List')).toHaveAttribute('aria-checked', 'true');
    await expect(indicator(page)).toHaveAttribute(
      'data-activation-direction',
      'none',
    );
    await over(page, 'List');
  });

  test('its label: a div — no native element to tie to: a `for` at a button would rename it, a <label> without one is orphaned (WAVE) — with the same `for`, naming the group; a click on it focuses the checked item', async ({
    page,
  }) => {
    const group = page.getByRole('radiogroup', { name: 'View' });
    const label = page.locator('[scLabel]', { hasText: 'View' });
    await expect(label).toHaveJSProperty('tagName', 'DIV');
    await expect(label).toHaveAttribute(
      'for',
      (await group.getAttribute('id')) ?? '',
    );
    expect(
      await page
        .locator('label')
        .evaluateAll(
          (labels) =>
            (labels as HTMLLabelElement[]).filter((l) => !l.control).length,
        ),
    ).toBe(0);
    await label.click();
    await expect(radio(page, 'List')).toBeFocused();
  });

  test('one Tab stop; the arrows move and check, both ways, wrapping', async ({
    page,
  }) => {
    await page.keyboard.press('Tab');
    await expect(radio(page, 'List')).toBeFocused();
    await press(page, 'ArrowRight');
    await expect(radio(page, 'Grid')).toBeFocused();
    await expect(picked(page)).toHaveText('grid');
    await press(page, 'ArrowDown');
    await expect(picked(page)).toHaveText('board');
    await press(page, 'ArrowRight');
    await expect(picked(page)).toHaveText('list');
    await press(page, 'End');
    await expect(picked(page)).toHaveText('board');
    await expect(indicator(page)).toHaveAttribute(
      'data-activation-direction',
      'right',
    );
    await over(page, 'Board');
    await expect(radio(page, 'Grid')).toHaveAttribute('tabindex', '-1');
  });

  for (const scale of [1, 0.8]) {
    test(`the indicator matches fractional item edges at scale ${scale}`, async ({
      page,
    }) => {
      await page.addStyleTag({
        content: `
        [scField] { transform: scale(${scale}); }
        [scSegmentedControl] { border: 1px solid; }
        [scSegmentedControlItem] { flex: 0 0 66.375px; }
        [scSegmentedControlIndicator] { transition: none !important; }
      `,
      });
      const grid = radio(page, 'Grid');
      await grid.click();
      await expect(grid).toHaveAttribute('aria-checked', 'true');
      await expect(indicator(page)).toBeVisible();
      await expect
        .poll(async () => {
          const item = await box(grid);
          const mark = await box(indicator(page));
          return Math.max(
            ...(['x', 'y', 'width', 'height'] as const).map((key) =>
              Math.abs(item[key] - mark[key]),
            ),
          );
        })
        .toBeLessThan(0.05);
    });
  }

  test('scaled, measured again with no item moved: no direction', async ({
    page,
  }) => {
    // Before the app draws it: its first measure is in this layout.
    await page.addInitScript(() => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(`
        [scField] { transform: scale(0.8); }
        [scSegmentedControl] { width: 300px; justify-content: flex-start !important; }
        [scSegmentedControlItem] { flex: 0 0 66.39px !important; }
      `);
      document.adoptedStyleSheets = [sheet];
    });
    await page.reload();
    const mark = indicator(page);
    await expect(mark).toBeVisible();
    await expect(mark).toHaveAttribute('data-activation-direction', 'none');
    // A frame asked for each time: headless WebKit may draw none for a width
    // set by a script, and measures nothing again until it does.
    const right = () =>
      mark.evaluate(async (el) => {
        await new Promise((resolve) => requestAnimationFrame(resolve));
        return Math.round(
          parseFloat(
            el.style.getPropertyValue('--sc-segmented-control-indicator-right'),
          ),
        );
      });
    const start = await right();
    for (const extra of [1, 2, 3, 4]) {
      await page.locator('[scSegmentedControl]').evaluate((el, width) => {
        el.style.width = `${width}px`;
      }, 300 + extra);
      // Measured again, with the next frame (seconds away in WebKit under
      // load): the control is wider on its right.
      await expect.poll(right, { timeout: 30_000 }).toBe(start + extra);
      await expect(mark).toHaveAttribute('data-activation-direction', 'none');
    }
  });

  test('a click checks; the indicator slides to it', async ({ page }) => {
    await radio(page, 'Grid').click();
    await expect(picked(page)).toHaveText('grid');
    await over(page, 'Grid');
  });
});

test('Icons: items named by their sr-only text', async ({ page }) => {
  await open(page, 'icons-segmented-control');
  await expect(
    page.getByRole('radiogroup', { name: 'Text alignment' }),
  ).toBeVisible();
  await radio(page, 'Center').click();
  await expect(radio(page, 'Center')).toHaveAttribute('aria-checked', 'true');
});

test('Vertical: stacked, the arrows still move both ways', async ({ page }) => {
  await open(page, 'vertical-segmented-control');
  await expect(page.getByRole('radiogroup')).toHaveAttribute(
    'aria-orientation',
    'vertical',
  );
  await focus(radio(page, 'Middle'));
  await press(page, 'ArrowDown');
  await expect(picked(page)).toHaveText('bottom');
  await press(page, 'ArrowLeft');
  await expect(picked(page)).toHaveText('middle');
});

test('Disabled: the whole control, or one item skipped', async ({ page }) => {
  await open(page, 'disabled-segmented-control');
  await expect(radio(page, 'Light')).toBeDisabled();
  await expect(radio(page, 'Lifetime')).toBeDisabled();
  await radio(page, 'Yearly').click();
  await press(page, 'ArrowRight');
  await expect(radio(page, 'Monthly')).toHaveAttribute('aria-checked', 'true');
});

test('Read-only: the arrows move focus, nothing checked', async ({ page }) => {
  await open(page, 'read-only-segmented-control');
  await focus(radio(page, 'Pro'));
  await press(page, 'ArrowRight');
  await expect(radio(page, 'Team')).toBeFocused();
  await expect(picked(page)).toHaveText('pro');
  await radio(page, 'Free').click();
  await expect(picked(page)).toHaveText('pro');
});

test('Read-only: described by the text under it (aria-describedby)', async ({
  page,
}) => {
  await open(page, 'read-only-segmented-control');
  await expect(
    page.getByRole('radiogroup', { name: 'Plan' }),
  ).toHaveAccessibleDescription('Only an admin can change it.');
});

test('Form: required; nothing checked, no indicator', async ({ page }) => {
  await open(page, 'form-segmented-control');
  await expect(indicator(page)).toBeHidden();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('alert')).toHaveText('Choose a density.');
  await page.keyboard.press('Shift+Tab');
  await radio(page, 'Spacious').click();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved: spacious.');
});

test('RTL: ← moves on, the indicator follows', async ({ page }) => {
  await open(page, 'rtl-segmented-control');
  await focus(radio(page, 'قائمة'));
  await press(page, 'ArrowLeft');
  await expect(radio(page, 'شبكة')).toHaveAttribute('aria-checked', 'true');
  await over(page, 'شبكة');
});
