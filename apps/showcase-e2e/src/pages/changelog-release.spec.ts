import { workspaceRoot } from '@nx/devkit';
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// No page: CHANGELOG.md itself, and the script a release runs on it.

/** The script's result on a changelog, `ui` being at 0.85.0. */
function release(folder: string, changelog: string, bump: string): string {
  mkdirSync(join(folder, 'packages/ui'), { recursive: true });
  writeFileSync(
    join(folder, 'packages/ui/package.json'),
    JSON.stringify({ version: '0.85.0' }),
  );
  writeFileSync(join(folder, 'CHANGELOG.md'), changelog);
  execFileSync(
    process.execPath,
    [join(workspaceRoot, 'scripts/release-changelog.mjs'), bump],
    { cwd: folder, stdio: 'pipe' },
  );
  return readFileSync(join(folder, 'CHANGELOG.md'), 'utf8').replace(
    /\(\d{4}-\d{2}-\d{2}\)/g,
    '(DATE)',
  );
}

const BEFORE = '# Changelog\n\nWhat changed.\n\n## Unreleased\n';
const OLDER = '\n## 0.85.0 (2026-12-26)\n\n### Fixed\n\n- A dot.\n';

test.describe('A release', () => {
  test('names what was unreleased, with its date, and starts a new list', () => {
    const added = '\n### Added\n\n- A part, `scNew`.\n';
    expect(
      release(test.info().outputPath('named'), BEFORE + added + OLDER, 'minor'),
    ).toBe(
      BEFORE +
        '\n## 0.86.0 (DATE)\n' +
        added +
        OLDER.replace(/\(.+\)/, '(DATE)'),
    );
  });

  test('says so when there is nothing to tell', () => {
    expect(
      release(test.info().outputPath('empty'), BEFORE + OLDER, 'minor'),
    ).toBe(
      BEFORE +
        '\n## 0.86.0 (DATE)\n\nMaintenance only.\n' +
        OLDER.replace(/\(.+\)/, '(DATE)'),
    );
  });

  for (const [bump, version] of [
    ['patch', '0.85.1'],
    ['major', '1.0.0'],
    ['1.2.3', '1.2.3'],
  ]) {
    test(`${bump}: ${version}`, () => {
      expect(release(test.info().outputPath(bump), BEFORE, bump)).toContain(
        `\n## ${version} (DATE)\n`,
      );
    });
  }

  test('refuses what is no version, and a changelog with no Unreleased', () => {
    expect(() =>
      release(test.info().outputPath('bad'), BEFORE, 'big'),
    ).toThrow();
    expect(() =>
      release(test.info().outputPath('none'), '# Changelog\n', 'minor'),
    ).toThrow();
  });
});

test('CHANGELOG.md: Unreleased first, then versions, each change in a group', () => {
  const source = readFileSync(join(workspaceRoot, 'CHANGELOG.md'), 'utf8');
  const [, ...releases] = source.replace(/\r\n/g, '\n').split(/^## /m);
  expect(releases[0]).toMatch(/^Unreleased\n/);
  for (const text of releases.slice(1)) {
    expect(text).toMatch(/^\d+\.\d+\.\d+ \(\d{4}-\d{2}-\d{2}\)\n/);
  }
  for (const text of releases) {
    const [before, ...groups] = text.split(/^### /m);
    expect(before, 'a change outside a group').not.toMatch(/^- /m);
    const titles = groups.map((group) => group.split('\n')[0]);
    // In this order, each once.
    expect(titles).toEqual(
      ['Added', 'Changed', 'Removed', 'Fixed'].filter((title) =>
        titles.includes(title),
      ),
    );
    for (const group of groups) expect(group, 'an empty group').toMatch(/^- /m);
  }
});
