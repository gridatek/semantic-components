import { Directive, computed, input, signal } from '@angular/core';
import { cn } from 'cn';
import {
  ɵinDocumentOrder,
  ɵsortOnceRendered,
  ɵwarnIfUnnamed,
} from '../../utils';

/** What the group knows of an item. */
export interface ScColorPickerSwatchItemRef {
  readonly element: HTMLButtonElement;
  readonly checked: () => boolean;
}

/** In page order: sorted again once drawn, for an item not yet in the page (a `@for` row being made). */
const byPageOrder = (
  items: readonly ScColorPickerSwatchItemRef[],
): ScColorPickerSwatchItemRef[] =>
  [...items].sort((a, b) => ɵinDocumentOrder(a.element, b.element));

/** Preset colours: a radio group of `scColorPickerSwatchItem`s — one Tab stop, the arrows move and choose. Name it. */
@Directive({
  selector: '[scColorPickerSwatches]',
  host: {
    'data-slot': 'color-picker-swatches',
    role: 'radiogroup',
    '[class]': 'class()',
  },
})
export class ScColorPickerSwatches {
  readonly classInput = input<string>('', { alias: 'class' });

  /** Its items, in page order: registered by each. */
  readonly items = signal<readonly ScColorPickerSwatchItemRef[]>([]);
  private readonly sortOnceRendered = ɵsortOnceRendered(() =>
    this.items.update(byPageOrder),
  );

  /** The item in the Tab order: the checked one — or, with none, the first. */
  readonly reachable = computed(() => {
    const items = this.items();
    return (items.find((item) => item.checked()) ?? items[0])?.element;
  });

  private readonly class = computed(() =>
    cn('flex flex-wrap gap-1', this.classInput()),
  );

  constructor() {
    ɵwarnIfUnnamed('scColorPickerSwatches');
  }

  register(item: ScColorPickerSwatchItemRef): void {
    this.items.update((items) => byPageOrder([...items, item]));
    this.sortOnceRendered();
  }

  ɵunregister(item: ScColorPickerSwatchItemRef): void {
    this.items.update((items) => items.filter((i) => i !== item));
  }
}
