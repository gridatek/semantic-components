import { injectFormatForDisplay } from '@tanstack/angular-hotkeys';
import {
  Component,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  ScButton,
  ScCollapsible,
  ScCollapsiblePanel,
  ScCollapsibleTrigger,
  ScHeader,
  ScHeaderMobileMenu,
  ScHeaderMobileMenuToggle,
  ScInputButton,
  ScKbd,
  ScLink,
  ScNavigationMenu,
  ScNavigationMenuContent,
  ScNavigationMenuItem,
  ScNavigationMenuLink,
  ScNavigationMenuList,
  ScNavigationMenuTrigger,
  ScNavigationMenuTriggerIcon,
  ScStorage,
} from '@semantic-components/ui';
import {
  SiChevronDownIcon,
  SiMenuIcon,
  SiSearchIcon,
  SiXIcon,
} from '@semantic-icons/lucide-icons';
import { SiGitHubIcon } from '@semantic-icons/simple-icons/git-hub-icon';
import { cn } from 'cn';
import { docsPath } from '../../data/components';
import { CommandPaletteService } from '../../services/command-palette-service';
import { ComponentsService } from '../../services/components-service';
import { DocsNavService } from '../../services/docs-nav-service';
import { GithubService } from '../../services/github-service';
import { styleFrom } from '../../styles';
import { Logo } from '../logo/logo';
import { PageName } from '../page-name/page-name';
import { ThemeMenu } from '../theme-menu/theme-menu';

