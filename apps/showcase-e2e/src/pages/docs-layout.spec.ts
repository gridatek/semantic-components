import { press } from '../interaction';
import { expect, test } from '../test';

test.describe('Docs layout', () => {
  test('a group’s own address opens its first page, not an empty layout', async ({
    page,
  }) => {
    await page.goto('/docs/utilities');
    await expect(page).toHaveURL(/\/docs\/utilities\/focus-trap$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Focus Trap',
    );
  });

  test('the sidebar’s scrollbar is the list’s — the rail at its edge doesn’t take it', async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== 'chromium',
      'a scrollbar that takes room (Chromium’s), to press',
    );
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/docs/components/button');
    const nav = page.getByRole('navigation', { name: 'Documentation' });
    // The lists arrive with components.json: then it scrolls.
    await expect
      .poll(() => nav.evaluate((el) => el.scrollHeight > el.clientHeight))
      .toBe(true);
    const box = (await nav.boundingBox()) ?? { x: 0, y: 0, width: 0 };
    // On the scrollbar, along the edge. (A synthetic press doesn't move a
    // scrollbar: what's under the pointer is what decides.)
    const x = box.x + box.width - 3;
    const y = box.y + 30;
    expect(
      await page.evaluate(
        ([x, y]) => document.elementFromPoint(x, y)?.getAttribute('data-slot'),
        [x, y],
      ),
    ).toBe('sidebar-content');
    await page.mouse.click(x, y);
    await expect(page.locator('[data-slot=sidebar]').first()).toHaveAttribute(
      'data-state',
      'expanded',
    );
  });

  test('the sidebar’s state: saved once the user opens or closes it, not before', async ({
    page,
  }) => {
    // A saved choice makes the prerendered pages drawn again (main.ts): a
    // visit alone saves none.
    const saved = async () => ({
      cookie: (await page.context().cookies()).find(
        (cookie) => cookie.name === 'sc-sidebar-state',
      )?.value,
      copy: await page.evaluate(() => localStorage.getItem('sc-sidebar-state')),
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/docs/components/button');
    const sidebar = page.locator('[data-slot=sidebar]').first();
    await expect(sidebar).toHaveAttribute('data-state', 'expanded');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Button' }),
    ).toBeVisible();
    expect(await saved()).toEqual({ cookie: undefined, copy: null });

    await press(page, 'ControlOrMeta+b');
    await expect(sidebar).toHaveAttribute('data-state', 'collapsed');
    await expect.poll(saved).toEqual({ cookie: 'false', copy: 'false' });
    await page.reload();
    await expect(sidebar).toHaveAttribute('data-state', 'collapsed');
  });
});
