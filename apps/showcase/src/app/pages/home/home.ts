import { Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ScBadge, ScLink } from '@semantic-components/ui';
import { PageDescription } from '../../components/page-description/page-description';
import { HomeCards } from './cards/home-cards';

/**
 * The home page, as shadcn's: an announcement, the heading, what it is, two
 * ways in — then the components at work, in cards.
 */
@Component({
  selector: 'app-home',
  imports: [PageDescription, RouterLink, ScBadge, ScLink, HomeCards],
  template: `
    <section
      class="flex flex-col items-center gap-2 px-6 py-8 text-center md:py-16 lg:py-20 xl:gap-4"
    >
      <span scBadge variant="secondary" class="bg-muted">
        Semantic Components
      </span>
      <h1
        class="text-primary max-w-4xl text-3xl leading-tight font-semibold tracking-tight text-balance lg:leading-[1.1] xl:text-5xl xl:tracking-tighter"
      >
        The Missing Piece in the Angular World
      </h1>
      <p
        appPageDescription
        class="text-foreground max-w-4xl text-base text-balance sm:text-lg"
      >
        Accessible components for Angular, in shadcn/ui&apos;s styles or your
        own. You own the markup; fixes still arrive through npm: no ::ng-deep to
        fight a component&apos;s styles, no copied code to keep in sync.
      </p>
      <div class="flex w-full items-center justify-center gap-2 pt-2">
        <a scLink variant="button" routerLink="/docs/overview/get-started">
          Get Started
        </a>
        <a scLink variant="secondary" routerLink="/components">
          View Components
        </a>
      </div>
      <p class="text-muted-foreground pt-2 text-sm text-balance">
        For zoneless apps, with Tailwind CSS and Signal Forms only: no ngModel,
        no reactive forms.
      </p>
    </section>

    <app-home-cards />
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class Home {}
