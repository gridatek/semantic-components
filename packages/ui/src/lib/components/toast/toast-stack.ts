import { Directionality } from '@angular/cdk/bidi';
import { type ConnectedPosition, OverlayModule } from '@angular/cdk/overlay';
import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  ElementRef,
  Injector,
  ViewEncapsulation,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
  viewChildren,
} from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import {
  buildOverlayPositionsWithFallback,
  physicalSide,
} from '../../utils/overlay-positions';
import { SC_TOAST_CONTEXT, type ScToastContext } from './toast-context';
import {
  SC_TOAST_ANCHOR_GAP,
  SC_TOAST_GAP,
  SC_TOAST_LAYOUT,
  SC_TOAST_PEEK,
  type ScToastLayout,
  toastGroup,
} from './toast-layout';
import type { ScToastData, ScToastPosition } from './toast-types';
import { ScToaster } from './toaster';

/** Where the stack sits; start and end follow the text's direction. */
const POSITION_ORDER: readonly ScToastPosition[] = [
  'top-start',
  'top-center',
  'top-end',
  'bottom-start',
  'bottom-center',
  'bottom-end',
];

const POSITIONS: Record<ScToastPosition, string> = {
  'top-start': 'top-0 start-0',
  'top-center': 'top-0 left-1/2 -translate-x-1/2',
  'top-end': 'top-0 end-0',
  'bottom-start': 'bottom-0 start-0',
  'bottom-center': 'bottom-0 left-1/2 -translate-x-1/2',
  'bottom-end': 'bottom-0 end-0',
};

/** A toast beside its element. */
interface ScAnchoredToast {
  readonly toast: ScToastData;
  readonly anchor: Element;
  readonly open: boolean;
  readonly positions: ConnectedPosition[];
  readonly injector: Injector | undefined;
}

/** Whether the focus is in it, and came from the keyboard. */
const keyboardFocus = (element: HTMLElement): boolean => {
  const focused = document.activeElement;
  return element.contains(focused) && !!focused?.matches(':focus-visible');
};

/** A value that keeps its last one once the toast is gone (while it leaves). */
function lasting<T>(value: () => T | undefined, initial: T) {
  return linkedSignal<T | undefined, T>({
    source: value,
    computation: (next, previous) => next ?? previous?.value ?? initial,
  });
}

/**
 * The toasts, in an overlay the toaster creates: a column for each position
 * that has some, each toast written by your `scToastTemplate` (its root a
 * `scToast`). Stacked, the newest in front; spread out while hovered or
 * focused, their timers paused. A toast with an `anchor` shows beside it
 * instead. One polite live region, so each new toast is announced, and an
 * alert for the urgent ones (`priority: 'high'`); F6 moves focus to it (the
 * toaster's `hotkey`).
 */
@Component({
  selector: 'div[scToastStack]',
  imports: [NgTemplateOutlet, OverlayModule],
  template: `
    @if (templateRef(); as templateRef) {
      <div
        aria-live="polite"
        aria-relevant="additions text"
        [attr.role]="label() ? 'region' : null"
        [attr.aria-label]="label()"
      >
        @for (column of columns(); track column.position) {
          <div [class]="columnClass(column.position)">
            <div
              #list
              tabindex="-1"
              data-slot="toast-list"
              [attr.data-expanded]="column.expanded"
              [class]="listClass"
              [style.height.px]="column.height"
              (pointerenter)="hold(column.position)"
              (pointerleave)="onPointerLeave(column.position, list)"
              (focusin)="onFocusIn(column.position, $event)"
              (focusout)="onFocusOut(column.position, list, $event)"
              (keydown.escape)="returnFocus()"
            >
              @for (toast of column.toasts; track toast.id) {
                <ng-container
                  [ngTemplateOutlet]="templateRef"
                  [ngTemplateOutletContext]="{ $implicit: toast }"
                  [ngTemplateOutletInjector]="injectors().get(toast.id)"
                />
              }
            </div>
          </div>
        }

        <!-- Beside their elements, in overlays: said from here. -->
        @for (entry of anchored(); track entry.toast.id) {
          @if (entry.open && entry.toast.priority === 'low') {
            <p class="sr-only">
              {{ entry.toast.title }} {{ entry.toast.description }}
            </p>
          }
        }
      </div>

      <!-- What can't wait: said at once. -->
      @for (toast of urgent(); track toast.id) {
        <p class="sr-only" role="alert">
          {{ toast.title }} {{ toast.description }}
        </p>
      }

      @for (entry of anchored(); track entry.toast.id) {
        <ng-template
          cdkConnectedOverlay
          [cdkConnectedOverlayOrigin]="entry.anchor"
          [cdkConnectedOverlayOpen]="entry.open"
          [cdkConnectedOverlayPositions]="entry.positions"
          cdkConnectedOverlayPush
          [cdkConnectedOverlayViewportMargin]="5"
          [cdkConnectedOverlayDisableClose]="true"
        >
          <div
            #box
            (pointerenter)="hold(entry.toast.id)"
            (pointerleave)="onPointerLeave(entry.toast.id, box)"
            (focusin)="onFocusIn(entry.toast.id, $event)"
            (focusout)="onFocusOut(entry.toast.id, box, $event)"
          >
            <ng-container
              [ngTemplateOutlet]="templateRef"
              [ngTemplateOutletContext]="{ $implicit: entry.toast }"
              [ngTemplateOutletInjector]="entry.injector"
            />
          </div>
        </ng-template>
      }
    }
  `,
  host: {
    '[class]': 'class()',
    '(document:keydown)': 'onHotkey($event)',
  },
  encapsulation: ViewEncapsulation.None,
})
export class ScToastStack {
  private readonly toaster = inject(ScToaster);
  private readonly injector = inject(Injector);
  private readonly styles = injectStyle().toast;
  private readonly direction = inject(Directionality);

