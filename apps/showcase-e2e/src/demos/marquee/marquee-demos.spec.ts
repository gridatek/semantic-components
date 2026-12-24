import { focus } from '../../interaction';
import { type Page, expect, test } from '../../test';

const demo = (name: string) => `/demos/marquee/${name}-marquee-demo`;
/** Where a track is along its way, in pixels (x, y). */
const at = (page: Page, nth = 0) =>
  page
    .locator('[data-slot="marquee-track"]')
    .nth(nth)
    .evaluate((track) => {
      const matrix = new DOMMatrix(getComputedStyle(track).transform);
      return { x: Math.round(matrix.m41), y: Math.round(matrix.m42) };
    });

/** The track's motion: playing, paused — or none (still). */
const motion = (page: Page, nth = 0) =>
  page
    .locator('[data-slot="marquee-track"]')
    .nth(nth)
    .evaluate((track) => track.getAnimations()[0]?.playState ?? 'none');
/**
 * Its speed, in pixels a second: one loop's distance over its duration. 0
 * until it has started.
 */
const speed = (page: Page, nth = 0) =>
  page
    .locator('[data-slot="marquee-track"]')
    .nth(nth)
    .evaluate((track) => {
      const effect = track.getAnimations()[0]?.effect as KeyframeEffect | null;
      if (!effect) return 0;
      const [from, to] = effect
        .getKeyframes()
        .map((frame) =>
          Number(/-?\d+(?:\.\d+)?/.exec(String(frame['transform']))?.[0] ?? 0),
        );
      return Math.abs(to - from) / (Number(effect.getTiming().duration) / 1000);
    });

/**
 * Which way a track moves: -1 to the left (or up), 1 to the right (or down). 0
 * until it has started.
 */
const way = (page: Page, nth = 0) =>
  page
    .locator('[data-slot="marquee-track"]')
    .nth(nth)
    .evaluate((track) => {
      const effect = track.getAnimations()[0]?.effect as KeyframeEffect | null;
      if (!effect) return 0;
      const [from, to] = effect
        .getKeyframes()
        .map((frame) =>
          Number(/-?\d+(?:\.\d+)?/.exec(String(frame['transform']))?.[0] ?? 0),
        );
      return Math.sign(to - from);
    });

test('direction is logical: start goes left, end right; start goes right, right to left', async ({
  page,
}) => {
  await page.goto('/demos/marquee/marquee-usage-demo');
  await expect.poll(() => way(page)).toBe(-1);
  await page.goto(demo('testimonials'));
  // The second row: direction="end".
  await expect.poll(() => way(page, 1)).toBe(1);
  await page.goto(demo('rtl'));
  await expect.poll(() => way(page)).toBe(1);
});

test.describe('Logos', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/demos/marquee/marquee-usage-demo');
    // Out of the way: under the pointer, it waits.
    await page.mouse.move(0, 400);
  });

  test('written once: the copies are out of reach', async ({ page }) => {
    const copies = page.locator('[data-slot="marquee-copy"]');
    await expect.poll(() => copies.count()).toBeGreaterThan(1);
    await expect(copies.first()).not.toHaveAttribute('inert');
    await expect(copies.nth(1)).toHaveAttribute('inert', '');
    await expect(copies.nth(1)).toHaveAttribute('aria-hidden', 'true');
    // Each link once, for screen readers and the keyboard.
    await expect(page.getByRole('link', { name: 'Acme' })).toHaveCount(1);
  });

  test('moves left; the button pauses it where it is', async ({ page }) => {
    const start = (await at(page)).x;
    await expect.poll(async () => (await at(page)).x).toBeLessThan(start - 10);
    await page.getByRole('button', { name: 'Pause' }).click();
    await expect.poll(() => motion(page)).toBe('paused');
    const paused = (await at(page)).x;
    await page.getByRole('button', { name: 'Play' }).click();
    await expect.poll(async () => (await at(page)).x).toBeLessThan(paused - 5);
  });

  test('the button, from the keyboard: focus on it does not hold it', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Pause' }).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Pause' })).toBeFocused();
    const start = (await at(page)).x;
    await expect.poll(async () => (await at(page)).x).toBeLessThan(start - 5);
  });

  test('waits with focus inside', async ({ page }) => {
    await page.getByRole('link', { name: 'Acme' }).focus();
    await expect.poll(() => motion(page)).toBe('paused');
    await page.getByRole('link', { name: 'Acme' }).blur();
    await expect.poll(() => motion(page)).toBe('running');
  });
});

