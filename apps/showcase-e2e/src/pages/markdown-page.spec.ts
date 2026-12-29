import { expectNoA11yViolations } from '../axe';
import { expectNoHorizontalScroll } from '../mobile';
import { expect, test } from '../test';

const url = '/docs/components/markdown';

test.describe('Markdown Page', () => {
  test('should have no accessibility violations', async ({ page }) => {
    await page.goto(url);
    await expectNoA11yViolations(page);
  });

  test('should have no accessibility violations in dark mode', async ({
    page,
  }) => {
    await page.goto(url);
    await expectNoA11yViolations(page, { dark: true });
  });

  test('API reference: the parts and the inputs', async ({ page }) => {
    await page.goto(url);
    const first = (name: string) =>
      page
        .getByRole('region', { name })
        .getByRole('row')
        .locator('td:first-child');
    await expect(first('Markdown parts')).toHaveText([
      'ScMarkdown',
      'ScMarkdownCode',
    ]);
    await expect(first('ScMarkdown inputs')).toHaveText([
      'scMarkdown',
      'streaming',
      'images',
    ]);
  });

  test('the page fits a phone @mobile', async ({ page }) => {
    await page.goto(url);
    await page
      .getByRole('heading', { name: 'API reference' })
      .scrollIntoViewIfNeeded();
    await expectNoHorizontalScroll(page);
  });
});
