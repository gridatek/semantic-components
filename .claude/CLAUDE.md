You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- No lifecycle hooks — no `OnInit`/`ngOnInit`, `OnChanges`, `AfterViewInit`, `AfterContentInit`, `OnDestroy`, nor their `implements`. Use the modern equivalents:
  - setup → the constructor (`inject()` works, the host element and its static attributes exist; an input's bound value doesn't yet — read inputs in `computed()`/`effect()`)
  - reacting to inputs → `computed()`, `linkedSignal()` or `effect()`
  - DOM work after render → `afterNextRender()` / `afterRenderEffect()`
  - queries → signal queries (`viewChild()`, `contentChild()`, `contentChildren()`), read in `computed()`/`effect()`
  - cleanup → `inject(DestroyRef).onDestroy()`
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Styling

- Component styling tracks shadcn/ui, in all eight of its styles. The reference is the app generated with shadcn's CLI (`D:/Workspace/Projects/shadcn-reference`, one per style in `presets/<style>/`): classes written out in full, RTL-ready, in `src/components/ui/*.tsx`. What differs between styles lives in our styles (`packages/styles/<style>/src/*.ts`, read by the parts with `injectStyle()`); what is the same stays in the part. See [docs/guides/shadcn-style-reference.md](../docs/guides/shadcn-style-reference.md) for how to compare, and for the divergences that are deliberate.
- CSS variables: shadcn's keep their names (theme tokens, `--sidebar-width`, `--cell-size`, `--card-spacing`…); Base UI's and ours take an `--sc-` prefix with the component's name (`--sc-transform-origin`, `--sc-scroll-area-overflow-y-start`, `--sc-slider-thumb`) — or, used by several components, named for what it means (`--sc-success`, `--sc-highlight-1`), never a copy each. In a theme (`styles.css`), ours are one block, always last in `@theme inline`, `:root` and `.dark`. See "CSS variables" in [docs/guides/shadcn-style-reference.md](../docs/guides/shadcn-style-reference.md).
- Animate with Angular's `animate.enter` and `animate.leave` whenever possible (with tw-animate's `animate-in` / `animate-out` classes; a direction from the style, e.g. `data-[side=right]:slide-in-from-right-10`). shadcn's `data-open:` / `data-closed:` and `data-starting-style:` / `data-ending-style:` classes map to those — not to CSS transitions, `starting:` or a made-up class.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

### Components

