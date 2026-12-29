import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  model,
} from '@angular/core';
import {
  ScFrame,
  ScMenu,
  ScMenuContent,
  ScMenuItemIndicator,
  ScMenuPortal,
  ScMenuProvider,
  ScMenuRadioGroup,
  ScMenuRadioItem,
  ScMenuTrigger,
} from '@semantic-components/ui';
import { SiCheckIcon } from '@semantic-icons/lucide-icons';

/** A value of an option; `dot`: a color shown before it, in that theme. */
export interface CustomizeOption {
  readonly value: string;
  readonly label: string;
  readonly dot?: { readonly theme: string; readonly class: string };
}

/** An option of /customize as a card: its name and value, your icon at the end; its values in a menu. */
@Component({
  selector: 'app-customize-option-card',
  imports: [
    NgTemplateOutlet,
    ScFrame,
    ScMenu,
    ScMenuContent,
    ScMenuItemIndicator,
    ScMenuPortal,
    ScMenuProvider,
    ScMenuRadioGroup,
    ScMenuRadioItem,
    ScMenuTrigger,
    SiCheckIcon,
  ],
  template: `
    <ng-template #face>
      <span class="flex min-w-0 flex-col">
        <span class="text-muted-foreground text-xs">{{ name() }}</span>
        <span class="truncate text-sm font-medium">{{ current() }}</span>
      </span>
      <span class="flex shrink-0 [&_svg]:size-4"><ng-content /></span>
    </ng-template>
    @if (unavailable()) {
      <button scFrame type="button" disabled [class]="card">
        <ng-container [ngTemplateOutlet]="face" />
      </button>
    } @else {
      <div scMenuProvider alignment="start">
        <button scMenuTrigger scFrame type="button" [class]="card">
          <ng-container [ngTemplateOutlet]="face" />
        </button>
        <ng-template scMenuPortal>
          <div scMenu class="max-h-80 w-48">
            <ng-template scMenuContent>
              <div
                scMenuRadioGroup
                [value]="value()"
                (valueChange)="value.set($event ?? value())"
              >
                @for (option of options(); track option.value) {
                  <div scMenuRadioItem closeOnClick [value]="option.value">
                    @if (option.dot; as dot) {
                      <span
                        aria-hidden="true"
                        [attr.data-theme]="dot.theme"
                        class="ring-foreground/10 size-3.5 rounded-full ring-1"
                        [class]="dot.class"
                      ></span>
                    }
                    {{ option.label }}
                    <span scMenuItemIndicator>
                      <svg siCheckIcon></svg>
                    </span>
                  </div>
                }
              </div>
            </ng-template>
          </div>
        </ng-template>
      </div>
    }
  `,
  host: { class: 'block' },
  encapsulation: ViewEncapsulation.None,
})
export class CustomizeOptionCard {
  readonly name = input.required<string>();
  readonly options = input.required<readonly CustomizeOption[]>();
  readonly value = model.required<string>();
  /** Shown, but the site can't change it. */
  readonly unavailable = input(false, { transform: booleanAttribute });

  private readonly card =
    'relative flex w-36 shrink-0 items-center justify-between gap-2 px-2.5 py-2 text-start select-none hover:bg-muted focus-visible:ring-ring/50 focus-visible:ring-3 focus-visible:outline-none aria-expanded:bg-muted disabled:pointer-events-none disabled:opacity-50 md:w-full';

  private readonly current = computed(
    () => this.options().find((o) => o.value === this.value())?.label,
  );
}
