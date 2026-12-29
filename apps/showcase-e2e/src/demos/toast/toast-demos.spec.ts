import { openStill } from '../../looks';
import { type Locator, type Page, expect, test } from '../../test';

const toasts = (page: Page) => page.locator('[data-slot="toast"]');

/** Waits for a toast to finish moving: its animations, then its transitions. */
const settled = (toast: Locator) =>
  toast.evaluate(async (el) => {
    while (el.getAnimations().length) {
      await Promise.allSettled(
        el.getAnimations().map((animation) => animation.finished),
      );
    }
  });

/** How far it is from each of the window's edges. */
const distances = (toast: Locator) =>
  toast.evaluate((el) => {
    const { top, bottom, left, right } = el.getBoundingClientRect();
    return {
      top: Math.round(top),
      bottom: Math.round(innerHeight - bottom),
      left: Math.round(left),
      right: Math.round(document.documentElement.clientWidth - right),
    };
  });

test.describe('Toast', () => {
  test('a toast is written by the app template, and closes', async ({
    page,
  }) => {
    await page.goto('/demos/toast/toast-usage-demo');
    await page.getByRole('button', { name: 'Show Toast' }).click();
    const toast = toasts(page).first();
    await expect(toast).toContainText('Event created');
    await expect(toast).toContainText('Sunday, December 3 at 9:00 AM');
    // The stack is the one live region: each toast is announced in it.
    const region = page.getByRole('region', { name: 'Notifications, F6' });
    await expect(region).toHaveAttribute('aria-live', 'polite');
    await expect(region).toContainText('Event created');

    // Its close shows without a hover, at the end of the row.
    const close = toast.getByRole('button', { name: 'Close' });
    await expect(close).toBeVisible();
    await expect(close).toHaveCSS('opacity', '1');
    await close.click();
    await expect(toasts(page)).toHaveCount(0);
  });

  test('its action runs, then dismisses it', async ({ page }) => {
    await page.goto('/demos/toast/toast-usage-demo');
    await page.getByRole('button', { name: 'Show Toast' }).click();
    const toast = toasts(page).first();
    await expect(toast).toContainText('Event created');
    await toast.getByRole('button', { name: 'Undo' }).click();
    await expect(toasts(page)).toHaveCount(0);
  });
});

test.describe('Toast types', () => {
  test('success, warning and error in their colour; info its icon only', async ({
    page,
  }) => {
    await page.goto('/demos/toast/types-toast-demo');
    await page.getByRole('button', { name: 'Info' }).click();
    const info = toasts(page).filter({ hasText: 'Arrive 10 minutes' });
    await expect(info).toHaveAttribute('data-type', 'info');
    await expect(info.locator('[data-slot=toast-icon] svg')).toBeAttached();

    await page.getByRole('button', { name: 'Error' }).click();
    const error = toasts(page).filter({ hasText: 'could not be created' });
    await expect(error).toHaveAttribute('data-type', 'error');
    const color = (target: Locator) =>
      target.evaluate((el) => getComputedStyle(el).color);
    // The error's icon and description in one colour (the Alert's way)…
    const errorIcon = await color(error.locator('[data-slot=toast-icon]'));
    expect(
      await color(error.getByText('The event could not be created.')),
    ).toBe(errorIcon);
    // …info's description muted, not its icon's colour.
    expect(
      await color(info.getByText('Arrive 10 minutes before the event.')),
    ).not.toBe(await color(info.locator('[data-slot=toast-icon]')));
  });
});