- Components used as element selectors (e.g. `<app-navbar>`) MUST use the `classInput` pattern to ensure `display: block` and allow class merging from consumers. Custom elements default to `display: inline`, which breaks layout features like sticky positioning. The pattern:

  ```typescript
  // host: { '[class]': 'class()' }
  readonly classInput = input<string>('', { alias: 'class' });
  private readonly class = computed(() => cn('block', this.classInput()));
  ```

  - Import `cn` from the `cn` package (shadcn's): `import { cn } from 'cn'`.
  - Simple demo components can use static `host: { class: 'block' }` instead.

- A part on a `button` styles itself: the style's button, `private readonly buttonStyles = injectStyle().button;` then `this.buttonStyles({ variant, size })` (a toggle: `injectStyle().toggle`), `variant` and `size` inputs whose defaults suit its place, plus only the classes that are its own (position, visibility). No class list that copies a button look, and consumers add no `scButton`. Model: `pagination-last.ts`. Exceptions, which only add behaviour: triggers that go on any button (`scDialogTrigger`, `scDrawerTrigger`, `scSheetTrigger`…), the editor's commands (`scEditorCommand="bold"`… beside `scToggle` or `scButton`), and items in lists or grids. See [docs/principles/button-parts-styling.md](../docs/principles/button-parts-styling.md)
- A part's own classes that depend on its state (orientation, side, axis…) are plain classes chosen in its `computed()` — `this.orientation() === 'vertical' ? 'w-px self-stretch' : 'h-px w-full'` — never `data-[orientation=vertical]:…` variants on itself. A `data-[…]:` class outranks the consumer's plain class in specificity (class + attribute), and `cn` doesn't see them as conflicting, so the consumer's `h-4 self-center` silently loses. Data variants stay for styling by state from elsewhere (`group-data-…`, `in-data-…`, a parent's `*:data-…`) and in the style strings taken from shadcn.
- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- An input is never named like an HTML attribute — a global one, or its host element's (`align`, `scope`, `hidden`, `title`, `dir`, `lang`; `width` / `height` on an `img` or a `canvas`, `size` on an `input` or a `select`…; a button's `size` input is fine, a button has no such attribute): a part is a directive on the consumer's element, so a static input stays in the DOM as that attribute — the browser reads it (`align="end"` aligned a `div`'s text) and linters flag it (`scope` is `<th>`'s: angular-eslint's `table-scope`). Name what it means: `alignment`, `mode`. See "Input Names Aren't HTML Attributes" in [docs/principles/component-design-principles.md](../docs/principles/component-design-principles.md).
- Members are `private` unless something outside the class reads them. Angular 22.2+ lets a template and the `host` bindings read their own class's `private` members.
  - Public (no keyword, never write `public`): `input()`, `output()` and `model()` fields (Angular rejects private ones, NG1053), and members that other classes or other components' templates read (a parent's state read by its parts through `inject()`, an interface's members). In `packages`, a part with `exportAs`, a service and a plain class (a ref, an object handed to pdf.js…) keep their API public even when nothing in the repo reads it: apps use it through `#ref="scX"` or `inject()`.
  - `protected`: members a subclass reads.
  - `ɵ` prefix: what other parts or entry points of the library read but apps shouldn't (a member like `ɵtriggerId`, a helper like `ɵregisterFieldControl()`) — not `/** @internal */` with a plain name. Templates and host bindings can't parse `ɵ`: give them a private alias (`private readonly x = this.ɵx.asReadonly()`) or a `computed()`. See [docs/principles/private-exports.md](../docs/principles/private-exports.md).
  - TS `private`, never ES `#field` (not supported in templates). The project leaves `noUnusedLocals` off: TypeScript doesn't see template uses, so it would report these members as unused.
  - `node scripts/tighten-visibility.mjs [paths…]` applies this: it makes every member it can private, type-checks every project, and makes public or protected only what the compiler says needs it. Run it on the files you wrote.
- Use `computed()` for derived state
- The default locale is `en-US`, as Angular's: a part reads `LOCALE_ID` (never a `locale` input), and a default that depends on the locale but the browser can't give follows `en-US` — Sunday as the week's first day where `Intl` has no week info (Firefox), not ISO's Monday nor another library's habit. The week's first day, in order: the user's (`injectFirstDayOfWeek()`, always a day), the part's `firstDayOfWeek`, the locale's (the app's i18n setting inside it), Sunday. See "The Default Locale" in [docs/principles/component-design-principles.md](../docs/principles/component-design-principles.md).
- What a part shows with digits (numbers, dates, times) it formats with `injectDisplayLocale()` or `injectFormatNumber()` — the user's numbering system (`injectNumberingSystem()`), live — never with `LOCALE_ID` directly, and never prints a raw number in its template (`{{ formatNumber(year, { useGrouping: false }) }}`). Values and parsing stay Latin; `LOCALE_ID` stays for what isn't digits (the week, a direction); the clock is the user's first too (`injectHourCycle()`, then the part's `hourCycle`, then the locale's).
- Do NOT set `changeDetection` in `@Component` — `OnPush` is the default in Angular v22+. Never use `ChangeDetectionStrategy.Eager` (or its deprecated alias `Default`)
- Set `encapsulation: ViewEncapsulation.None` in `@Component` decorator
- Prefer inline templates for small components
- Use Signal forms (`@angular/forms/signals`) exclusively. Do NOT import from `@angular/forms` — no `FormsModule`/`ngModel`, no `ReactiveFormsModule`/`FormControl`/`FormGroup`. See [docs/principles/signal-forms-migration.md](../docs/principles/signal-forms-migration.md)
- Constraints owned by Signal forms (`min`, `max`, `minlength`, `maxlength`, `pattern`, `required`, `disabled`, `name`) must be declared in the `form()` schema, not as static attributes on a `[formField]` element
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.
- Do not write arrow functions in templates (they are not supported).

## Development Workflow

