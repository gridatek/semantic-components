import { NgTemplateOutlet } from '@angular/common';
import { Component, ViewEncapsulation } from '@angular/core';
import { ScLink, ScTypeset } from '@semantic-components/ui';
import {
  ScCodeBlock,
  ScCodeBlockActions,
  ScCodeBlockContent,
  ScCodeBlockCopy,
  ScCodeBlockHeader,
  ScCodeBlockTitle,
} from '@semantic-components/ui/code-block';
import { SiCheckIcon, SiCopyIcon } from '@semantic-icons/lucide-icons';
import { PageDescription } from '../../components/page-description/page-description';
import { TocHeading } from '../../components/toc/toc-heading';

interface ScCodeSample {
  title: string;
  language: 'typescript' | 'css' | 'bash';
  code: string;
}

/** Your own style: copy one of ours into your app, rename it, change it. */
@Component({
  selector: 'app-custom-style-page',
  imports: [
    PageDescription,
    NgTemplateOutlet,
    ScCodeBlock,
    ScCodeBlockActions,
    ScCodeBlockContent,
    ScCodeBlockCopy,
    ScCodeBlockHeader,
    ScCodeBlockTitle,
    ScTypeset,
    ScLink,
    SiCheckIcon,
    SiCopyIcon,
    TocHeading,
  ],
  template: `
    <ng-template #sample let-s>
      <div scCodeBlock>
        <div scCodeBlockHeader>
          <div scCodeBlockTitle>{{ s.title }}</div>
          <div scCodeBlockActions>
            <button [scCodeBlockCopy]="s.code" #copy="scCodeBlockCopy">
              @if (copy.copied()) {
                <svg siCheckIcon></svg>
              } @else {
                <svg siCopyIcon></svg>
              }
              <span class="sr-only">Copy to clipboard</span>
            </button>
          </div>
        </div>
        <pre scCodeBlockContent [code]="s.code" [language]="s.language"></pre>
      </div>
    </ng-template>

    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Custom style</h1>
        <p appPageDescription class="text-muted-foreground">
          A style is a plain object: every component's classes, typed by
          <code scTypeset>ScStyle</code>. To have your own look, start from one
          of ours: copy it into your app, give it your name, then change what
          you want. The components read it like any other style.
        </p>
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>1. Copy a style</h2>
        <p>
          Pick the style closest to what you want and copy its folder from
          <a scLink [href]="sourceUrl" target="_blank" rel="noopener noreferrer"
            >the repository</a
          >
          (<code scTypeset>packages/styles/nova/src</code>
          for nova) into your app. One file per component, plus the file that
          puts them together:
        </p>
        <ng-container
          [ngTemplateOutlet]="sample"
          [ngTemplateOutletContext]="{ $implicit: tree }"
        />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>2. Name it</h2>
        <p>
          Rename the file that puts the parts together, and its export — the
          name is yours:
        </p>
        <ng-container
          [ngTemplateOutlet]="sample"
          [ngTemplateOutletContext]="{ $implicit: rename }"
        />
        <ng-container
          [ngTemplateOutlet]="sample"
          [ngTemplateOutletContext]="{ $implicit: index }"
        />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>3. Use it</h2>
        <p>
          Give it to
          <code scTypeset>provideSemanticComponents</code>
          when the app starts:
        </p>
        <ng-container
          [ngTemplateOutlet]="sample"
          [ngTemplateOutletContext]="{ $implicit: config }"
        />
        <p>
          Keep
          <code scTypeset>&#64;semantic-components/styles</code>
          installed: your files import its types (<code scTypeset
            >import type</code
          >, nothing else), and <code scTypeset>class-variance-authority</code>,
          which you already have with the ui library. Tailwind scans your app's
          files, so the style's classes need no
          <code scTypeset>&#64;source</code>
          — remove the one for the style you used before.
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>4. Change it</h2>
        <p>
          Each file holds one component's classes, in Tailwind. Change a file,
          and every component that reads it follows — the cards and every framed
          box, for instance, take their corners, ring and shadow from
          <code scTypeset>frame.ts</code>:
        </p>
        <ng-container
          [ngTemplateOutlet]="sample"
          [ngTemplateOutletContext]="{ $implicit: frame }"
        />
        <p>
          Some keys are variant functions (<code scTypeset>cva</code>, as in
          <code scTypeset>button.ts</code>): change the classes of a variant,
          keep its name — the components ask for it by name. The
          <code scTypeset>ScStyle</code>
          type keeps you whole: a key missing or of the wrong shape doesn't
          compile.
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Only a few changes?</h2>
        <p>
          Then no copy: spread one of ours and replace the keys you change. It
          keeps our updates for the rest — and its
          <code scTypeset>&#64;source</code>
          line, since its classes still come from the package.
        </p>
        <ng-container
          [ngTemplateOutlet]="sample"
          [ngTemplateOutletContext]="{ $implicit: spread }"
        />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Good to know</h2>
        <ul class="list-disc space-y-2 ps-6">
          <li>
            A style is set when the app starts: switching it means reloading.
          </li>
          <li>
            A copied style is yours: it won't get the changes we make to ours.
            When you update the library, compare your files with the new ones of
            the style you started from — a new component brings a new key, which
            the type will ask for.
          </li>
          <li>
            The theme isn't in a style: it is every CSS variable shadcn gives —
            colours, radius, fonts, charts, sidebar (<code scTypeset
              >--primary</code
            >, <code scTypeset>--radius</code>,
            <code scTypeset>--font-sans</code>…) — in your
            <code scTypeset>styles.css</code>. A style says how things are
            drawn; the theme, with which values.
          </li>
        </ul>
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class CustomStylePage {
  private readonly sourceUrl =
    'https://github.com/gridatek/semantic-components/tree/main/packages/styles/nova/src';

  private readonly tree: ScCodeSample = {
    title: 'src/app/my-style/',
    language: 'bash',
    code: `src/app/my-style/
├── accordion.ts
├── button.ts
├── card.ts
├── frame.ts
├── …            # one file per component
├── nova.ts      # puts them together
└── index.ts`,
  };

  private readonly rename: ScCodeSample = {
    title: 'my-style/my-style.ts (was nova.ts)',
    language: 'typescript',
    code: `import type { ScStyle } from '@semantic-components/styles';
import { accordion } from './accordion';
// … the other imports, unchanged

export const myStyle: ScStyle = {
  accordion,
  // … the other keys, unchanged
};`,
  };

  private readonly index: ScCodeSample = {
    title: 'my-style/index.ts',
    language: 'typescript',
    code: `export * from './my-style';`,
  };

  private readonly config: ScCodeSample = {
    title: 'app.config.ts',
    language: 'typescript',
    code: `import { provideSemanticComponents } from '@semantic-components/ui';
import { myStyle } from './my-style';

export const appConfig: ApplicationConfig = {
  providers: [provideSemanticComponents({ preset: { style: myStyle } })],
};`,
  };

  private readonly frame: ScCodeSample = {
    title: 'my-style/frame.ts',
    language: 'typescript',
    code: `// The card's frame: its corners, ring and shadow.
export const frame = 'rounded-2xl shadow-sm ring-1 ring-foreground/10';

// A small box's frame (scFrame size="sm": a row, an icon's box).
export const frameSm = 'rounded-md ring-1 ring-border';`,
  };

  private readonly spread: ScCodeSample = {
    title: 'my-style.ts',
    language: 'typescript',
    code: `import type { ScStyle } from '@semantic-components/styles';
import { nova } from '@semantic-components/styles/nova';

export const myStyle: ScStyle = {
  ...nova,
  frame: 'rounded-2xl shadow-sm ring-1 ring-foreground/10',
};`,
  };
}
