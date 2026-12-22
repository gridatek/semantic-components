// Every prerendered page again, in each of the other styles, after
// `nx build showcase -c prerender` (deploy.yml runs it, then
// prerender-finish.mjs). See docs/seo.md.
//
// The build renders the pages in one style (lyra). A style is classes, which
// the app can't change on a page it keeps (hydration), so a visitor with
// another one needs their own copy: `_styles/<style>/docs/components/button.html`,
// which `_worker.js` (Cloudflare) sends at the page's own address, by the
// `sc-style` cookie.
//
// Same build, same scripts: its server bundle renders them, as Angular's own
// prerender does, each page as if asked by a visitor who saved that style.
//
// Also writes `_routes.json`: the worker is called for pages only; the
// scripts, styles, images and demos stay plain files (free, unlimited).
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  Worker,
  isMainThread,
  parentPort,
  workerData,
} from 'node:worker_threads';

const dist = resolve('dist/apps/showcase');
const browser = join(dist, 'browser');
const server = (name) => pathToFileURL(join(dist, 'server', name)).href;

/** Where Angular's prerender says the app is: no server there. */
const origin = 'http://ng-localhost';

if (isMainThread) await main();
else await renderPages(workerData);

async function main() {
  const routes = Object.keys(
    JSON.parse(readFileSync(join(dist, 'prerendered-routes.json'), 'utf8'))
      .routes,
  );
  // The styles: each has its stylesheets in the build. All but the pages' own.
  const own = readFileSync(join(browser, 'index.html'), 'utf8').match(
    /<html[^>]* data-sc-style="([^"]+)"/,
  )?.[1];
  const styles = readdirSync(browser)
    .map((name) => name.match(/^typeset-variables-(\w+)\.css$/)?.[1])
    .filter((name) => name && name !== own);
  if (!own || !styles.length) throw new Error('No styles found in the build');

  // Shared between threads: each takes the next page until none is left.
  const pages = styles.flatMap((style) =>
    routes.map((route) => ({ style, route })),
  );
  const next = new Int32Array(new SharedArrayBuffer(4));
  const threads = Math.min(4, availableParallelism());
  await Promise.all(
    Array.from(
      { length: threads },
      () =>
        new Promise((done, fail) => {
          const worker = new Worker(new URL(import.meta.url), {
            workerData: { pages, next },
          });
          worker.on('message', done);
          worker.on('error', fail);
          worker.on('exit', (code) => code && fail(new Error(`Exit ${code}`)));
        }),
    ),
  );

  // The pages' addresses: `/customize`, or a whole section, `/docs/*`.
  const include = new Set(
    routes
      .filter((route) => route !== '/404')
      .map((route) => {
        const [, section, ...rest] = route.split('/');
        return rest.length ? `/${section}/*` : `/${section}`;
      }),
  );
  writeFileSync(
    join(browser, '_routes.json'),
    JSON.stringify(
      { version: 1, include: [...include], exclude: ['/*.md'] },
      null,
      2,
    ),
  );
  console.log(
    `${pages.length} pages: ${routes.length} in ${styles.join(', ')} (${own}: the build's own)`,
  );
}

async function renderPages({ pages, next }) {
  // The app's own files (config.json…), read from the build.
  const fetchOutside = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input, origin);
    if (url.origin !== origin) return fetchOutside(input, init);
    const path = join(browser, decodeURIComponent(url.pathname));
    return existsSync(path)
      ? new Response(readFileSync(path))
      : new Response(null, { status: 404 });
  };

  // Rendered per request, not served from the build's files: a request has
  // the visitor's cookie, which the app reads (`ScStorage`).
  const [PRERENDER, SERVER] = [2, 0];
  const { default: manifest } = await import(
    server('angular-app-manifest.mjs')
  );
  for (const route of manifest.routes)
    if (route.renderMode === PRERENDER) route.renderMode = SERVER;
  const { ɵgetOrCreateAngularServerApp } = await import(
    server('main.server.mjs')
  );
  const app = ɵgetOrCreateAngularServerApp();

  for (let i; (i = Atomics.add(next, 0, 1)) < pages.length;) {
    const { style, route } = pages[i];
    const response = await app.handle(
      new Request(origin + route, { headers: { cookie: `sc-style=${style}` } }),
    );
    const html = (await response?.text()) ?? '';
    if (!html.includes(`data-sc-style="${style}"`))
      throw new Error(`${route}: not rendered in ${style}`);
    const file = join(
      browser,
      '_styles',
      style,
      route === '/' ? 'index.html' : `${route}.html`,
    );
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
  }
  parentPort.postMessage('done');
}
