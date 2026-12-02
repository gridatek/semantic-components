import { Component, ViewEncapsulation } from '@angular/core';
import { ScKbd, ScTypeset } from '@semantic-components/ui';
import { Anatomy } from '../../../components/anatomy/anatomy';
import { ComponentBadges } from '../../../components/component-badges/component-badges';
import { PageDescription } from '../../../components/page-description/page-description';
import { PartsTable } from '../../../components/parts-table/parts-table';
import { TocHeading } from '../../../components/toc/toc-heading';
import { CollapsibleResizableDemoContainer } from './demos/collapsible-resizable-demo-container';
import { HandleResizableDemoContainer } from './demos/handle-resizable-demo-container';
import { RememberedResizableDemoContainer } from './demos/remembered-resizable-demo-container';
import { ResizableUsageDemoContainer } from './demos/resizable-usage-demo-container';
import { RtlResizableDemoContainer } from './demos/rtl-resizable-demo-container';
import { VerticalResizableDemoContainer } from './demos/vertical-resizable-demo-container';

@Component({
  selector: 'app-resizable-page',
  imports: [
    PageDescription,
    ScKbd,
    PartsTable,
    Anatomy,
    ResizableUsageDemoContainer,
    HandleResizableDemoContainer,
    VerticalResizableDemoContainer,
    CollapsibleResizableDemoContainer,
    RememberedResizableDemoContainer,
    RtlResizableDemoContainer,
    TocHeading,
    ComponentBadges,
    ScTypeset,
  ],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Resizable</h1>
        <p appPageDescription class="text-muted-foreground">
          Panels resized by the handles between them, by pointer or keyboard. In
          the look of the app&apos;s style.
        </p>
        <app-component-badges path="resizable" />
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>Usage</h2>
        <app-resizable-usage-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Anatomy</h2>
        <p>
          Every part is a directive on your element; the panels are the
          group&apos;s direct children, a handle between each two; the
          handle&apos;s name and grip are yours.
        </p>
        <app-anatomy [imports]="anatomy.imports" [markup]="anatomy.markup" />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Accessibility</h2>
        <ul class="list-disc space-y-2 ps-6">
          <li>
            A handle is a window splitter: a focusable separator whose value is
            the size of the panel before it (aria-valuenow, -min, -max), which
            it controls (aria-controls). Name it (aria-label).
          </li>
          <li>
            The arrow keys along its axis resize by 10% (mirrored right to
            left), <kbd scKbd>Home</kbd> and <kbd scKbd>End</kbd> to the limits,
            <kbd scKbd>Enter</kbd> shuts or opens a collapsible panel.
          </li>
          <li>The grip is only for the eye (aria-hidden).</li>
        </ul>
      </section>

      <section class="space-y-8">
        <h2 scTypeset appToc>Examples</h2>
        <app-handle-resizable-demo-container />
        <app-vertical-resizable-demo-container />
        <app-collapsible-resizable-demo-container />
        <app-remembered-resizable-demo-container />
        <app-rtl-resizable-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>API reference</h2>
        <p>
          Each part takes
          <code scTypeset>class</code>, merged over the style (cn: a later class
          wins).
        </p>
        <app-parts-table label="Resizable parts" [parts]="parts" />
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class ResizablePage {
  private readonly anatomy = {
    imports: [
      'import {',
      '  ScResizablePanelGroup, ScResizablePanel,',
      '  ScResizableHandle, ScResizableHandleGrip,',
      "} from '@semantic-components/ui';",
    ].join('\n'),
    markup: [
      '<div scResizablePanelGroup orientation="…">',
      '  <div scResizablePanel [defaultSize]="…">…</div>',
      '  <div scResizableHandle aria-label="…">',
      '    <div scResizableHandleGrip></div>',
      '  </div>',
      '  <div scResizablePanel>…</div>',
      '</div>',
    ].join('\n'),
  };

  private readonly parts = [
    {
      name: 'ScResizablePanelGroup',
      selector: 'div[scResizablePanelGroup]',
      description:
        "orientation ('horizontal', 'vertical'); [(layout)]: the panels' sizes in %, in order.",
    },
    {
      name: 'ScResizablePanel',
      selector: 'div[scResizablePanel]',
      description:
        'defaultSize, minSize, maxSize (%); collapsible, collapsedSize; data-collapsed. A direct child of its group.',
    },
    {
      name: 'ScResizableHandle',
      selector: 'div[scResizableHandle]',
      description:
        'The splitter between two panels: drag, arrows, Home, End, Enter; role="separator" with aria-valuenow / -min / -max, aria-controls. Name it.',
    },
    {
      name: 'ScResizableHandleGrip',
      selector: 'div[scResizableHandleGrip]',
      description: "The handle's grip, in the style's look; aria-hidden.",
    },
  ];
}
