# Repository review (2026-12-10)

A review of the repository as a whole: the code, CI, packaging, dependencies, docs and tooling. Tick an item when it's done.

**Overall:** the code itself is in very good shape. The UI library type-checks cleanly (`npx ngc -p packages/ui/tsconfig.lib.json --noEmit`). Across about 5,000 TypeScript files, only two breaks of [`.claude/CLAUDE.md`](../.claude/CLAUDE.md)'s rules were found: no lifecycle hooks, no `@HostBinding` / `@HostListener`, no `@angular/forms`, no `standalone: true`, no `changeDetection`, no real `any`. There are 427 e2e specs, 160 of which run axe. Most of what could be better is around the code: how releases are communicated, how fast CI is, and the docs for people installing the package.

## 1. Quick fixes (under an hour)

- [ ] **`packages/ui/src/lib/components/toc/toc-registry.ts`** still uses `@Injectable({ providedIn: 'root' })`. It should be `@Service()`.
- [ ] **`packages/ui/src/lib/components/sidebar/sidebar-menu-tooltip-panel.ts`** is the only component in `packages` without `encapsulation: ViewEncapsulation.None`.
- [ ] **Dependencies nothing in the repo imports:** `d3-array`, `autoprefixer` (Tailwind 4 doesn't need it) and `postcss-url`. `@swc/core` and `@swc-node/register` probably too, but check first: Nx may load them on its own.
- [ ] **`.claude/settings.local.json` is committed.** The `.local` file is meant to stay on one machine. Either gitignore it, or rename it to `.claude/settings.json` if the team should share those permissions.

## 2. Releases: the biggest gap for people using the library

- [ ] **No changelog.** Recent commit messages are almost all `wip`, and changelogs are turned off in `nx.json` (`projectChangelogs: false`, `workspaceChangelog: false`). Every release is a minor bump (`nx release minor`) on a 0.x version, and [todo.md](todo.md) is full of breaking renames (`align` → `alignment`, the Field parts, Toast's API). Someone upgrading from 0.81 to 0.82 has nothing to read. Add a hand-written `CHANGELOG.md` with "Breaking / Added / Fixed" per release, or use conventional commits (at least `feat:`, `fix:`, `feat!:`) and turn on `workspaceChangelog`.
- [ ] **Publishing with a long-lived token.** `.github/workflows/publish.yml` uses `NPM_TOKEN` and already grants `id-token: write`. Switch to npm trusted publishing with provenance and drop the token.
- [ ] **Peer ranges with no upper limit.** `@angular/core: ">=22.2.3"` (and the other Angular peers in `packages/ui/package.json`) count Angular 23 as compatible without it ever being tested. `^22.2.3` (or `>=22.2.3 <24`) is safer.

## 3. CI: faster and cheaper

- [ ] **Pull requests build the showcase once per test job.** The `csr-e2e` job in `.github/workflows/ci.yml` has 8 matrix entries and each one runs its own build. `nightly-e2e.yml` already builds once and shares the result as an artifact; doing the same on pull requests saves 7 builds per run.
- [ ] **The SSR jobs ignore "affected".** All 8 of them, up to 45 minutes each, run on every pull request, even one that only touches docs. Gate them the way `csr-e2e` is gated (`nx-set-shas`, then `nx show projects --affected`).
- [ ] **`npm ci` instead of `npm i`** in every workflow. `sync-demo-code.yml` has to `git restore package-lock.json`, which shows that `npm i` changes the lockfile in CI.
- [ ] **The demo code shown on the site can drift for up to a day.** `sync-demo-code.yml` runs nightly and opens a PR. Running `validate-demo-code` as a failing check on pull requests, or the sync in lint-staged, would catch it before merge.

## 4. Testing: add fast unit tests

- [ ] **`packages` has no unit tests**, so pure logic is only tested through the browser: Temporal date maths (35 files use `Temporal.`), parsing, colour conversion, `ɵinDocumentOrder`, `cn` merging. One failing case costs a build plus a Playwright run. Add Vitest (Angular 22's `@angular/build:unit-test`) for pure functions only, and keep e2e for behaviour. That would also catch problems like the detached-element sorting bug in [todo.md](todo.md), without depending on WebKit's timing.

## 5. Enforce the rules with the linter, not only CLAUDE.md

- [ ] [`.claude/CLAUDE.md`](../.claude/CLAUDE.md) has about 30 strict rules, but ESLint checks almost none of them; the two breaks in section 1 are what slipped through. A few `no-restricted-syntax` selectors (in `eslint.config.mjs`) would cover most of the rest:
  - `providedIn`
  - `standalone: true`
  - `changeDetection`
  - `ngOnInit` and the other lifecycle hooks
  - `@HostBinding` / `@HostListener`
  - a `@Component` without `encapsulation`
  - static attributes on a `[formField]` element

  These are cheap to write and protect contributors who aren't using Claude. (angular-eslint's `use-component-view-encapsulation` does the opposite — it forbids `ViewEncapsulation.None` — so the encapsulation check needs a selector of its own.)

## 6. Docs for people discovering the project

- [ ] **The root `README.md`** has no install command, no link to https://semantic-components.com, no quick start (`provideSemanticComponents`, picking a style, the Temporal polyfill) and no contributing section. Right now it's a feature list.
- [ ] **The entry-point table in `packages/ui/README.md`** lists 8 of the 13. Missing: `barcode-scanner`, `charts` (d3), `code-block` (shiki), `editor` (Tiptap) and `i18n`. It also never mentions that Temporal needs a polyfill (`temporal-polyfill`); only the site's Get Started page does.

## 7. Technical debt to plan for

- [ ] **`tsconfig.base.json`** uses `moduleResolution: "node"` and `baseUrl`, with `ignoreDeprecations: "6.0"` hiding the warnings. TypeScript 7 removes both, so moving to `"bundler"` and dropping `baseUrl` now avoids a forced migration later. `target: "es2015"` is also stale.
- [ ] **The demo files are duplicated.** Each of the 1,162 demos has a container (`*-demo-container.ts`) that repeats the demo's whole source as a string, so the showcase's source carries every demo twice. Generating one code manifest at build time would make the containers smaller and remove the nightly sync PRs. A larger change, worth it only if the sync is a bother.
- [ ] **From [todo.md](todo.md), worth moving up:** using `@angular/aria/private` and `_pattern` (5 places, which can break on any Angular patch), and the unguarded `compareDocumentPosition` sorting in 8 parts (Carousel, Menu, Popover provider, Range Slider, Segmented Control, Stepper, Timeline, Toc). A shared helper would close that whole class of WebKit bugs.
