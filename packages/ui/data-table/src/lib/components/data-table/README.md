# Data Table

Styled, accessible parts for data tables powered by [TanStack Table](https://tanstack.com/table). TanStack owns the logic and state (sorting, filtering, paging, selection, visibility, pinning…); these parts render and wire it. One attribute per element: each part brings the look of the one it stands for (the Table's, the Input's, the Pagination's) — no `scTable`, `scInput` or `scPagination` beside it. The checkbox parts are the exception: they go on an `scCheckbox`. `scDataTableProvider` holds the table once, for the parts that need it. The icons stay in your template.

The parts are **typed structurally**: each one only declares the few methods it calls, so this library has no dependency on TanStack and doesn't pin its version. Pass TanStack's own `table`, `column` and `row` objects.

## Installation

```bash
npm install @semantic-components/ui @tanstack/angular-table
```

```typescript
import { ScDataTable, ScDataTableBody, ScDataTableCell, ScDataTableColumnVisibility, ScDataTableContainer, ScDataTableGlobalFilter, ScDataTableHeader, ScDataTableHeaderCell, ScDataTablePagination, ScDataTableProvider, ScDataTableRow, ScDataTableSelectAll, ScDataTableSelectRow, ScDataTableSortButton } from '@semantic-components/ui/data-table';
```

## Usage

### 1. The table (TanStack)

Register the features you use (TanStack only exposes registered features), then build the table with `injectTable`:

```typescript
import { columnFilteringFeature, createColumnHelper, createFilteredRowModel, createPaginatedRowModel, createSortedRowModel, globalFilteringFeature, injectTable, rowPaginationFeature, rowSelectionFeature, rowSortingFeature, sortFn_alphanumeric, sortFn_text, tableFeatures } from '@tanstack/angular-table';

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
});

const columnHelper = createColumnHelper<typeof features, User>();
const columns = columnHelper.columns([columnHelper.display({ id: 'select', enableSorting: false, enableHiding: false }), columnHelper.accessor('name', { header: 'Name' }), columnHelper.accessor('email', { header: 'Email' })]);

export class UsersTable {
  readonly table = injectTable(() => ({
    features,
    columns,
    data: this.users(),
    getRowId: (user) => String(user.id),
  }));
}
```

### 2. The markup (these parts)

```html
<div scDataTableProvider [table]="table">
  <input scDataTableGlobalFilter aria-label="Search users" placeholder="Search…" />

  <table scDataTable>
    <thead scDataTableHeader>
      @for (headerGroup of table.getHeaderGroups(); track headerGroup.id) {
      <tr scDataTableRow>
        @for (header of headerGroup.headers; track header.id) {
        <th scDataTableHeaderCell [column]="header.column">
          @if (header.column.id === 'select') {
          <input type="checkbox" scCheckbox scDataTableSelectAll aria-label="Select all rows" />
          <span class="sr-only">Select</span>
          } @else {
          <button scDataTableSortButton #sort="scDataTableSortButton" [column]="header.column">
            {{ header.column.columnDef.header }} @switch (sort.direction()) { @case ('asc') {
            <svg siArrowUpIcon></svg>
            } @case ('desc') {
            <svg siArrowDownIcon></svg>
            } @default {
            <svg siChevronsUpDownIcon></svg>
            } }
          </button>
          }
        </th>
        }
      </tr>
      }
    </thead>
    <tbody scDataTableBody>
      @for (row of table.getRowModel().rows; track row.id) {
      <tr scDataTableRow [row]="row">
        @for (cell of row.getVisibleCells(); track cell.id) {
        <td scDataTableCell [column]="cell.column">
          @if (cell.column.id === 'select') {
          <input type="checkbox" scCheckbox scDataTableSelectRow [row]="row" [attr.aria-label]="'Select ' + row.original.name" />
          } @else { {{ cell.getValue() }} }
        </td>
        }
      </tr>
      }
    </tbody>
  </table>

  <nav scDataTablePagination #pagination="scPagination">
    <p scPaginationStatus>Page {{ pagination.currentPage() }} of {{ pagination.totalPages() }}</p>
    <!-- scPaginationList / scPaginationPrevious / scPaginationNext… as usual;
       rows per page: a Select calling pagination.changePageSize($event) -->
  </nav>
</div>
```

### Column visibility

Use `scDataTableColumnVisibility` checkboxes in a `scPopover` (it positions itself, flips when there's no room, and handles Escape and outside clicks):

```html
<div scPopoverProvider alignment="end">
  <button scButton variant="outline" scPopoverTrigger>
    <svg siColumns3Icon></svg>
    Columns
  </button>
  <ng-template scPopoverPortal>
    <div scPopover aria-label="Toggle columns">
      @for (column of hideableColumns(); track column.id) {
      <label scField orientation="horizontal">
        <input type="checkbox" scCheckbox scDataTableColumnVisibility [column]="column" />
        {{ columnLabel(column) }}
      </label>
      }
    </div>
  </ng-template>
</div>
```

```typescript
readonly hideableColumns = computed(() => this.table.getAllLeafColumns().filter((column) => column.getCanHide()));
readonly columnLabel = dataTableColumnLabel;
```

Set `enableHiding: false` on columns that shouldn't be listed (selection, actions).

## Parts

| Part                                                                                                                     | Selector                                                                                                                                                           | Input                                      | Does                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ScDataTableProvider`                                                                                                    | `div[scDataTableProvider]`                                                                                                                                         | `table`                                    | Holds TanStack's table for the parts around it and in it: the filter, select all, the pagination, a tree grid                                                                                                                                                                                                                                                                                              |
| `ScDataTableContainer`, `ScDataTable`, `ScDataTableHeader`, `ScDataTableBody`, `ScDataTableFooter`, `ScDataTableCaption` | `div[scDataTableContainer]`, `table[scDataTable]`, `thead[scDataTableHeader]`, `tbody[scDataTableBody]`, `tfoot[scDataTableFooter]`, `caption[scDataTableCaption]` |                                            | The box (it scrolls sideways), the table and its sections, in the Table's look                                                                                                                                                                                                                                                                                                                             |
| `ScDataTableHeaderCell`                                                                                                  | `th[scDataTableHeaderCell]`                                                                                                                                        | `column`                                   | In the Table's look; `aria-sort` on sortable columns; sticky when pinned (`data-pinned="start\|end"`, offsets with column sizing)                                                                                                                                                                                                                                                                          |
| `ScDataTableCell`                                                                                                        | `td[scDataTableCell]`                                                                                                                                              | `column`                                   | In the Table's look; sticky when its column is pinned                                                                                                                                                                                                                                                                                                                                                      |
| `ScDataTableRow`                                                                                                         | `tr[scDataTableRow]`                                                                                                                                               | `row`                                      | In the Table's look; `data-state="selected"` while selected                                                                                                                                                                                                                                                                                                                                                |
| `ScDataTableSortButton`                                                                                                  | `button[scDataTableSortButton]`                                                                                                                                    | `column`                                   | The style's button (ghost, sm); click sorts, Shift+click multi-sorts; `direction()` for your icons (`exportAs`)                                                                                                                                                                                                                                                                                            |
| `ScDataTableSelectAll`                                                                                                   | `input[type=checkbox][scDataTableSelectAll]`                                                                                                                       | `mode`                                     | Checked / indeterminate from the selection; `mode="page"` (default) or `"all"`; named "Select all rows"                                                                                                                                                                                                                                                                                                    |
| `ScDataTableSelectRow`                                                                                                   | `input[type=checkbox][scDataTableSelectRow]`                                                                                                                       | `row`                                      | Row selection; disabled when the row can't be selected. The select checkboxes stand alone in their cells, named by `aria-label` (no field around them: a label with no text is an empty form label); the select column's header has words out of sight beside its checkbox (`<span class="sr-only">Select</span>`, as the actions column's "Actions"): a header cell with no text is an empty table header |
| `ScDataTableGlobalFilter`                                                                                                | `input[scDataTableGlobalFilter]`                                                                                                                                   |                                            | Global filter as you type (`type="search"`)                                                                                                                                                                                                                                                                                                                                                                |
| `ScDataTableColumnFilter`                                                                                                | `input[scDataTableColumnFilter]`                                                                                                                                   | `column`                                   | Column filter as you type (empty clears it)                                                                                                                                                                                                                                                                                                                                                                |
| `ScDataTablePagination`                                                                                                  | `nav[scDataTablePagination]`, `div[scDataTablePagination]`                                                                                                         | `siblings`, `boundaries`                   | The Pagination (`exportAs` `scPagination`), its page, size and row count from the table, its changes back                                                                                                                                                                                                                                                                                                  |
| `ScDataTableColumnVisibility`                                                                                            | `input[type=checkbox][scDataTableColumnVisibility]`                                                                                                                | `column`                                   | Shows/hides its column                                                                                                                                                                                                                                                                                                                                                                                     |
| `ScDataTableTreeGrid`                                                                                                    | `table[scDataTableTreeGrid]`                                                                                                                                       | `cellNavigation`                           | A tree table, in the Table's look (below): `role="treegrid"`, one tab stop, the keyboard                                                                                                                                                                                                                                                                                                                   |
| `ScDataTableTreeCell`                                                                                                    | `div[scDataTableTreeCell]`                                                                                                                                         | `row`                                      | The first cell's content, indented by the row's depth                                                                                                                                                                                                                                                                                                                                                      |
| `ScDataTableExpand`                                                                                                      | `button[scDataTableExpand]`                                                                                                                                        | `row`, `variant` (ghost), `size` (icon-xs) | Opens/closes the row's children; your chevron (pointing to the end) and its name inside                                                                                                                                                                                                                                                                                                                    |
| `ScDataTableExpandAll`                                                                                                   | `button[scDataTableExpandAll]`                                                                                                                                     | `variant` (outline), `size` (sm)           | Opens every row, or closes them all; `aria-expanded`                                                                                                                                                                                                                                                                                                                                                       |

The checkbox parts go on an `scCheckbox`: they drive its `checked` / `indeterminate`. The filters are inputs in the Input's look. A row's checkbox is half-ticked while only some of its sub-rows are selected.

## Tree table

Rows that open on their children — folders and files, tasks and subtasks. TanStack's expanding feature builds the tree; these parts show it.

```typescript
const features = tableFeatures({
  rowExpandingFeature,
  expandedRowModel: createExpandedRowModel(),
});

readonly table = injectTable(() => ({
  features,
  columns,
  data: FILES,
  getSubRows: (file) => file.children,
}));
```

```html
<div scDataTableProvider [table]="table">
  <table scDataTableTreeGrid aria-label="Files">
    … @for (row of table.getRowModel().rows; track row.id) {
    <tr scDataTableRow [row]="row">
      <td scDataTableCell>
        <div scDataTableTreeCell [row]="row">
          <button scDataTableExpand [row]="row">
            <svg siChevronRightIcon></svg>
            <span class="sr-only">Open {{ row.original.name }}</span>
          </button>
          {{ row.original.name }}
        </div>
      </td>
      …
    </tr>
    }
  </table>
</div>
```

- **Keyboard** (WAI-ARIA treegrid): the rows are one tab stop. ↑/↓ move between them; → opens a row, or goes into it once open; ← closes it, or goes up to its parent (both mirrored in right-to-left); Home and End go to the first and last rows; Enter opens or closes; Space selects (with `rowSelectionFeature`).
- **Cell by cell** (`cellNavigation`, off by default): for rows with something to do in their cells. → on an open row, or on one without children, goes to its first cell, then along the row; ← comes back, then out to the row. ↑/↓ keep the column, Home and End go to the row's ends. Enter (or F2) goes to the cell's button or link, Escape comes back; on a cell without one, Enter opens or closes the row. Give those buttons `tabindex="-1"`: the arrows reach them, and the table stays one tab stop.
- **Children loaded as a row opens:** `getRowCanExpand` says a row opens before its children are known; `onExpandedChange` is where to ask for them, then put them in `data` with `autoResetExpanded: false` (else TanStack closes every row when the data changes). Meanwhile, `aria-busy` on the row and your words in a `role="status"`.
- **Screen readers:** each row says its level, its place among its siblings (`aria-posinset` / `aria-setsize`), whether it is open, and — when rows can be selected — whether it is. In the tree grid the expand buttons and row checkboxes are out of the tab order (the row is the control), and the buttons hidden.
- **Selection:** selecting a row selects its sub-rows (TanStack). Count them with `getSelectedRowModel().flatRows`.
- **Filtering:** `filterFromLeafRows: true` keeps the folders of a match; open them as the filter changes (`table.toggleAllRowsExpanded(true)`).
- **Several pages:** `paginateExpandedRows` (TanStack) decides whether open rows count toward a page.

### Structural types

Exported for your own wrappers: `ScDataTableCellColumn`, `ScDataTableSortableColumn`, `ScDataTableFilterableColumn`, `ScDataTableHideableColumn`, `ScDataTableSelectableRow`, `ScDataTableSelectAllTable`, `ScDataTableGlobalFilterTable`, `ScDataTablePaginationTable`, plus `dataTableColumnLabel(column)` and `dataTablePinnedClasses`.

## Notes

- **Selection:** `getIsSomePageRowsSelected()` is also true when all rows are selected; `scDataTableSelectAll` already shows indeterminate only for a partial selection.
- **Pinning:** positions are logical — `'start' | 'end'` — so sticky columns follow the writing direction (RTL-safe). Register `columnSizingFeature` for correct offsets when several columns are pinned to one side.
- **Server-rendered apps:** interactions before hydration finishes are reset, as for any hydrated control.

## Accessibility

- Sortable headers are real buttons inside `<th aria-sort>`.
- Name the selection checkboxes ("Select all rows" by default; give rows `aria-label`s like "Select Jane"), column filters, the global filter and icon-only buttons.
- Put column checkboxes in a named `scPopover` (e.g. "Toggle columns"); the popover handles `aria-expanded`, Escape and focus return.
- Announce paging with an `aria-live="polite"` "Page X of Y".
