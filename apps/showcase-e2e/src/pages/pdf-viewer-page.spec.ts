import { expectNoA11yViolations } from '../axe';
import { test } from '../test';

test.describe('PDF Viewer Page', () => {
  test('should have no accessibility violations', async ({ page }) => {
    // A full axe run on a page of viewers: about 19s, more under CI load.
    test.slow();
    await page.goto('/docs/components/pdf-viewer');
    await expectNoA11yViolations(page);
  });
});
