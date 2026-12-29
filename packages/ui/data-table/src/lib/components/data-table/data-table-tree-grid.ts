import {
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { ScTable } from '@semantic-components/ui';
import { ScDataTableProvider } from './data-table-provider';
import type {
  ScDataTableTreePosition,
  ScDataTableTreeRow,
  ScDataTableTreeTable,
} from './data-table-types';

/**
 * A tree table, for the keyboard and screen readers (WAI-ARIA treegrid): one
 * tab stop, the rows below it — ↑/↓ between them, → opens a row or goes into
 * it, ← closes it or goes up to its parent (mirrored in right-to-left), Home
 * and End, Space selects, Enter opens or closes. Each `scDataTableRow` says
 * its level, its place and whether it is open. In the Table's look; its table
 * from `scDataTableProvider`.
 *
 * With `cellNavigation`, the arrows go into a row too: → on an open row or
 * one without children, then from cell to cell; ← back, and out to the row.
 *
 * ```html
 * <div scDataTableProvider [table]="table">
 *   <table scDataTableTreeGrid aria-label="Files">…</table>
 * </div>
 * ```
 */
@Directive({
  selector: 'table[scDataTableTreeGrid]',
  exportAs: 'scDataTableTreeGrid',
  hostDirectives: [{ directive: ScTable, inputs: ['class'] }],
  host: {
    role: 'treegrid',
    '[attr.aria-multiselectable]': 'selectable() || null',
    '(keydown)': 'onKeydown($event)',
  },
})
export class ScDataTableTreeGrid {
  private readonly element =
    inject<ElementRef<HTMLTableElement>>(ElementRef).nativeElement;

  private readonly table = inject(ScDataTableProvider)
    .table as () => ScDataTableTreeTable;

  /** The rows shown, in order. */
  readonly rows = computed(() => this.table().getRowModel().rows);
  /** Rows that can be selected: Space selects, `aria-selected` says so. */
  readonly selectable = computed(
    () => this.rows()[0]?.getCanSelect?.() ?? false,
  );

  /** The arrows go into a row, from cell to cell — for cells with something to do. */
  readonly cellNavigation = input(false, { transform: booleanAttribute });

  private readonly activeId = signal<string | null>(null);
  /** The cell in the tab order, in place of its row: the one focused. */
  readonly ɵactiveCell = signal<HTMLElement | null>(null);
  /** The row in the tab order: the last one focused, or the first. */
  readonly focusedId = computed(() => {
    const rows = this.rows();
    const id = this.activeId();
    return rows.some((row) => row.id === id) ? id : (rows[0]?.id ?? null);
  });

  readonly positions = computed(() => {
    const groups = new Map<string, ScDataTableTreeRow[]>();
    for (const row of this.rows()) {
      const key = row.parentId ?? '';
      groups.set(key, [...(groups.get(key) ?? []), row]);
    }
    const positions = new Map<string, ScDataTableTreePosition>();
    for (const siblings of groups.values())
      siblings.forEach((row, index) =>
        positions.set(row.id, { index: index + 1, count: siblings.length }),
      );
    return positions;
  });

  private readonly elements = new Map<string, HTMLElement>();

  /** A row's element, to focus it. */
  register(id: string, element: HTMLElement): () => void {
    this.elements.set(id, element);
    return () => {
      if (this.elements.get(id) === element) this.elements.delete(id);
    };
  }

  /** A row focused — by the keyboard or a click —, or one of its cells. */
  activate(id: string, cell: HTMLElement | null = null): void {
    this.activeId.set(id);
    this.ɵactiveCell.set(cell);
  }

  private onKeydown(event: KeyboardEvent): void {
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const target = event.target as HTMLElement;
    const rowElement = target.closest<HTMLElement>('tr[data-row-id]');
    if (!rowElement || !this.element.contains(rowElement)) return;
    const rows = this.rows();
    const index = rows.findIndex(
      (row) => row.id === rowElement.dataset['rowId'],
    );
    const row = rows[index];
    if (!row) return;
    if (isTextField(target)) return;
    const onRow = target === rowElement;
    // ← and → follow the line: reversed in right-to-left.
    const rtl = getComputedStyle(this.element).direction === 'rtl';
    const key =
      rtl && event.key === 'ArrowRight'
        ? 'ArrowLeft'
        : rtl && event.key === 'ArrowLeft'
          ? 'ArrowRight'
          : event.key;
    const cell = this.cellNavigation()
      ? target.closest<HTMLTableCellElement>('td, th')
      : null;
    if (cell) {
      if (this.onCellKeydown(key, target, cell, rows, index))
        event.preventDefault();
      return;
    }
    switch (key) {
      case 'ArrowDown':
        this.focus(rows[index + 1]);
        break;
      case 'ArrowUp':
        this.focus(rows[index - 1]);
        break;
      case 'Home':
        this.focus(rows[0]);
        break;
      case 'End':
        this.focus(rows[rows.length - 1]);
        break;
      case 'ArrowRight':
        if (row.getCanExpand() && !row.getIsExpanded())
          row.toggleExpanded(true);
        else if (this.cellNavigation()) this.focusCell(rowElement, 0);
        else if (row.getIsExpanded()) this.focus(rows[index + 1]);
        break;
      case 'ArrowLeft':
        if (row.getIsExpanded()) row.toggleExpanded(false);
        else this.focus(rows.find((r) => r.id === row.parentId));
        break;
      case 'Enter':
        if (!onRow || !row.getCanExpand()) return;
        row.toggleExpanded();
        break;
      case ' ':
        // Space on a checkbox ticks it itself.
        if (!onRow || !row.getCanSelect?.()) return;
        row.toggleSelected?.();
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  /** The keys on a cell, or on what is in it; whether one was for it. */
  private onCellKeydown(
    key: string,
    target: HTMLElement,
    cell: HTMLTableCellElement,
    rows: readonly ScDataTableTreeRow[],
    index: number,
  ): boolean {
    const rowElement = cell.parentElement as HTMLTableRowElement;
    const row = rows[index];
    const column = cell.cellIndex;
    const onCell = target === cell;
    switch (key) {
      case 'ArrowRight':
        this.focusCell(rowElement, column + 1);
        return true;
      case 'ArrowLeft':
        if (column === 0) this.focus(row);
        else this.focusCell(rowElement, column - 1);
        return true;
      case 'ArrowDown':
      case 'ArrowUp': {
        const next = rows[index + (key === 'ArrowDown' ? 1 : -1)];
        this.focusCell(next && this.elements.get(next.id), column);
        return true;
      }
      case 'Home':
        this.focusCell(rowElement, 0);
        return true;
      case 'End':
        this.focusCell(rowElement, rowElement.cells.length - 1);
        return true;
      case 'Enter':
      case 'F2': {
        // On its button or link, Enter is theirs.
        if (!onCell) return false;
        const control = cell.querySelector<HTMLElement>(CONTROLS);
        if (control) control.focus();
        else if (key === 'Enter' && row.getCanExpand()) row.toggleExpanded();
        return true;
      }
      case 'Escape':
        if (onCell) return false;
        cell.focus();
        return true;
      case ' ':
        if (!onCell || !row.getCanSelect?.()) return false;
        row.toggleSelected?.();
        return true;
      default:
        return false;
    }
  }

  private focus(row: ScDataTableTreeRow | undefined): void {
    if (!row) return;
    this.activate(row.id);
    this.elements.get(row.id)?.focus();
  }

  /** A row's cell, by its column; past the last one, nothing. */
  private focusCell(row: HTMLElement | undefined, column: number): void {
    (row as HTMLTableRowElement | undefined)?.cells[column]?.focus();
  }
}

/** What can be used in a cell — not the row's own toggle, hidden in a tree grid. */
const CONTROLS =
  ':is(a[href], button, input, select, textarea):not(:disabled, [aria-hidden="true"])';

/** Its arrows, Home and End move the caret. */
function isTextField(element: HTMLElement): boolean {
  return (
    element.isContentEditable ||
    element.matches(
      'textarea, select, input:not([type="checkbox"], [type="radio"], [type="button"])',
    )
  );
}
