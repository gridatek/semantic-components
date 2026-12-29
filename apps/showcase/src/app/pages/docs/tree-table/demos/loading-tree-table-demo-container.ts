import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { LoadingTreeTableDemo } from './loading-tree-table-demo';

@Component({
  selector: 'app-loading-tree-table-demo-container',
  imports: [DemoContainer, LoadingTreeTableDemo],
  template: `
    <app-demo-container
      title="Loaded as a row opens"
      demoUrl="/demos/tree-table/loading-tree-table-demo"
      [code]="code"
    >
      <app-loading-tree-table-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class LoadingTreeTableDemoContainer {
  private readonly code = `import {
  type ExpandedState,
  type Updater,
  createColumnHelper,
  createExpandedRowModel,
  injectTable,
  rowExpandingFeature,
  tableFeatures,
} from '@tanstack/angular-table';
import {
  Component,
  DestroyRef,
  ViewEncapsulation,
  inject,
  signal,
} from '@angular/core';
import { ScFrame } from '@semantic-components/ui';
import {
  ScDataTableBody,
  ScDataTableCell,
  ScDataTableContainer,
  ScDataTableExpand,
  ScDataTableHeader,
  ScDataTableHeaderCell,
  ScDataTableProvider,
  ScDataTableRow,
  ScDataTableTreeCell,
  ScDataTableTreeGrid,
} from '@semantic-components/ui/data-table';
import {
  SiChevronRightIcon,
  SiFileIcon,
  SiFolderIcon,
  SiLoaderCircleIcon,
} from '@semantic-icons/lucide-icons';

interface FileNode {
  path: string;
  name: string;
  size: string;
  folder?: boolean;
  /** Undefined until its folder is opened. */
  children?: FileNode[];
}

/** Register the TanStack features the table uses: here, rows that open. */
const features = tableFeatures({
  rowExpandingFeature,
  expandedRowModel: createExpandedRowModel(),
});

const columnHelper = createColumnHelper<typeof features, FileNode>();

const columns = columnHelper.columns([
  columnHelper.accessor('name', { header: 'Name' }),
  columnHelper.accessor('size', { header: 'Size' }),
]);

/** What the server has in each folder. */
const SERVER: Record<string, FileNode[]> = {
  '': [
    { path: 'src', name: 'src', size: '—', folder: true },
    { path: 'public', name: 'public', size: '—', folder: true },
    { path: 'package.json', name: 'package.json', size: '2 KB' },
  ],
  src: [
    { path: 'src/app', name: 'app', size: '—', folder: true },
    { path: 'src/main.ts', name: 'main.ts', size: '1 KB' },
  ],
  'src/app': [{ path: 'src/app/app.ts', name: 'app.ts', size: '2 KB' }],
  public: [{ path: 'public/logo.svg', name: 'logo.svg', size: '3 KB' }],
};

/** The tree with a folder's children put in it. */
function withChildren(
  files: FileNode[],
  path: string,
  children: FileNode[],
): FileNode[] {
  return files.map((file) =>
    file.path === path
      ? { ...file, children }
      : path.startsWith(file.path + '/') && file.children
        ? { ...file, children: withChildren(file.children, path, children) }
        : file,
  );
}

/** A folder's children are asked for the first time it opens. */

@Component({
  selector: 'app-loading-tree-table-demo',
  imports: [
    ScDataTableContainer,
    ScFrame,
    ScDataTableProvider,
    ScDataTableExpand,
    ScDataTableRow,
    ScDataTableTreeCell,
    ScDataTableTreeGrid,
    SiChevronRightIcon,
    SiFileIcon,
    SiFolderIcon,
    SiLoaderCircleIcon,
    ScDataTableHeader,
    ScDataTableBody,
    ScDataTableHeaderCell,
    ScDataTableCell,
  ],
  template: \`
    <div scDataTableProvider [table]="table" class="flex flex-col gap-4">
      <div scDataTableContainer scFrame>
        <table scDataTableTreeGrid aria-label="Files">
          <thead scDataTableHeader>
            <tr scDataTableRow>
              <th scDataTableHeaderCell>Name</th>
              <th scDataTableHeaderCell>Size</th>
            </tr>
          </thead>
          <tbody scDataTableBody>
            @for (row of table.getRowModel().rows; track row.id) {
              <tr
                scDataTableRow
                [row]="row"
                [attr.aria-busy]="loading().has(row.id) || null"
              >
                <td scDataTableCell>
                  <div scDataTableTreeCell [row]="row">
                    <button scDataTableExpand [row]="row">
                      <svg siChevronRightIcon></svg>
                      <span class="sr-only">Open {{ row.original.name }}</span>
                    </button>
                    @if (loading().has(row.id)) {
                      <svg
                        siLoaderCircleIcon
                        class="motion-safe:animate-spin"
                      ></svg>
                    } @else if (row.original.folder) {
                      <svg siFolderIcon></svg>
                    } @else {
                      <svg siFileIcon></svg>
                    }
                    <span class="truncate">{{ row.original.name }}</span>
                  </div>
                </td>
                <td scDataTableCell>{{ row.original.size }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <p class="sr-only" role="status">{{ status() }}</p>
    </div>
  \`,
  host: { class: 'block w-full max-w-2xl' },
  encapsulation: ViewEncapsulation.None,
})
export class LoadingTreeTableDemo {
  private readonly files = signal(SERVER['']);
  private readonly expanded = signal<ExpandedState>({});
  /** The folders being loaded. */
  private readonly loading = signal<ReadonlySet<string>>(new Set());
  private readonly status = signal('');
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();

  private readonly table = injectTable(() => ({
    features,
    columns,
    data: this.files(),
    getRowId: (file) => file.path,
    getSubRows: (file) => file.children,
    // A folder opens before its children are known.
    getRowCanExpand: (row) => !!row.original.folder,
    state: { expanded: this.expanded() },
    onExpandedChange: (updater) => this.open(updater),
    // New data, the same tree: what is open stays open.
    autoResetExpanded: false,
  }));

  constructor() {
    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
  }

  private open(updater: Updater<ExpandedState>): void {
    this.expanded.update((expanded) =>
      typeof updater === 'function' ? updater(expanded) : updater,
    );
    for (const { id, original } of this.table.getRowModel().rows) {
      const asked = original.children || this.loading().has(id);
      if (original.folder && !asked && this.isOpen(id)) this.load(original);
    }
  }

  private isOpen(id: string): boolean {
    const expanded = this.expanded();
    return expanded === true || !!expanded[id];
  }

  /** Your request: here, the answer comes after a while. */
  private load({ path, name }: FileNode): void {
    this.loading.update((loading) => new Set(loading).add(path));
    this.status.set(\`Loading \${name}\`);
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      const children = SERVER[path];
      this.files.update((files) => withChildren(files, path, children));
      this.loading.update(
        (loading) => new Set([...loading].filter((id) => id !== path)),
      );
      this.status.set(\`\${name}: \${children.length} loaded\`);
    }, 800);
    this.timers.add(timer);
  }
}`;
}
