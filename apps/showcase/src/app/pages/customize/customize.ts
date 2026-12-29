import { DOCUMENT } from '@angular/common';
import { Component, ViewEncapsulation, computed, inject } from '@angular/core';
import type { ScStyleName } from '@semantic-components/styles';
import {
  ScButton,
  ScFrame,
  type ScMode,
  ScPresetManager,
  ScStorage,
} from '@semantic-components/ui';
import {
  SiBaselineIcon,
  SiCaseSensitiveIcon,
  SiChartColumnIcon,
  SiCircleIcon,
  SiMonitorIcon,
  SiMoonIcon,
  SiPaintBucketIcon,
  SiPaletteIcon,
  SiShapesIcon,
  SiSquareRoundCornerIcon,
  SiSunIcon,
  SiTypeIcon,
} from '@semantic-icons/lucide-icons';
import { STYLES, storeStyle, styleFrom } from '../../styles';
import { PreviewCards } from './cards/preview-cards';
import { CustomizeGetCode } from './get-code';
import {
  LOOK_OPTIONS,
  type LookPart,
  lookOf,
  randomLook,
  themeOf,
} from './look';
import { type CustomizeOption, CustomizeOptionCard } from './option-card';

/**
 * Customize, as shadcn's Create: the options as cards on the left, the
 * components in that look on the right — for the whole site. The colors, the
 * radius and the fonts are words of the theme (themes.css), changed at once;
 * the style is set when the app starts, so picking one saves it and reloads.
 */
@Component({
  selector: 'app-customize',
  imports: [
    CustomizeGetCode,
    CustomizeOptionCard,
    PreviewCards,
    ScButton,
    ScFrame,
    SiBaselineIcon,
    SiCaseSensitiveIcon,
    SiChartColumnIcon,
    SiCircleIcon,
    SiMonitorIcon,
    SiMoonIcon,
    SiPaintBucketIcon,
    SiPaletteIcon,
    SiShapesIcon,
    SiSquareRoundCornerIcon,
    SiSunIcon,
    SiTypeIcon,
  ],
  template: `
    <h1 class="sr-only">Customize</h1>
    <div class="flex flex-col gap-4 p-4 md:flex-row md:items-start">
      <section
        aria-label="Options"
        scFrame
        class="bg-card text-card-foreground shrink-0 p-3 md:sticky md:top-18 md:max-h-[calc(100svh-5.5rem)] md:w-52 md:overflow-y-auto"
      >
        <ul
          class="flex gap-2.5 overflow-x-auto py-px md:flex-col md:gap-3 md:overflow-visible"
        >
          <li>
            <app-customize-option-card
              name="Style"
              [options]="styles"
              [value]="current"
              (valueChange)="choose($event)"
            >
              <svg siSquareRoundCornerIcon></svg>
            </app-customize-option-card>
          </li>
          <li>
            <app-customize-option-card
              name="Mode"
              [options]="modes"
              [value]="presetManager.mode()"
              (valueChange)="setMode($event)"
            >
              @switch (presetManager.mode()) {
                @case ('light') {
                  <svg siSunIcon></svg>
                }
                @case ('dark') {
                  <svg siMoonIcon></svg>
                }
                @default {
                  <svg siMonitorIcon></svg>
                }
              }
            </app-customize-option-card>
          </li>
          @for (card of cards(); track card.part) {
            <li>
              <app-customize-option-card
                [name]="card.name"
                [options]="card.options"
                [value]="look()[card.part]"
                [unavailable]="card.part === 'radius' && square"
                (valueChange)="set(card.part, $event)"
              >
                @switch (card.part) {
                  @case ('base') {
                    <svg siCircleIcon></svg>
                  }
                  @case ('theme') {
                    <svg siPaletteIcon></svg>
                  }
                  @case ('chart') {
                    <svg siChartColumnIcon></svg>
                  }
                  @case ('heading') {
                    <svg siCaseSensitiveIcon></svg>
                  }
                  @case ('font') {
                    <svg siTypeIcon></svg>
                  }
                  @case ('radius') {
                    <svg siBaselineIcon></svg>
                  }
                }
              </app-customize-option-card>
            </li>
          }
          <li>
            <app-customize-option-card
              name="Icon Library"
              value="lucide"
              unavailable
              [options]="iconLibraries"
            >
              <svg siShapesIcon></svg>
            </app-customize-option-card>
          </li>
          <li>
            <app-customize-option-card
              name="Menu"
              value="default"
              unavailable
              [options]="menus"
            >
              <svg siPaintBucketIcon></svg>
            </app-customize-option-card>
          </li>
        </ul>
        <div class="mt-3 grid grid-cols-2 gap-2">
          <button scButton variant="outline" type="button" (click)="shuffle()">
            Shuffle
          </button>
          <button scButton variant="outline" type="button" (click)="reset()">
            Reset
          </button>
          <app-customize-get-code class="col-span-2" [styleName]="current" />
        </div>
        <p class="text-muted-foreground mt-3 px-1 text-xs">
          What you pick here applies to the whole site. The icons are written in
          each page, so their library can&apos;t change; the menus&apos; look
          can&apos;t yet.
        </p>
      </section>

      <div scFrame class="bg-muted min-w-0 flex-1 p-4 md:p-6">
        <app-preview-cards />
      </div>
    </div>
  `,
  host: { class: 'block' },
  encapsulation: ViewEncapsulation.None,
})
export default class Customize {
  private readonly window = inject(DOCUMENT).defaultView;
  private readonly presetManager = inject(ScPresetManager);

