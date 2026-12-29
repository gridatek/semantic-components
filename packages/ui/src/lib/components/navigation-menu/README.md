# Navigation Menu

Site navigation with panels of links: shadcn's Navigation Menu (its look in each style, the `navigationMenu` style key), Base UI's parts and behaviour, built as a WAI-ARIA disclosure navigation (not a `menu`).

## Usage

```html
<nav scNavigationMenu aria-label="Main">
  <ul scNavigationMenuList>
    <li scNavigationMenuItem value="components">
      <button scNavigationMenuTrigger>
        Components
        <svg siChevronDownIcon scNavigationMenuTriggerIcon></svg>
      </button>
      <div scNavigationMenuContent>
        <ul class="grid w-[400px] gap-2 md:grid-cols-2">
          <li><a scNavigationMenuLink routerLink="/docs/components/tabs">Tabs</a></li>
        </ul>
      </div>
    </li>
    <li scNavigationMenuItem>
      <a scNavigationMenuLink routerLink="/docs" routerLinkActive #docs="routerLinkActive" [active]="docs.isActive">Docs</a>
    </li>
  </ul>
</nav>
```

## Parts

| Part                          | Selector                                                  | What it does                                                                                                                                                                                                                                                                                                                           |
| ----------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ScNavigationMenu`            | `nav[scNavigationMenu]`, `div[scNavigationMenu]` (nested) | `[(value)]` (the open item, or `null`), `delay` / `closeDelay` (50 ms), `viewport` (one shared box, default), `orientation` (`horizontal` default, `vertical`), `alignment` (`start` default, `center`, `end`; logical: `start` is the reading start, flipped right to left; no `left` / `right`). Draws the shared box (a component). |
| `ScNavigationMenuList`        | `ul[scNavigationMenuList]`                                | The items, in a row; in a column in a vertical menu.                                                                                                                                                                                                                                                                                   |
| `ScNavigationMenuItem`        | `li[scNavigationMenuItem]`                                | `value`; a link, or a trigger and its panel. Registers with the menu.                                                                                                                                                                                                                                                                  |
| `ScNavigationMenuTrigger`     | `button[scNavigationMenuTrigger]`                         | Hover or press; `aria-expanded`, `aria-controls`; the style's `trigger` (its `link` in a nested menu).                                                                                                                                                                                                                                 |
| `ScNavigationMenuTriggerIcon` | `svg[scNavigationMenuTriggerIcon]`                        | Your chevron, `aria-hidden`: down, turned over while open; right in a vertical menu, at the end of the row.                                                                                                                                                                                                                            |
| `ScNavigationMenuContent`     | `div[scNavigationMenuContent]`                            | The panel, inside its item: the style's `content` padding (and `popup` without the shared box); lined up by `alignment`; invisible while closed.                                                                                                                                                                                       |
| `ScNavigationMenuLink`        | `a[scNavigationMenuLink]`                                 | `active` (`aria-current="page"`), `closeOnClick` (true). Top level: the trigger's look; anywhere else — in a panel, in a Header's mobile menu — the style's `link`. Following it tells its parent (`SC_NAVIGATION_MENU_LINK_HOST`: the menu closes its panel, a Header its mobile menu).                                               |

## Vertical, and nested

`orientation="vertical"` puts the items in a column and their panels at the side: ↑ ↓ move between the items, → goes into the panel, ← back (mirrored right to left). Write a chevron pointing right.

A menu goes inside a panel too, on a `div` (one `nav` is enough), vertical; its triggers look like the panel's links:

```html
<div scNavigationMenuContent>
  <ul class="w-48">
    <li><a scNavigationMenuLink routerLink="/docs/components/button">Button</a></li>
    <li>
      <div scNavigationMenu orientation="vertical">
        <ul scNavigationMenuList>
          <li scNavigationMenuItem>
            <button scNavigationMenuTrigger>
              Overlays
              <svg siChevronRightIcon scNavigationMenuTriggerIcon></svg>
            </button>
            <div scNavigationMenuContent>…</div>
          </li>
        </ul>
      </div>
    </li>
  </ul>
</div>
```

↑ ↓ go through the panel and the nested items alike; Escape closes one panel at a time; a link followed closes them all. A panel doesn't flip where the window has no room at that side: keep them narrow on a phone.

## Behaviour

- **Hover** opens after `delay` (at once when another is open), leaving closes after `closeDelay`; a click keeps a hover-opened panel open, a second click closes it.
- **Keyboard**: Tab follows the page (a trigger, then its panel's links); ← → between top-level items (mirrored right to left), Home, End; ↓ into the open panel, ↑ ↓ within it; Escape closes and returns to the trigger. The focus leaving, or a click outside, closes it.
- **Panels stay in the page** (Tab order, search engines): closed, they are `invisible`. So they animate with CSS transitions, not `animate.enter` / `animate.leave` — those only run when an element comes or goes.
- **The shared box** follows the open panel's place and size; panels slide in from the side you came from.
- **Links close the menu** by default (`closeOnClick`; Base UI's default is off): a page shown without reloading would otherwise keep it open.

## Style

`navigationMenu`: `trigger` (Base UI's open state as `aria-expanded:`), `link` (shadcn's in-panel classes resolved), `content` (padding), `popup` (corners, background, shadow, ring) — from `shadcn-reference/presets/<style>/navigation-menu.tsx`.

## Left out

Base UI's Portal, Positioner, Backdrop and Arrow (panels sit in their items, no overlay), `keepMounted` (always mounted), `onOpenChangeComplete`; its nested menu that stays in the same panel ("Nested inline submenus").
