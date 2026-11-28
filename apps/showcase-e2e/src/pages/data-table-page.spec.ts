import { expectNoA11yViolations } from '../axe';
import { expect, test } from '../test';

test.describe('Data Table Page', () => {
  test('sections in order, and no axe violations', async ({ page }) => {
    await page.goto('/docs/components/data-table');
    await expect(page.locator('h2')).toHaveText([
      'Installation',
      'Usage',
      'Anatomy',
      'TanStack Table',
      'Accessibility',
      'Examples',
      'API reference',
    ]);
    await expectNoA11yViolations(page);
    await expectNoA11yViolations(page, { dark: true });
  });
});

test("Select All's input is mode ('page' or 'all'), not scope — an HTML attribute (th's), which angular-eslint reserves", async ({
  page,
}) => {
  await page.goto('/docs/components/data-table');
  const row = page.getByRole('row', { name: /ScDataTableSelectAll/ });
  await expect(row).toContainText("mode ('page', default, or 'all')");
  await expect(row).not.toContainText('scope');
});
