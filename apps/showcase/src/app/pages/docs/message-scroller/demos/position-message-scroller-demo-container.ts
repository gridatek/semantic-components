import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { PositionMessageScrollerDemo } from './position-message-scroller-demo';

@Component({
  selector: 'app-position-message-scroller-demo-container',
  imports: [DemoContainer, PositionMessageScrollerDemo],
  template: `
    <app-demo-container
      title="Opening saved threads"
      demoUrl="/demos/message-scroller/position-message-scroller-demo"
      [code]="code"
    >
      <app-position-message-scroller-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class PositionMessageScrollerDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScBubble,
  ScBubbleBody,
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
  selector: 'app-position-message-scroller-demo',
  imports: [
    ScFrame,
    ScBubble,
    ScBubbleBody,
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
    <div scFrame class="h-80 overflow-hidden">
      <div scMessageScroller defaultScrollPosition="last-anchor">
        <div scMessageScrollerViewport aria-label="Saved conversation">
          <div scMessageScrollerContent class="p-4">
            @for (message of messages; track message.id) {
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
export class PositionMessageScrollerDemo {
  /** A long last answer: it opens on its question, not its end. */
  private readonly messages = [
    ...[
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
    ],
    { id: 'q5', role: 'user', text: 'Where does it open?' },
    {
      id: 'a5',
      role: 'assistant',
      text:
        'Where you say: at the end, at the start, or — here — at the last question, so a long answer reads from its beginning. ' +
        'With "last-anchor", the last row with scrollAnchor opens near the top, the previous message peeking above it. '.repeat(
          8,
        ),
    },
  ];
}`;
}
