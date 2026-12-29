import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { AnchoringMessageScrollerDemo } from './anchoring-message-scroller-demo';

@Component({
  selector: 'app-anchoring-message-scroller-demo-container',
  imports: [DemoContainer, AnchoringMessageScrollerDemo],
  template: `
    <app-demo-container
      title="Anchoring turns"
      demoUrl="/demos/message-scroller/anchoring-message-scroller-demo"
      [code]="code"
    >
      <app-anchoring-message-scroller-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class AnchoringMessageScrollerDemoContainer {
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

/** scrollAnchor marks the row a new turn starts at: sent, it moves near the top. Any row can be the anchor — here your question, or the reply. */
@Component({
  selector: 'app-anchoring-message-scroller-demo',
  imports: [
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
    SiArrowDownIcon,
  ],
  template: \`
    <div class="flex flex-col gap-3">
      <div scFrame class="h-80 overflow-hidden">
        <div scMessageScroller>
          <div scMessageScrollerViewport aria-label="Anchored conversation">
            <div scMessageScrollerContent class="p-4">
              @for (message of messages(); track message.id) {
                <div
                  scMessageScrollerItem
                  [messageId]="message.id"
                  [scrollAnchor]="
                    anchorReply()
                      ? message.role === 'assistant'
                      : message.role === 'user'
                  "
                >
                  <div
                    scMessage
                    [alignment]="message.role === 'user' ? 'end' : 'start'"
                  >
                    <div scMessageContentWrapper>
                      <div
                        scBubble
                        [alignment]="message.role === 'user' ? 'end' : 'start'"
                        [variant]="
                          message.role === 'user' ? 'default' : 'muted'
                        "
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
      <div class="flex items-center justify-end gap-2">
        <button
          scButton
          variant="outline"
          [attr.aria-pressed]="anchorReply()"
          (click)="anchorReply.set(!anchorReply())"
        >
          Anchor the reply
        </button>
        <button scButton (click)="send()">Send</button>
      </div>
    </div>
  \`,
  host: { class: 'mx-auto block w-full max-w-md' },
  encapsulation: ViewEncapsulation.None,
})
export class AnchoringMessageScrollerDemo {
  private readonly messages = signal([
    { id: 'q1', role: 'user', text: 'What does a message scroller do?' },
    {
      id: 'a1',
      role: 'assistant',
      text: 'It keeps a conversation where you want it: at the end when it opens, on your question while the answer arrives.',
    },
    { id: 'q2', role: 'user', text: 'And when I scroll up?' },
    {
      id: 'a2',
      role: 'assistant',
      text: 'Then it stops following. New messages arrive without moving you, and a button appears to jump back.',
    },
    { id: 'q3', role: 'user', text: 'Can a keyboard scroll it?' },
    {
      id: 'a3',
      role: 'assistant',
      text: 'Yes: the conversation is a region you can tab to, and the arrow keys, Page Up, Page Down, Home and End scroll it.',
    },
  ]);
  private readonly anchorReply = signal(false);
  private sent = 0;

  private send(): void {
    const n = ++this.sent;
    this.messages.update((messages) => [
      ...messages,
      { id: \`ask-\${n}\`, role: 'user', text: 'Tell me more.' },
      {
        id: \`reply-\${n}\`,
        role: 'assistant',
        text: 'Here is more. The new turn starts near the top of the conversation, the reply below it, a slice of what came before still in view.',
      },
    ]);
  }
}`;
}
