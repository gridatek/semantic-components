import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { LinksButtonsBubbleDemo } from './links-buttons-bubble-demo';

@Component({
  selector: 'app-links-buttons-bubble-demo-container',
  imports: [DemoContainer, LinksButtonsBubbleDemo],
  template: `
    <app-demo-container
      title="Links and buttons"
      demoUrl="/demos/bubble/links-buttons-bubble-demo"
      [code]="code"
    >
      <app-links-buttons-bubble-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class LinksButtonsBubbleDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import {
  ScBubble,
  ScBubbleBody,
  ScBubbleGroup,
  ScFrame,
} from '@semantic-components/ui';

/** scBubbleBody on a button or a link: the whole bubble is clickable, named by its text. */
@Component({
  selector: 'app-links-buttons-bubble-demo',
  imports: [ScFrame, ScBubbleGroup, ScBubble, ScBubbleBody],
  template: \`
    <div class="flex w-full max-w-sm flex-col gap-8 py-6">
      <div scBubble variant="muted">
        <div scBubbleBody>How can I help you today?</div>
      </div>
      <div scBubbleGroup>
        <div scBubble variant="tinted" alignment="end">
          <button scBubbleBody (click)="chosen.set('I forgot my password')">
            I forgot my password
          </button>
        </div>
        <div scBubble variant="tinted" alignment="end">
          <button
            scBubbleBody
            (click)="chosen.set('I need help with my subscription')"
          >
            I need help with my subscription
          </button>
        </div>
        <div scBubble variant="tinted" alignment="end">
          <button
            scBubbleBody
            (click)="chosen.set('Something else. Talk to a human.')"
          >
            Something else. Talk to a human.
          </button>
        </div>
      </div>
      <div scBubble variant="outline">
        <a scBubbleBody href="/docs/components/message">Read about messages</a>
      </div>
      @if (chosen()) {
        <p scFrame class="bg-muted p-4 text-sm">You chose: {{ chosen() }}</p>
      }
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class LinksButtonsBubbleDemo {
  private readonly chosen = signal('');
}`;
}
