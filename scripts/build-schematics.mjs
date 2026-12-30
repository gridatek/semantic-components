// Puts `ng add` in the built library: its code compiled, the theme it writes,
// and the versions it installs — those the library is made with, from the
// root's package.json.
//
//   npx nx build-schematics ui
//   node scripts/build-schematics.mjs <folder>   (the tests: a folder of theirs)
import { cpSync, globSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

const source = 'packages/ui/schematics';
const target = process.argv[2] ?? 'dist/packages/ui/schematics';

const PACKAGES = [
  '@angular/aria',
  '@angular/cdk',
  'class-variance-authority',
  'cn',
  'tailwindcss',
  '@tailwindcss/postcss',
  'postcss',
  'shadcn',
  'tw-animate-css',
  '@fontsource-variable/geist',
  '@semantic-icons/lucide-icons',
  'temporal-polyfill',
];

rmSync(target, { recursive: true, force: true });
cpSync(source, target, {
  recursive: true,
  filter: (path) => !/\.ts$|tsconfig\.json$/.test(path),
});

for (const name of globSync('**/*.ts', { cwd: source })) {
  const { outputText } = ts.transpileModule(
    readFileSync(join(source, name), 'utf8'),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  );
  writeFileSync(join(target, name.replace(/\.ts$/, '.js')), outputText);
}

// CommonJS, as the CLI loads them; the library itself is not.
writeFileSync(join(target, 'package.json'), '{ "type": "commonjs" }\n');

const { dependencies, devDependencies } = JSON.parse(
  readFileSync('package.json', 'utf8'),
);
const versions = PACKAGES.map((name) => {
  const version = dependencies[name] ?? devDependencies[name];
  if (!version) throw new Error(`${name} isn't in package.json`);
  return [name, `^${version.replace(/^[\^~]/, '')}`];
});
writeFileSync(
  join(target, 'ng-add/versions.json'),
  `${JSON.stringify(Object.fromEntries(versions), null, 2)}\n`,
);
console.log(`Schematics in ${target}.`);
