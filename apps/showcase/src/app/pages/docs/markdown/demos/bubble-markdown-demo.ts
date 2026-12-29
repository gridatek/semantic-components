import { Component, ViewEncapsulation } from '@angular/core';
import { ScBubble, ScBubbleContent } from '@semantic-components/ui';
import { ScMarkdown } from '@semantic-components/ui/markdown';

/** In a bubble, its size and its color; a ghost one for a reply, unframed. */
@Component({
  selector: 'app-bubble-markdown-demo',
  imports: [ScBubble, ScBubbleContent, ScMarkdown],
  template: `
    <div class="flex flex-col gap-8">
      <div scBubble alignment="end">
        <div scBubbleContent>
          <div [scMarkdown]="question"></div>
        </div>
      </div>
      <div scBubble variant="ghost">
        <div scBubbleContent>
          <div [scMarkdown]="reply"></div>
        </div>
      </div>
    </div>
  `,
  host: { class: 'block w-full max-w-md' },
  encapsulation: ViewEncapsulation.None,
})
export class BubbleMarkdownDemo {
  private readonly question = `### One question

Are you **thinking**, or running \`build\`?`;
  private readonly reply = `A ghost bubble suits a reply: **no frame**, and the full width.

Its \`code\`, lists and tables have room.`;
}
