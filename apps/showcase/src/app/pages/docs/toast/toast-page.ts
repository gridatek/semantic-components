import { Component, ViewEncapsulation } from '@angular/core';
import { ScKbd, ScTypeset } from '@semantic-components/ui';
import { Anatomy } from '../../../components/anatomy/anatomy';
import { ComponentBadges } from '../../../components/component-badges/component-badges';
import { DocCode } from '../../../components/doc-code/doc-code';
import { PageDescription } from '../../../components/page-description/page-description';
import { PartsTable } from '../../../components/parts-table/parts-table';
import { TocHeading } from '../../../components/toc/toc-heading';
import { AnchoredToastDemoContainer } from './demos/anchored-toast-demo-container';
import { DurationToastDemoContainer } from './demos/duration-toast-demo-container';
import { IdToastDemoContainer } from './demos/id-toast-demo-container';
import { PositionToastDemoContainer } from './demos/position-toast-demo-container';
import { PromiseToastDemoContainer } from './demos/promise-toast-demo-container';
import { StackedToastDemoContainer } from './demos/stacked-toast-demo-container';
import { ToastUsageDemoContainer } from './demos/toast-usage-demo-container';
import { TypesToastDemoContainer } from './demos/types-toast-demo-container';
import { UpdateToastDemoContainer } from './demos/update-toast-demo-container';

