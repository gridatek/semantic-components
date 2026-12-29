import {
  DestroyRef,
  Directive,
  ElementRef,
  computed,
  inject,
  input,
} from '@angular/core';
import { ScTableCell } from '@semantic-components/ui';
import { dataTablePinnedClasses, dataTablePinning } from './data-table-pinning';
import { ScDataTableTreeGrid } from './data-table-tree-grid';
import type { ScDataTableCellColumn } from './data-table-types';

/**
 * A body cell, in the Table's look; bound to its column, it sticks when the
 * column is pinned. A cell of no column (a "No results." row) takes none. In
 * a tree grid with `cellNavigation`, the arrows focus it.
 *
 * ```html
 * <td scDataTableCell [column]="cell.column">…</td>
 * ```
 */
@Directive({
  selector: 'td[scDataTableCell]',
  hostDirectives: [{ directive: ScTableCell, inputs: ['class'] }],
  host: {
    // Its focus ring, in a tree grid (the only cells that take focus).
    class: `${dataTablePinnedClasses} focus-visible:outline-ring/50 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2`,
    '[attr.tabindex]': 'tabIndex()',
    '[attr.data-pinned]': 'pinning.pinned() || null',
    '[style.inset-inline-start.px]': 'pinning.offsetStart()',
    '[style.inset-inline-end.px]': 'pinning.offsetEnd()',
  },
})
export class ScDataTableCell {
  readonly column = input<ScDataTableCellColumn>();

  private readonly pinning = dataTablePinning(this.column);

  private readonly tree = inject(ScDataTableTreeGrid, { optional: true });
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly tabIndex = computed(() => {
    if (!this.tree?.cellNavigation()) return null;
    return this.tree.ɵactiveCell() === this.element ? 0 : -1;
  });

  constructor() {
    // Gone with its row: a row takes the tab stop back.
    inject(DestroyRef).onDestroy(() => {
      if (this.tree?.ɵactiveCell() === this.element)
        this.tree.ɵactiveCell.set(null);
    });
  }
}