  readonly classInput = input<string>('', { alias: 'class' });

  /** How a toast looks: your `scToastTemplate`. */
  private readonly template = computed(() => this.toaster.ɵtemplate());
  private readonly templateRef = computed(() => this.template()?.ɵtemplate);
  private readonly label = computed(() => this.template()?.label());

  private readonly lists = viewChildren<ElementRef<HTMLElement>>('list');
  /** Where focus was before it came here. */
  private previousFocus: HTMLElement | null = null;

  /** Each toast's height, spread out. */
  private readonly heights = signal<ReadonlyMap<string, number>>(new Map());

  /**
   * Each toast's injector, for its parts: its context and its place in the
   * stack. A toast keeps its injector while it is shown — a new one would
   * render it again.
   */
  private readonly injectors = linkedSignal<
    readonly ScToastData[],
    ReadonlyMap<string, Injector>
  >({
    source: () => this.toaster.toasts(),
    computation: (toasts, previous) =>
      new Map(
        toasts.map((toast) => [
          toast.id,
          previous?.value.get(toast.id) ?? this.injectorFor(toast),
        ]),
      ),
  });

  /** The positions that have toasts, each with its own (oldest first). */
  private readonly columns = computed(() => {
    const toasts = this.toaster.toasts().filter((toast) => !toast.anchor);
    const held = this.toaster.ɵheld();
    return POSITION_ORDER.map((position) => {
      const column = toasts.filter((toast) => toast.position === position);
      const expanded =
        this.toaster.ɵconfig.layout === 'list' || held.has(position);
      return {
        position,
        toasts: column,
        expanded,
        height: this.heightOf(column, expanded),
      };
    }).filter((column) => column.toasts.length);
  });

  private readonly urgent = computed(() =>
    this.toaster.toasts().filter((toast) => toast.priority === 'high'),
  );

  /**
   * The toasts beside an element. One that closed stays here, not open, until
   * the next change: its overlay plays its exit animation.
   */
  private readonly anchored = linkedSignal<
    readonly ScToastData[],
    readonly ScAnchoredToast[]
  >({
    source: () => this.toaster.toasts(),
    computation: (toasts, previous) => {
      const shown = toasts.flatMap((toast) =>
        toast.anchor ? [this.anchoredToast(toast, toast.anchor)] : [],
      );
      const ids = new Set(toasts.map((toast) => toast.id));
      const gone = (previous?.value ?? [])
        .filter((entry) => entry.open && !ids.has(entry.toast.id))
        .map((entry) => ({ ...entry, open: false }));
      return [...shown, ...gone];
    },
  });

  private readonly class = computed(() =>
    cn('pointer-events-none fixed inset-0 z-100', this.classInput()),
  );

  private readonly listClass = cn(
    'pointer-events-auto relative w-full outline-none transition-[height] duration-300',
    'focus-visible:ring-3 focus-visible:ring-ring/50',
    this.styles.list,
  );

  private anchoredToast(toast: ScToastData, anchor: Element): ScAnchoredToast {
    const direction = this.direction.value;
    return {
      toast,
      anchor,
      open: true,
      positions: buildOverlayPositionsWithFallback(
        physicalSide(toast.side ?? 'top', direction),
        'center',
        SC_TOAST_ANCHOR_GAP,
        direction,
      ),
      injector: untracked(() => this.injectors().get(toast.id)),
    };
  }

  private columnClass(position: ScToastPosition): string {
    return cn(
      // shadcn's: the screen's width on a phone, max-w-sm (and its p-4) above.
      'absolute flex w-full p-4 sm:max-w-104',
      // From its own edge, as far as the app says: clear of a bar there.
      position.startsWith('top')
        ? 'pt-(--sc-toast-offset,1rem)'
        : 'pb-(--sc-toast-offset,1rem)',
      POSITIONS[position],
    );
  }

  /** Hovered or focused, a group spreads out and its timers pause. */
  private hold(group: string): void {
    this.toaster.ɵhold(group);
  }

  private onPointerLeave(group: string, element: HTMLElement): void {
    if (!keyboardFocus(element)) this.toaster.ɵrelease(group);
  }

