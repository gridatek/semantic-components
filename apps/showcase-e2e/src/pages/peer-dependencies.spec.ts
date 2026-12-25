import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * What an app must have beside the libraries: each at least as new as the one
 * they are made with — an older one may lack what they use, and nothing says
 * it (Tailwind leaves out, in silence, a class it doesn't know). Plain files:
 * no page.
 */
const root = join(__dirname, '../../../..');
const manifest = (path: string): Record<string, Record<string, string>> =>
  JSON.parse(readFileSync(join(root, path, 'package.json'), 'utf8'));

const { dependencies, devDependencies } = manifest('.');
const installed: Record<string, string> = {
  ...devDependencies,
  ...dependencies,
};

for (const library of ['packages/ui', 'packages/styles'])
  test(`${library}: its peers are as new as those installed here`, () => {
    const { peerDependencies } = manifest(library);
    // Its sister library has the same version, and isn't installed here.
    const names = Object.keys(peerDependencies).filter((n) => n in installed);
    const expected = names.map((n) => [
      n,
      `>=${installed[n].replace(/^[\^~]/, '')}`,
    ]);
    expect(names.map((n) => [n, peerDependencies[n]])).toEqual(expected);
  });

test('the styles ask for Tailwind: their classes are its own', () => {
  expect(manifest('packages/styles').peerDependencies).toHaveProperty(
    'tailwindcss',
  );
});