- Do NOT run builds (`nx build`) for checking changes: the user runs the project in dev mode — changes are reflected live. One exception: SSR e2e tests need the `ssr` build (`npx nx build showcase --configuration=ssr`, served on another port); build for them. Run e2e tests (CSR or SSR) one at a time or in small parts, never the whole suite.
- Checks after writing code, on what changed:
  - Type-check: `npx ngc -p apps/showcase/tsconfig.app.json --noEmit`; for a lib, `npx ngc -p packages/<lib>/tsconfig.lib.json --noEmit` and its declarations (`npx tsc -p packages/<lib>/tsconfig.lib.json --emitDeclarationOnly --declarationMap false --outDir <scratchpad>/dts`: catches TS4029). A `hostDirectives` class of a public part must be in an `index.ts` (NG3001, only the package build sees it).
  - Lint: `npx eslint <changed files>`.
  - Server-safe: no browser globals (`window`, `matchMedia`, `localStorage`, element sizes) at setup or in `computed()` — in `afterNextRender`, an event handler, or guarded (`matchMedia?.(…)`).
  - Same render on server and browser: what changes classes or markup (style, theme, locale, saved choices) comes from what the server reads too — the request cookie through `ScStorage` — never browser-only state; hydration keeps the server's classes.
  - A saved choice that sets the look everywhere (mode, theme, a preference) follows the user's other tabs: `ScStorage.watch()` (the `storage` event). The locale too: the other tabs reload in it. Not the tab's own layout (the sidebar). See "Saved Choices Follow the User's Tabs" in [docs/principles/component-design-principles.md](../docs/principles/component-design-principles.md).
  - Images above the fold get `priority` (NG02955 fails the console-clean test).
  - Tests: the touched component's specs, CSR then SSR, one file at a time (see docs/testing/e2e-testing.md). On animated elements, measure layout (`getComputedStyle`), not `getBoundingClientRect()`.
  - Write every spec to hold in Firefox and WebKit too, without running them there: the Nightly E2E runs them (CI runs Chromium only), slower and under load. A spec passing in Chromium proves little about them — avoid what only Chromium forgives ([docs/testing/firefox-and-webkit.md](../docs/testing/firefox-and-webkit.md) has the full table):
    - a read right after `goto` that doesn't wait — `evaluateAll`, `count()`, `page.evaluate`, `textContent()` of an element not yet filled: assert first (`toHaveCount`, `toHaveText`), or `expect.poll`;
    - an animation, a scroll or a frame count taken as done — WebKit's clock lags under load: poll the end state; a limit from frames (`canvas-confetti`'s 200) is not seconds;
    - an action sent while the page is still busy (a key during a smooth scroll, a click as an editor takes focus): wait for the state it needs first (`toBeFocused`, scroll settled);
    - an exact sub-pixel value — Firefox keeps font sizes in 1/64 px (`13.6px` reads `13.5938px`): `toBeCloseTo`;
    - focus or selection assumed not to scroll — WebKit scrolls to a caret an editor writes back on focus, even with `preventScroll`: a test that checks "doesn't move" checks the component keeps the scroll.
- A change that those who use the library see adds its line to [CHANGELOG.md](../CHANGELOG.md), under Unreleased, in the same PR: Added, Changed, Removed or Fixed, in plain words, no upgrade notes. Not tests, refactors, CI, docs or dependency updates. See "Changelog" in [docs/maintenance/publishing.md](../docs/maintenance/publishing.md).
- In demo container files (`*-container.ts`), do NOT edit the `readonly code = '';` property — it is auto-generated by `scripts/sync-demo-code.mjs`. Everything else (template, `demoUrl`, imports, routes in `demos-routes.ts`) is managed manually.

## Services

- Design services around a single responsibility
- Use `@Service()` (Angular v22+) instead of `@Injectable({ providedIn: 'root' })` for singleton services
- Use `@Service({ autoProvided: false })` instead of bare `@Injectable()` for services provided in a component's `providers` array
- Use the `inject()` function instead of constructor injection. `@Service` classes MUST NOT use constructor DI — the compiler rejects it (`@Service class cannot use constructor dependency injection. Use the inject function instead.`)
