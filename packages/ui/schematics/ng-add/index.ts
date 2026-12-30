import {
  type Rule,
  SchematicsException,
  type Tree,
  chain,
} from '@angular-devkit/schematics';
import {
  DependencyType,
  ExistingBehavior,
  type ProjectDefinition,
  addDependency,
  addRootProvider,
  readWorkspace,
  updateWorkspace,
} from '@schematics/angular/utility';
import { getDependency } from '@schematics/angular/utility/dependency';
import { JSONFile } from '@schematics/angular/utility/json-file';
import { readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path/posix';

/** As in schema.json. */
interface Options {
  project: string;
  style: string;
  temporal: boolean;
}

type Json = Record<string, string>;

const readJson = (path: string): Json =>
  JSON.parse(readFileSync(`${__dirname}/${path}`, 'utf8'));

/**
 * Sets up the app the command runs in, or the one `--project` names. Not with
 * `createProjectSchematic`: the CLI gives a library's schematics another
 * `utility/project`, without it.
 */
export function ngAdd({ project: name, style, temporal }: Options): Rule {
  return async (tree) => {
    const project = (await readWorkspace(tree)).projects.get(name);
    if (!project?.targets.has('build'))
      throw new SchematicsException(`"${name}" isn't an app: it has no build.`);
    return chain([
      addPackages(temporal),
      addTailwind(project),
      addTheme(name, project, style),
      temporal ? addTemporal(name, project) : chain([]),
    ]);
  };
}

/** What the app needs beside the library, which `ng add` has installed. */
function addPackages(temporal: boolean): Rule {
  return (tree) => {
    // Those this version is made with: written by scripts/build-schematics.mjs.
    const versions = readJson('versions.json');
    // Read as it is published: a release changes it after the build.
    versions['@semantic-components/styles'] =
      `^${readJson('../../package.json')['version']}`;
    if (!temporal) delete versions['temporal-polyfill'];

    // On a newer Angular than ours, the Aria and the CDK of that one.
    const angular = numbers(getDependency(tree, '@angular/core')?.version)[0];
    for (const name of ['@angular/aria', '@angular/cdk'])
      if (angular > numbers(versions[name])[0])
        versions[name] = `^${angular}.0.0`;

    return chain(
      Object.entries(versions).map(([name, version]) => {
        const found = getDependency(tree, name);
        const css = /^(tailwindcss|@tailwindcss\/postcss|postcss)$/.test(name);
        return addDependency(name, version, {
          type:
            found?.type ?? (css ? DependencyType.Dev : DependencyType.Default),
          // An older Tailwind leaves out the classes it doesn't know.
          existing:
            css && isOlder(found?.version, version)
              ? ExistingBehavior.Replace
              : ExistingBehavior.Skip,
        });
      }),
    );
  };
}

/** Tailwind's plugin, where the build looks for it: the app, then the root. */
function addTailwind(project: ProjectDefinition): Rule {
  return (tree) => {
    const path = [join('/', project.root), '/']
      .flatMap((folder) => [
        join(folder, 'postcss.config.json'),
        join(folder, '.postcssrc.json'),
      ])
      .find((file) => tree.exists(file));
    if (!path) {
      const config = { plugins: { '@tailwindcss/postcss': {} } };
      tree.create(
        join('/', project.root, '.postcssrc.json'),
        `${JSON.stringify(config, null, 2)}\n`,
      );
      return;
    }
    const config = new JSONFile(tree, path);
    const plugin = ['plugins', '@tailwindcss/postcss'];
    if (config.get(plugin) === undefined) config.modify(plugin, {});
  };
}

/** The theme in the app's stylesheet, and the style it names. */
function addTheme(
  name: string,
  project: ProjectDefinition,
  style: string,
): Rule {
  return (tree, context) => {
    const sheets = stylesheets(project, tree);
    const done = sheets.find((path) =>
      tree.readText(path).includes('@semantic-components/styles/'),
    );
    if (done) {
      context.logger.info(`${done} has the theme already: left as it is.`);
      return;
    }

    const source = join('/', project.sourceRoot ?? join(project.root, 'src'));
    // Tailwind doesn't go through Sass or Less: there, a file of its own.
    const path =
      sheets.find((sheet) => TAILWIND.test(tree.readText(sheet))) ??
      sheets[0] ??
      join(source, 'tailwind.css');
    const css = theme(path, style);
    if (tree.exists(path))
      tree.overwrite(path, merge(css, tree.readText(path)));
    else tree.create(path, css);

    return chain([
      sheets.length ? chain([]) : addStylesheet(name, path.slice(1)),
      // Nova is what the components have without being told.
      style === 'nova'
        ? chain([])
        : addRootProvider(
            name,
            ({ code, external }) =>
              code`${external('provideSemanticComponents', '@semantic-components/ui')}({ preset: { style: ${external(style, `@semantic-components/styles/${style}`)} } })`,
          ),
    ]);
  };
}

/** The app's own `.css` files among its build's `styles`. */
function stylesheets(project: ProjectDefinition, tree: Tree): string[] {
  const styles = (project.targets.get('build')?.options?.['styles'] ?? []) as (
    string | { input: string }
  )[];
  return styles
    .map((entry) => join('/', typeof entry === 'string' ? entry : entry.input))
    .filter(
      (path) =>
        path.endsWith('.css') &&
        !path.includes('/node_modules/') &&
        tree.exists(path),
    );
}

/** First in the build's `styles`, and in those of its configurations. */
function addStylesheet(name: string, path: string): Rule {
  return updateWorkspace((workspace) => {
    const build = workspace.projects.get(name)?.targets.get('build');
    if (!build) return;
    build.options ??= {};
    build.options['styles'] ??= [];
    for (const options of [
      build.options,
      ...Object.values(build.configurations ?? {}),
    ])
      if (Array.isArray(options?.['styles'])) options['styles'].unshift(path);
  });
}

/** The theme for a stylesheet: in its style, its paths from there. */
function theme(path: string, style: string): string {
  return readFileSync(`${__dirname}/theme.css`, 'utf8')
    .replaceAll('../node_modules', relative(dirname(path), '/node_modules'))
    .replaceAll('styles/nova/', `styles/${style}/`)
    .replaceAll('styles-nova.mjs', `styles-${style}.mjs`);
}

const TAILWIND = /@import\s+(url\()?["']tailwindcss["']/;

/** Two stylesheets in one: the imports of both first, as CSS wants them. */
function merge(first: string, second: string): string {
  const [ours, theirs] = [first, second].map(splitImports);
  return [
    // The theme imports Tailwind.
    [...ours.imports, ...theirs.imports.filter((i) => !TAILWIND.test(i))],
    [''],
    [ours.rules],
    theirs.rules ? ['', theirs.rules] : [],
    [''],
  ]
    .flat()
    .join('\n');
}

function splitImports(css: string): { imports: string[]; rules: string } {
  const imports: string[] = [];
  const rules = css.replace(
    // Comments too, to pass over what they hold; an address may hold a `;`.
    /\/\*[\s\S]*?\*\/|@import\s(?:"[^"]*"|'[^']*'|[^;"'])*;\s*/g,
    (found) => {
      if (found.startsWith('/*')) return found;
      imports.push(found.trim());
      return '';
    },
  );
  return { imports, rules: rules.trim() };
}

/** Temporal filled in where it is missing: in the browser, and on the server. */
function addTemporal(name: string, project: ProjectDefinition): Rule {
  const polyfill = 'temporal-polyfill/global';
  return (tree) => {
    const server = project.targets.get('build')?.options?.['server'];
    if (typeof server === 'string' && tree.exists(server)) {
      const code = tree.readText(server);
      if (!code.includes(polyfill))
        tree.overwrite(server, `import '${polyfill}';\n${code}`);
    }
    return updateWorkspace((workspace) => {
      const build = workspace.projects.get(name)?.targets.get('build');
      if (!build) return;
      const polyfills = [build.options?.['polyfills'] ?? []].flat();
      if (polyfills.includes(polyfill)) return;
      build.options = {
        ...build.options,
        polyfills: [...polyfills, polyfill],
      };
    });
  };
}

/** `^4.3.5` → 4, 3, 5; what isn't a version (`latest`…) → nothing. */
const numbers = (version = ''): number[] =>
  /^[\^~>=\s]*(\d+)(?:\.(\d+))?(?:\.(\d+))?/
    .exec(version)
    ?.slice(1)
    .map((part) => Number(part ?? 0)) ?? [];

function isOlder(version: string | undefined, than: string): boolean {
  const [a, b] = [numbers(version), numbers(than)];
  const differs = a.findIndex((part, index) => part !== b[index]);
  return differs > -1 && a[differs] < b[differs];
}
