// Checks that a control in an app's first load doesn't bring signal forms with
// it. Bundlers split code by file: once a lazy page uses `scField`, `field.js`
// joins the first load if a control there reads anything from it. So it does if
// the control goes through an index that names an export (`export { … } from`):
// such an index stays in the bundle, with all it exports.
//
// The built library is bundled as in an app, with Angular's own esbuild: a
// shell with every export but those that need signal forms, and a page with
// them all.
//
//   npx nx check-first-load ui
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const { build } = createRequire(import.meta.resolve('@angular/build'))(
  'esbuild',
);

/** What needs signal forms: the field, and the parts that inject its class. */
const NEED_FORMS =
  /^(ScField|Sc(Number(?!Ticker)|RangeSlider|Rating)\w*|SC_NUMBER_\w+)$/;

const FORMS = /@angular\/forms\//;
const dist = resolve('dist/packages');

/** The bundle of modules given as text, by name. */
const bundle = async (modules) => {
  const { metafile } = await build({
    entryPoints: Object.keys(modules),
    plugins: [
      {
        name: 'modules',
        setup({ onResolve, onLoad }) {
          onResolve({ filter: /./ }, ({ path, kind }) =>
            kind === 'entry-point' ? { path, namespace: 'app' } : undefined,
          );
          onLoad({ filter: /./, namespace: 'app' }, ({ path }) => ({
            contents: modules[path],
            resolveDir: dist,
          }));
        },
      },
    ],
    alias: {
      '@semantic-components/ui': `${dist}/ui`,
      '@semantic-components/styles': `${dist}/styles`,
    },
    bundle: true,
    splitting: true,
    format: 'esm',
    outdir: 'out',
    write: false,
    metafile: true,
    logLevel: 'error',
  });
  return metafile;
};
const entry = ({ outputs }, name) =>
  Object.keys(outputs).find(
    (file) => outputs[file].entryPoint === `app:${name}`,
  );

const page = `export * from '@semantic-components/ui';`;
const all = await bundle({ page });
const names = all.outputs[entry(all, 'page')].exports;
const controls = names.filter((name) => !NEED_FORMS.test(name));

const app = await bundle({
  page,
  shell: `export { ${controls.join(', ')} } from '@semantic-components/ui';`,
});

/** The shell's first load: its chunk, and the ones it imports. */
const chunks = new Set([entry(app, 'shell')]);
for (const chunk of chunks)
  for (const { path, kind } of app.outputs[chunk].imports)
    if (kind === 'import-statement') chunks.add(path);

const culprits = [...chunks]
  .flatMap((chunk) => Object.keys(app.outputs[chunk].inputs))
  .filter(
    (file) =>
      !FORMS.test(file) &&
      app.inputs[file]?.imports.some(({ path }) => FORMS.test(path)),
  );

if (culprits.length) {
  console.error(
    [
      'Signal forms are in the first load of an app whose shell has no field:',
      ...culprits.map((file) => `  ${file} brings them`),
      'Move what the controls read to a file of its own, and export whole files',
      '(`export *`) from the index. A part that needs signal forms: NEED_FORMS.',
    ].join('\n'),
  );
  process.exit(1);
}
console.log(
  `${controls.length} of ${names.length} exports, in a first load: no signal forms.`,
);
