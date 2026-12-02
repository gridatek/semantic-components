import { Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScLink, ScTypeset } from '@semantic-components/ui';
import { Anatomy } from '../../../../components/anatomy/anatomy';
import { PageDescription } from '../../../../components/page-description/page-description';
import { TocHeading } from '../../../../components/toc/toc-heading';
import { CheckpointUsageDemoContainer } from './demos/checkpoint-usage-demo-container';
import { RtlCheckpointDemoContainer } from './demos/rtl-checkpoint-demo-container';

/** shadcn's Checkpoint pattern: a point in the conversation to return to. */
@Component({
  selector: 'app-checkpoint-page',
  imports: [
    PageDescription,
    Anatomy,
    CheckpointUsageDemoContainer,
    RouterLink,
    RtlCheckpointDemoContainer,
    ScTypeset,
    ScLink,
    TocHeading,
  ],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Checkpoint</h1>
        <p appPageDescription class="text-muted-foreground">
          Marks a point in the conversation you can return to.
        </p>
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>Usage</h2>
        <app-checkpoint-usage-demo-container />
        <p>
          A
          <a scLink routerLink="/docs/components/marker">Marker</a> after a
          turn, with a Restore button. Restore keeps that turn and drops every
          message after it; send a new message to continue from there.
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Anatomy</h2>
        <app-anatomy [imports]="anatomy.imports" [markup]="anatomy.markup" />
        <p>
          The button&apos;s name says which point it restores: hidden text after
          &quot;Restore&quot;, so the visible word starts its name.
        </p>
      </section>

      <section class="space-y-8">
        <h2 scTypeset appToc>Examples</h2>
        <app-rtl-checkpoint-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>API reference</h2>
        <p>
          See the
          <a scLink routerLink="/docs/components/marker">Marker</a> and the
          <a scLink routerLink="/docs/components/button"
            >Button<span class="sr-only"> component</span></a
          >.
        </p>
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class CheckpointPage {
  private readonly anatomy = {
    imports:
      "import { ScMarker, ScMarkerContent, ScButton } from '@semantic-components/ui';",
    markup: [
      '<div scMarker variant="separator">',
      '  <span scMarkerContent class="inline-flex items-center gap-2">',
      '    {{ label }}',
      '    <button scButton size="xs" variant="outline" (click)="restore()">',
      '      Restore',
      '      <span class="sr-only">to {{ label }}</span>',
      '    </button>',
      '  </span>',
      '</div>',
    ].join('\n'),
  };
}
