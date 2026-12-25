import { collectErrors, press } from '../../interaction';
import { type Locator, type Page, expect, test } from '../../test';

const demo = (name: string) =>
  name === 'basic'
    ? '/demos/sortable/sortable-usage-demo'
    : `/demos/sortable/${name}-sortable-demo`;
const item = (page: Page, text: string) =>
  page.locator('[data-slot="sortable-item"]', { hasText: text });
const order = (page: Page, name: string) => page.getByTestId(`${name}-order`);
const said = (page: Page) => page.locator('.cdk-live-announcer-element');
/** A photo's item, by its picture's name. */
const photo = (page: Page, name: string) =>
  page.locator('[data-slot="sortable-item"]', {
    has: page.getByAltText(name, { exact: true }),
  });

/** Where it is on screen. */
async function box(locator: Locator) {
  const found = await locator.boundingBox();
  if (!found) throw new Error('not shown');
  return found;
}

/** Drags `from` by `grip` (its start, by default) to a point of `to`. */
async function drag(
  page: Page,
  from: Locator,
  to: Locator,
  at: { x: number; y: number },
  grip: Locator = from,
): Promise<void> {
  // The others settled first: a glide still running shows them where they were.
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.getAnimations().filter((a) => a.playState === 'running')
            .length,
      ),
    )
    .toBe(0);
  const start = await box(grip);
  const end = await box(to);
  await page.mouse.move(start.x + 8, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(start.x + 14, start.y + start.height / 2 + 6, {
    steps: 3,
  });
  await page.mouse.move(end.x + end.width * at.x, end.y + end.height * at.y, {
    steps: 12,
  });
  await page.mouse.up();
}

let errors: string[];

test.beforeEach(({ page }) => {
  errors = collectErrors(page);
});

test.afterEach(() => {
  expect(errors).toEqual([]);
});

test.describe('Basic', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(demo('basic'));
  });

  test('dragged with the mouse: down, then up', async ({ page }) => {
    await drag(page, item(page, 'Performance'), item(page, 'Documentation'), {
      x: 0.5,
      y: 0.9,
    });
    await expect(order(page, 'basic')).toHaveText(
      'Customer support, Accessibility, New features, Documentation, Performance',
    );
    await drag(
      page,
      item(page, 'Documentation'),
      item(page, 'Customer support'),
      {
        x: 0.5,
        y: 0.1,
      },
    );
    await expect(order(page, 'basic')).toHaveText(
      'Documentation, Customer support, Accessibility, New features, Performance',
    );
    await expect(item(page, 'Documentation')).toHaveCSS('translate', 'none');
  });

  test('dragged by touch: a hold, then a move', async ({ page }) => {
    const touch = (target: Locator, type: string, x: number, y: number) =>
      target.dispatchEvent(type, {
        pointerType: 'touch',
        pointerId: 3,
        isPrimary: true,
        clientX: x,
        clientY: y,
        bubbles: true,
      });
    const moving = item(page, 'Customer support');
    const from = await box(moving);
    const to = await box(item(page, 'New features'));
    await touch(moving, 'pointerdown', from.x + 10, from.y + 10);
    // Held past the drag's wait.
    await new Promise((resolve) => setTimeout(resolve, 400));
    await touch(moving, 'pointermove', to.x + 10, to.y + to.height - 4);
    await expect(moving).toHaveAttribute('data-dragging');
    await touch(moving, 'pointerup', to.x + 10, to.y + to.height - 4);
    await expect(order(page, 'basic')).toHaveText(
      'Performance, Accessibility, New features, Customer support, Documentation',
    );
  });

  test('the keyboard: lift, move, drop — each step said', async ({ page }) => {
    await item(page, 'Accessibility').focus();
    await press(page, 'Space');
    await expect(item(page, 'Accessibility')).toHaveAttribute('data-lifted');
    await expect(said(page)).toHaveText('Lifted Accessibility, 3 of 5.');
    await press(page, 'ArrowUp');
    await press(page, 'ArrowUp');
    await expect(said(page)).toHaveText('Accessibility: 1 of 5.');
    await expect(item(page, 'Accessibility')).toBeFocused();
    await press(page, 'Space');
    await expect(said(page)).toHaveText('Dropped Accessibility at 1 of 5.');
    await expect(order(page, 'basic')).toHaveText(
      'Accessibility, Customer support, Performance, New features, Documentation',
    );

    // End, then Escape: back where it was.
    await press(page, 'Enter');
    await press(page, 'End');
    await expect(said(page)).toHaveText('Accessibility: 5 of 5.');
    await press(page, 'Escape');
    await expect(said(page)).toHaveText('Accessibility back at 1 of 5.');
    await expect(order(page, 'basic')).toHaveText(
      'Accessibility, Customer support, Performance, New features, Documentation',
    );
  });
});

