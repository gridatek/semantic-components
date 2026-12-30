import {
  SchematicTestRunner,
  type UnitTestTree,
} from '@angular-devkit/schematics/testing';
import { workspaceRoot } from '@nx/devkit';
import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * `ng add @semantic-components/ui`, on apps as `ng new` makes them. In
 * memory: no page, nothing installed.
 */
const read = (path: string) => readFileSync(join(workspaceRoot, path), 'utf8');
const manifest = (path: string) => JSON.parse(read(`${path}/package.json`));
const theme = read('packages/ui/schematics/ng-add/theme.css');

let runner: SchematicTestRunner;

test.beforeAll(({ browserName: _ }, testInfo) => {
  // As published: the schematics beside the package's package.json.
  const folder = testInfo.outputPath('ui');
  mkdirSync(folder, { recursive: true });
  copyFileSync(
    join(workspaceRoot, 'packages/ui/package.json'),
    join(folder, 'package.json'),
  );
  execFileSync(
    process.execPath,
    ['scripts/build-schematics.mjs', join(folder, 'schematics')],
    { cwd: workspaceRoot },
  );
  runner = new SchematicTestRunner(
    'ui',
    join(folder, 'schematics/collection.json'),
  );
});

/** A new app; in `projects/` with `root: 'projects/shop'`. */
async function app(options: Record<string, unknown> = {}) {
  const workspace = await runner.runExternalSchematic(
    '@schematics/angular',
    'workspace',
    { name: 'shop', version: '22.0.0' },
  );
  return runner.runExternalSchematic(
    '@schematics/angular',
    'application',
    { name: 'shop', projectRoot: '', skipInstall: true, ...options },
    workspace,
  );
}

const add = (tree: UnitTestTree, options: Record<string, unknown> = {}) =>
  runner.runSchematic('ng-add', { project: 'shop', ...options }, tree);

const json = (tree: UnitTestTree, path: string) =>
  JSON.parse(tree.readContent(path));
const build = (tree: UnitTestTree) =>
  json(tree, '/angular.json').projects.shop.architect.build.options;
const count = (text: string, part: string) => text.split(part).length - 1;

test('a new app: the packages, as new as the library asks', async () => {
  const { dependencies, devDependencies } = json(
    await add(await app()),
    '/package.json',
  );
  const { version, peerDependencies, peerDependenciesMeta } =
    manifest('packages/ui');
  const installed = { ...dependencies, ...devDependencies };
  // Its sister library: the same version.
  expect(installed['@semantic-components/styles']).toBe(`^${version}`);
  // What the library must have, and what the theme and the examples use.
  const needed = Object.keys(peerDependencies).filter(
    (name) => !peerDependenciesMeta[name]?.optional,
  );
  for (const name of [
    ...needed,
    'tailwindcss',
    '@tailwindcss/postcss',
    'postcss',
    'shadcn',
    'tw-animate-css',
    '@fontsource-variable/geist',
    '@semantic-icons/lucide-icons',
  ])
    expect(installed, name).toHaveProperty([name]);
  for (const name of ['@angular/aria', '@angular/cdk', 'cn'])
    expect(installed[name], name).toBe(
      peerDependencies[name].replace('>=', '^'),
    );
  // Not asked for: no polyfill.
  expect(installed).not.toHaveProperty(['temporal-polyfill']);
});

test('a new app: Tailwind, the theme, and nothing else', async () => {
  const before = await app();
  const config = before.readContent('/angular.json');
  const main = before.readContent('/src/app/app.config.ts');
  const tree = await add(before);
  expect(json(tree, '/.postcssrc.json')).toEqual({
    plugins: { '@tailwindcss/postcss': {} },
  });
  const styles = tree.readContent('/src/styles.css');
  expect(styles).toContain(theme.trim());
  // Nova is the components' own: no provider.
  expect(tree.readContent('/angular.json')).toBe(config);
  expect(tree.readContent('/src/app/app.config.ts')).toBe(main);
});

