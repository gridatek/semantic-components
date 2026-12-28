import { Component, ViewEncapsulation, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScButton, ScLink, ScTypeset } from '@semantic-components/ui';
import {
  ScCodeBlock,
  ScCodeBlockActions,
  ScCodeBlockContent,
  ScCodeBlockCopy,
  ScCodeBlockFooter,
  ScCodeBlockHeader,
  ScCodeBlockTitle,
} from '@semantic-components/ui/code-block';
import {
  SiCheckIcon,
  SiChevronDownIcon,
  SiCopyIcon,
} from '@semantic-icons/lucide-icons';
import { DocCode } from '../../components/doc-code/doc-code';
import { PackageManagerInstall } from '../../components/package-manager-install/package-manager-install';
import { PageDescription } from '../../components/page-description/page-description';
import { TocHeading } from '../../components/toc/toc-heading';
import { ButtonUsageDemoContainer } from '../docs/button/demos/button-usage-demo-container';

@Component({
  selector: 'app-get-started-page',
  imports: [
    PageDescription,
    DocCode,
    RouterLink,
    ScLink,
    ScCodeBlock,
    ScCodeBlockHeader,
    ScCodeBlockTitle,
    ScCodeBlockActions,
    ScCodeBlockCopy,
    ScCodeBlockContent,
    ScCodeBlockFooter,
    ScButton,
    SiChevronDownIcon,
    TocHeading,
    SiCheckIcon,
    SiCopyIcon,
    ScTypeset,
    PackageManagerInstall,
    ButtonUsageDemoContainer,
  ],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Get started</h1>
        <p appPageDescription class="text-muted-foreground">
          Everything an Angular app needs for the components: Angular Aria and
          the CDK, Tailwind CSS, the utilities and the font, then the packages
          and your styles.css.
        </p>
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>1. Install Angular Aria and CDK</h2>
        <p>Semantic Components depends on Angular Aria and Angular CDK.</p>
        <app-package-manager-install packages="@angular/aria @angular/cdk" />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>2. Set up Tailwind CSS</h2>
        <p>
          The latest Tailwind CSS v4 is required, and its PostCSS plugin as new:
          the plugin makes the CSS with a Tailwind of its own, and an older one
          leaves out the classes it doesn't know, without a word. Already
          installed? Run the command of step 2.1 all the same: it updates both.
        </p>

        <div class="space-y-4 pl-4">
          <div class="space-y-3">
            <h3 class="text-lg font-medium tracking-tight">
              2.1 Install Tailwind CSS
            </h3>
            <p>
              Next, open a terminal in your Angular project's root directory and
              run the following command to install Tailwind CSS and its peer
              dependencies:
            </p>
            <app-package-manager-install
              packages="tailwindcss@latest @tailwindcss/postcss@latest postcss"
            />
          </div>

          <div class="space-y-3">
            <h3 class="text-lg font-medium tracking-tight">
              2.2 Configure PostCSS Plugins
            </h3>
            <p>
              Next, add a
              <code scTypeset>.postcssrc.json</code>
              file in the file root of the project. Add the
              <code scTypeset>&#64;tailwindcss/postcss</code>
              plugin into your PostCSS configuration.
            </p>
            <div scCodeBlock>
              <div scCodeBlockHeader>
                <div scCodeBlockTitle>.postcssrc.json</div>
                <div scCodeBlockActions>
                  <button
                    [scCodeBlockCopy]="postcssCode"
                    #copy3="scCodeBlockCopy"
                  >
                    @if (copy3.copied()) {
                      <svg siCheckIcon></svg>
                    } @else {
                      <svg siCopyIcon></svg>
                    }
                    <span class="sr-only">Copy to clipboard</span>
                  </button>
                </div>
              </div>
              <pre
                scCodeBlockContent
                [code]="postcssCode"
                language="json"
              ></pre>
            </div>
          </div>
        </div>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>3. Install utilities</h2>
        <p>
          Install the required utility libraries for class management and
          animations.
        </p>
        <app-package-manager-install
          packages="shadcn class-variance-authority cn tw-animate-css"
        />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>4. Install the font</h2>
        <p>The theme's font is Geist, as in shadcn/ui:</p>
        <app-package-manager-install packages="@fontsource-variable/geist" />
        <p>
          Your
          <code scTypeset>styles.css</code>
          imports it (it's in the file to copy, step 8):
          <code scTypeset>&#64;import '&#64;fontsource-variable/geist';</code>
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>5. Install icons</h2>
        <p>
          The examples use
          <code scTypeset>&#64;semantic-icons/lucide-icons</code>
          — install it to copy them as they are.
        </p>
        <app-package-manager-install packages="@semantic-icons/lucide-icons" />
        <p>
          The components themselves draw no icons: they're in your templates, so
          you can swap them for any library.
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>6. Polyfill Temporal</h2>
        <p>
          The date components use the browser's
          <a
            href="https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Temporal"
            target="_blank"
            rel="noopener noreferrer"
            class="text-foreground underline underline-offset-4"
          >
            Temporal API</a
          >. Until every browser has it (Safari doesn't yet), add a polyfill to
          your app: it fills in the global only where it's missing. Without a
          date component, you don't need it.
        </p>
        <app-package-manager-install packages="temporal-polyfill" />
        <p>
          Then list it in your build's
          <code scTypeset>polyfills</code>
          (<code scTypeset>angular.json</code>):
          <code scTypeset>"polyfills": ["temporal-polyfill/global"]</code>. Once
          all browsers ship Temporal, remove both — your code stays as it is.
        </p>
        <p>
          That list is for the browser only. If a Node without Temporal renders
          your pages, on a server or ahead of time, import the polyfill in
          <code scTypeset>main.server.ts</code>
          too, first:
          <code scTypeset>import 'temporal-polyfill/global';</code>
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>7. Install the packages</h2>
        <p>
          The components, and their classes in shadcn's styles (the styles):
        </p>
        <app-package-manager-install
          packages="@semantic-components/ui @semantic-components/styles"
        />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>8. Configure styles</h2>
        <p>
          As in shadcn/ui, the theme is your app's. Copy this into your
          <code scTypeset>styles.css</code>: shadcn's nova theme (its CSS
          variables: colors, radius, fonts, charts, sidebar) with our additions
          marked "Not shadcn's", the library's styles, and the Tailwind sources.
        </p>
        <div scCodeBlock>
          <div scCodeBlockHeader>
            <div scCodeBlockTitle>styles.css</div>
            <div scCodeBlockActions>
              <button [scCodeBlockCopy]="stylesCode" #copy2="scCodeBlockCopy">
                @if (copy2.copied()) {
                  <svg siCheckIcon></svg>
                } @else {
                  <svg siCopyIcon></svg>
                }
                <span class="sr-only">Copy to clipboard</span>
              </button>
            </div>
          </div>
          <pre
            scCodeBlockContent
            id="ui-styles-code"
            [code]="stylesCode"
            language="css"
            [class]="
              stylesExpanded() ? '' : 'scroll-fade-y max-h-64 overflow-y-hidden'
            "
          ></pre>
          <div scCodeBlockFooter class="justify-center">
            <button
              scButton
              variant="ghost"
              size="xs"
              aria-controls="ui-styles-code"
              [attr.aria-expanded]="stylesExpanded()"
              (click)="stylesExpanded.set(!stylesExpanded())"
            >
              <svg
                siChevronDownIcon
                class="transition-transform in-aria-expanded:rotate-180"
              ></svg>
              {{ stylesExpanded() ? 'Show less' : 'Show more' }}
            </button>
          </div>
        </div>
        <p>
          The components use nova. For another style, give it when the app
          starts, and point the second
          <code scTypeset>&#64;source</code>
          at its file (<code scTypeset>…-styles-lyra.mjs</code>):
        </p>
        <div scCodeBlock>
          <div scCodeBlockHeader>
            <div scCodeBlockTitle>ts</div>
            <div scCodeBlockActions>
              <button [scCodeBlockCopy]="styleCode" #copy5="scCodeBlockCopy">
                @if (copy5.copied()) {
                  <svg siCheckIcon></svg>
                } @else {
                  <svg siCopyIcon></svg>
                }
                <span class="sr-only">Copy to clipboard</span>
              </button>
            </div>
          </div>
          <pre
            scCodeBlockContent
            [code]="styleCode"
            language="typescript"
          ></pre>
        </div>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Usage</h2>
        <p>Import and use components in your Angular templates:</p>
        <app-button-usage-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>AI coding assistants</h2>
        <p>
          Optional: give your assistant the library&apos;s docs with the
          <a scLink routerLink="/docs/packages/mcp-server">MCP server</a>. Add
          it to your project&apos;s <code scTypeset>.mcp.json</code>;
          <code scTypeset>npx -y</code>
          fetches it on first use, nothing to install.
        </p>
        <app-doc-code [code]="mcpCode" language="json" />
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class GetStartedPage {
  private readonly postcssCode = `{
  "plugins": {
    "@tailwindcss/postcss": {}
  }
}`;
  private readonly mcpCode = `{
  "mcpServers": {
    "semantic-components": {
      "command": "npx",
      "args": ["-y", "@semantic-components/mcp-server"]
    }
  }
}`;
  /** styles.css: its first lines, or all of it. */
  private readonly stylesExpanded = signal(false);
  private readonly stylesCode = `@import url('@angular/cdk/a11y-prebuilt.css');
@import url('@angular/cdk/overlay-prebuilt.css');
@import 'tailwindcss';
@import 'tw-animate-css';
@import 'shadcn/tailwind.css';
@import '@fontsource-variable/geist';
@import '@semantic-components/styles/reduced-motion.css';
@import '@semantic-components/styles/typeset.css';
@import '@semantic-components/styles/nova/typeset-variables.css';
@import '@semantic-components/styles/scrollbar.css';
@import '@semantic-components/styles/nova/scrollbar-variables.css';

/* The library and your style (its file only): Tailwind skips node_modules.
   Adjust the path to node_modules to your project. */
@source '../node_modules/@semantic-components/ui';
@source '../node_modules/@semantic-components/styles/fesm2022/semantic-components-styles-nova.mjs';

/*
 * The theme: shadcn's nova, with our differences marked "Not shadcn's":
 * tokens of ours, two colors darkened for contrast (WCAG AA).
 */

@custom-variant dark (&:is(.dark *));

@theme inline {
  --font-heading: var(--font-sans);
  --font-sans: 'Geist Variable', sans-serif;
  --color-sidebar-ring: var(--sidebar-ring);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar: var(--sidebar);
  --color-chart-5: var(--chart-5);
  --color-chart-4: var(--chart-4);
  --color-chart-3: var(--chart-3);
  --color-chart-2: var(--chart-2);
  --color-chart-1: var(--chart-1);
  --color-ring: var(--ring);
  --color-input: var(--input);
  --color-border: var(--border);
  --color-destructive: var(--destructive);
  --color-accent-foreground: var(--accent-foreground);
  --color-accent: var(--accent);
  --color-muted-foreground: var(--muted-foreground);
  --color-muted: var(--muted);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-secondary: var(--secondary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary: var(--primary);
  --color-popover-foreground: var(--popover-foreground);
  --color-popover: var(--popover);
  --color-card-foreground: var(--card-foreground);
  --color-card: var(--card);
  --color-foreground: var(--foreground);
  --color-background: var(--background);
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
  --radius-2xl: calc(var(--radius) * 1.8);
  --radius-3xl: calc(var(--radius) * 2.2);
  --radius-4xl: calc(var(--radius) * 2.6);

  /* Semantic Components' own, not shadcn's: always last. */
  --color-success: var(--sc-success);
  --color-warning: var(--sc-warning);
}

:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.97 0 0);
  --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.97 0 0);
  /* Not shadcn's (0.556): 4.5:1 on the muted background (inactive tabs…). */
  --muted-foreground: oklch(0.54 0 0);
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);
  /* Not shadcn's (0.577): 4.5:1 for text-destructive on bg-destructive/10. */
  --destructive: oklch(0.52 0.245 27.325);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
  --radius: 0.625rem;
  --sidebar: oklch(0.985 0 0);
  --sidebar-foreground: oklch(0.145 0 0);
  --sidebar-primary: oklch(0.205 0 0);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.97 0 0);
  --sidebar-accent-foreground: oklch(0.205 0 0);
  --sidebar-border: oklch(0.922 0 0);
  --sidebar-ring: oklch(0.708 0 0);

  /* Semantic Components' own, not shadcn's: always last. */
  /* Success and warning text (toast, alert, badge): 4.5:1 on the popover even
     at 90% opacity. */
  --sc-success: oklch(0.49 0.14 150);
  --sc-warning: oklch(0.52 0.15 49);
  /* Highlights, in the editor and in PDFs: pdf.js's yellow, green, blue and
     pink, then orange. The first marks search matches too, the last the current
     one. A PDF always saves the values here, on :root, whatever the mode (the
     viewer reads them from the stylesheet); the .dark ones only show. */
  --sc-highlight-1: oklch(0.978 0.125 108.512);
  --sc-highlight-2: oklch(0.896 0.169 162.965);
  --sc-highlight-3: oklch(0.8831 0.1026 211.128);
  --sc-highlight-4: oklch(0.895 0.068 345.997);
  --sc-highlight-5: oklch(0.85 0.14 65);
  /* Ink, for text and drawings in PDFs and for signatures: black, red, blue,
     green, purple. Saved as the highlights are. */
  --sc-ink-1: oklch(0 0 0);
  --sc-ink-2: oklch(0.586 0.222 17.585);
  --sc-ink-3: oklch(0.546 0.215 262.881);
  --sc-ink-4: oklch(0.627 0.17 149.214);
  --sc-ink-5: oklch(0.558 0.252 302.321);
  /* The PDF viewer's page in reading colours ([pageColors]="true"), only on
     screen. */
  --sc-pdf-viewer-page: oklch(0.944 0.028 88.752);
  --sc-pdf-viewer-page-foreground: oklch(0.412 0.038 58.735);
  /* The confetti: bright, the charts' colors are grey. */
  --sc-confetti-1: oklch(0.646 0.222 41.116);
  --sc-confetti-2: oklch(0.6 0.118 184.704);
  --sc-confetti-3: oklch(0.488 0.243 264.376);
  --sc-confetti-4: oklch(0.828 0.189 84.429);
  --sc-confetti-5: oklch(0.645 0.246 16.439);
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.205 0 0);
  --card-foreground: oklch(0.985 0 0);
  --popover: oklch(0.205 0 0);
  --popover-foreground: oklch(0.985 0 0);
  --primary: oklch(0.922 0 0);
  --primary-foreground: oklch(0.205 0 0);
  --secondary: oklch(0.269 0 0);
  --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --accent: oklch(0.269 0 0);
  --accent-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.704 0.191 22.216);
  --border: oklch(1 0 0 / 10%);
  --input: oklch(1 0 0 / 15%);
  --ring: oklch(0.556 0 0);
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
  --sidebar: oklch(0.205 0 0);
  --sidebar-foreground: oklch(0.985 0 0);
  --sidebar-primary: oklch(0.488 0.243 264.376);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.269 0 0);
  --sidebar-accent-foreground: oklch(0.985 0 0);
  --sidebar-border: oklch(1 0 0 / 10%);
  --sidebar-ring: oklch(0.556 0 0);

  /* Semantic Components' own, not shadcn's: always last. */
  --sc-success: oklch(0.792 0.209 151.711);
  --sc-warning: oklch(0.828 0.189 84.429);
  --sc-highlight-1: oklch(0.45 0.09 108.512);
  --sc-highlight-2: oklch(0.45 0.09 162.965);
  --sc-highlight-3: oklch(0.45 0.08 211.128);
  --sc-highlight-4: oklch(0.45 0.09 345.997);
  --sc-highlight-5: oklch(0.52 0.13 55);
  --sc-ink-1: oklch(0.985 0 0);
  --sc-ink-2: oklch(0.704 0.191 22.216);
  --sc-ink-3: oklch(0.707 0.165 254.624);
  --sc-ink-4: oklch(0.792 0.209 151.711);
  --sc-ink-5: oklch(0.714 0.18 305.504);
  --sc-pdf-viewer-page: oklch(0.21 0.006 285.885);
  --sc-pdf-viewer-page-foreground: oklch(0.92 0.004 286.32);
  --sc-confetti-1: oklch(0.705 0.213 47.604);
  --sc-confetti-2: oklch(0.696 0.17 162.48);
  --sc-confetti-3: oklch(0.627 0.265 303.9);
  --sc-confetti-4: oklch(0.852 0.199 91.936);
  --sc-confetti-5: oklch(0.645 0.246 16.439);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
    /* Not shadcn's: lets heights animate to and from auto (collapsible, accordion). */
    interpolate-size: allow-keywords;
  }
  body {
    @apply bg-background text-foreground;
  }
  html {
    @apply font-sans;
  }
}
`;

  private readonly styleCode = `import { lyra } from '@semantic-components/styles/lyra';
import { provideSemanticComponents } from '@semantic-components/ui';

export const appConfig: ApplicationConfig = {
  providers: [provideSemanticComponents({ preset: { style: lyra } })],
};`;
}
