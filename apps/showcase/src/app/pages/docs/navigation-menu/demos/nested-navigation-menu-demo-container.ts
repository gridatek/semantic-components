import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { NestedNavigationMenuDemo } from './nested-navigation-menu-demo';

@Component({
  selector: 'app-nested-navigation-menu-demo-container',
  imports: [DemoContainer, NestedNavigationMenuDemo],
  template: `
    <app-demo-container
      title="Nested"
      demoUrl="/demos/navigation-menu/nested-navigation-menu-demo"
      [code]="code"
    >
      <app-nested-navigation-menu-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class NestedNavigationMenuDemoContainer {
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
import {
  SiChevronDownIcon,
  SiChevronRightIcon,
} from '@semantic-icons/lucide-icons';

/** A menu inside a panel, on a div: vertical, its own panels open to the side. */
@Component({
  selector: 'app-nested-navigation-menu-demo',
  imports: [
    RouterLink,
    ScNavigationMenu,
    ScNavigationMenuContent,
    ScNavigationMenuItem,
    ScNavigationMenuLink,
    ScNavigationMenuList,
    ScNavigationMenuTrigger,
    ScNavigationMenuTriggerIcon,
    SiChevronDownIcon,
    SiChevronRightIcon,
  ],
  template: \`
    <nav scNavigationMenu aria-label="Nested">
      <ul scNavigationMenuList>
        <li scNavigationMenuItem value="components">
          <button scNavigationMenuTrigger>
            Components
            <svg siChevronDownIcon scNavigationMenuTriggerIcon></svg>
          </button>
          <div scNavigationMenuContent>
            <ul class="w-36 sm:w-48">
              <li>
                <a scNavigationMenuLink routerLink="/docs/components/button">
                  Button
                </a>
              </li>
              <li>
                <div scNavigationMenu orientation="vertical">
                  <ul scNavigationMenuList>
                    @for (group of groups; track group.name) {
                      <li scNavigationMenuItem [value]="group.name">
                        <button scNavigationMenuTrigger>
                          {{ group.name }}
                          <svg
                            siChevronRightIcon
                            scNavigationMenuTriggerIcon
                          ></svg>
                        </button>
                        <div scNavigationMenuContent>
                          <ul class="w-32 sm:w-48">
                            @for (page of group.pages; track page.link) {
                              <li>
                                <a
                                  scNavigationMenuLink
                                  [routerLink]="page.link"
                                >
                                  {{ page.title }}
                                </a>
                              </li>
                            }
                          </ul>
                        </div>
                      </li>
                    }
                  </ul>
                </div>
              </li>
              <li>
                <a scNavigationMenuLink routerLink="/components">All</a>
              </li>
            </ul>
          </div>
        </li>
        <li scNavigationMenuItem>
          <a scNavigationMenuLink routerLink="/docs/overview/get-started">
            Docs
          </a>
        </li>
      </ul>
    </nav>
  \`,
  host: { class: 'flex w-full sm:justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class NestedNavigationMenuDemo {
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
