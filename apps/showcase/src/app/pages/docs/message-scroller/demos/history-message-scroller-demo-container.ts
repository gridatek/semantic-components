import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { HistoryMessageScrollerDemo } from './history-message-scroller-demo';

@Component({
  selector: 'app-history-message-scroller-demo-container',
  imports: [DemoContainer, HistoryMessageScrollerDemo],
  template: `
    <app-demo-container
      title="Loading earlier messages"
      demoUrl="/demos/message-scroller/history-message-scroller-demo"
      [code]="code"
    >
      <app-history-message-scroller-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class HistoryMessageScrollerDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import {
  ScBubble,
  ScBubbleBody,
  ScButton,
  ScFrame,
  ScMessage,
  ScMessageContentWrapper,
  ScMessageScroller,
  ScMessageScrollerButton,
  ScMessageScrollerContent,
  ScMessageScrollerItem,
  ScMessageScrollerViewport,
} from '@semantic-components/ui';
import { SiArrowDownIcon } from '@semantic-icons/lucide-icons';

@Component({
  selector: 'app-history-message-scroller-demo',
  imports: [
    ScFrame,
    ScBubble,
    ScBubbleBody,
    ScButton,
    ScMessage,
    ScMessageContentWrapper,
    ScMessageScroller,
    ScMessageScrollerButton,
    ScMessageScrollerContent,
    ScMessageScrollerItem,
    ScMessageScrollerViewport,
    SiArrowDownIcon,
  ],
  template: \`
    <button
      scButton
      variant="outline"
      size="sm"
      class="mb-3"
      [disabled]="older().length === 0"
      (click)="loadOlder()"
    >
      Load older messages
    </button>
    <div scFrame class="h-80 overflow-hidden">
      <div scMessageScroller>
        <div
          scMessageScrollerViewport
          aria-label="Conversation with older messages"
        >
          <div scMessageScrollerContent class="p-4">
            @for (message of messages(); track message.id) {
              <div
                scMessageScrollerItem
                [messageId]="message.id"
                [scrollAnchor]="message.role === 'user'"
              >
                <div
                  scMessage
                  [alignment]="message.role === 'user' ? 'end' : 'start'"
                >
                  <div scMessageContentWrapper>
                    <div
                      scBubble
                      [alignment]="message.role === 'user' ? 'end' : 'start'"
                      [variant]="message.role === 'user' ? 'default' : 'muted'"
                    >
                      <div scBubbleBody>{{ message.text }}</div>
                    </div>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
        <button scMessageScrollerButton>
          <svg siArrowDownIcon></svg>
          <span class="sr-only">Scroll to the latest message</span>
        </button>
      </div>
    </div>
  \`,
  host: { class: 'mx-auto block w-full max-w-md' },
  encapsulation: ViewEncapsulation.None,
})
export class HistoryMessageScrollerDemo {
  private readonly all = [
    { id: 'q1', role: 'user', text: 'What does a message scroller do?' },
    {
      id: 'a1',
      role: 'assistant',
      text: 'It keeps a conversation where you want it: at the end when it opens, on your question while the answer arrives, and on the message you are reading when older ones load.',
    },
    { id: 'q2', role: 'user', text: 'And when I scroll up?' },
    {
      id: 'a2',
      role: 'assistant',
      text: 'Then it stops following. New messages arrive without moving you, and a button appears to jump back to the latest one.',
    },
    { id: 'q3', role: 'user', text: 'Can a keyboard scroll it?' },
    {
      id: 'a3',
      role: 'assistant',
      text: 'Yes. The conversation is a region you can tab to, and the arrow keys, Page Up, Page Down, Home and End scroll it.',
    },
    { id: 'q4', role: 'user', text: 'Do screen readers hear new messages?' },
    {
      id: 'a4',
      role: 'assistant',
      text: 'They do: the messages are a log, so each new one is announced once it is added.',
    },
  ];
  /** The two last turns at first; older ones on demand. */
  private readonly messages = signal(this.all.slice(4));
  private readonly older = signal(this.all.slice(0, 4));

  /** Older messages above: the one you were reading stays put. */
  private loadOlder(): void {
    const older = this.older();
    this.messages.update((messages) => [...older.slice(-2), ...messages]);
    this.older.set(older.slice(0, -2));
  }
}`;
}
