import { collectErrors } from '../../interaction';
import { expectNoHorizontalScroll } from '../../mobile';
import { expectRtl } from '../../rtl';
import { type Page, expect, test } from '../../test';

const demo = (name: string) => `/demos/markdown/${name}-markdown-demo`;
const usage = '/demos/markdown/markdown-usage-demo';
const markdown = (page: Page) => page.locator('div.typeset').first();

/** What the page showed while a text streamed. */
interface Seen {
  readonly seen: string[];
  started?: boolean;
  first?: Element;
  waited: boolean;
}

let errors: string[];

test.beforeEach(({ page }) => {
  errors = collectErrors(page);
});

test.afterEach(() => {
  expect(errors).toEqual([]);
});

test('Usage: the elements Markdown stands for', async ({ page }) => {
  await page.goto(usage);
  const text = markdown(page);
  await expect(text.getByRole('heading', { level: 2 })).toHaveText(
    'Getting started',
  );
  await expect(text.getByRole('heading', { level: 3 })).toHaveText('Features');
  await expect(text.getByRole('listitem')).toHaveText([
    'Bold and italic text',
    'Links and inline code',
    'Ordered and unordered lists',
    'Tables, quotes and code blocks',
  ]);
  await expect(text.locator('li strong')).toHaveText('Bold');
  await expect(text.locator('li em')).toHaveText('italic');
  await expect(text.getByRole('link', { name: 'Links' })).toHaveAttribute(
    'href',
    'https://example.com',
  );
  await expect(text.getByRole('columnheader')).toHaveText(['Syntax', 'Result']);
  await expect(text.getByRole('cell')).toHaveText([
    '**bold**',
    'bold',
    '*italic*',
    'italic',
  ]);
  await expect(text.locator('blockquote p')).toHaveText(
    'The best way to learn Markdown is to write it.',
  );
  // A Code Block, highlighted.
  const code = text.locator('[data-slot="code-block-content"]');
  await expect(code).toContainText("return 'Hello, ' + name;");
  await expect
    .poll(() => code.locator('span[style*="--shiki-light"]').count())
    .toBeGreaterThan(3);
});

test('Streaming: no half-written mark is ever shown, and what is there stays', async ({
  page,
}) => {
  await page.goto(demo('streaming'));
  const text = markdown(page);
  await expect(text.getByRole('listitem')).toHaveCount(2);
  const whole = (await text.innerText()).trim();
  // Every text shown once Replay emptied it, its first paragraph, and whether
  // the code's copy button waited for the end of the code.
  await text.evaluate((element) => {
    const state = { seen: [] as string[], waited: false } as Seen;
    (window as unknown as { state: Seen }).state = state;
    new MutationObserver(() => {
      const shown = element.textContent ?? '';
      if (!shown) state.started = true;
      if (!shown || !state.started) return;
      state.seen.push(shown);
      state.first ??= element.querySelector('p') ?? undefined;
      state.waited ||= !!element.querySelector('button')?.disabled;
    }).observe(element, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  });
  const replay = page.getByRole('button', { name: 'Replay' });
  await replay.click();
  // Emptied: before that, the whole text is still there.
  await page.waitForFunction(
    () => (window as unknown as { state: Seen }).state.started,
  );
  await expect(text.getByRole('listitem')).toHaveCount(2, { timeout: 15_000 });
  await expect(replay).toBeEnabled({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Copy code' })).toBeEnabled();
  expect((await text.innerText()).trim()).toBe(whole);
  const { seen, waited, kept } = await page.evaluate(() => {
    const { state } = window as unknown as { state: Seen };
    return { ...state, first: undefined, kept: state.first?.isConnected };
  });
  expect(seen.length).toBeGreaterThan(20);
  expect(seen.filter((shown) => /\*|`|\]\(|\[its/.test(shown))).toEqual([]);
  expect(kept).toBe(true);
  expect(waited).toBe(true);
});

test('Code blocks: yours, with the code and its language', async ({ page }) => {
  await page.goto(demo('code'));
  await expect(page.locator('[data-slot="code-block-title"]')).toHaveText([
    'bash',
    'ts',
  ]);
  const copy = page.getByRole('button', { name: 'Copy ts code' });
  await copy.click();
  await expect(copy).toHaveAttribute('data-copied');
});

test('Task list: checkboxes that show a state, named by their text', async ({
  page,
}) => {
  await page.goto(demo('tasks'));
  const box = (name: string) => page.getByRole('checkbox', { name });
  await expect(box('Run the tests')).toBeChecked();
  await expect(box('Update the changelog')).toBeChecked();
  await expect(box('Publish the packages')).not.toBeChecked();
  await expect(box('Publish the packages')).toBeDisabled();
  // Its own list isn't part of its name.
  await expect(box('Publish the packages')).toHaveAccessibleName(
    'Publish the packages',
  );
  await expect(page.getByRole('listitem').last()).toHaveText('styles next');
});

test("In a bubble: the bubble's size and color, titles and bold too", async ({
  page,
}) => {
  await page.goto(demo('bubble'));
  const bubble = page.locator('[data-slot="bubble-content"]').first();
  const look = (selector?: string) =>
    (selector ? bubble.locator(selector) : bubble).evaluate((element) => {
      const { color, fontSize } = getComputedStyle(element);
      return { color, fontSize };
    });
  await expect(bubble.locator('strong')).toBeVisible();
  const { color, fontSize } = await look();
  expect(await look('p')).toEqual({ color, fontSize });
  expect((await look('strong')).color).toBe(color);
  expect((await look('h3')).color).toBe(color);
  // Its code on a tint of that color, not on the page's light gray.
  expect((await look('code')).color).toBe(color);
  const tint = await bubble
    .locator('code')
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(tint).toMatch(/\/ 0\.08\)|, 0\.08\)/);
});

test("Text you don't trust: no HTML, no image asked for, no script behind a link", async ({
  page,
}) => {
  const asked: string[] = [];
  page.on('request', (request) => asked.push(request.url()));
  await page.goto(demo('untrusted'));
  const text = markdown(page);
  await expect(text).toContainText('<b onclick="alert(1)">press me</b>');
  await expect(text.locator('b, img, script')).toHaveCount(0);
  await expect(text.getByRole('link')).toHaveCount(1);
  await expect(
    text.getByRole('link', { name: 'A tracking pixel' }),
  ).toHaveAttribute('href', 'https://example.com/pixel.png');
  expect(asked.filter((url) => url.includes('pixel.png'))).toEqual([]);
});

test('Images: shown when asked for, with their text', async ({ page }) => {
  await page.goto(demo('images'));
  const image = page.getByRole('img', { name: 'Snowy mountains above a lake' });
  await expect(image).toBeVisible();
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
});

test('RTL: from the right, the code left to right', async ({ page }) => {
  await page.goto(demo('rtl'));
  await expectRtl(markdown(page));
  await expectRtl(page.getByRole('columnheader').first());
  await expect(page.locator('[data-slot="code-block-content"]')).toHaveCSS(
    'direction',
    'ltr',
  );
});

test('a wide table scrolls in its own box, not the page @mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 240, height: 700 });
  await page.goto(usage);
  await expect(page.getByRole('table')).toBeVisible();
  await expectNoHorizontalScroll(page);
});
