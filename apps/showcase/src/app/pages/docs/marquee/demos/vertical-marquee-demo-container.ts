import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { VerticalMarqueeDemo } from './vertical-marquee-demo';

@Component({
  selector: 'app-vertical-marquee-demo-container',
  imports: [DemoContainer, VerticalMarqueeDemo],
  template: `
    <app-demo-container
      title="Vertical"
      [code]="code"
      demoUrl="/demos/marquee/vertical-marquee-demo"
    >
      <app-vertical-marquee-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class VerticalMarqueeDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import { ScFrame, ScMarquee, ScMarqueeContent } from '@semantic-components/ui';

/** A column, going up: give it a height. Its title names it. */
@Component({
  selector: 'app-vertical-marquee-demo',
  imports: [ScFrame, ScMarquee, ScMarqueeContent],
  template: \`
    <div class="space-y-3">
      <p id="reviews-title" class="text-sm font-medium">Reviews</p>
      <section
        scMarquee
        aria-labelledby="reviews-title"
        direction="up"
        fade
        class="h-80"
      >
        <ng-template scMarqueeContent>
          @for (quote of quotes; track quote.name) {
            <figure scFrame class="bg-card w-64 p-4 text-sm">
              <blockquote>“{{ quote.text }}”</blockquote>
              <figcaption class="text-muted-foreground mt-2">
                — {{ quote.name }}
              </figcaption>
            </figure>
          }
        </ng-template>
      </section>
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class VerticalMarqueeDemo {
  private readonly quotes = [
    { text: 'It just works, and it reads well.', name: 'Ada' },
    { text: 'Our forms finally feel finished.', name: 'Grace' },
    { text: 'Accessible without trying hard.', name: 'Alan' },
    { text: 'The docs answered every question.', name: 'Katherine' },
    { text: 'Small parts, composed: exactly right.', name: 'Edsger' },
  ];
}`;
}