@Component({
  selector: 'app-navbar',
  imports: [
    PageName,
    ScButton,
    ScCollapsible,
    ScCollapsiblePanel,
    ScCollapsibleTrigger,
    RouterLink,
    RouterLinkActive,
    ScHeader,
    ScHeaderMobileMenu,
    ScHeaderMobileMenuToggle,
    ScInputButton,
    ScKbd,
    ScLink,
    ThemeMenu,
    ScNavigationMenu,
    ScNavigationMenuContent,
    ScNavigationMenuItem,
    ScNavigationMenuLink,
    ScNavigationMenuList,
    ScNavigationMenuTrigger,
    SiGitHubIcon,
    SiSearchIcon,
    SiMenuIcon,
    SiXIcon,
    Logo,
    SiChevronDownIcon,
    ScNavigationMenuTriggerIcon,
  ],
  template: `
    <header scHeader #header="scHeader" class="border-b-0">
      <!-- Brand -->
      <a class="flex items-center" routerLink="/">
        <svg app-logo></svg>
        <span class="sr-only">Semantic Components</span>
      </a>

      <!-- Desktop Navigation -->
      <nav scNavigationMenu aria-label="Main">
        <ul scNavigationMenuList>
          <!-- No Home: the logo leads home (beside it, a second link to the
               same page — WAVE's redundant link). -->
          <li scNavigationMenuItem>
            <a
              scNavigationMenuLink
              routerLink="/docs/overview/get-started"
              routerLinkActive
              #docsRla="routerLinkActive"
              [active]="docsRla.isActive"
            >
              Documentation
            </a>
          </li>

          <!-- Only where the bar has room for it: Documentation leads there too. -->
          <li scNavigationMenuItem [class]="componentsItemClass">
            <button scNavigationMenuTrigger>
              Components
              <svg siChevronDownIcon scNavigationMenuTriggerIcon></svg>
            </button>
            <div scNavigationMenuContent>
              <ul
                class="grid w-[400px] grid-cols-1 gap-2 md:w-[500px] md:grid-cols-2 lg:w-[600px]"
              >
                @for (component of featuredComponents(); track component.path) {
                  <li>
                    <a scNavigationMenuLink [routerLink]="docsPath(component)">
                      <div class="flex flex-col gap-1 text-sm">
                        <div class="leading-none font-medium">
                          {{ component.name }}
                        </div>
                        <div class="text-muted-foreground line-clamp-2">
                          {{ component.description }}
                        </div>
                      </div>
                    </a>
                  </li>
                }
                <li>
                  <a scNavigationMenuLink routerLink="/components">
                    <div class="flex flex-col gap-1 text-sm">
                      <div class="leading-none font-medium">View All</div>
                      <div class="text-muted-foreground line-clamp-2">
                        See all available components.
                      </div>
                    </div>
                  </a>
                </li>
              </ul>
            </div>
          </li>

          <li scNavigationMenuItem [class]="tightItemClass">
            <a
              scNavigationMenuLink
              routerLink="/ai-elements"
              routerLinkActive
              #aiElementsRla="routerLinkActive"
              [active]="aiElementsRla.isActive"
            >
              AI Elements
            </a>
          </li>

          <li scNavigationMenuItem [class]="tightItemClass">
            <a
              scNavigationMenuLink
              routerLink="/charts"
              routerLinkActive
              #chartsRla="routerLinkActive"
              [active]="chartsRla.isActive"
            >
              Charts
            </a>
          </li>

          <li scNavigationMenuItem>
            <a
              scNavigationMenuLink
              routerLink="/typeset"
              routerLinkActive
              #typesetRla="routerLinkActive"
              [active]="typesetRla.isActive"
            >
              Typeset
            </a>
          </li>
          <li scNavigationMenuItem>
            <a
              scNavigationMenuLink
              routerLink="/customize"
              routerLinkActive
              #customizeRla="routerLinkActive"
              [active]="customizeRla.isActive"
            >
              Customize
            </a>
          </li>
        </ul>
      </nav>

      <!-- Actions -->
      <div class="ms-auto flex items-center gap-2">
        <!-- Search: the box where the bar has room, else an icon button
             (Ctrl/⌘ K opens it either way). -->
        <button
          scInputButton
          data-placeholder
          [class]="searchBoxClass"
          (click)="openCommandPalette()"
        >
          <svg siSearchIcon></svg>
          <span class="flex-1 text-start">Search...</span>
          <kbd scKbd>{{ format('Mod+K') }}</kbd>
        </button>
        <button
          scButton
          variant="outline"
          size="icon"
          [class]="searchIconClass"
          (click)="openCommandPalette()"
        >
          <svg siSearchIcon></svg>
          <span class="sr-only">Search</span>
        </button>
        <!-- One link at every width (two, one hidden per width, were a
             redundant link to WAVE): an icon on a phone, its star count
             beside it from 768px. -->
        <a
          scLink
          variant="ghost"
          size="icon"
          href="https://github.com/gridatek/semantic-components"
          target="_blank"
          rel="noopener noreferrer"
          class="md:w-auto md:gap-1 md:px-2.5"
        >
          <svg siGitHubIcon fill="currentColor"></svg>
          <span class="sr-only">GitHub</span>
          @if (starCount()) {
            <span
              class="text-muted-foreground hidden w-fit text-xs tabular-nums md:inline"
            >
              {{ starCount() }}
            </span>
          }
        </a>
        <!-- No Get Started button: Documentation leads there — one link to
             a page in the bar (WAVE's redundant link). -->
        <app-theme-menu />
        <button scHeaderMobileMenuToggle class="-me-2">
          @if (header.mobileMenuOpen()) {
            <svg siXIcon></svg>
            <span class="sr-only">Close menu</span>
          } @else {
            <svg siMenuIcon></svg>
            <span class="sr-only">Open menu</span>
          }
        </button>
      </div>

      <!-- Mobile Menu -->
      <ng-template scHeaderMobileMenu>
        <!-- The site's pages, then the docs' (the sidebar's groups), each
             group closed: some 180 links. Opened, it scrolls inside. -->
        <nav aria-label="Main" class="flex flex-col gap-1">
          <a
            scNavigationMenuLink
            routerLink="/"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            #mobileHomeRla="routerLinkActive"
            [active]="mobileHomeRla.isActive"
          >
            Home
          </a>
          <a
            scNavigationMenuLink
            routerLink="/docs/overview/get-started"
            routerLinkActive="active"
            #mobileDocsRla="routerLinkActive"
            [active]="mobileDocsRla.isActive"
          >
            Documentation
          </a>
          <a
            scNavigationMenuLink
            routerLink="/components"
            routerLinkActive="active"
            #mobileComponentsRla="routerLinkActive"
            [active]="mobileComponentsRla.isActive"
          >
            Components
          </a>
          <a
            scNavigationMenuLink
            routerLink="/ai-elements"
            routerLinkActive="active"
            #mobileAiElementsRla="routerLinkActive"
            [active]="mobileAiElementsRla.isActive"
          >
            AI Elements
          </a>
          <a
            scNavigationMenuLink
            routerLink="/charts"
            routerLinkActive="active"
            #mobileChartsRla="routerLinkActive"
            [active]="mobileChartsRla.isActive"
          >
            Charts
          </a>
          <a
            scNavigationMenuLink
            routerLink="/typeset"
            routerLinkActive="active"
            #mobileTypesetRla="routerLinkActive"
            [active]="mobileTypesetRla.isActive"
          >
            Typeset
          </a>
          <a
            scNavigationMenuLink
            routerLink="/customize"
            routerLinkActive="active"
            #mobileCustomizeRla="routerLinkActive"
            [active]="mobileCustomizeRla.isActive"
          >
            Customize
          </a>
          @for (group of docsGroups(); track group.label) {
            <div scCollapsible [class.mt-3]="$first">
              <button
                scButton
                variant="ghost"
                scCollapsibleTrigger
                [id]="'mobile-menu-group-' + $index"
                class="text-muted-foreground w-full justify-between px-2 [&[aria-expanded=true]>svg]:rotate-180"
              >
                {{ group.label }}
                <svg siChevronDownIcon class="transition-transform"></svg>
              </button>
              <div scCollapsiblePanel hiddenUntilFound>
                <ul
                  [attr.aria-labelledby]="'mobile-menu-group-' + $index"
                  class="flex flex-col gap-1 ps-2"
                >
                  @for (page of group.pages; track page.path) {
                    <li>
                      <a
                        scNavigationMenuLink
                        [routerLink]="page.path"
                        routerLinkActive
                        [routerLinkActiveOptions]="{ exact: true }"
                        #pageRla="routerLinkActive"
                        [active]="pageRla.isActive"
                      >
                        <span app-page-name [name]="page.name"></span>
                      </a>
                    </li>
                  }
                </ul>
              </div>
            </div>
          }
        </nav>
      </ng-template>
    </header>
  `,
  host: {
    '[class]': 'class()',
  },
  encapsulation: ViewEncapsulation.None,
})
export default class Navbar {
  /** A component's page: its sidebar group's address. */
  private readonly docsPath = docsPath;

