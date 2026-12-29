import { Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScLink, ScTypeset } from '@semantic-components/ui';
import { Anatomy } from '../../../../components/anatomy/anatomy';
import { PageDescription } from '../../../../components/page-description/page-description';
import { TocHeading } from '../../../../components/toc/toc-heading';
import { MessagePatternUsageDemoContainer } from './demos/message-pattern-usage-demo-container';
import { RtlMessagePatternDemoContainer } from './demos/rtl-message-pattern-demo-container';

/** shadcn's Message pattern: one turn, and the actions under it. */
@Component({
  selector: 'app-message-page',
  imports: [
    PageDescription,
    Anatomy,
    MessagePatternUsageDemoContainer,
    RouterLink,
    RtlMessagePatternDemoContainer,
    ScTypeset,
    ScLink,
    TocHeading,
  ],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Message</h1>
        <p appPageDescription class="text-muted-foreground">
          One turn: the person&apos;s message, and the agent&apos;s reply with
          its actions.
        </p>
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>Usage</h2>
        <app-message-pattern-usage-demo-container />
        <p>
          The person&apos;s text is a
          <a scLink routerLink="/docs/components/bubble">Bubble</a> on a
          <a scLink routerLink="/docs/components/message">Message</a> aligned to
          the end; the agent&apos;s reply is text on a Message, with actions
          under it. A thread of these turns is
          <a scLink routerLink="/docs/ai-elements/chat">Chat</a>.
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Anatomy</h2>
        <app-anatomy [imports]="anatomy.imports" [markup]="anatomy.markup" />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Actions</h2>
        <p>
          Actions go in the message&apos;s footer, which follows its alignment:
          on the person&apos;s turn they sit at the end. Ghost icon buttons,
          each named by hidden text and shown in a tooltip.
        </p>
        <ul class="list-disc space-y-2 ps-6">
          <li>
            <strong>Copy</strong> writes the reply to the clipboard and turns to
            a check for two seconds; its name follows: Copy, then Copied.
          </li>
          <li>
            <strong>Good response</strong> and <strong>Bad response</strong> are
            toggles: a fixed name, the state in
            <code scTypeset>aria-pressed</code>.
          </li>
          <li><strong>Retry</strong> runs the turn again.</li>
          <li>
            <strong>Edit</strong>, on the person&apos;s turn, puts the text back
            in the field.
          </li>
        </ul>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Markdown</h2>
        <p>
          The reply is
          <a scLink routerLink="/docs/components/markdown">Markdown</a>, its
          code in a
          <a scLink routerLink="/docs/components/code-block">Code Block</a>.
          While it streams, add <code scTypeset>streaming</code>.
        </p>
      </section>

      <section class="space-y-8">
        <h2 scTypeset appToc>Examples</h2>
        <app-rtl-message-pattern-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>API reference</h2>
        <p>
          See the <a scLink routerLink="/docs/components/message">Message</a>,
          the <a scLink routerLink="/docs/components/bubble">Bubble</a> and the
          <a scLink routerLink="/docs/components/tooltip">Tooltip</a>.
        </p>
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class MessagePage {
  private readonly anatomy = {
    imports: [
      'import {',
      '  ScMessage, ScMessageContent, ScMessageFooter,',
      '  ScBubble, ScBubbleContent, ScButton,',
      "} from '@semantic-components/ui';",
    ].join('\n'),
    markup: [
      '<div scMessage alignment="end">',
      '  <div scMessageContent>',
      '    <div scBubble alignment="end" variant="muted">',
      '      <div scBubbleContent>How do I add a settings dialog?</div>',
      '    </div>',
      '  </div>',
      '</div>',
      '<div scMessage>',
      '  <div scMessageContent class="gap-2">',
      '    <p>Install Dialog, then open it from the gear button.</p>',
      '    <div scMessageFooter>',
      '      <button scButton variant="ghost" size="icon-sm">',
      '        <svg siCopyIcon></svg>',
      '        <span class="sr-only">Copy</span>',
      '      </button>',
      '    </div>',
      '  </div>',
      '</div>',
    ].join('\n'),
  };
}