test('a stylesheet with rules: its imports before the theme, its rules after', async () => {
  const tree = await app();
  const font =
    "@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500&display=swap');";
  tree.overwrite(
    '/src/styles.css',
    `/* @import 'mine.css'; */\n${font}\n@import "tailwindcss";\n\nbody {\n  margin: 0;\n}\n`,
  );
  const styles = (await add(tree)).readContent('/src/styles.css');
  expect(styles.match(/@import ['"]tailwindcss['"]/g)).toHaveLength(1);
  expect(styles).toContain("/* @import 'mine.css'; */");
  // CSS drops an import that comes after a rule.
  expect(styles.indexOf(font)).toBeGreaterThan(-1);
  expect(styles.indexOf(font)).toBeLessThan(styles.indexOf('@source'));
  expect(styles.indexOf('body {\n  margin: 0;')).toBeGreaterThan(
    styles.lastIndexOf('--sc-'),
  );
});

test('an app in projects/, in SCSS: a stylesheet of its own, its paths right', async () => {
  const tree = await add(
    await app({ projectRoot: 'projects/shop', style: 'scss' }),
  );
  expect(build(tree).styles).toEqual([
    'projects/shop/src/tailwind.css',
    'projects/shop/src/styles.scss',
  ]);
  const styles = tree.readContent('/projects/shop/src/tailwind.css');
  expect(styles).toContain(
    "@source '../../../node_modules/@semantic-components/ui';",
  );
  expect(styles).not.toContain("'../node_modules");
  expect(tree.exists('/projects/shop/.postcssrc.json')).toBe(true);
});

test('another style: its files, and the provider', async () => {
  const tree = await add(await app(), { style: 'lyra' });
  const styles = tree.readContent('/src/styles.css');
  expect(styles).toContain('styles/lyra/typeset-variables.css');
  expect(styles).toContain('styles/lyra/scrollbar-variables.css');
  expect(styles).toContain('semantic-components-styles-lyra.mjs');
  expect(styles).not.toContain('styles/nova');
  expect(styles).not.toContain('styles-nova');
  const config = tree.readContent('/src/app/app.config.ts');
  expect(config).toContain("from '@semantic-components/styles/lyra'");
  expect(config).toContain(
    'provideSemanticComponents({ preset: { style: lyra } })',
  );
});

test('the dates: Temporal filled in, in the browser and on the server', async () => {
  const tree = await add(await app({ ssr: true }), { temporal: true });
  expect(json(tree, '/package.json').dependencies).toHaveProperty([
    'temporal-polyfill',
  ]);
  expect(build(tree).polyfills).toEqual(['temporal-polyfill/global']);
  expect(tree.readContent('/src/main.server.ts')).toMatch(
    /^import 'temporal-polyfill\/global';\n/,
  );
});

test('twice: nothing written twice', async () => {
  const options = { style: 'lyra', temporal: true };
  const once = await add(await app({ ssr: true }), options);
  const files = [
    '/package.json',
    '/angular.json',
    '/.postcssrc.json',
    '/src/styles.css',
    '/src/main.server.ts',
    '/src/app/app.config.ts',
  ];
  const before = files.map((file) => once.readContent(file));
  const twice = await add(once, options);
  expect(files.map((file) => twice.readContent(file))).toEqual(before);
});

test('what the app has: an old Tailwind updated, the rest kept', async () => {
  const tree = await app();
  const manifest = json(tree, '/package.json');
  manifest.devDependencies['tailwindcss'] = '^4.0.0';
  manifest.devDependencies['@tailwindcss/postcss'] = '^99.0.0';
  manifest.dependencies['cn'] = '^99.0.0';
  tree.overwrite('/package.json', JSON.stringify(manifest));
  tree.create(
    '/postcss.config.json',
    JSON.stringify({ plugins: { autoprefixer: {} } }),
  );
  const added = await add(tree);
  const { dependencies, devDependencies } = json(added, '/package.json');
  // Updated where it is, not added a second time.
  expect(devDependencies['tailwindcss']).not.toBe('^4.0.0');
  expect(dependencies).not.toHaveProperty(['tailwindcss']);
  expect(devDependencies['@tailwindcss/postcss']).toBe('^99.0.0');
  expect(dependencies['cn']).toBe('^99.0.0');
  expect(json(added, '/postcss.config.json').plugins).toEqual({
    autoprefixer: {},
    '@tailwindcss/postcss': {},
  });
  expect(added.exists('/.postcssrc.json')).toBe(false);
});

test('an app on a newer Angular: Aria and the CDK of that Angular', async () => {
  const tree = await app();
  const manifest = json(tree, '/package.json');
  manifest.dependencies['@angular/core'] = '^99.1.2';
  tree.overwrite('/package.json', JSON.stringify(manifest));
  const { dependencies } = json(await add(tree), '/package.json');
  expect(dependencies['@angular/aria']).toBe('^99.0.0');
  expect(dependencies['@angular/cdk']).toBe('^99.0.0');
});

test('Get started shows the theme it writes', () => {
  expect(count(theme, "@import 'tailwindcss';")).toBe(1);
  expect(
    read('apps/showcase/src/app/pages/overview/get-started-page.ts'),
  ).toContain('packages/ui/schematics/ng-add/theme.css');
});