/** Pressed near its start, and carried to a height of the window. */
async function carry(page: Page, moving: Locator, y: number): Promise<void> {
  const from = await box(moving);
  await page.mouse.move(from.x + 8, from.y + 8);
  await page.mouse.down();
  await page.mouse.move(from.x + 8, from.y + 20, { steps: 3 });
  await page.mouse.move(from.x + 8, y, { steps: 4 });
  await expect(moving).toHaveAttribute('data-dragging');
}

/** Where a scroll has come to rest: the same twice, a moment apart. */
async function settled(read: () => Promise<number>): Promise<void> {
  let last = NaN;
  await expect
    .poll(
      async () => {
        const now = await read();
        const same = now === last;
        last = now;
        return same;
      },
      { intervals: [250] },
    )
    .toBe(true);
}

test.describe('Longer than the window', () => {
  const last = (page: Page) =>
    page.locator('[data-slot="sortable-item"]').last();
  const scrolled = (page: Page) => page.evaluate(() => window.scrollY);

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 480, height: 160 });
    await page.goto(demo('basic'));
    // More page below the list, for the scroll to stop by itself.
    await page.addStyleTag({ content: 'body { padding-bottom: 1000px }' });
    await expect(item(page, 'Documentation')).not.toBeInViewport();
  });

  test("held at the window's edge: the page scrolls, as far as the list goes", async ({
    page,
  }) => {
    await carry(page, item(page, 'Customer support'), 156);
    await expect(last(page)).toHaveText('Customer support');
    await settled(() => scrolled(page));
    expect(await scrolled(page)).toBeGreaterThan(0);
    await expect(item(page, 'Documentation')).toBeInViewport();
    await page.mouse.up();
    await expect(order(page, 'basic')).toHaveText(
      'Performance, Accessibility, New features, Documentation, Customer support',
    );

    // Back up, the same way.
    await carry(page, item(page, 'Customer support'), 4);
    await expect(
      page.locator('[data-slot="sortable-item"]').first(),
    ).toHaveText('Customer support');
    await page.mouse.up();
    await expect(order(page, 'basic')).toHaveText(
      'Customer support, Performance, Accessibility, New features, Documentation',
    );
  });

  test('the page scrolled during a drag: the item stays under the pointer', async ({
    page,
  }) => {
    const moving = item(page, 'Performance');
    await carry(page, moving, 80);
    const { y } = await box(moving);
    await page.evaluate(() => window.scrollBy(0, 40));
    await expect.poll(() => scrolled(page)).toBe(40);
    await expect
      .poll(async () => Math.abs((await box(moving)).y - y))
      .toBeLessThan(1);
    await page.mouse.up();
  });
});

