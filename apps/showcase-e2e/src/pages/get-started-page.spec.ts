import { workspaceRoot } from '@nx/devkit';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expectNoA11yViolations } from '../axe';
import { expect, test } from '../test';

interface Manifest {
  peerDependencies: Record<string, string>;
  peerDependenciesMeta?: Record<string, { optional?: boolean }>;
}
const manifest = (library: string): Manifest =>
  JSON.parse(
    readFileSync(join(workspaceRoot, library, 'package.json'), 'utf8'),
  );
const ui = manifest('packages/ui');
const styles = manifest('packages/styles');
/** `>=1.2.3` → `1.2.3`. */
const minimum = (range: string) => range.replace(/^>=/, '');

test.describe('Get Started Page', () => {
  test('should have no accessibility violations', async ({ page }) => {
    await page.goto('/docs/overview/get-started');
    await expectNoA11yViolations(page);
  });

  test('what the library needs comes first: its Angular and its Tailwind, as the packages ask, and Signal Forms only', async ({
    page,
  }) => {
    await page.goto('/docs/overview/get-started');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 2 }).first()).toHaveText(
      'What you need',
    );
    const needs = main.getByRole('list', { name: 'What you need' });
    await expect(needs).toContainText(
      `Angular ${minimum(ui.peerDependencies['@angular/core'])}`,
    );
    await expect(needs).toContainText(
      `Tailwind CSS ${minimum(styles.peerDependencies['tailwindcss'])}`,
    );
    await expect(needs).toContainText('no ngModel, no reactive forms');
    await expect(needs.getByRole('link', { name: 'Forms' })).toHaveAttribute(
      'href',
      '/docs/guides/forms',
    );
  });

  test('one command installs what every app needs; the dates have their own', async ({
    page,
  }) => {
    await page.goto('/docs/overview/get-started');
    // The command shown: its package manager's tab.
    const commands = page
      .getByRole('main')
      .locator('app-package-manager-install pre');
    await expect(commands).toHaveCount(2);
    await expect(commands.first()).toContainText('@semantic-components/ui');
    const installed = ((await commands.first().textContent()) ?? '')
      .trim()
      .split(/\s+/)
      .map((name) => name.replace(/(.)@latest$/, '$1'));
    // Every peer an app must have, but what a new Angular app comes with.
    const inEveryApp = /^(@angular\/(core|common|forms|router)|rxjs)$/;
    const peers = [ui, styles].flatMap(
      ({ peerDependencies, peerDependenciesMeta }) =>
        Object.keys(peerDependencies).filter(
          (name) =>
            !peerDependenciesMeta?.[name]?.optional && !inEveryApp.test(name),
        ),
    );
    expect(peers).toContain('@angular/aria');
    expect(installed).toEqual(expect.arrayContaining(peers));
    await expect(commands.last()).toContainText('temporal-polyfill');
    // In the HTML as an attribute: where the docs' Markdown version reads it
    // (scripts/prerender-markdown.mjs), a binding leaves none.
    await expect(
      page.locator('app-package-manager-install').first(),
    ).toHaveAttribute('packages', /^@semantic-components/);
  });
});