  /** From the keyboard only: a click focuses a toast too, and would hold it for good. */
  private onFocusIn(group: string, event: FocusEvent): void {
    const from = event.relatedTarget;
    if (
      from instanceof HTMLElement &&
      !from.closest('[data-slot=toast-list]')
    ) {
      this.previousFocus = from;
    }
    if (keyboardFocus(event.currentTarget as HTMLElement)) this.hold(group);
  }

  private onFocusOut(
    group: string,
    element: HTMLElement,
    event: FocusEvent,
  ): void {
    if (element.contains(event.relatedTarget as Node | null)) return;
    if (!element.matches(':hover')) this.toaster.ɵrelease(group);
  }

  /**
   * Closes a toast from its own parts. Where the keyboard was on it, focus
   * goes to the next one — or back where it was before.
   */
  private closeToast(id: string): void {
    const focused = document.activeElement;
    const toast = focused?.matches(':focus-visible')
      ? focused.closest<HTMLElement>('[data-slot=toast]')
      : null;
    this.toaster.close(id);
    if (!toast) return;

    // Not those out of reach, nor on their way out.
    const reachable = [
      ...(toast
        .closest('[data-slot=toast-list]')
        ?.querySelectorAll<HTMLElement>(
          '[data-slot=toast]:not([inert], .animate-out)',
        ) ?? []),
    ];
    const index = reachable.indexOf(toast);
    const next = reachable[index + 1] ?? reachable[index - 1];
    if (next) next.focus({ preventScroll: true });
    else this.returnFocus();
  }

  private onHotkey(event: KeyboardEvent): void {
    const keys = this.toaster.ɵconfig.hotkey;
    const list = this.lists()[0]?.nativeElement;
    if (!keys.length || !list) return;

    const pressed = keys.every(
      (key) =>
        event.code === key ||
        (event as unknown as Record<string, unknown>)[key] === true,
    );
    if (!pressed) return;

    event.preventDefault();
    list.focus({ preventScroll: true });
  }

  /** Back to where the focus came from. */
  private returnFocus(): void {
    const previous = this.previousFocus;
    this.previousFocus = null;
    if (previous?.isConnected) {
      previous.focus({ preventScroll: true });
    } else {
      (document.activeElement as HTMLElement | null)?.blur();
    }
  }

  private heightOf(column: readonly ScToastData[], expanded: boolean): number {
    const heights = this.heights();
    const front = heights.get(column[column.length - 1]?.id) ?? 0;
    if (!expanded) {
      return (
        front +
        Math.min(column.length - 1, this.toaster.ɵconfig.visibleToasts - 1) *
          SC_TOAST_PEEK
      );
    }
    // Spread out: the ones shown, the newest.
    return column
      .slice(-this.toaster.ɵconfig.visibleToasts)
      .reduce(
        (sum, toast, i) =>
          sum + (heights.get(toast.id) ?? 0) + (i ? SC_TOAST_GAP : 0),
        0,
      );
  }

  private injectorFor(initial: ScToastData): Injector {
    const id = initial.id;
    const position = initial.position;
    const group = toastGroup(initial);
    const column = computed(() =>
      this.toaster.toasts().filter((toast) => toastGroup(toast) === group),
    );
    /** Its place from the front: 0 for the newest. */
    const place = computed(() => {
      const list = column();
      const i = list.findIndex((toast) => toast.id === id);
      return i < 0 ? undefined : list.length - 1 - i;
    });

    const context: ScToastContext = {
      toast: lasting(
        () => this.toaster.toasts().find((toast) => toast.id === id),
        initial,
      ),
      close: () => this.closeToast(id),
    };

    const layout: ScToastLayout = {
      index: lasting(place, 0),
      expanded: computed(
        () =>
          !!initial.anchor ||
          this.toaster.ɵconfig.layout === 'list' ||
          this.toaster.ɵheld().has(position),
      ),
      visible: this.toaster.ɵconfig.visibleToasts,
      offset: lasting(() => {
        const list = column();
        const i = list.findIndex((toast) => toast.id === id);
        if (i < 0) return undefined;
        const heights = this.heights();
        return list
          .slice(i + 1)
          .reduce(
            (sum, toast) => sum + (heights.get(toast.id) ?? 0) + SC_TOAST_GAP,
            0,
          );
      }, 0),
      frontHeight: lasting(() => {
        const list = column();
        const front = list[list.length - 1];
        return front ? this.heights().get(front.id) : undefined;
      }, 0),
      fromBottom: position.startsWith('bottom'),
      anchored: !!initial.anchor,
      titleId: signal(null),
      descriptionId: signal(null),
      measure: (height) => {
        if (this.heights().get(id) === height) return;
        const shown = new Set(this.toaster.toasts().map((toast) => toast.id));
        this.heights.update(
          (heights) =>
            new Map([
              ...[...heights].filter(([key]) => shown.has(key)),
              [id, height],
            ]),
        );
      },
    };

    return Injector.create({
      parent: this.injector,
      providers: [
        { provide: SC_TOAST_CONTEXT, useValue: context },
        { provide: SC_TOAST_LAYOUT, useValue: layout },
      ],
    });
  }
}
