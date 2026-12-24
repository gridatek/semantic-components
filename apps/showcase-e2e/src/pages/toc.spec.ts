import { type Page, expect, test } from '../test';

/**
 * "On this page": its links stay on the page, and an address at a section
 * (`#id`) opens there — loaded, or reloaded.
 */

/**
 * Room for the TOC: its column shows from `xl` (1280px). The desktop devices
 * are 1280px wide, and WebKit measures a media query without its scrollbar
 * (scrollbar.css gives it a 10px one): 1270px, the column hidden.
 */
test.use({ viewport: { width: 1440, height: 900 } });

const page = '/docs/components/virtual-list';
const section = 'with-the-infinite-scroll';

const toc = (p: Page) =>
  p.getByRole('navigation', { name: 'Table of contents' });

/**
 * The section's heading in view — not always at the top: the last section
 * is too near the page's end to scroll that far.
 */
async function expectAtSection(p: Page) {
  // Polled: a click scrolls smoothly.
  await expect(p.locator(`[id="${section}"]`)).toBeInViewport({ ratio: 1 });
}

test('a link goes to its section, on this page', async ({ page: p }) => {
  await p.goto(page);
  const link = toc(p).getByRole('link', { name: 'With the infinite scroll' });
  // Not `#id` alone: relative to <base href="/">, that is the home page.
  await expect(link.first()).toHaveAttribute('href', `${page}#${section}`);
  await link.first().click();
  await expect(p).toHaveURL(`${page}#${section}`);
  await expect(p.locator('h1')).toHaveText('Virtual List');
  await expectAtSection(p);
});

test('loaded at a section: opens there', async ({ page: p }) => {
  await p.goto(`${page}#${section}`);
  await expectAtSection(p);
  // Its demo works there too: shown at once, its infinite scroll loads, and
  // its virtual list renders.
  await expect(
    p
      .getByRole('region', { name: 'Feed' })
      .getByText('Item 1', { exact: true }),
  ).toBeVisible();
});

test('reloaded at a section: stays there', async ({ page: p }) => {
  await p.goto(page);
  await toc(p)
    .getByRole('link', { name: 'With the infinite scroll' })
    .first()
    .click();
  await expect(p).toHaveURL(`${page}#${section}`);
  await p.reload();
  await expectAtSection(p);
});

test('scrolled away while the page still starts: not pulled back to the section, then or later', async ({
  page: p,
}) => {
  // The page isn't settled until its data comes: late here.
  await p.route('**/components.json', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2500));
    await route.continue().catch(() => undefined);
  });
  const scrollY = () => p.evaluate(() => Math.round(window.scrollY));
  const settled = p.waitForResponse('**/components.json');
  await p.goto(`${page}#${section}`);
  // The headings read (their ids are written then), and the scroll begun.
  await expect(p.locator(`[id="${section}"]`)).toBeAttached();
  // The mouse on the page's header: over a demo, its own list would scroll.
  await p.mouse.move(700, 28);
  await p.mouse.wheel(0, 300);
  // To the top, however many turns it takes: Firefox on Linux goes no further
  // than about a page a turn.
  await expect(async () => {
    await p.mouse.wheel(0, -30_000);
    expect(await scrollY()).toBe(0);
  }).toPass();

  await settled;
  await p.waitForLoadState('networkidle');
  expect(await scrollY()).toBe(0);

  // The page grows: still where the reader is.
  const viewCode = p.getByRole('button', { name: 'View code' }).first();
  await viewCode.scrollIntoViewIfNeeded();
  const before = await scrollY();
  await viewCode.click();
  await expect(p.getByRole('button', { name: 'Hide code' })).toBeVisible();
  await p.evaluate(() => new Promise((resolve) => setTimeout(resolve, 500)));
  expect(Math.abs((await scrollY()) - before)).toBeLessThan(200);
});
