import { Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScLink, ScTypeset } from '@semantic-components/ui';
import { Anatomy } from '../../../../components/anatomy/anatomy';
import { PageDescription } from '../../../../components/page-description/page-description';
import { TocHeading } from '../../../../components/toc/toc-heading';
import { RtlSuggestionDemoContainer } from './demos/rtl-suggestion-demo-container';
import { SuggestionUsageDemoContainer } from './demos/suggestion-usage-demo-container';

/** shadcn's Suggestion pattern: a prompt sent in one click. */
@Component({
  selector: 'app-suggestion-page',
  imports: [
    PageDescription,
    Anatomy,
    RouterLink,
    RtlSuggestionDemoContainer,
    ScTypeset,
    ScLink,
    SuggestionUsageDemoContainer,
    TocHeading,
  ],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Suggestion</h1>
        <p appPageDescription class="text-muted-foreground">
          A short prompt you can send to the agent in one click.
        </p>
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>Usage</h2>
        <app-suggestion-usage-demo-container />
        <p>
          Each one is a
          <a scLink routerLink="/docs/components/button"
            >Button<span class="sr-only"> component</span></a
          >
          with the prompt as its label; the label is the message, sent as is.
          Put a row of them above the
          <a scLink routerLink="/docs/ai-elements/prompt-input">Prompt Input</a
          >.
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Anatomy</h2>
        <app-anatomy [imports]="anatomy.imports" [markup]="anatomy.markup" />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Scrolling</h2>
        <p>
          The row scrolls sideways when the suggestions do not fit.
          <code scTypeset>scroll-fade-x</code>
          fades the edge that has more to show, and
          <code scTypeset>shrink-0</code>
          keeps each label on one line.
        </p>
      </section>

      <section class="space-y-8">
        <h2 scTypeset appToc>Examples</h2>
        <app-rtl-suggestion-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>API reference</h2>
        <p>
          See the
          <a scLink routerLink="/docs/components/button"
            >Button<span class="sr-only"> component</span></a
          >.
        </p>
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class SuggestionPage {
  private readonly anatomy = {
    imports: "import { ScButton } from '@semantic-components/ui';",
    markup: [
      '<div class="scroll-fade-x scrollbar-none flex gap-2 overflow-x-auto overscroll-x-contain">',
      '  @for (suggestion of suggestions; track suggestion) {',
      '    <button scButton variant="outline" size="sm" class="shrink-0"',
      '      (click)="send(suggestion)">',
      '      {{ suggestion }}',
      '    </button>',
      '  }',
      '</div>',
    ].join('\n'),
  };
}
