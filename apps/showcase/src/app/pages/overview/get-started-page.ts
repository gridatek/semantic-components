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
// The theme `ng add` writes.
// eslint-disable-next-line @nx/enforce-module-boundaries
import theme from '../../../../../../packages/ui/schematics/ng-add/theme.css' with {
  loader: 'text',
};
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
        <h2 scTypeset appToc>With the Angular CLI</h2>
        <p>
          One command does all the steps below: it installs the packages, sets
          Tailwind CSS up and writes the theme in your stylesheet. It asks which
          style you want, and whether you will use the date components.
        </p>
        <app-doc-code
          code="npx ng add @semantic-components/ui"
          language="bash"
        />
        <p>To do it by hand, follow the steps.</p>
      </section>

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
  private readonly stylesCode = theme;

  private readonly styleCode = `import { lyra } from '@semantic-components/styles/lyra';
import { provideSemanticComponents } from '@semantic-components/ui';

export const appConfig: ApplicationConfig = {
  providers: [provideSemanticComponents({ preset: { style: lyra } })],
};`;
}
