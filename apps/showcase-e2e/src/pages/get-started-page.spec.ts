import { expectNoA11yViolations } from '../axe';
import { expect, test } from '../test';

test.describe('Get Started Page', () => {
  test('should have no accessibility violations', async ({ page }) => {
    await page.goto('/docs/overview/get-started');
    await expectNoA11yViolations(page);
  });

  test('one command for all of it, then the steps by hand', async ({
    page,
  }) => {
    await page.goto('/docs/overview/get-started');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 2 }).first()).toHaveText(
      'With the Angular CLI',
    );
    await expect(
      main.getByText('npx ng add @semantic-components/ui').first(),
    ).toBeVisible();
    // The theme, read from its file.
    await expect(page.locator('#ui-styles-code')).toContainText(
      "@import 'tailwindcss';",
    );
  });
});