test('Testimonials: the second row goes the other way', async ({ page }) => {
  await page.goto(demo('testimonials'));
  await page.mouse.move(0, 600);
  const [first, second] = [(await at(page, 0)).x, (await at(page, 1)).x];
  await expect.poll(async () => (await at(page, 0)).x).toBeLessThan(first);
  await expect.poll(async () => (await at(page, 1)).x).toBeGreaterThan(second);
});

test('Vertical: goes up', async ({ page }) => {
  await page.goto(demo('vertical'));
  await page.mouse.move(0, 600);
  const start = (await at(page)).y;
  await expect.poll(async () => (await at(page)).y).toBeLessThan(start - 5);
});

test('Speed: short and long content, the same pace', async ({ page }) => {
  await page.goto(demo('speed'));
  await expect.poll(() => speed(page, 0)).toBeCloseTo(40, 0);
  await expect.poll(() => speed(page, 1)).toBeCloseTo(40, 0);
});

test.describe('Reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('nothing to pause: no pause button, until it moves again', async ({
    page,
  }) => {
    await page.goto('/demos/marquee/marquee-usage-demo');
    await expect(page.locator('[data-slot="marquee"]')).toHaveAttribute(
      'data-still',
      'true',
    );
    const button = page.locator('[data-slot="marquee-pause"]');
    await expect(button).toHaveCount(1);
    await expect(button).toBeHidden();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(button).toBeVisible();
    await button.click();
    await expect.poll(() => motion(page)).toBe('paused');
  });

  test('still: one copy, a row to scroll', async ({ page }) => {
    await page.goto(demo('testimonials'));
    await expect(page.locator('[data-slot="marquee"]').first()).toHaveAttribute(
      'data-still',
      'true',
    );
    await expect(page.locator('[data-slot="marquee-copy"]')).toHaveCount(2);
    await expect(
      page.locator('[data-slot="marquee-viewport"]').first(),
    ).toHaveCSS('overflow-x', 'auto');
    // No motion at all.
    expect(await motion(page)).toBe('none');
  });

  test('a row that does not fit: a named tab stop, the arrows scroll it', async ({
    page,
  }) => {
    await page.goto(demo('testimonials'));
    const first = page.getByRole('group', { name: 'First row' });
    const second = page.getByRole('group', { name: 'Second row' });
    await expect(first).toHaveAttribute('tabindex', '0');
    await expect(second).toHaveAttribute('tabindex', '0');
    // The name is what scrolls's alone: the marquee is a div, with no role.
    await expect(page.locator('[data-slot="marquee"][aria-label]')).toHaveCount(
      0,
    );
    await page.keyboard.press('Tab');
    await expect(first).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(second).toBeFocused();
    await expect(async () => {
      await page.keyboard.press('ArrowRight');
      expect(await second.evaluate((row) => row.scrollLeft)).toBeGreaterThan(0);
    }).toPass();
  });

  test('a column that does not fit: the same, down', async ({ page }) => {
    await page.goto(demo('vertical'));
    // A section: its name, from its title (`aria-labelledby`), is the region's too.
    await expect(page.getByRole('region', { name: 'Reviews' })).toBeVisible();
    const column = page.getByRole('group', { name: 'Reviews' });
    await expect(column).toHaveAttribute('tabindex', '0');
    await focus(column);
    await expect(async () => {
      await page.keyboard.press('ArrowDown');
      expect(await column.evaluate((c) => c.scrollTop)).toBeGreaterThan(0);
    }).toPass();
  });

  test('a name bound as an attribute is kept, and what scrolls has it too', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 500, height: 720 });
    await page.goto(demo('speed'));
    // `[attr.aria-label]`, which is not the marquee's input.
    await expect(
      page.getByRole('region', { name: 'Long content' }),
    ).toBeVisible();
    await expect(
      page.getByRole('group', { name: 'Long content' }),
    ).toHaveAttribute('tabindex', '0');
    // The short one fits.
    await expect(
      page.getByRole('region', { name: 'Short content' }),
    ).toBeVisible();
    await expect(page.getByRole('group')).toHaveCount(1);
  });

  test('a tab stop only while it does not fit: its place changes, then its content', async ({
    page,
  }) => {
    await page.goto('/demos/marquee/marquee-usage-demo');
    // A section too, named by `aria-label`.
    await expect(page.getByRole('region', { name: 'Our users' })).toBeVisible();
    const row = page.getByRole('group', { name: 'Our users' });
    const viewport = page.locator('[data-slot="marquee-viewport"]');
    await expect(viewport).toHaveCSS('overflow-x', 'auto');
    // It fits.
    await expect(row).toHaveCount(0);
    await expect(viewport).not.toHaveAttribute('tabindex');
    await page.setViewportSize({ width: 600, height: 720 });
    await expect(row).toHaveAttribute('tabindex', '0');
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(row).toHaveCount(0);
    await expect(viewport).not.toHaveAttribute('tabindex');
    // The same place, a longer content.
    await page
      .getByRole('link', { name: 'Acme' })
      .evaluate((link) => (link.style.paddingInlineEnd = '1500px'));
    await expect(row).toHaveAttribute('tabindex', '0');
  });

  test('the focus on it is seen: the ring is the marquee’s, whose edges do not fade', async ({
    page,
  }) => {
    await page.goto(demo('testimonials'));
    const marquee = page.locator('[data-slot="marquee"]').first();
    await expect(page.getByRole('group', { name: 'First row' })).toBeVisible();
    await expect(marquee).toHaveCSS('box-shadow', 'none');
    await page.keyboard.press('Tab');
    // The row fades at its edges: a mask, which would hide its own ring.
    await expect(marquee).toHaveCSS('box-shadow', /3px/);
    await expect(marquee).toHaveCSS('mask-image', 'none');
  });

  test('the focus on it is seen in high contrast mode too: an outline, as no shadow is drawn there', async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto(demo('testimonials'));
    const marquee = page.locator('[data-slot="marquee"]').first();
    await expect(page.getByRole('group', { name: 'First row' })).toBeVisible();
    await expect(marquee).toHaveCSS('outline-style', 'none');
    await page.keyboard.press('Tab');
    await expect(marquee).toHaveCSS('outline-style', 'solid');
    await expect(marquee).toHaveCSS('outline-width', '2px');
  });

  test('in motion again: no longer a tab stop, and it moves', async ({
    page,
  }) => {
    await page.goto(demo('testimonials'));
    await focus(page.getByRole('group', { name: 'First row' }));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(page.getByRole('group')).toHaveCount(0);
    await expect(
      page.locator('[data-slot="marquee-viewport"]').first(),
    ).not.toHaveAttribute('tabindex');
    await expect.poll(() => motion(page)).toBe('running');
  });

  test('decorative: cut, not a row to scroll; Tab passes it', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 720 });
    await page.goto(demo('decorative'));
    const viewport = page.locator('[data-slot="marquee-viewport"]');
    await expect(page.locator('[data-slot="marquee"]')).toHaveAttribute(
      'data-still',
      'true',
    );
    // It does not fit, all the same.
    await expect
      .poll(() => viewport.evaluate((v) => v.scrollWidth > v.clientWidth))
      .toBe(true);
    await expect(viewport).toHaveCSS('overflow-x', 'hidden');
    await expect(viewport).not.toHaveAttribute('tabindex');
    await expect(viewport).not.toHaveAttribute('role');
    await page.keyboard.press('Tab');
    await expect(viewport).not.toBeFocused();
  });
});

test('Decorative: every copy out of reach, the first one too', async ({
  page,
}) => {
  await page.goto(demo('decorative'));
  const copies = page.locator('[data-slot="marquee-copy"]');
  await expect.poll(() => copies.count()).toBeGreaterThan(1);
  await expect(copies.and(page.locator('[inert]'))).toHaveCount(
    await copies.count(),
  );
  await expect(copies.first()).toHaveAttribute('aria-hidden', 'true');
});
