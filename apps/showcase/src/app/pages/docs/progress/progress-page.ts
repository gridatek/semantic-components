import { Component, ViewEncapsulation } from '@angular/core';
import { ScTypeset } from '@semantic-components/ui';
import { Anatomy } from '../../../components/anatomy/anatomy';
import { ComponentBadges } from '../../../components/component-badges/component-badges';
import { PageDescription } from '../../../components/page-description/page-description';
import { PartsTable } from '../../../components/parts-table/parts-table';
import { TocHeading } from '../../../components/toc/toc-heading';
import { BasicProgressDemoContainer } from './demos/basic-progress-demo-container';
import { CircleProgressDemoContainer } from './demos/circle-progress-demo-container';
import { ControlledProgressDemoContainer } from './demos/controlled-progress-demo-container';
import { DownloadProgressDemoContainer } from './demos/download-progress-demo-container';
import { IndeterminateProgressDemoContainer } from './demos/indeterminate-progress-demo-container';
import { ProgressUsageDemoContainer } from './demos/progress-usage-demo-container';
import { RtlProgressDemoContainer } from './demos/rtl-progress-demo-container';
import { StepsProgressDemoContainer } from './demos/steps-progress-demo-container';

@Component({
  selector: 'app-progress-page',
  imports: [
    PageDescription,
    PartsTable,
    Anatomy,
    ProgressUsageDemoContainer,
    BasicProgressDemoContainer,
    ControlledProgressDemoContainer,
    CircleProgressDemoContainer,
    IndeterminateProgressDemoContainer,
    DownloadProgressDemoContainer,
    StepsProgressDemoContainer,
    RtlProgressDemoContainer,
    TocHeading,
    ComponentBadges,
    ScTypeset,
  ],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Progress</h1>
        <p appPageDescription class="text-muted-foreground">
          How far a task has gone, as a bar or a circle. In the look of the
          app&apos;s style.
        </p>
        <app-component-badges path="progress" />
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>Usage</h2>
        <app-progress-usage-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Anatomy</h2>
        <p>
          Every part is a directive on your element; the label and the value as
          text are yours. A bar has a track and a range; a circle, an svg.
        </p>
        <app-anatomy [imports]="anatomy.imports" [markup]="anatomy.markup" />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Accessibility</h2>
        <ul class="list-disc space-y-2 ps-6">
          <li>
            A progressbar (role=&quot;progressbar&quot;, aria-valuenow, -min,
            -max), named by its label. Without one, by a text beside it
            (aria-labelledby with its id) or aria-label.
          </li>
          <li>
            The value as text is read too (aria-valuetext): &quot;3 of 5
            steps&quot;, not only a number.
          </li>
          <li>
            Without a value it is indeterminate: no aria-valuenow, and its
            movement stops for people who ask for less motion.
          </li>
        </ul>
      </section>

      <section class="space-y-8">
        <h2 scTypeset appToc>Examples</h2>
        <app-basic-progress-demo-container />
        <app-controlled-progress-demo-container />
        <app-circle-progress-demo-container />
        <app-indeterminate-progress-demo-container />
        <app-download-progress-demo-container />
        <app-steps-progress-demo-container />
        <app-rtl-progress-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>API reference</h2>
        <p>
          Each part takes
          <code scTypeset>class</code>, merged over the style (cn: a later class
          wins).
        </p>
        <app-parts-table label="Progress parts" [parts]="parts" />
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class ProgressPage {
  private readonly anatomy = {
    imports: [
      'import {',
      '  ScProgress, ScProgressLabel, ScProgressValueText,',
      '  ScProgressTrack, ScProgressRange, ScProgressCircle,',
      "} from '@semantic-components/ui';",
    ].join('\n'),
    markup: [
      '<div scProgress [value]="…">',
      '  <span scProgressLabel>…</span>',
      '  <span scProgressValueText>…</span>',
      '  <div scProgressTrack><div scProgressRange></div></div>',
      '</div>',
      '',
      '<div scProgress [value]="…" aria-label="…">',
      '  <svg scProgressCircle></svg>',
      '  <span scProgressValueText>…</span>',
      '</div>',
    ].join('\n'),
  };

  private readonly parts = [
    {
      name: 'ScProgress',
      selector: 'div[scProgress]',
      description:
        'value (none: indeterminate), min, max; role="progressbar"; data-state, data-shape.',
    },
    {
      name: 'ScProgressLabel, ScProgressValueText',
      selector: '[scProgressLabel], [scProgressValueText]',
      description:
        "Its name (aria-labelledby), and its value as text (aria-valuetext), in the style's look; centred in a circle.",
    },
    {
      name: 'ScProgressTrack, ScProgressRange',
      selector: 'div[scProgressTrack], div[scProgressRange]',
      description:
        "A bar: the track in the style's look, the range as far as the value; sliding while indeterminate.",
    },
    {
      name: 'ScProgressCircle',
      selector: 'svg[scProgressCircle]',
      description:
        'A circle: the track and an arc from the top, clockwise (mirrored right to left); thickness, spin.',
    },
  ];
}
