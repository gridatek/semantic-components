import { twMerge } from 'cn';
import { expect, test } from '../test';
import { currentStyle, styleName } from './style';

test.describe('Empty in its style', () => {
  test('a full-page empty state styles its h1', async ({ page }) => {
    await page.goto('/demos/empty/input-group-empty-demo');
    const title = page.getByRole('heading', {
      name: '404 - Not Found',
      level: 1,
    });
    for (const token of currentStyle().empty.title.split(/\s+/)) {
      await expect(title).toContainClass(token);
    }
  });

  test(`an empty state, its media, title and body have their style's classes`, async ({
    page,
  }) => {
    const styles = currentStyle();
    const style = styleName();
    await page.goto('/demos/empty/outline-empty-demo');
    for (const [target, wanted, what] of [
      [
        page.locator('[scEmpty]').first(),
        `${styles.empty.root} border`,
        'root',
      ],
      [
        page.locator('[scEmptyMedia]').first(),
        styles.empty.media({ variant: 'icon' }),
        'media',
      ],
      [page.locator('[scEmptyTitle]').first(), styles.empty.title, 'title'],
      [page.locator('[scEmptyBody]').first(), styles.empty.body, 'body'],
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