test.describe('Longer than the window, frame by frame', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 480, height: 300 });
    await page.goto(demo('basic'));
    // Five tall items: a long way to scroll, a few places to change.
    await page.addStyleTag({
      content:
        'body { padding-bottom: 1000px } [data-slot=sortable-item] { height: 240px }',
    });
    await expect(item(page, 'Performance')).not.toBeInViewport({ ratio: 0.5 });
  });

  /**
   * What each frame shows, from now on: the page's scroll and the item's
   * height in the window. For a drag begun: read after its own scroll.
   */
  const record = (moving: Locator) =>
    moving.evaluateHandle((element) => {
      const frames: { scroll: number; top: number }[] = [];
      const read = () => {
        frames.push({
          scroll: window.scrollY,
          top: element.getBoundingClientRect().top,
        });
        requestAnimationFrame(read);
      };
      requestAnimationFrame(read);
      return frames;
    });
  /** From each frame to the next: how far the page scrolled. */
  const steps = (frames: readonly { scroll: number }[]) =>
    frames.slice(1).map((frame, i) => frame.scroll - frames[i].scroll);

  for (const [way, name, y] of [
    ['down', 'Customer support', 290],
    ['up', 'Documentation', 10],
  ] as const)
    test(`${way}: never a step back, the item under the pointer`, async ({
      page,
    }) => {
      const moving = item(page, name);
      await moving.scrollIntoViewIfNeeded();
      await carry(page, moving, y);
      const recorded = await record(moving);
      const items = page.locator('[data-slot="sortable-item"]');
      // So much a frame, and WebKit under load draws only a few a second.
      await expect(way === 'down' ? items.last() : items.first()).toHaveText(
        name,
        { timeout: 30_000 },
      );
      await settled(() => page.evaluate(() => window.scrollY));
      const frames = await recorded.jsonValue();
      await page.mouse.up();

      const forward = steps(frames).map((by) => (way === 'down' ? by : -by));
      // Seen for most of the way: some places changed.
      expect(forward.reduce((sum, by) => sum + by, 0)).toBeGreaterThan(400);
      expect(Math.min(...forward)).toBeGreaterThan(-1);
      // Held 8 px from its top.
      const off = frames.map(({ top }) => Math.abs(top - (y - 8)));
      expect(Math.max(...off)).toBeLessThan(1);
    });

  test('scrolled by hand: the item under the pointer, in every frame', async ({
    page,
  }) => {
    const moving = item(page, 'Customer support');
    await carry(page, moving, 150);
    const recorded = await record(moving);
    for (let to = 90; to <= 720; to += 90) {
      await page.evaluate(() => window.scrollBy(0, 90));
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(to);
    }
    // It changed places on the way.
    await expect(
      page.locator('[data-slot="sortable-item"]').first(),
    ).not.toHaveText('Customer support');
    const off = (await recorded.jsonValue()).map(({ top }) =>
      Math.abs(top - 142),
    );
    await page.mouse.up();
    expect(Math.max(...off)).toBeLessThan(1);
  });

  test("past the window's edge: no faster than at it", async ({ page }) => {
    const moving = item(page, 'Customer support');
    const { x, y } = await box(moving);
    const pointer = (type: string, clientY: number) =>
      moving.dispatchEvent(type, {
        pointerType: 'mouse',
        pointerId: 7,
        isPrimary: true,
        clientX: x + 8,
        clientY,
        bubbles: true,
      });
    await pointer('pointerdown', y + 8);
    await pointer('pointermove', 150);
    await expect(moving).toHaveAttribute('data-dragging');
    const recorded = await record(moving);
    // 300 px below the window: not yet at the end of the list.
    await pointer('pointermove', 600);
    await expect(page.locator('[data-slot="sortable-item"]').last()).toHaveText(
      'Customer support',
    );
    await settled(() => page.evaluate(() => window.scrollY));
    await pointer('pointerup', 600);
    // 48 px from the edge, by four: 12 px a frame at most.
    const by = steps(await recorded.jsonValue());
    expect(Math.max(...by)).toBeGreaterThan(0);
    expect(Math.max(...by)).toBeLessThanOrEqual(12);
  });
});

test('A list with its own scrollbar: scrolled to its end, no further', async ({
  page,
}) => {
  await page.goto(demo('basic'));
  const list = page.getByRole('list', { name: 'Priorities' });
  await list.evaluate((element) => {
    element.style.height = '150px';
    element.style.overflowY = 'auto';
  });
  const { y, height } = await box(list);
  await carry(page, item(page, 'Customer support'), y + height - 4);
  await expect(page.locator('[data-slot="sortable-item"]').last()).toHaveText(
    'Customer support',
  );
  await settled(() => list.evaluate((element) => element.scrollTop));
  const end = await box(item(page, 'Documentation'));
  expect(end.y + end.height).toBeGreaterThan(y);
  await page.mouse.up();
});

test('Handle: only the grip drags; the checkbox stays a checkbox', async ({
  page,
}) => {
  await page.goto(demo('handle'));
  const task = item(page, 'Collect the figures');
  // A press on the label: no drag.
  const label = await box(task.getByText('Collect the figures'));
  await page.mouse.move(label.x + 5, label.y + 5);
  await page.mouse.down();
  await page.mouse.move(label.x + 5, label.y - 80, { steps: 8 });
  await expect(task).not.toHaveAttribute('data-dragging');
  await page.mouse.up();
  await expect(order(page, 'handle')).toHaveText(
    'Write the outline, Draft the introduction, Collect the figures, Ask for a review',
  );

  await drag(
    page,
    task,
    item(page, 'Write the outline'),
    { x: 0.5, y: 0.1 },
    task.locator('[data-slot="sortable-handle"]'),
  );
  await expect(order(page, 'handle')).toHaveText(
    'Collect the figures, Write the outline, Draft the introduction, Ask for a review',
  );

  const box2 = task.getByRole('checkbox');
  await box2.click();
  await expect(box2).toBeChecked();
});

test('Horizontal: along the row; ← → follow the reading direction', async ({
  page,
}) => {
  await page.goto(demo('horizontal'));
  await drag(page, item(page, 'Ship'), item(page, 'Plan'), { x: 0.1, y: 0.5 });
  await expect(order(page, 'horizontal')).toHaveText(
    'Ship, Plan, Design, Build, Test',
  );
  await item(page, 'Plan').focus();
  await press(page, 'Space');
  await press(page, 'ArrowRight');
  await press(page, 'Space');
  await expect(order(page, 'horizontal')).toHaveText(
    'Ship, Design, Plan, Build, Test',
  );

  await page.evaluate(() =>
    document.documentElement.setAttribute('dir', 'rtl'),
  );
  await item(page, 'Plan').focus();
  await press(page, 'Space');
  await press(page, 'ArrowLeft');
  await press(page, 'Space');
  await expect(order(page, 'horizontal')).toHaveText(
    'Ship, Design, Build, Plan, Test',
  );
});