test.describe('Toast positions', () => {
  test('a toast elsewhere leaves the others where they are', async ({
    page,
  }) => {
    await page.goto('/demos/toast/position-toast-demo');
    await page.getByRole('button', { name: 'Top start' }).click();
    const first = toasts(page).filter({ hasText: 'Shown at top-start.' });
    await expect(first).toBeVisible();
    await settled(first);
    const before = await first.boundingBox();

    await page.getByRole('button', { name: 'Bottom end' }).click();
    const second = toasts(page).filter({ hasText: 'Shown at bottom-end.' });
    await expect(second).toBeVisible();
    await expect(toasts(page)).toHaveCount(2);
    await settled(second);

    // The first is still at the top, the second at the bottom.
    const after = await first.boundingBox();
    const bottom = await second.boundingBox();
    expect(after?.y).toBeCloseTo(before?.y ?? 0, 0);
    expect(bottom?.y ?? 0).toBeGreaterThan((after?.y ?? 0) + 100);
  });

  for (const edge of ['top', 'bottom'] as const) {
    test(`at the ${edge}, as far from the edge as the app says: clear of a phone's bar`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await openStill(page, '/demos/toast/position-toast-demo');
      await page.addStyleTag({
        content: `@media (width < 48rem) {
          :root { --sc-toast-offset: calc(5.5rem + env(safe-area-inset-bottom)); }
        }`,
      });
      await page.getByRole('button', { name: `${edge} center` }).click();
      const toast = toasts(page).filter({ hasText: `${edge}-center` });
      // Its own edge only: as wide as ever.
      await expect
        .poll(() => distances(toast))
        .toMatchObject({ [edge]: 88, left: 16, right: 16 });

      // Wider, no bar and nothing set: 1rem.
      await page.setViewportSize({ width: 1024, height: 844 });
      await expect.poll(() => distances(toast)).toMatchObject({ [edge]: 16 });
    });
  }
});

test.describe('Toast stack', () => {
  test('stacks the toasts, and spreads them out while hovered', async ({
    page,
  }) => {
    await page.goto('/demos/toast/stacked-toast-demo');
    await page.getByRole('button', { name: 'Show three toasts' }).click();
    await expect(toasts(page)).toHaveCount(3);
    const list = page.locator('[data-slot="toast-list"]');
    await expect(list).toHaveAttribute('data-expanded', 'false');
    await expect(toasts(page).last()).toHaveAttribute('data-front', 'true');

    await toasts(page).last().hover();
    await expect(list).toHaveAttribute('data-expanded', 'true');
    for (const toast of await toasts(page).all()) await settled(toast);
    const [oldest, , newest] = await Promise.all(
      (await toasts(page).all()).map((toast) => toast.boundingBox()),
    );
    // Spread out: the oldest sits fully above the newest.
    expect((oldest?.y ?? 0) + (oldest?.height ?? 0)).toBeLessThanOrEqual(
      newest?.y ?? 0,
    );

    await page.mouse.move(0, 0);
    await expect(list).toHaveAttribute('data-expanded', 'false');
  });

  test('F6 moves focus to the toasts, and Escape back', async ({ page }) => {
    await page.goto('/demos/toast/toast-usage-demo');
    const button = page.getByRole('button', { name: 'Show Toast' });
    // From the keyboard, so the button has focus to return to (Safari doesn't
    // focus a clicked button).
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(toasts(page)).toHaveCount(1);
    await expect(
      page.getByRole('region', { name: 'Notifications, F6' }),
    ).toBeAttached();

    await page.keyboard.press('F6');
    const list = page.locator('[data-slot="toast-list"]');
    await expect(list).toBeFocused();
    await expect(list).toHaveAttribute('data-expanded', 'true');

    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
  });
});

test.describe('Toast focus', () => {
  /** Three toasts, from the keyboard: the focus then on the stack. */
  const three = async (page: Page) => {
    await openStill(page, '/demos/toast/stacked-toast-demo');
    const button = page.getByRole('button', { name: 'Show three toasts' });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(toasts(page)).toHaveCount(3);
    await page.keyboard.press('F6');
    await expect(page.locator('[data-slot="toast-list"]')).toBeFocused();
    return button;
  };

  test('Tab reaches each toast, with a ring, named by its text', async ({
    page,
  }) => {
    await three(page);
    await page.keyboard.press('Tab');
    const first = toasts(page).first();
    await expect(first).toBeFocused();
    await expect(first).toHaveRole('dialog');
    await expect(first).toHaveAccessibleName(/\S/);
    await expect(first).toHaveCSS('box-shadow', /3px/);
  });

  test('Escape on a toast closes it: focus goes to the next, then back', async ({
    page,
  }) => {
    const button = await three(page);
    await page.keyboard.press('Tab');
    await expect(toasts(page).first()).toBeFocused();
    for (const left of [2, 1]) {
      await page.keyboard.press('Escape');
      await expect(toasts(page)).toHaveCount(left);
      await expect(toasts(page).first()).toBeFocused();
    }
    await page.keyboard.press('Escape');
    await expect(toasts(page)).toHaveCount(0);
    await expect(button).toBeFocused();
  });

  test('a click on a toast does not hold the stack open', async ({ page }) => {
    await page.goto('/demos/toast/stacked-toast-demo');
    await page.getByRole('button', { name: 'Show three toasts' }).click();
    await expect(toasts(page)).toHaveCount(3);
    const list = page.locator('[data-slot="toast-list"]');
    await toasts(page)
      .last()
      .click({ position: { x: 5, y: 5 } });
    await expect(list).toHaveAttribute('data-expanded', 'true');
    await page.mouse.move(0, 0);
    await expect(list).toHaveAttribute('data-expanded', 'false');
  });
});

