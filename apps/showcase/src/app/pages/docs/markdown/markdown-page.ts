import { Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScLink, ScTypeset } from '@semantic-components/ui';
import { Anatomy } from '../../../components/anatomy/anatomy';
import {
  type ApiInput,
  ApiTable,
} from '../../../components/api-table/api-table';
import { ComponentBadges } from '../../../components/component-badges/component-badges';
import { EntryInstall } from '../../../components/entry-install/entry-install';
import { PageDescription } from '../../../components/page-description/page-description';
import { PartsTable } from '../../../components/parts-table/parts-table';
import { TocHeading } from '../../../components/toc/toc-heading';
import { BubbleMarkdownDemoContainer } from './demos/bubble-markdown-demo-container';
import { CodeMarkdownDemoContainer } from './demos/code-markdown-demo-container';
import { ImagesMarkdownDemoContainer } from './demos/images-markdown-demo-container';
import { MarkdownUsageDemoContainer } from './demos/markdown-usage-demo-container';
import { RtlMarkdownDemoContainer } from './demos/rtl-markdown-demo-container';
import { StreamingMarkdownDemoContainer } from './demos/streaming-markdown-demo-container';
import { TasksMarkdownDemoContainer } from './demos/tasks-markdown-demo-container';
import { UntrustedMarkdownDemoContainer } from './demos/untrusted-markdown-demo-container';

@Component({
  selector: 'app-markdown-page',
  imports: [
    PageDescription,
    RouterLink,
    ScLink,
    ScTypeset,
    Anatomy,
    ApiTable,
    PartsTable,
    TocHeading,
    ComponentBadges,
    EntryInstall,
    MarkdownUsageDemoContainer,
    StreamingMarkdownDemoContainer,
    CodeMarkdownDemoContainer,
    TasksMarkdownDemoContainer,
    BubbleMarkdownDemoContainer,
    UntrustedMarkdownDemoContainer,
    ImagesMarkdownDemoContainer,
    RtlMarkdownDemoContainer,
  ],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Markdown</h1>
        <p appPageDescription class="text-muted-foreground">
          Markdown as elements — a model&apos;s reply as it streams, a comment,
          a release note — in the look of the app&apos;s style.
        </p>
        <app-component-badges path="markdown" />
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>Installation</h2>
        <app-entry-install
          entry="markdown"
          library="marked"
          href="https://marked.js.org"
          names="ScMarkdown, ScMarkdownCode"
        />
        <p>
          Its code blocks are the
          <a scLink routerLink="/docs/components/code-block">Code Block</a>,
          which needs its own library and highlighter; its look is
          <a scLink routerLink="/docs/components/typeset">Typeset</a>: import
          its CSS.
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Usage</h2>
        <app-markdown-usage-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Anatomy</h2>
        <p>
          One part, on your <code scTypeset>div</code>: it writes the elements.
          The template inside is optional, for a code block of your own.
        </p>
        <app-anatomy [imports]="anatomy.imports" [markup]="anatomy.markup" />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>What it reads</h2>
        <p>
          GitHub&apos;s Markdown: titles, bold, italic and struck text, links,
          lists and task lists, quotes, tables, code and rules. Text takes the
          size and the color of its place, a bubble&apos;s as a page&apos;s.
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Text you don&apos;t trust</h2>
        <p>
          A model&apos;s reply can hold anything, so nothing in it is trusted:
        </p>
        <ul class="list-disc space-y-2 ps-6">
          <li>HTML is shown as text, never run or drawn.</li>
          <li>
            A link goes to a page, an email address or a phone number; any other
            address, a script&apos;s, leaves its text only.
          </li>
          <li>
            An image is a link with its text, until you ask for images. The
            browser asks for an image as soon as it is drawn: in a text made to
            trick the model, its address can carry the conversation away.
          </li>
        </ul>
      </section>

      <section class="space-y-8">
        <h2 scTypeset appToc>Examples</h2>

        <div class="space-y-3">
          <p>
            <code scTypeset>streaming</code> while the text comes: what is half
            written is finished, so a bold word is bold from its first letter,
            and a link shows its text until its address is whole. The code
            block&apos;s <code scTypeset>complete</code> says when it can be
            copied.
          </p>
          <app-streaming-markdown-demo-container />
        </div>

        <div class="space-y-3">
          <p>
            A code block of your own, written once in
            <code scTypeset>scMarkdownCode</code>: it gets the code and its
            language.
          </p>
          <app-code-markdown-demo-container />
        </div>

        <div class="space-y-3">
          <p>
            A task list&apos;s checkboxes show a state: they can&apos;t be
            changed.
          </p>
          <app-tasks-markdown-demo-container />
        </div>

        <div class="space-y-3">
          <p>
            In a <a scLink routerLink="/docs/components/bubble">Bubble</a>, its
            size and its color; a ghost one suits a reply, unframed.
          </p>
          <app-bubble-markdown-demo-container />
        </div>

        <div class="space-y-3">
          <p>HTML, an image and a script, in a text you don&apos;t trust.</p>
          <app-untrusted-markdown-demo-container />
        </div>

        <div class="space-y-3">
          <p><code scTypeset>images</code> shows them, for a text you trust.</p>
          <app-images-markdown-demo-container />
        </div>

        <div class="space-y-3">
          <p>Right to left, the code still left to right.</p>
          <app-rtl-markdown-demo-container />
        </div>
      </section>

      <section class="space-y-6">
        <h2 scTypeset appToc>API reference</h2>
        <app-parts-table label="Markdown parts" [parts]="parts" />
        <h3 scTypeset>ScMarkdown inputs</h3>
        <app-api-table label="ScMarkdown inputs" [inputs]="inputs" />
        <h3 scTypeset>What the code&apos;s template gets</h3>
        <app-api-table label="ScMarkdownCode context" [inputs]="context" />
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class MarkdownPage {
  private readonly anatomy = {
    imports:
      "import { ScMarkdown, ScMarkdownCode } from '@semantic-components/ui/markdown';",
    markup: [
      '<div [scMarkdown]="text" [streaming]="streaming">',
      '  <ng-template scMarkdownCode let-code let-language="language" let-complete="complete">',
      '    <!-- your code block -->',
      '  </ng-template>',
      '</div>',
    ].join('\n'),
  };

  private readonly parts = [
    {
      name: 'ScMarkdown',
      selector: 'div[scMarkdown]',
      description: 'Writes the text’s elements, set by Typeset.',
    },
    {
      name: 'ScMarkdownCode',
      selector: 'ng-template[scMarkdownCode]',
      description:
        'How a code block looks, written once. Without it, a Code Block with the code only.',
    },
  ];

  private readonly inputs: ApiInput[] = [
    {
      name: 'scMarkdown',
      type: 'string (required)',
      default: '—',
      description: 'The Markdown.',
    },
    {
      name: 'streaming',
      type: 'boolean',
      default: 'false',
      description:
        'More is coming: what is half written is finished instead of shown as typed.',
    },
    {
      name: 'images',
      type: 'boolean',
      default: 'false',
      description:
        'Shows its images; without it, each is a link with its text.',
    },
  ];

  private readonly context: ApiInput[] = [
    {
      name: '$implicit',
      type: 'string',
      default: '—',
      description: 'The code.',
    },
    {
      name: 'language',
      type: 'string',
      default: "''",
      description: 'Its language, the fence’s first word.',
    },
    {
      name: 'complete',
      type: 'boolean',
      default: 'true',
      description: 'False while its closing fence hasn’t come.',
    },
  ];
}