@Component({
  selector: 'app-toast-page',
  imports: [
    PageDescription,
    ScKbd,
    PartsTable,
    Anatomy,
    DocCode,
    ToastUsageDemoContainer,
    TypesToastDemoContainer,
    PromiseToastDemoContainer,
    PositionToastDemoContainer,
    DurationToastDemoContainer,
    UpdateToastDemoContainer,
    IdToastDemoContainer,
    AnchoredToastDemoContainer,
    StackedToastDemoContainer,
    TocHeading,
    ComponentBadges,
    ScTypeset,
  ],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Toast</h1>
        <p appPageDescription class="text-muted-foreground">
          A succinct message that is displayed temporarily.
        </p>
        <app-component-badges path="toast" />
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>Usage</h2>
        <app-toast-usage-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Anatomy</h2>
        <p>
          Toasts are shown from code, with ScToaster. How one looks is written
          once, in your app: an ng-template whose root is a scToast, its parts
          inside, from the toast&apos;s data. The toaster renders it for each
          toast, in a stack of its own.
        </p>
        <app-anatomy [imports]="anatomy.imports" [markup]="anatomy.markup" />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Accessibility</h2>
        <ul class="list-disc space-y-2 ps-6">
          <li>
            The stack is one polite live region: each new toast is announced as
            it appears, without interrupting. One with
            <code scTypeset>priority: 'high'</code> is said at once: for what
            can&apos;t wait, an error.
          </li>
          <li>
            A toast&apos;s timer pauses while its stack is hovered or focused,
            so it can be read and its action reached; a timeout of 0 keeps it
            until closed.
          </li>
          <li>
            <kbd scKbd>F6</kbd> moves focus to the toasts and
            <kbd scKbd>Tab</kbd> to each one; <kbd scKbd>Escape</kbd> closes the
            one focused, and from the stack goes back. The toaster&apos;s hotkey
            changes the key: write it in the template&apos;s label, the
            region&apos;s name.
          </li>
          <li>
            The close button is icon-only: name it (a sr-only span). Swiping a
            toast sideways closes it too.
          </li>
          <li>
            Positions follow the page&apos;s direction: start is the right in
            Arabic or Hebrew.
          </li>
        </ul>
      </section>

      <section class="space-y-8">
        <h2 scTypeset appToc>Examples</h2>
        <app-types-toast-demo-container />
        <app-promise-toast-demo-container />
        <app-position-toast-demo-container />
        <p>
          Toasts stay 1rem from the window&apos;s edge. Where a bar is fixed
          there (a phone&apos;s tabs, a header), say how far with
          <code scTypeset>--sc-toast-offset</code>: from the top for the top
          positions, from the bottom for the bottom ones.
        </p>
        <app-doc-code [code]="offset" language="css" />
        <app-duration-toast-demo-container />
        <app-update-toast-demo-container />
        <app-id-toast-demo-container />
        <app-anchored-toast-demo-container />
        <app-stacked-toast-demo-container />
        <p>
          No right-to-left example here: the toasts are one stack for the whole
          app, and follow the page&apos;s direction (dir on the html element) —
          not a dir="rtl" around an example, as other components do. In an
          Arabic or Hebrew page their row is mirrored and start is the right.
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>API reference</h2>
        <p>
          Each part takes
          <code scTypeset>class</code>, merged over the style (cn: a later class
          wins).
        </p>
        <app-parts-table label="Toast parts" [parts]="parts" />
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class ToastPage {
  private readonly anatomy = {
    imports: [
      'import {',
      '  ScToaster, ScToastTemplate, ScToast, ScToastIcon,',
      '  ScToastTitle, ScToastDescription, ScToastAction, ScToastClose,',
      "} from '@semantic-components/ui';",
    ].join('\n'),
    markup: [
      '<!-- once, in your app -->',
      '<ng-template scToastTemplate let-toast label="…">',
      '  <div scToast>',
      '    <span scToastIcon>…</span>',
      '    <div class="flex min-w-0 flex-1 flex-col gap-1">',
      '      <div scToastTitle>{{ toast.title }}</div>',
      '      <div scToastDescription>{{ toast.description }}</div>',
      '    </div>',
      '    <button scToastAction>{{ toast.action.label }}</button>',
      '    <button scToastClose>…</button>',
      '  </div>',
      '</ng-template>',
      '',
      '<!-- anywhere -->',
      "inject(ScToaster).add({ title: '…', description: '…' });",
    ].join('\n'),
  };

  private readonly offset = [
    "/* styles.css: above a phone's tabs */",
    '@media (width < 48rem) {',
    '  :root {',
    '    --sc-toast-offset: calc(5.5rem + env(safe-area-inset-bottom));',
    '  }',
    '}',
  ].join('\n');

  private readonly parts = [
    {
      name: 'ScToaster',
      selector: 'service',
      description:
        "add(config) returns its id, and changes the toast that has that id already; update(id, config), promise(promise, config), close(id), close() for all; toasts. A config: id, title, description, type (default, success, info, warning, error, loading), action { label, onClick }, timeout (0 keeps it), priority ('high': said at once), position, anchor (an element it shows beside, out of the stack) and side. Its settings in provideSemanticComponents({ toaster }): position, timeout, visibleToasts, maxToasts, layout, hotkey (F6).",
    },
    {
      name: 'ScToastTemplate',
      selector: 'ng-template[scToastTemplate]',
      description:
        "How a toast looks, written once in your app; let-toast is the toast's data. label names the toasts' region (write the hotkey in it).",
    },
    {
      name: 'ScToast',
      selector: 'div[scToast]',
      description:
        "The toast, the template's root: the style's look, data-type, its place in the stack (the newest in front, spread out while hovered or focused); it slides in and out, and goes when swiped sideways. With an anchor, a small one beside it. Focusable: a dialog named by its title, an alertdialog when urgent.",
    },
    {
      name: 'ScToastIcon',
      selector: '[scToastIcon]',
      description:
        "Your icon, hidden from screen readers: in its type's colour; it spins while loading.",
    },
    {
      name: 'ScToastTitle, ScToastDescription',
      selector: '[scToastTitle], [scToastDescription]',
      description:
        "The title, and the description under it, muted; both in the type's colour for success, warning and error.",
    },
    {
      name: 'ScToastAction',
      selector: 'button[scToastAction]',
      description:
        "Runs the toast's action, then closes it: the style's button (outline, sm; variant, size). Write its text (toast.action.label).",
    },
    {
      name: 'ScToastClose',
      selector: 'button[scToastClose]',
      description:
        "Closes the toast: the style's button (ghost, icon-sm; variant, size), at the end of the row, muted until hovered. Write its icon and name it.",
    },
  ];
}
