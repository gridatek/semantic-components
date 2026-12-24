import { expectNoA11yViolations } from '../axe';
import { expectNoHorizontalScroll } from '../mobile';
import { expect, test } from '../test';

test.describe('Code Block Page', () => {
  test('should have no accessibility violations', async ({ page }) => {
    await page.goto('/docs/components/code-block');
    await expectNoA11yViolations(page);
  });

  test('should have no accessibility violations in dark mode', async ({
    page,
  }) => {
    await page.goto('/docs/components/code-block');
    await expectNoA11yViolations(page, { dark: true });
  });

  test('API reference: every part', async ({ page }) => {
    await page.goto('/docs/components/code-block');
    const table = page.getByRole('region', { name: 'Code Block parts' });
    await expect(table.getByRole('row').locator('td:first-child')).toHaveText([
      'ScCodeBlock',
      'ScCodeBlockHeader, ScCodeBlockTitle',
      'ScCodeBlockActions',
      'ScCodeBlockCopy',
      'ScCodeBlockContent',
      'ScCodeBlockFooter',
    ]);
  });

  test('the code reads the same as the page starts: never twice while the app settles', async ({
    page,
  }) => {
    test.slow();
    // The app isn't stable until its data comes: late here. In the ssr job, what
    // is left of the server's HTML goes only then.
    await page.route('**/components.json', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue().catch(() => undefined);
    });
    // Frame by frame, the first block's text.
    await page.addInitScript(() => {
      const w = window as unknown as { texts: string[] };
      w.texts = [];
      const check = () => {
        const text = document.querySelector(
          'pre[data-slot="code-block-content"]',
        )?.textContent;
        if (text && !w.texts.includes(text)) w.texts.push(text);
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    });
    await page.goto('/docs/components/code-block');
    const code = page.locator('pre[data-slot="code-block-content"]').first();
    // Every block of the page is coloured at once: 5 to 7 s in WebKit on CI.
    await expect(code.locator('[style*="--shiki-light"]')).not.toHaveCount(0, {
      timeout: 30_000,
    });
    await expect(code).toBeVisible();
    expect(
      await page.evaluate(
        () => (window as unknown as { texts: string[] }).texts,
      ),
    ).toHaveLength(1);
  });

  test('the page fits a phone, its tables scrolling in their own box @mobile', async ({
    page,
  }) => {
    await page.goto('/docs/components/code-block');
    await page
      .getByRole('heading', { name: 'API reference' })
      .scrollIntoViewIfNeeded();
    await expectNoHorizontalScroll(page);
  });
});
