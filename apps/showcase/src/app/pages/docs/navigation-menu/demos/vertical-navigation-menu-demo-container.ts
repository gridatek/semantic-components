import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { VerticalNavigationMenuDemo } from './vertical-navigation-menu-demo';

@Component({
  selector: 'app-vertical-navigation-menu-demo-container',
  imports: [DemoContainer, VerticalNavigationMenuDemo],
  template: `
    <app-demo-container
      title="Vertical"
      demoUrl="/demos/navigation-menu/vertical-navigation-menu-demo"
      [code]="code"
    >
      <app-vertical-navigation-menu-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class VerticalNavigationMenuDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ScNavigationMenu,
  ScNavigationMenuContent,
  ScNavigationMenuItem,
  ScNavigationMenuLink,
  ScNavigationMenuList,
  ScNavigationMenuTrigger,
  ScNavigationMenuTriggerIcon,
} from '@semantic-components/ui';
import { SiChevronRightIcon } from '@semantic-icons/lucide-icons';

/** orientation="vertical": the items in a column, their panels to the side. ↑ and ↓ move, → goes in, ← back. */
@Component({
  selector: 'app-vertical-navigation-menu-demo',
  imports: [
    RouterLink,
    ScNavigationMenu,
    ScNavigationMenuContent,
    ScNavigationMenuItem,
    ScNavigationMenuLink,
    ScNavigationMenuList,
    ScNavigationMenuTrigger,
    ScNavigationMenuTriggerIcon,
    SiChevronRightIcon,
  ],
  template: \`
    <nav scNavigationMenu orientation="vertical" aria-label="Components">
      <ul scNavigationMenuList class="w-36">
        @for (group of groups; track group.name) {
          <li scNavigationMenuItem [value]="group.name">
            <button scNavigationMenuTrigger>
              {{ group.name }}
              <svg siChevronRightIcon scNavigationMenuTriggerIcon></svg>
            </button>
            <div scNavigationMenuContent>
              <ul class="w-32 sm:w-48">
                @for (page of group.pages; track page.link) {
                  <li>
                    <a scNavigationMenuLink [routerLink]="page.link">
                      {{ page.title }}
                    </a>
                  </li>
                }
              </ul>
            </div>
          </li>
        }
        <li scNavigationMenuItem>
          <a scNavigationMenuLink routerLink="/components">All</a>
        </li>
      </ul>
    </nav>
  \`,
  host: { class: 'flex w-full sm:justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class VerticalNavigationMenuDemo {
  private readonly groups = [
    {
      name: 'Forms',
      pages: [
        { link: '/docs/components/checkbox', title: 'Checkbox' },
        { link: '/docs/components/combobox', title: 'Combobox' },
        { link: '/docs/components/select', title: 'Select' },
      ],
    },
    {
      name: 'Overlays',
      pages: [
        { link: '/docs/components/dialog', title: 'Dialog' },
        { link: '/docs/components/popover', title: 'Popover' },
        { link: '/docs/components/tooltip', title: 'Tooltip' },
      ],
    },
  ];
}`;
}