test('Grid: reading order; ← → by one, ↑ ↓ by a row', async ({ page }) => {
  await page.goto(demo('grid'));
  await drag(page, photo(page, 'Café'), photo(page, 'Summit'), {
    x: 0.2,
    y: 0.5,
  });
  await expect(order(page, 'grid')).toHaveText(
    'Coast, Forest, Gorge, Mountains, Shed, Café, Summit, Waterfall',
  );
  await photo(page, 'Coast').focus();
  await press(page, 'Space');
  await press(page, 'ArrowDown');
  await expect(said(page)).toHaveText('Coast: 5 of 8.');
  await press(page, 'ArrowRight');
  await press(page, 'Space');
  await expect(order(page, 'grid')).toHaveText(
    'Forest, Gorge, Mountains, Shed, Café, Coast, Summit, Waterfall',
  );
});

test('Move buttons: move(), one place at a time', async ({ page }) => {
  await page.goto(demo('buttons'));
  await expect(
    page.getByRole('button', { name: 'Move Opening theme up' }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Move Slow morning up' }).click();
  await expect(order(page, 'buttons')).toHaveText(
    'Opening theme, Slow morning, Night drive, Last call',
  );
  // A press on a button is the button's, not a drag.
  await expect(item(page, 'Slow morning')).not.toHaveAttribute('data-dragging');
});

test('Disabled: not moved, not Tab stops', async ({ page }) => {
  await page.goto(demo('disabled'));
  await expect(item(page, 'First')).not.toHaveAttribute('tabindex');
  await drag(page, item(page, 'First'), item(page, 'Third'), {
    x: 0.5,
    y: 0.9,
  });
  await expect(order(page, 'disabled')).toHaveText('First, Second, Third');

  await page.getByText('Locked', { exact: true }).click();
  await expect(item(page, 'First')).toHaveAttribute('tabindex', '0');
  await drag(page, item(page, 'First'), item(page, 'Third'), {
    x: 0.5,
    y: 0.9,
  });
  await expect(order(page, 'disabled')).toHaveText('Second, Third, First');
});

test('The others glide to make room; the dropped item shows it a moment', async ({
  page,
}) => {
  await page.goto(demo('basic'));
  await item(page, 'Accessibility').focus();
  await press(page, 'Space');
  // Performance's glide caught as it starts (a script's animation,
  // element.animate(), not a CSS transition of its look): it lasts 150ms,
  // which a poll from the test misses under load (Firefox on CI), and so did
  // a watch each frame (WebKit on CI: a frame longer than the glide).
  const seen = await item(page, 'Performance').evaluateHandle((element) => {
    const state = { glided: false };
    const animate = element.animate.bind(element);
    element.animate = (...args) => {
      state.glided = true;
      return animate(...args);
    };
    return state;
  });
  await press(page, 'ArrowUp');
  // Performance made room: it glides there.
  await expect.poll(() => seen.evaluate((s) => s.glided)).toBe(true);
  await press(page, 'Space');
  await expect(item(page, 'Accessibility')).toHaveAttribute('data-dropped');
  await expect(item(page, 'Accessibility')).toHaveClass(/bg-accent/);
  // Then it settles.
  await expect(item(page, 'Accessibility')).not.toHaveAttribute('data-dropped');
});

test('Linked lists: an item carried across by the keys', async ({ page }) => {
  await page.goto(demo('linked'));
  const card = item(page, 'Write the release notes');
  await card.focus();
  await press(page, 'Space');
  await press(page, 'ArrowRight');
  await press(page, 'Space');
  await expect(
    page
      .getByRole('list', { name: 'In progress' })
      .getByText('Write the release notes'),
  ).toBeVisible();
});

test('RTL: ← moves a lifted item forward, as the text reads', async ({
  page,
}) => {
  await page.goto(demo('rtl'));
  const first = page.locator('[data-slot="sortable-item"]').first();
  const name = (await first.textContent())?.trim() ?? '';
  await first.focus();
  await press(page, 'Space');
  await press(page, 'ArrowLeft');
  await press(page, 'Space');
  await expect(page.locator('[data-slot="sortable-item"]').nth(1)).toHaveText(
    name,
  );
});
