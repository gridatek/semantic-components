import { Component, ViewEncapsulation } from '@angular/core';
import { ScKbd, ScTypeset } from '@semantic-components/ui';
import { Anatomy } from '../../../components/anatomy/anatomy';
import {
  type ApiInput,
  ApiTable,
} from '../../../components/api-table/api-table';
import { ComponentBadges } from '../../../components/component-badges/component-badges';
import { PageDescription } from '../../../components/page-description/page-description';
import { PartsTable } from '../../../components/parts-table/parts-table';
import { TocHeading } from '../../../components/toc/toc-heading';
import { DecorativeMarqueeDemoContainer } from './demos/decorative-marquee-demo-container';
import { MarqueeUsageDemoContainer } from './demos/marquee-usage-demo-container';
import { RtlMarqueeDemoContainer } from './demos/rtl-marquee-demo-container';
import { SpeedMarqueeDemoContainer } from './demos/speed-marquee-demo-container';
import { TestimonialsMarqueeDemoContainer } from './demos/testimonials-marquee-demo-container';
import { TickerMarqueeDemoContainer } from './demos/ticker-marquee-demo-container';
import { VerticalMarqueeDemoContainer } from './demos/vertical-marquee-demo-container';

@Component({
  selector: 'app-marquee-page',
  imports: [
    PageDescription,
    ScKbd,
    ScTypeset,
    Anatomy,
    ApiTable,
    PartsTable,
    MarqueeUsageDemoContainer,
    TestimonialsMarqueeDemoContainer,
    VerticalMarqueeDemoContainer,
    TickerMarqueeDemoContainer,
    SpeedMarqueeDemoContainer,
    DecorativeMarqueeDemoContainer,
    RtlMarqueeDemoContainer,
    TocHeading,
    ComponentBadges,
  ],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Marquee</h1>
        <p appPageDescription class="text-muted-foreground">
          Your content written once and repeated to fill, at a speed in pixels a
          second, in four directions; it waits under the pointer and with focus,
          pauses on a button, and stands still for reduced motion.
        </p>
        <app-component-badges path="marquee" />
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>Usage</h2>
        <app-marquee-usage-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Anatomy</h2>
        <p>
          The marquee holds your content, written once in an
          <code scTypeset>ng-template</code>, and a pause button beside it. The
          look is your content&apos;s: links, cards, text.
        </p>
        <app-anatomy [imports]="anatomy.imports" [markup]="anatomy.markup" />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>How it moves</h2>
        <p>
          The template is repeated as often as it takes to fill what shows, and
          once more, so the loop is seamless; the copies are inert and hidden
          from screen readers.
          <code scTypeset>speed</code>
          is in pixels a second: short and long content move at the same pace.
          It moves with the Web Animations API and pauses where it is. A
          vertical marquee needs a height.
        </p>
        <p>
          <code scTypeset>direction</code>
          is logical: <code scTypeset>start</code> (the default) moves toward
          the reading start — to the left, and to the right in a right-to-left
          page, as Arabic news tickers run — <code scTypeset>end</code> the
          other way; or <code scTypeset>up</code> and
          <code scTypeset>down</code>. Nothing to change for right to left. For
          a way that never flips, <code scTypeset>left</code> or
          <code scTypeset>right</code>: start and end are turned into them.
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Accessibility</h2>
        <ul class="list-disc space-y-2 ps-6">
          <li>
            It waits under the pointer, and with focus in the content —
            <kbd scKbd>Tab</kbd> into a link — then goes on.
          </li>
          <li>
            The pause button stops it (WCAG 2.2.2); write its name from
            <code scTypeset>paused()</code>
            (Pause, Play). With reduced motion it isn&apos;t there: nothing
            moves.
          </li>
          <li>
            Screen readers and <kbd scKbd>Tab</kbd> meet your content once.
          </li>
          <li>
            Name it, with <code scTypeset>aria-label</code> or
            <code scTypeset>aria-labelledby</code>: on a
            <code scTypeset>section</code>, it is the region&apos;s name.
          </li>
          <li>
            With reduced motion it doesn&apos;t move: one copy, a row to scroll
            (data-still). While that row doesn&apos;t fit, it is a tab stop with
            the marquee&apos;s name, scrolled by the arrow keys.
          </li>
          <li>
            Only decoration, such as the page&apos;s title again:
            <code scTypeset>decorative</code>. Screen readers and
            <kbd scKbd>Tab</kbd> pass its content, and with reduced motion it is
            cut, not a row to scroll.
          </li>
        </ul>
      </section>

      <section class="space-y-8">
        <h2 scTypeset appToc>Examples</h2>
        <app-testimonials-marquee-demo-container />
        <app-vertical-marquee-demo-container />
        <app-ticker-marquee-demo-container />
        <app-speed-marquee-demo-container />
        <app-decorative-marquee-demo-container />
        <app-rtl-marquee-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>API reference</h2>
        <p>
          Each part takes
          <code scTypeset>class</code>, merged over its own (cn: a later class
          wins).
        </p>
        <app-parts-table label="Marquee parts" [parts]="parts" />
        <app-api-table label="ScMarquee inputs" [inputs]="inputs" />
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class MarqueePage {
  private readonly anatomy = {
    imports:
      "import { ScMarquee, ScMarqueeContent, ScMarqueePause } from '@semantic-components/ui';",
    markup: [
      '<section scMarquee #logos="scMarquee" aria-label="Our users">',
      '  <ng-template scMarqueeContent>…your content, once…</ng-template>',
      '  <button scMarqueePause>…Pause or Play, from logos.paused()…</button>',
      '</section>',
    ].join('\n'),
  };

  private readonly parts = [
    {
      name: 'ScMarquee',
      selector: '[scMarquee]',
      description:
        'Repeats its content to fill and moves it; waits under the pointer and with focus; still for reduced motion (data-still). exportAs scMarquee: paused().',
    },
    {
      name: 'ScMarqueeContent',
      selector: 'ng-template[scMarqueeContent]',
      description: 'Your content, written once: the marquee stamps the copies.',
    },
    {
      name: 'ScMarqueePause',
      selector: 'button[scMarqueePause]',
      description:
        'Pauses and plays it: the style’s button (outline, icon-sm). Write its icon and name from paused(). Not there for reduced motion.',
    },
  ];

  private readonly inputs: ApiInput[] = [
    {
      name: 'aria-label',
      type: 'string',
      default: '—',
      description:
        'Its name, and that of the row to scroll it becomes for reduced motion.',
    },
    {
      name: 'aria-labelledby',
      type: 'string',
      default: '—',
      description: 'The same, by the ids of the texts that name it.',
    },
    {
      name: 'direction',
      type: "'start' | 'end' | 'left' | 'right' | 'up' | 'down'",
      default: "'start'",
      description:
        'Toward the reading start (right, right to left) or end; left or right whatever the page; up or down.',
    },
    {
      name: 'speed',
      type: 'number',
      default: '40',
      description: 'Pixels a second, whatever the content’s length.',
    },
    {
      name: 'gap',
      type: 'number',
      default: '16',
      description: 'Space between items and copies, in pixels.',
    },
    {
      name: 'paused',
      type: 'boolean',
      default: 'false',
      description: 'Two-way: stopped, by your pause button.',
    },
    {
      name: 'fade',
      type: 'boolean',
      default: 'false',
      description: 'Its edges fade out.',
    },
    {
      name: 'decorative',
      type: 'boolean',
      default: 'false',
      description:
        'Only decoration: screen readers and Tab pass its content; still, it is cut, not a row to scroll.',
    },
  ];
}
