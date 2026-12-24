import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { SeparateNavigationMenuDemo } from './separate-navigation-menu-demo';

@Component({
  selector: 'app-separate-navigation-menu-demo-container',
  imports: [DemoContainer, SeparateNavigationMenuDemo],
  template: `
    <app-demo-container
      title="Separate Panels"
      demoUrl="/demos/navigation-menu/separate-navigation-menu-demo"
      [code]="code"
    >
      <app-separate-navigation-menu-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class SeparateNavigationMenuDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  ScNavigationMenu,
  ScNavigationMenuContent,
  ScNavigationMenuItem,
  ScNavigationMenuLink,
  ScNavigationMenuList,
  ScNavigationMenuTrigger,
  ScNavigationMenuTriggerIcon,
} from '@semantic-components/ui';
import {
  SiChevronDownIcon,
  SiCircleCheckIcon,
  SiCircleDashedIcon,
  SiCircleExclamationPointIcon,
} from '@semantic-icons/lucide-icons';

/** Without the shared box ([viewport]="false"): each panel its own, under its trigger. */
@Component({
  selector: 'app-separate-navigation-menu-demo',
  imports: [
    RouterLink,
    RouterLinkActive,
    ScNavigationMenu,
    ScNavigationMenuContent,
    ScNavigationMenuItem,
    ScNavigationMenuLink,
    ScNavigationMenuList,
    ScNavigationMenuTrigger,
    ScNavigationMenuTriggerIcon,
    SiChevronDownIcon,
    SiCircleExclamationPointIcon,
    SiCircleCheckIcon,
    SiCircleDashedIcon,
  ],
  template: \`
    <nav scNavigationMenu aria-label="Main, separate panels" [viewport]="false">
      <ul scNavigationMenuList>
        <li scNavigationMenuItem value="getting-started">
          <button scNavigationMenuTrigger>
            Getting started
            <svg siChevronDownIcon scNavigationMenuTriggerIcon></svg>
          </button>
          <div scNavigationMenuContent>
            <ul class="w-96">
              @for (page of gettingStarted; track page.link) {
                <li>
                  <a scNavigationMenuLink [routerLink]="page.link">
                    <div class="flex flex-col gap-1 text-sm">
                      <div class="leading-none font-medium">
                        {{ page.title }}
                      </div>
                      <div class="text-muted-foreground line-clamp-2">
                        {{ page.text }}
                      </div>
                    </div>
                  </a>
                </li>
              }
            </ul>
          </div>
        </li>
        <li scNavigationMenuItem value="components" class="hidden md:flex">
          <button scNavigationMenuTrigger>
            Components
            <svg siChevronDownIcon scNavigationMenuTriggerIcon></svg>
          </button>
          <div scNavigationMenuContent>
            <ul
              class="grid w-[400px] grid-cols-1 gap-2 md:w-[500px] md:grid-cols-2 lg:w-[600px]"
            >
              @for (component of components; track component.link) {
                <li>
                  <a scNavigationMenuLink [routerLink]="component.link">
                    <div class="flex flex-col gap-1 text-sm">
                      <div class="leading-none font-medium">
                        {{ component.title }}
                      </div>
                      <div class="text-muted-foreground line-clamp-2">
                        {{ component.text }}
                      </div>
                    </div>
                  </a>
                </li>
              }
            </ul>
          </div>
        </li>
        <li scNavigationMenuItem value="with-icon">
          <button scNavigationMenuTrigger>
            With Icon
            <svg siChevronDownIcon scNavigationMenuTriggerIcon></svg>
          </button>
          <div scNavigationMenuContent>
            <ul class="grid w-[200px]">
              <li>
                <a scNavigationMenuLink routerLink="." fragment="backlog">
                  <svg siCircleExclamationPointIcon></svg>
                  Backlog
                </a>
                <a scNavigationMenuLink routerLink="." fragment="to-do">
                  <svg siCircleDashedIcon></svg>
                  To Do
                </a>
                <a scNavigationMenuLink routerLink="." fragment="done">
                  <svg siCircleCheckIcon></svg>
                  Done
                </a>
              </li>
            </ul>
          </div>
        </li>
        <li scNavigationMenuItem>
          <a
            scNavigationMenuLink
            routerLink="/docs/overview/get-started"
            routerLinkActive
            #docs="routerLinkActive"
            [active]="docs.isActive"
          >
            Docs
          </a>
        </li>
      </ul>
    </nav>
  \`,
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class SeparateNavigationMenuDemo {
  private readonly gettingStarted = [
    {
      link: '/docs/overview/introduction',
      title: 'Introduction',
      text: 'Accessible Angular components, styled with Tailwind.',
    },
    {
      link: '/docs/overview/get-started',
      title: 'Installation',
      text: 'How to install dependencies and structure your app.',
    },
    {
      link: '/docs/components/typeset',
      title: 'Typeset',
      text: 'Styles for headings, paragraphs, lists…',
    },
  ];

  private readonly components = [
    {
      link: '/docs/components/alert-dialog',
      title: 'Alert Dialog',
      text: 'A modal dialog that interrupts with important content and expects a response.',
    },
    {
      link: '/docs/components/preview-card',
      title: 'Preview Card',
      text: 'A preview of the content behind a link.',
    },
    {
      link: '/docs/components/progress',
      title: 'Progress',
      text: 'How far a task has gone, as a bar.',
    },
    {
      link: '/docs/components/scroll-area',
      title: 'Scroll Area',
      text: 'Scrolling, styled the same in every browser.',
    },
    {
      link: '/docs/components/tabs',
      title: 'Tabs',
      text: 'Layered sections of content, shown one at a time.',
    },
    {
      link: '/docs/components/tooltip',
      title: 'Tooltip',
      text: 'A short hint on hover or keyboard focus.',
    },
  ];
}`;
}
