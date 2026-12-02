import { Component, ViewEncapsulation } from '@angular/core';
import { ScKbd, ScTypeset } from '@semantic-components/ui';
import { Anatomy } from '../../../components/anatomy/anatomy';
import { ComponentBadges } from '../../../components/component-badges/component-badges';
import { PageDescription } from '../../../components/page-description/page-description';
import { PartsTable } from '../../../components/parts-table/parts-table';
import { TocHeading } from '../../../components/toc/toc-heading';
import { CloseButtonDialogDemoContainer } from './demos/close-button-dialog-demo-container';
import { DialogUsageDemoContainer } from './demos/dialog-usage-demo-container';
import { NoCloseButtonDialogDemoContainer } from './demos/no-close-button-dialog-demo-container';
import { RtlDialogDemoContainer } from './demos/rtl-dialog-demo-container';
import { ScrollableContentDialogDemoContainer } from './demos/scrollable-content-dialog-demo-container';
import { StickyFooterDialogDemoContainer } from './demos/sticky-footer-dialog-demo-container';

@Component({
  selector: 'app-dialog-page',
  imports: [
    PageDescription,
    ScKbd,
    PartsTable,
    Anatomy,
    DialogUsageDemoContainer,
    CloseButtonDialogDemoContainer,
    NoCloseButtonDialogDemoContainer,
    StickyFooterDialogDemoContainer,
    ScrollableContentDialogDemoContainer,
    RtlDialogDemoContainer,
    TocHeading,
    ComponentBadges,
    ScTypeset,
  ],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Dialog</h1>
        <p appPageDescription class="text-muted-foreground">
          A window over the page, which waits until it is closed: the page
          behind it can&apos;t be reached. In the look of the app&apos;s style.
        </p>
        <app-component-badges path="dialog" />
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>Usage</h2>
        <app-dialog-usage-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Anatomy</h2>
        <p>
          Every part is a directive on your element; the text, the buttons and
          their names are yours. The dialog is in a template, rendered while it
          is open.
        </p>
        <app-anatomy [imports]="anatomy.imports" [markup]="anatomy.markup" />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Closing</h2>
        <ul class="list-disc space-y-2 ps-6">
          <li>
            scDialogClose closes it, on any button — the ✕ straight in the
            dialog (in its corner), Cancel or Done in the footer. It is the
            style&apos;s button: ghost and icon-sized for the ✕,
            variant=&quot;outline&quot; size=&quot;default&quot; for Cancel — no
            scButton.
          </li>
          <li>
            When your code runs first — Save checks and sends the form — the
            button is yours, and closes the dialog through [(open)] when it is
            done (or keeps it open, to show what is wrong).
          </li>
          <li>
            <kbd scKbd>Escape</kbd> and a click outside close it too. Focus
            stays in it while it is open, and goes back to what opened it.
          </li>
        </ul>
      </section>

      <section class="space-y-8">
        <h2 scTypeset appToc>Examples</h2>
        <app-close-button-dialog-demo-container />
        <app-no-close-button-dialog-demo-container />
        <app-sticky-footer-dialog-demo-container />
        <app-scrollable-content-dialog-demo-container />
        <app-rtl-dialog-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>API reference</h2>
        <p>
          Each part takes
          <code scTypeset>class</code>, merged over the style (cn: a later class
          wins).
        </p>
        <app-parts-table label="Dialog parts" [parts]="parts" />
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class DialogPage {
  private readonly anatomy = {
    imports: [
      'import {',
      '  ScDialogProvider, ScDialogTrigger, ScDialogPortal, ScDialog,',
      '  ScDialogClose, ScDialogHeader, ScDialogTitle, ScDialogDescription,',
      '  ScDialogBody, ScDialogFooter,',
      "} from '@semantic-components/ui';",
    ].join('\n'),
    markup: [
      '<div scDialogProvider [(open)]="open">',
      '  <button scButton scDialogTrigger>…</button>',
      '  <ng-template scDialogPortal>',
      '    <div scDialog>',
      '      <button scDialogClose>…</button>',
      '      <div scDialogHeader>',
      '        <h2 scDialogTitle>…</h2>',
      '        <p scDialogDescription>…</p>',
      '      </div>',
      '      <div scDialogBody>…</div>',
      '      <div scDialogFooter>',
      '        <button scDialogClose variant="outline" size="default">Cancel</button>',
      '        <button scButton (click)="save()">…</button>',
      '      </div>',
      '    </div>',
      '  </ng-template>',
      '</div>',
    ].join('\n'),
  };

  private readonly parts = [
    {
      name: 'ScDialogProvider',
      selector: 'div[scDialogProvider], span[scDialogProvider]',
      description:
        '[(open)]. Renders the dialog over the page, centred, over the backdrop; Escape and a click outside close it.',
    },
    {
      name: 'ScDialogTrigger',
      selector: 'button[scDialogTrigger]',
      description: 'Opens it; behaviour only, on any button.',
    },
    {
      name: 'ScDialogPortal, ScDialog',
      selector: 'ng-template[scDialogPortal], div[scDialog]',
      description:
        'The dialog (role dialog, modal), rendered while open; named by its title, described by its description. It takes the direction and language of where it is opened.',
    },
    {
      name: 'ScDialogClose',
      selector: 'button[scDialogClose]',
      description:
        'Closes it: the style’s button, variant and size (ghost, icon-sm: the ✕). Straight in the dialog: in its corner.',
    },
    {
      name: 'ScDialogHeader, ScDialogFooter',
      selector: 'div[scDialogHeader], div[scDialogFooter]',
      description: 'The title and description; the buttons.',
    },
    {
      name: 'ScDialogBody',
      selector: 'div[scDialogBody]',
      description:
        'The content between them: past half the screen it scrolls, edge to edge, while the header and the footer stay.',
    },
    {
      name: 'ScDialogTitle, ScDialogDescription',
      selector: 'h2[scDialogTitle], p[scDialogDescription]',
      description: 'Its name and its description.',
    },
  ];
}