  /** A shortcut as this platform writes it (⌘K, Ctrl+K). */
  private readonly format = injectFormatForDisplay();
  readonly classInput = input<string>('', { alias: 'class' });
  private readonly class = computed(() => cn('block', this.classInput()));

  /**
   * Components, in the bar only from the width where it fits beside the
   * actions — measured per style (2026-11-19): vega, maia, luma and sera, with
   * wider buttons and text, need 1440px; the others 1280px. The style is known at
   * start, from its cookie: the server draws the same bar.
   */
  private readonly style = styleFrom(inject(ScStorage));

  private readonly componentsItemClass = [
    'vega',
    'maia',
    'luma',
    'sera',
  ].includes(this.style)
    ? 'max-[90rem]:hidden'
    : 'max-xl:hidden';

  /**
   * AI Elements and Charts: hidden below 1024px in vega, maia, luma and sera,
   * whose wider buttons and text don't fit there with a three-digit star count
   * (measured 2026-11-19); the mobile menu and Documentation lead to them.
   */
  private readonly tightItemClass = ['vega', 'maia', 'luma', 'sera'].includes(
    this.style,
  )
    ? 'max-lg:hidden'
    : '';
  /**
   * Search: the box from the width where it fits, else an icon button, on a
   * phone too — measured 2026-11-19: the box from 1024px, from 1280px in sera.
   */
  private readonly searchBoxClass =
    this.style === 'sera' ? 'hidden w-64 xl:flex' : 'hidden w-64 lg:flex';
  private readonly searchIconClass =
    this.style === 'sera' ? 'xl:hidden' : 'lg:hidden';

  private readonly componentsService = inject(ComponentsService);
  private readonly featuredComponents = computed(() =>
    this.componentsService.visibleComponents().slice(0, 5),
  );

  /** The docs' pages, grouped as the sidebar shows them: the mobile menu lists them too. */
  private readonly docsGroups = inject(DocsNavService).groups;

  private readonly github = inject(GithubService);
  private readonly starCount = this.github.starCount;

  private readonly commandPalette = inject(CommandPaletteService);

  private openCommandPalette(): void {
    this.commandPalette.open.set(true);
  }
}
