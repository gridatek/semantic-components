import { Component, ViewEncapsulation } from '@angular/core';
import {
  ScMarquee,
  ScMarqueeContent,
  ScMarqueePause,
} from '@semantic-components/ui';
import { SiPauseIcon, SiPlayIcon } from '@semantic-icons/lucide-icons';

/** Only decoration: it repeats the words above it. Screen readers and Tab pass it; with reduced motion it is cut, not a row to scroll. */
@Component({
  selector: 'app-decorative-marquee-demo',
  imports: [
    ScMarquee,
    ScMarqueeContent,
    ScMarqueePause,
    SiPauseIcon,
    SiPlayIcon,
  ],
  template: `
    <div class="w-full space-y-2">
      <p class="text-center font-medium">Design, build, ship</p>
      <div scMarquee #strip="scMarquee" decorative [gap]="32">
        <ng-template scMarqueeContent>
          @for (word of words; track word) {
            <span
              class="text-muted-foreground text-4xl font-semibold whitespace-nowrap"
              >{{ word }}</span
            >
          }
        </ng-template>
        <button scMarqueePause>
          @if (strip.paused()) {
            <svg siPlayIcon></svg>
            <span class="sr-only">Play</span>
          } @else {
            <svg siPauseIcon></svg>
            <span class="sr-only">Pause</span>
          }
        </button>
      </div>
    </div>
  `,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class DecorativeMarqueeDemo {
  private readonly words = ['Design', 'Build', 'Ship'];
}
