// Checks that Node can load the built packages, every entry point of them:
// `ng test` leaves npm packages to Node. Angular's compiler is loaded first,
// as the tests do: a library is published partly compiled. Without Temporal,
// which not every Node has: an app that shows no date never needs it.
//
//   npx nx check-node-imports ui
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const packages = ['ui', 'styles'].map((folder) => {
  const manifest = resolve('dist/packages', folder, 'package.json');
  return { manifest, ...JSON.parse(readFileSync(manifest, 'utf8')) };
});

// Found as if installed: Node lets a package import itself by its name, so
// each is asked for from its own folder.
registerHooks({
  resolve(specifier, context, next) {
    const from = packages.find(({ name }) =>
      `${specifier}/`.startsWith(`${name}/`),
    );
    return next(
      specifier,
      from
        ? { ...context, parentURL: pathToFileURL(from.manifest).href }
        : context,
    );
  },
});

await import('@angular/compiler');
delete globalThis.Temporal;

const entries = packages.flatMap(({ name, exports }) =>
  Object.keys(exports)
    .filter((path) => /\.m?js$/.test(exports[path].default))
    .map((path) => name + path.slice(1)),
);
const failures = [];
for (const entry of entries)
  await import(entry).catch(({ message }) =>
    failures.push(`  ${entry}: ${message}`),
  );

if (failures.length) {
  console.error(["Node can't load:", ...failures].join('\n'));
  process.exit(1);
}
console.log(`Node loads the ${entries.length} entry points.`);
