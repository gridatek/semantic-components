import { workspaceRoot } from '@nx/devkit';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '../test';

test('Changelog: the releases of CHANGELOG.md, with every change', async ({
  page,
}) => {
  const source = readFileSync(
    join(workspaceRoot, 'CHANGELOG.md'),
    'utf8',
  ).replace(/\r\n/g, '\n');
  // An Unreleased with nothing in it doesn't show.
  const releases = source
    .split(/^## /m)
    .slice(1)
    .filter((text) => text.split('\n').slice(1).join('').trim());
  const changes = releases.flatMap((text) =>
    [...text.matchAll(/^- (.+(?:\n {2}.+)*)/gm)].map(([, change]) =>
      change.replace(/\s*\n\s*/g, ' ').replace(/`/g, ''),
    ),
  );

  await page.goto('/docs/overview/changelog');
  await expect(page.locator('h2')).toHaveText(
    releases.map((text) => text.split('\n')[0].replace(/ \(.+\)$/, '')),
  );
  await expect(page.locator('app-changelog-page li')).toHaveText(changes);
});