test.describe('Toast priority', () => {
  test('an urgent one is said at once, once; the others wait their turn', async ({
    page,
  }) => {
    await page.goto('/demos/toast/types-toast-demo');
    await page.getByRole('button', { name: 'Info' }).click();
    await expect(toasts(page)).toHaveCount(1);
    await expect(toasts(page)).not.toHaveAttribute('aria-live');
    await expect(page.getByRole('alert')).toHaveCount(0);

    await page.getByRole('button', { name: 'Error' }).click();
    await expect(page.getByRole('alert')).toHaveText(
      'The event could not be created.',
    );
    // Not a second time by the polite region it is in.
    const error = toasts(page).filter({ hasText: 'could not be created' });
    await expect(error).toHaveAttribute('aria-live', 'off');
    await expect(error).toHaveRole('alertdialog');
  });
});

test.describe('Anchored toasts', () => {
  test('one shows beside its element, out of the stack, said by the region', async ({
    page,
  }) => {
    await openStill(page, '/demos/toast/anchored-toast-demo');
    const button = page.getByRole('button', { name: 'Copy' });
    await button.click();
    const toast = toasts(page);
    await expect(toast).toHaveText('Copied');
    await expect(page.locator('[data-slot="toast-list"]')).toHaveCount(0);
    await expect(
      page.getByRole('region', { name: 'Notifications, F6' }),
    ).toContainText('Copied');

    // Centred on it, small; below, as there is no room above.
    const place = async () => {
      const [a, b] = [await toast.boundingBox(), await button.boundingBox()];
      if (!a || !b) return null;
      return {
        centred: Math.abs(a.x + a.width / 2 - (b.x + b.width / 2)) < 1.5,
        small: a.width < 200,
        side: a.y + a.height <= b.y ? 'above' : 'below',
      };
    };
    await expect
      .poll(place)
      .toEqual({ centred: true, small: true, side: 'below' });

    // Again: the same toast, its time started again, not a second one.
    await button.click();
    await expect(toast).toHaveCount(1);
    // Then it goes by itself.
    await expect(toast).toHaveCount(0, { timeout: 10_000 });

    // With room, above it.
    await page.addStyleTag({ content: 'body { padding-top: 200px }' });
    await button.click();
    await expect
      .poll(place)
      .toEqual({ centred: true, small: true, side: 'above' });
  });
});

test.describe('Toast updates', () => {
  test('a toast changes in place', async ({ page }) => {
    await page.goto('/demos/toast/update-toast-demo');
    await page.getByRole('button', { name: 'Start upload' }).click();
    await expect(toasts(page)).toHaveText(/Uploading…/);
    await page.getByRole('button', { name: 'Finish upload' }).click();
    await expect(toasts(page)).toHaveCount(1);
    await expect(toasts(page)).toHaveText(/Upload complete\./);
    await expect(toasts(page)).toHaveAttribute('data-type', 'success');
  });

  test('added again with its id: the same toast, changed', async ({ page }) => {
    await page.goto('/demos/toast/id-toast-demo');
    const button = page.getByRole('button', { name: 'Add to cart' });
    await button.click();
    await expect(toasts(page)).toHaveText(/1 item in your cart/);
    await button.click();
    await expect(toasts(page)).toHaveText(/2 items in your cart/);
    await expect(toasts(page)).toHaveCount(1);
  });

  test('a promise shows loading, then its result', async ({ page }) => {
    await page.goto('/demos/toast/promise-toast-demo');
    await page.getByRole('button', { name: 'Create Event' }).click();
    await expect(toasts(page)).toHaveText(/Creating event…/);
    await expect(toasts(page)).toHaveAttribute('data-type', 'loading');
    await expect(toasts(page)).toHaveText(/Event created\./);
    await expect(toasts(page)).toHaveAttribute('data-type', 'success');
  });
});
