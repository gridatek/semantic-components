import { Component, ViewEncapsulation } from '@angular/core';
import { ScKbd, ScTypeset } from '@semantic-components/ui';
import { Anatomy } from '../../../components/anatomy/anatomy';
import { ComponentBadges } from '../../../components/component-badges/component-badges';
import { PageDescription } from '../../../components/page-description/page-description';
import { PartsTable } from '../../../components/parts-table/parts-table';
import { TocHeading } from '../../../components/toc/toc-heading';
import { AlignNavigationMenuDemoContainer } from './demos/align-navigation-menu-demo-container';
import { NavigationMenuUsageDemoContainer } from './demos/navigation-menu-usage-demo-container';
import { NestedNavigationMenuDemoContainer } from './demos/nested-navigation-menu-demo-container';
import { OpenItemNavigationMenuDemoContainer } from './demos/open-item-navigation-menu-demo-container';
import { RtlNavigationMenuDemoContainer } from './demos/rtl-navigation-menu-demo-container';
import { SeparateNavigationMenuDemoContainer } from './demos/separate-navigation-menu-demo-container';
import { VerticalNavigationMenuDemoContainer } from './demos/vertical-navigation-menu-demo-container';

@Component({
  selector: 'app-navigation-menu-page',
  imports: [
    PageDescription,
    ScKbd,
    PartsTable,
    Anatomy,
    NavigationMenuUsageDemoContainer,
    OpenItemNavigationMenuDemoContainer,
    SeparateNavigationMenuDemoContainer,
    AlignNavigationMenuDemoContainer,
    VerticalNavigationMenuDemoContainer,
    NestedNavigationMenuDemoContainer,
    RtlNavigationMenuDemoContainer,
    TocHeading,
    ComponentBadges,
    ScTypeset,
  ],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Navigation Menu</h1>
        <p appPageDescription class="text-muted-foreground">
          Site navigation with panels of links: opened by hover, click or
          keyboard, in one box that moves from item to item.
        </p>
        <app-component-badges path="navigation-menu" />
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>Usage</h2>
        <app-navigation-menu-usage-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Anatomy</h2>
        <p>
          A named nav and its list of items. An item holds a link, or a trigger
          and its panel — written inside the item, so
          <kbd scKbd>Tab</kbd> reaches its links right after the trigger.
        </p>
        <app-anatomy [imports]="anatomy.imports" [markup]="anatomy.markup" />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Accessibility</h2>
        <ul class="list-disc space-y-2 ps-6">
          <li>
            A disclosure navigation (WAI-ARIA), not a menu: a nav you name
            (aria-label), triggers with aria-expanded and aria-controls, plain
            links.
          </li>
          <li>
            <kbd scKbd>Tab</kbd> follows the page: a trigger, then its
            panel&apos;s links. <kbd scKbd>←</kbd> and <kbd scKbd>→</kbd> move
            between the top-level items (mirrored right to left),
            <kbd scKbd>Home</kbd> and <kbd scKbd>End</kbd> too;
            <kbd scKbd>↓</kbd> goes into the open panel, <kbd scKbd>↑</kbd> and
            <kbd scKbd>↓</kbd> within it.
          </li>
          <li>
            In a vertical menu, <kbd scKbd>↑</kbd> and <kbd scKbd>↓</kbd> move
            between the items, <kbd scKbd>→</kbd> goes into the panel at their
            side and <kbd scKbd>←</kbd> back (mirrored right to left).
          </li>
          <li>
            A menu inside a panel goes on a div: one nav is enough.
            <kbd scKbd>Escape</kbd> closes one panel at a time.
          </li>
          <li>
            <kbd scKbd>Escape</kbd> closes the panel and returns to its trigger;
            the focus leaving it, or a click outside, closes it too.
          </li>
          <li>
            A closed panel is invisible: out of the tab order and of the
            accessibility tree, still in the page for search engines.
          </li>
          <li>
            The link for the page shown is active (aria-current="page"); the
            chevron is hidden from screen readers.
          </li>
        </ul>
      </section>

      <section class="space-y-8">
        <h2 scTypeset appToc>Examples</h2>
        <app-open-item-navigation-menu-demo-container />
        <app-separate-navigation-menu-demo-container />
        <app-align-navigation-menu-demo-container />
        <app-vertical-navigation-menu-demo-container />
        <app-nested-navigation-menu-demo-container />
        <app-rtl-navigation-menu-demo-container />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>API reference</h2>
        <p>
          Each part takes
          <code scTypeset>class</code>, merged over the style (cn: a later class
          wins).
        </p>
        <app-parts-table label="Navigation Menu parts" [parts]="parts" />
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class NavigationMenuPage {
  private readonly anatomy = {
    imports: [
      'import {',
      '  ScNavigationMenu, ScNavigationMenuList, ScNavigationMenuItem,',
      '  ScNavigationMenuTrigger, ScNavigationMenuTriggerIcon,',
      '  ScNavigationMenuContent, ScNavigationMenuLink,',
      "} from '@semantic-components/ui';",
    ].join('\n'),
    markup: [
      '<nav scNavigationMenu aria-label="…">',
      '  <ul scNavigationMenuList>',
      '    <li scNavigationMenuItem>',
      '      <button scNavigationMenuTrigger>',
      '        … <svg siChevronDownIcon scNavigationMenuTriggerIcon></svg>',
      '      </button>',
      '      <div scNavigationMenuContent>',
      '        <a scNavigationMenuLink routerLink="…">…</a>',
      '      </div>',
      '    </li>',
      '    <li scNavigationMenuItem>',
      '      <a scNavigationMenuLink routerLink="…">…</a>',
      '    </li>',
      '  </ul>',
      '</nav>',
    ].join('\n'),
  };

  private readonly parts = [
    {
      name: 'ScNavigationMenu',
      selector: 'nav[scNavigationMenu], div[scNavigationMenu]',
      description:
        "The navigation. [(value)] (the open item's value, or null); delay and closeDelay (ms, 50); viewport (one shared box that moves between items, default; false: each panel its own); orientation ('horizontal', 'vertical': the items in a column, panels at their side); alignment ('start', 'center', 'end'): where panels line up along their trigger. A div inside a panel: a nested menu, vertical.",
    },
    {
      name: 'ScNavigationMenuList',
      selector: 'ul[scNavigationMenuList]',
      description: 'The items, in a row; in a column in a vertical menu.',
    },
    {
      name: 'ScNavigationMenuItem',
      selector: 'li[scNavigationMenuItem]',
      description:
        'A top-level item: a link, or a trigger and its panel. value: its name in the menu’s value (one is made up if left out).',
    },
    {
      name: 'ScNavigationMenuTrigger',
      selector: 'button[scNavigationMenuTrigger]',
      description:
        "Opens its item's panel on hover or press: the style's trigger, aria-expanded and aria-controls. In a nested menu, the look of the panel's links.",
    },
    {
      name: 'ScNavigationMenuTriggerIcon',
      selector: 'svg[scNavigationMenuTriggerIcon]',
      description:
        'Your chevron after the trigger’s text, hidden from screen readers: down, turned over while open; right in a vertical menu, at the end of the row.',
    },
    {
      name: 'ScNavigationMenuContent',
      selector: 'div[scNavigationMenuContent]',
      description:
        "The panel, after its trigger: the style's padding; always in the page, invisible while closed; slides in from the side you came from. Lay out its inside as you like.",
    },
    {
      name: 'ScNavigationMenuLink',
      selector: 'a[scNavigationMenuLink]',
      description:
        'A link: the trigger\'s look at the top level, the style\'s link in a panel. active (aria-current="page"); closeOnClick (true): following it closes the menu.',
    },
  ];
}
