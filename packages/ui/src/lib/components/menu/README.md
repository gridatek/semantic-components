# Menu

A menu of actions from a button: groups, checkbox and radio items, submenus, shortcuts. In the look of the app's style (shadcn's Dropdown Menu), with Base UI's behaviour, on `@angular/aria`.

## Usage

```html
<div scMenuProvider [(open)]="open">
  <button scButton scMenuTrigger variant="outline">Open</button>
  <ng-template scMenuPortal>
    <div scMenu>
      <ng-template scMenuContent>
        <div scMenuGroup>
          <div scMenuLabel>My Account</div>
          <div scMenuItem value="Profile">Profile</div>
          <div scMenuItem value="Billing">Billing</div>
        </div>
        <div scMenuSeparator></div>
        <div scMenuItem value="Log out" variant="destructive">Log out</div>
      </ng-template>
    </div>
  </ng-template>
</div>
```

## Anatomy

```html
<div scMenuProvider>
  <button scMenuTrigger></button>
  <ng-template scMenuPortal>
    <div scMenu>
      <ng-template scMenuContent>
        <div scMenuGroup>
          <div scMenuLabel></div>
          <div scMenuItem><kbd scKbd></kbd></div>
        </div>
        <div scMenuSeparator></div>
        <div scMenuCheckboxItem>
          <span scMenuItemIndicator><svg></svg></span>
        </div>
        <div scMenuRadioGroup>
          <div scMenuRadioItem>
            <span scMenuItemIndicator><svg></svg></span>
          </div>
        </div>
        <div scMenuItem>
          <svg scMenuSubmenuIcon></svg>
          <ng-template scMenuPortal>…a submenu…</ng-template>
        </div>
      </ng-template>
    </div>
  </ng-template>
</div>
```

The menu takes its provider's direction and language (`dir`, `lang`: where it is declared, rendered at the end of the page outside them); its submenus open at the reading end. A submenu sits 4px beside its menu, its first item level with the item that opens it; with no room on either side (a phone), it is pushed onto the screen whole, 5px from its edge. Its gap is a margin on its side facing the menu, not a CDK offset: the CDK pushes an overlay without its offsets and adds them after ([angular/components#23503](https://github.com/angular/components/issues/23503), closed unfixed), which put a pushed submenu past the edge by its gap.

## Keyboard

Enter or Space on an enabled item activates its click handler and follows links, including `<a scMenuItem routerLink="/settings">Settings</a>`. Submenu triggers open their submenu.

On the trigger, Enter, Space or ArrowDown opens the menu on its first item, ArrowUp on its last. A click opens it with nothing highlighted, until the pointer moves or a key is pressed. The arrows move, Home and End go to the ends, a letter goes to the item it starts. The arrow toward the reading end, Enter or Space opens a submenu on its first item; the other arrow closes it. A checkbox or radio item toggles and the menu stays open, unless it has `closeOnClick` (Base UI's, off by default for these two): then it closes as a plain item does, focus back on the trigger. Escape closes and gives focus back to the trigger; Tab closes and moves on. A disabled item is reached, not chosen.

## API reference

| Part                                  | Selector                                                  | Inputs                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ScMenuProvider`                      | `div[scMenuProvider], span[scMenuProvider]`               | `open` (`[(open)]`), `side` (`'bottom'`, `'top'`), `alignment` (`start` default, `center`, `end`; logical: `start` is the reading start, flipped right to left; no `left` / `right`), `sideOffset` (4: px from the side), `alignmentOffset` (0: px along it, toward its end), `origin` (another element to open from), `class` |
| `ScMenuTrigger`                       | `[scMenuTrigger]`                                         | `class` — behaviour only; `scButton` for the look                                                                                                                                                                                                                                                                              |
| `ScMenuPortal`, `ScMenuContent`       | `ng-template[scMenuPortal]`, `ng-template[scMenuContent]` | — the menu, rendered while open; its items, once it has opened                                                                                                                                                                                                                                                                 |
| `ScMenu`                              | `div[scMenu]`                                             | `wrap`, `disabled`, `typeaheadDelay`, `expansionDelay`, `class`; output `itemSelected`                                                                                                                                                                                                                                         |
| `ScMenuItem`                          | `[scMenuItem]`                                            | `value`, `disabled`, `variant` (`'default'`, `'destructive'`), `inset`, `class`                                                                                                                                                                                                                                                |
| `ScMenuCheckboxItem`                  | `[scMenuCheckboxItem]`                                    | `checked` (`[(checked)]`), `disabled`, `inset`, `closeOnClick`, `class`                                                                                                                                                                                                                                                        |
| `ScMenuRadioGroup`, `ScMenuRadioItem` | `[scMenuRadioGroup]`, `[scMenuRadioItem]`                 | group: `value` (`[(value)]`); item: `value`, `disabled`, `inset`, `closeOnClick`; `class`                                                                                                                                                                                                                                      |
| `ScMenuItemIndicator`                 | `span[scMenuItemIndicator]`                               | `class` — shown when its item is on                                                                                                                                                                                                                                                                                            |
| `ScMenuGroup`, `ScMenuLabel`          | `[scMenuGroup]`, `[scMenuLabel]`                          | `class`; label: `inset` — a `group` named by its label                                                                                                                                                                                                                                                                         |
| `ScMenuSubmenuIcon`                   | `svg[scMenuSubmenuIcon]`                                  | `class` — your icon for an item that opens a submenu: at its end, turned right to left                                                                                                                                                                                                                                         |
| `ScMenuSeparator`                     | `[scMenuSeparator]`                                       | `class`                                                                                                                                                                                                                                                                                                                        |

`scMenuProvider`: On a `span`, it fits in running text — inside a `<p>`, where a `div` is not allowed; it renders `display: contents` either way.

Every part's classes are the style's (`injectStyle().menu`): shadcn's Dropdown Menu, in each style. Items read `data-highlighted` (the highlighted one), `data-variant`, `data-inset`; checkbox and radio items `data-checked`.
