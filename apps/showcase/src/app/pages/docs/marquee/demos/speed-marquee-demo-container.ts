import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { SpeedMarqueeDemo } from './speed-marquee-demo';

@Component({
  selector: 'app-speed-marquee-demo-container',
  imports: [DemoContainer, SpeedMarqueeDemo],
  template: `
    <app-demo-container
      title="Speed"
      [code]="code"
      demoUrl="/demos/marquee/speed-marquee-demo"
    >
      <app-speed-marquee-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class SpeedMarqueeDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import { ScFrame, ScMarquee, ScMarqueeContent } from '@semantic-components/ui';

/** In pixels a second: short and long content move at the same pace. */
@Component({
  selector: 'app-speed-marquee-demo',
  imports: [ScFrame, ScMarquee, ScMarqueeContent],
  template: \`
    <div class="w-full space-y-3">
      @for (row of rows; track row.name) {
        <section
          scMarquee
          [attr.aria-label]="row.name"
          [speed]="40"
          scFrame
          size="sm"
          class="py-2"
        >
          <ng-template scMarqueeContent>
            @for (word of row.words; track word) {
              <span class="text-sm whitespace-nowrap">{{ word }}</span>
            }
          </ng-template>
        </section>
      }
    </div>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class SpeedMarqueeDemo {
  private readonly rows = [
    { name: 'Short content', words: ['One', 'Two', 'Three'] },
    {
      name: 'Long content',
      words: [
        'Alpha',
        'Bravo',
        'Charlie',
        'Delta',
        'Echo',
        'Foxtrot',
        'Golf',
        'Hotel',
        'India',
        'Juliett',
        'Kilo',
        'Lima',
        'Mike',
        'November',
      ],
    },
  ];
}`;
}
