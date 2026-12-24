// Completes the relative imports of the built library: `./input` becomes
// `./input.js`, `../field` becomes `../field/index.js`. The build leaves them
// as the sources have them: a bundler completes them, Node doesn't.
//
//   npx nx add-import-extensions ui
import { globSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import ts from 'typescript';

const folder = 'dist/packages/ui/esm2022';
const isFile = (path) =>
  statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;

let completed = 0;
for (const name of globSync('**/*.js', { cwd: folder })) {
  const file = resolve(folder, name);
  const source = readFileSync(file, 'utf8');
  const imports = ts
    .preProcessFile(source)
    .importedFiles.filter(({ fileName }) => fileName.startsWith('.'));
  let code = source;
  // The last one first: the positions of the others stay right.
  for (const { fileName: path, pos } of imports.reverse()) {
    const full = [path, `${path}.js`, `${path}/index.js`].find((candidate) =>
      isFile(resolve(dirname(file), candidate)),
    );
    if (!full) throw new Error(`${file} imports '${path}': no such file`);
    if (full === path) continue;
    const start = code.indexOf(path, pos);
    code = code.slice(0, start) + full + code.slice(start + path.length);
    completed++;
  }
  if (code !== source) writeFileSync(file, code);
}
console.log(`${completed} imports completed.`);
