import { Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScLink } from '@semantic-components/ui';

/**
 * An address with no page (the `**` route): says so, with ways back in. Kept
 * out of search engines (`robots: 'noindex'` in its route data); prerendered
 * as 404.html, which Cloudflare Pages serves with a 404 status. See
 * docs/seo.md.
 */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink, ScLink],
  template: `
    <section
      class="flex flex-col items-center gap-2 px-6 py-16 text-center lg:py-24 xl:gap-4"
    >
      <h1
        class="text-primary max-w-4xl text-3xl leading-tight font-semibold tracking-tight text-balance lg:leading-[1.1] xl:text-5xl xl:tracking-tighter"
      >
        Page not found
      </h1>
      <p
        class="text-muted-foreground max-w-2xl text-base text-balance sm:text-lg"
      >
        There&apos;s no page at this address: it may have moved, or the link is
        mistyped.
      </p>
      <div class="flex w-full flex-wrap items-center justify-center gap-2 pt-2">
        <a scLink variant="button" routerLink="/">Home</a>
        <a scLink variant="secondary" routerLink="/docs/overview/introduction">
          Documentation
        </a>
        <a scLink variant="secondary" routerLink="/components">Components</a>
      </div>
    </section>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class NotFound {}
