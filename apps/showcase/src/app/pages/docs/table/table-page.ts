import { Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScLink, ScTypeset } from '@semantic-components/ui';
import { Anatomy } from '../../../components/anatomy/anatomy';
import { ComponentBadges } from '../../../components/component-badges/component-badges';
import { PageDescription } from '../../../components/page-description/page-description';
import { PartsTable } from '../../../components/parts-table/parts-table';
import { TocHeading } from '../../../components/toc/toc-heading';
import { FooterTableDemoContainer } from './demos/footer-table-demo-container';
import { RtlTableDemoContainer } from './demos/rtl-table-demo-container';
import { ScrollingTableDemoContainer } from './demos/scrolling-table-demo-container';
import { TableUsageDemoContainer } from './demos/table-usage-demo-container';

@Component({
  selector: 'app-table-page',
  imports: [
    PageDescription,
    PartsTable,
    Anatomy,
    TableUsageDemoContainer,
    FooterTableDemoContainer,
    ScrollingTableDemoContainer,
    RtlTableDemoContainer,
    RouterLink,
    TocHeading,
    ComponentBadges,
    ScTypeset,
    ScLink,
  ],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Table</h1>
        <p appPageDescription class="text-muted-foreground">
          A table of data: the native table elements, in the look of the
          app&apos;s style. For sorting, filtering, selection and pages, use a
          <a scLink variant="button" routerLink="/docs/components/data-table"
            >Data Table</a
          >.
        </p>
        <app-component-badges path="table" />
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>Usage</h2>
        <app-table-usage-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Anatomy</h2>
        <p>
          Every part is a directive on the native element, so the table stays a
          table to screen readers: its caption names it, its header cells name
          their columns.
        </p>
        <app-anatomy [imports]="anatomy.imports" [markup]="anatomy.markup" />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Notes</h2>
        <ul class="list-disc space-y-2 ps-6">
          <li>
            A table holds data, and data has column names: give it a header row,
            visually hidden when the look shows none (<code scTypeset
              >&lt;thead scTableHeader class="sr-only"&gt;</code
            >). Without header cells it is a layout table to checkers such as
            WAVE, and screen readers lose the column names. Rows of things that
            aren't data (recent activity, a feed) are a list: an
            <a scLink routerLink="/docs/components/item">Item</a> group (<code
              scTypeset
              >role="list"</code
            >). A grid with no column names to give is
            <code scTypeset>div</code>s with ARIA roles, not a table (the
            Calendar's months view).
          </li>
          <li>
            The container scrolls a wide table sideways instead of the page.
            While it overflows it is a Tab stop, so the arrow keys scroll it;
            when the table fits, it isn&apos;t. Name it (<code scTypeset
              >aria-label</code
            >) and it is a region; without a name, the table&apos;s caption
            names it while it overflows.
          </li>
          <li>
            Name each row with <code scTypeset>th scTableRowHeader</code>:
            screen readers say it with each cell. It sets
            <code scTypeset>scope="row"</code>.
          </li>
          <li>
            A row is highlighted on hover, while it holds an expanded control
            (<code scTypeset>aria-expanded</code>, an open menu) and when it has
            <code scTypeset>data-state="selected"</code>.
          </li>
          <li>
            Align numbers with
            <code scTypeset>text-end</code>, not
            <code scTypeset>text-right</code>: it follows the reading direction.
          </li>
        </ul>
      </section>

      <section class="space-y-8">
        <h2 scTypeset appToc>Examples</h2>
        <app-footer-table-demo-container />
        <app-scrolling-table-demo-container />
        <app-rtl-table-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>API reference</h2>
        <p>
          Each part takes
          <code scTypeset>class</code>, merged over the style (cn: a later class
          wins).
        </p>
        <app-parts-table label="Table parts" [parts]="parts" />
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class TablePage {
  private readonly anatomy = {
    imports: [
      'import {',
      '  ScTableContainer, ScTable, ScTableCaption, ScTableHeader,',
      '  ScTableBody, ScTableFooter, ScTableRow, ScTableHeaderCell,',
      '  ScTableRowHeader, ScTableCell,',
      "} from '@semantic-components/ui';",
    ].join('\n'),
    markup: [
      '<div scTableContainer>',
      '  <table scTable>',
      '    <caption scTableCaption>…</caption>',
      '    <thead scTableHeader>',
      '      <tr scTableRow><th scTableHeaderCell>…</th></tr>',
      '    </thead>',
      '    <tbody scTableBody>',
      '      <tr scTableRow><th scTableRowHeader>…</th><td scTableCell>…</td></tr>',
      '    </tbody>',
      '    <tfoot scTableFooter>',
      '      <tr scTableRow><td scTableCell>…</td></tr>',
      '    </tfoot>',
      '  </table>',
      '</div>',
    ].join('\n'),
  };

  private readonly parts = [
    {
      name: 'ScTableContainer',
      selector: 'div[scTableContainer]',
      description:
        'Scrolls a wide table sideways. Framed: add scFrame (the style’s frame).',
    },
    {
      name: 'ScTable',
      selector: 'table[scTable]',
      description: 'The table: full width, its text size from the style.',
    },
    {
      name: 'ScTableCaption',
      selector: 'caption[scTableCaption]',
      description: 'Names the table; shown below it.',
    },
    {
      name: 'ScTableHeader',
      selector: 'thead[scTableHeader]',
      description: 'The header rows, a line below.',
    },
    {
      name: 'ScTableBody',
      selector: 'tbody[scTableBody]',
      description: 'The rows; no line below the last.',
    },
    {
      name: 'ScTableFooter',
      selector: 'tfoot[scTableFooter]',
      description: 'Totals: muted, a line above.',
    },
    {
      name: 'ScTableRow',
      selector: 'tr[scTableRow]',
      description:
        'A row: a line below; highlighted on hover, with an expanded control, or data-state="selected".',
    },
    {
      name: 'ScTableHeaderCell',
      selector: 'th[scTableHeaderCell]',
      description: 'Names its column.',
    },
    {
      name: 'ScTableRowHeader',
      selector: 'th[scTableRowHeader]',
      description:
        'Names its row with scope="row" and the padding of a body cell.',
    },
    {
      name: 'ScTableCell',
      selector: 'td[scTableCell]',
      description: 'A cell; no padding at the end beside a checkbox.',
    },
  ];
}
