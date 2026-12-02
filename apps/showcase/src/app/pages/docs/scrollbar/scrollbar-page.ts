import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScTable,
  ScTableBody,
  ScTableCell,
  ScTableContainer,
  ScTableHeader,
  ScTableHeaderCell,
  ScTableRow,
  ScTypeset,
} from '@semantic-components/ui';
import { ComponentBadges } from '../../../components/component-badges/component-badges';
import { PageDescription } from '../../../components/page-description/page-description';
import { TocHeading } from '../../../components/toc/toc-heading';
import { OptingOutScrollbarDemoContainer } from './demos/opting-out-scrollbar-demo-container';
import { ScrollbarUsageDemoContainer } from './demos/scrollbar-usage-demo-container';
import { TuningScrollbarDemoContainer } from './demos/tuning-scrollbar-demo-container';

interface Row {
  readonly name: string;
  readonly value: string;
  readonly description: string;
}

@Component({
  selector: 'app-scrollbar-page',
  imports: [
    PageDescription,
    ScrollbarUsageDemoContainer,
    TuningScrollbarDemoContainer,
    OptingOutScrollbarDemoContainer,
    TocHeading,
    ComponentBadges,
    ScTypeset,
    ScTable,
    ScTableBody,
    ScTableCell,
    ScTableContainer,
    ScTableHeader,
    ScTableHeaderCell,
    ScTableRow,
  ],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Scrollbar</h1>
        <p appPageDescription class="text-muted-foreground">
          The browser&apos;s own scrollbars in your style&apos;s look — every
          scrollbar of the page: the page&apos;s, a list, a textarea, a code
          block, a widget you didn&apos;t write. One CSS file, no directive;
          tuned by variables, your classes win.
        </p>
        <app-component-badges path="scrollbar" />
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>Usage</h2>
        <p>
          Import the rules and your style&apos;s variables in your global
          stylesheet, after Tailwind:
          <code scTypeset
            >@import '@semantic-components/styles/scrollbar.css';</code
          >
          and
          <code scTypeset
            >@import
            '@semantic-components/styles/nova/scrollbar-variables.css';</code
          >
          (your style&apos;s). Then any box that scrolls has the look — no
          class, no directive.
        </p>
        <app-scrollbar-usage-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>The Scroll Area, or this file?</h2>
        <ul class="list-disc space-y-2 ps-6">
          <li>
            <strong class="text-foreground">This file</strong>: every scrollbar,
            with nothing to write. The browser draws them, so they have its
            limits: Firefox takes a thin bar in your colours only (no exact
            size, no corners), and where the system&apos;s scrollbars take room
            (Windows, Linux) the bar sits beside the content, not over it.
          </li>
          <li>
            <strong class="text-foreground">The Scroll Area</strong>
            (<code scTypeset>scScrollArea</code>): a box whose scrollbars are
            drawn — shadcn&apos;s look in every browser, over the content.
          </li>
        </ul>
      </section>

      <section class="space-y-8">
        <h2 scTypeset appToc>Examples</h2>
        <app-tuning-scrollbar-demo-container />
        <app-opting-out-scrollbar-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Accessibility</h2>
        <ul class="list-disc space-y-2 ps-6">
          <li>
            Only the look changes: the scrollbars are the browser&apos;s, and so
            is scrolling — the wheel, touch, the keyboard, a screen
            reader&apos;s.
          </li>
          <li>
            A box that scrolls is reached by the keyboard when it can take
            focus: give it <code scTypeset>tabindex="0"</code>, a role and a
            name, as these demos do.
          </li>
        </ul>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>API reference</h2>

        <h3 scTypeset>Variables</h3>
        <p>
          On <code scTypeset>:root</code> for the whole page, or on a box for
          its scrollbars and those inside it. The style&apos;s file sets the
          thumb and its corners.
        </p>
        <div
          scTableContainer
          tabindex="0"
          role="region"
          aria-label="Scrollbar variables"
        >
          <table scTable>
            <thead scTableHeader>
              <tr scTableRow>
                <th scTableHeaderCell>Variable</th>
                <th scTableHeaderCell>Default</th>
                <th scTableHeaderCell>Description</th>
              </tr>
            </thead>
            <tbody scTableBody>
              @for (variable of variables; track variable.name) {
                <tr scTableRow>
                  <td scTableCell>
                    <code class="font-mono text-sm">{{ variable.name }}</code>
                  </td>
                  <td scTableCell>
                    <code class="font-mono text-sm">{{ variable.value }}</code>
                  </td>
                  <td
                    scTableCell
                    class="text-muted-foreground whitespace-normal"
                  >
                    {{ variable.description }}
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <h3 scTypeset>Classes</h3>
        <p>
          Tailwind&apos;s and shadcn&apos;s utilities, not ours: the file is in
          the base layer, so they win.
        </p>
        <div
          scTableContainer
          tabindex="0"
          role="region"
          aria-label="Scrollbar classes"
        >
          <table scTable>
            <thead scTableHeader>
              <tr scTableRow>
                <th scTableHeaderCell>Class</th>
                <th scTableHeaderCell>Description</th>
              </tr>
            </thead>
            <tbody scTableBody>
              @for (cls of classes; track cls.name) {
                <tr scTableRow>
                  <td scTableCell>
                    <code class="font-mono text-sm">{{ cls.name }}</code>
                  </td>
                  <td
                    scTableCell
                    class="text-muted-foreground whitespace-normal"
                  >
                    {{ cls.description }}
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class ScrollbarPage {
  private readonly variables: readonly Row[] = [
    {
      name: '--sc-scrollbar-size',
      value: '0.625rem',
      description: "The bar's thickness (not in Firefox: its thin bar).",
    },
    {
      name: '--sc-scrollbar-inset',
      value: '1px',
      description: 'Room around the thumb, inside the bar.',
    },
    {
      name: '--sc-scrollbar-thumb',
      value: 'var(--color-muted-foreground)',
      description:
        "The thumb's colour: 3:1 on the page, as WCAG asks of a scrollbar the page styles (shadcn's border colour is 1.3:1).",
    },
    {
      name: '--sc-scrollbar-track',
      value: 'color-mix(in oklab, var(--color-foreground) 12%, transparent)',
      description:
        "The track's colour, and the corner's: Base UI's, the foreground at 12% — the area the thumb moves in (shadcn draws none).",
    },
    {
      name: '--sc-scrollbar-radius',
      value: 'round (lyra, sera: 0)',
      description: "The thumb's corners (not in Firefox).",
    },
  ];

  private readonly classes: readonly Omit<Row, 'value'>[] = [
    {
      name: 'no-scrollbar, scrollbar-none',
      description:
        'No scrollbar: the box still scrolls (the wheel, touch, the keyboard).',
    },
    {
      name: 'scrollbar-gutter-stable',
      description:
        "The scrollbar's room kept, so the content doesn't shift when it comes and goes.",
    },
    {
      name: 'scrollbar-thin, scrollbar-thumb-*',
      description:
        "The browser's own scrollbar back: in Chromium, a box whose scrollbar-width or scrollbar-color isn't auto isn't drawn by this file (scrollbar-auto is auto: it changes nothing).",
    },
  ];
}