  private readonly styles: readonly CustomizeOption[] = Object.keys(STYLES).map(
    (value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }),
  );
  private readonly current = styleFrom(inject(ScStorage));
  /** Its parts have square corners, whatever the radius. */
  private readonly square = this.current === 'lyra' || this.current === 'sera';

  private readonly modes: readonly (CustomizeOption & { value: ScMode })[] = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'System' },
  ];
  private readonly iconLibraries = [{ value: 'lucide', label: 'Lucide' }];
  private readonly menus = [{ value: 'default', label: 'Default / Solid' }];

  private readonly look = computed(() => lookOf(this.presetManager.theme()));

  /** The look's cards; a theme or a chart left out is the base color's. */
  private readonly cards = computed(() => {
    const picked = this.look().base;
    const base = LOOK_OPTIONS.base.find((o) => o.value === picked);
    const baseName = picked === 'default' ? 'neutral' : picked;
    const colors = (part: 'theme' | 'chart', first: string, dot: string) =>
      LOOK_OPTIONS[part].map(({ value, label }) => ({
        value,
        label: value === 'default' && part === 'theme' ? base!.label : label,
        dot: {
          theme: value === 'default' ? first : `${part}-${value}`,
          class: dot,
        },
      }));
    const cards: {
      part: LookPart;
      name: string;
      options: readonly CustomizeOption[];
    }[] = [
      {
        part: 'base',
        name: 'Base Color',
        options: LOOK_OPTIONS.base.map(({ value, label }) => ({
          value,
          label,
          dot: {
            theme: `base-${value === 'default' ? 'neutral' : value}`,
            class: 'bg-muted-foreground',
          },
        })),
      },
      {
        part: 'theme',
        name: 'Theme',
        options: colors('theme', `base-${baseName}`, 'bg-primary'),
      },
      {
        part: 'chart',
        name: 'Chart Color',
        options: colors('chart', 'chart-neutral', 'bg-chart-2'),
      },
      { part: 'heading', name: 'Heading', options: LOOK_OPTIONS.heading },
      { part: 'font', name: 'Font', options: LOOK_OPTIONS.font },
      { part: 'radius', name: 'Radius', options: LOOK_OPTIONS.radius },
    ];
    return cards;
  });

  private setMode(value: string): void {
    const mode = this.modes.find((m) => m.value === value);
    if (mode) this.presetManager.setMode(mode.value);
  }

  private set(part: LookPart, value: string): void {
    this.presetManager.setTheme(themeOf({ ...this.look(), [part]: value }));
  }

  /** Another look at random, never the one shown. */
  private shuffle(): void {
    const shown = this.presetManager.theme();
    let theme = shown;
    while (theme === shown || theme === 'default')
      theme = themeOf(randomLook());
    this.presetManager.setTheme(theme);
  }

  private reset(): void {
    this.presetManager.setTheme('default');
  }

  private choose(name: string): void {
    if (name === this.current) return;
    storeStyle(name as ScStyleName);
    this.window?.location.reload();
  }
}
