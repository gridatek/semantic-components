import {
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { SC_TOAST_CONTEXT } from './toast-context';
import {
  SC_TOAST_LAYOUT,
  SC_TOAST_PEEK,
  SC_TOAST_SHRINK,
} from './toast-layout';

/**
 * A toast, the root of your `scToastTemplate`: the style's look, its type (`data-type`) and its
 * place in the stack. It slides in when shown and out when closed, and
 * goes when swiped sideways.
 */
@Component({
  selector: 'div[scToast]',
  template: ` <ng-content /> `,
  host: {
    'data-slot': 'toast',
    tabindex: '0',
    '[attr.role]': "urgent() ? 'alertdialog' : 'dialog'",
    'aria-modal': 'false',
    '[attr.aria-labelledby]':
      'labelledByInput() || (layout.titleId() ?? layout.descriptionId())',
    '[attr.aria-describedby]':
      'layout.titleId() ? layout.descriptionId() : null',
    // Said by the stack's alert: not again by the region it is in.
    '[attr.aria-live]': "urgent() ? 'off' : null",
    '[attr.data-type]': 'type()',
    '[attr.data-front]': 'layout.index() === 0',
    '[attr.data-expanded]': 'layout.expanded()',
    '[attr.data-hidden]': 'hidden() || null',
    '[attr.inert]': 'hidden() || null',
    '[style.transform]': 'transform()',
    '[style.height.px]': 'stackedHeight()',
    '[class]': 'class()',
    'animate.enter': 'animate-in',
    'animate.leave': 'animate-out',
    '(keydown.escape)': 'onEscape($event)',
    '(touchstart)': 'onTouchStart($event)',
    '(touchmove)': 'onTouchMove($event)',
    '(touchend)': 'onTouchEnd($event)',
  },
  encapsulation: ViewEncapsulation.None,
})
export class ScToast {
  private readonly context = inject(SC_TOAST_CONTEXT);
  private readonly layout = inject(SC_TOAST_LAYOUT);
  private readonly styles = injectStyle().toast;

  readonly classInput = input<string>('', { alias: 'class' });
  readonly labelledByInput = input('', { alias: 'aria-labelledby' });

  private readonly type = computed(() => this.context.toast().type);

  private readonly urgent = computed(
    () => this.context.toast().priority === 'high',
  );

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly swipeThreshold = 100;
  private swipeStartX = 0;

  /** Behind the front one, stacked: its height is the front one's. */
  private readonly behind = computed(
    () => !this.layout.expanded() && this.layout.index() > 0,
  );

  /** Past the toaster's `visibleToasts`: not shown, and out of reach (inert). */
  private readonly hidden = computed(
    () => this.layout.index() >= this.layout.visible,
  );

  private readonly stackedHeight = computed(() =>
    this.behind() ? this.layout.frontHeight() : null,
  );

  private readonly transform = computed(() => {
    const direction = this.layout.fromBottom ? -1 : 1;
    const index = this.layout.index();
    if (this.layout.expanded()) {
      return `translateY(${direction * this.layout.offset()}px)`;
    }
    if (!index) return null;
    const visible = Math.min(index, this.layout.visible - 1);
    return `translateY(${direction * visible * SC_TOAST_PEEK}px) scale(${1 - visible * SC_TOAST_SHRINK})`;
  });

  private readonly class = computed(() =>
    cn(
      'pointer-events-auto flex items-center gap-3 overflow-hidden',
      this.styles.toast,
      'outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
      this.layout.anchored
        ? 'w-max max-w-xs px-3 py-2 duration-100 fade-in-0 fade-out-0 zoom-in-95 zoom-out-95'
        : this.stackedClass,
      this.classInput(),
    ),
  );

  /** In a stack: at its edge, over those behind it. */
  private readonly stackedClass = cn(
    'absolute inset-x-0 p-4',
    'transition-[transform,height,opacity,translate] duration-300 ease-out',
    this.layout.fromBottom ? 'bottom-0 origin-top' : 'top-0 origin-bottom',
    // Behind the front one, stacked: only its edge shows.
    '*:transition-opacity data-[front=false]:data-[expanded=false]:*:opacity-0',
    'data-hidden:pointer-events-none data-hidden:opacity-0',
    // In from its edge, and back out to it — or on the way it was swiped
    // (read by the enter / leave animations).
    'fade-out',
    this.layout.fromBottom
      ? 'slide-in-from-bottom-full not-data-swipe:slide-out-to-bottom-full'
      : 'slide-in-from-top-full not-data-swipe:slide-out-to-top-full',
    'data-[swipe=left]:slide-out-to-left-full data-[swipe=right]:slide-out-to-right-full',
  );

  constructor() {
    if (this.layout.anchored || typeof ResizeObserver === 'undefined') return;
    // Its height, as it is spread out, places the toasts behind it.
    const observer = new ResizeObserver(() => {
      if (!this.behind()) this.layout.measure(this.element.offsetHeight);
    });
    observer.observe(this.element);
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }

  /** Focused, or a part of it: Escape closes it, not the stack's focus. */
  private onEscape(event: Event): void {
    event.stopPropagation();
    this.context.close();
  }

  private onTouchStart(event: TouchEvent): void {
    if (this.layout.anchored) return;
    this.swipeStartX = event.touches[0].clientX;
    this.element.style.transition = 'none';
  }

  private onTouchMove(event: TouchEvent): void {
    if (this.layout.anchored) return;
    const deltaX = event.touches[0].clientX - this.swipeStartX;
    this.element.style.translate = `${deltaX}px 0`;
    this.element.style.opacity = String(
      Math.max(0, 1 - Math.abs(deltaX) / this.swipeThreshold),
    );
  }

  private onTouchEnd(event: TouchEvent): void {
    if (this.layout.anchored) return;
    const deltaX = event.changedTouches[0].clientX - this.swipeStartX;
    if (Math.abs(deltaX) >= this.swipeThreshold) {
      // It leaves the way it was thrown.
      this.element.dataset['swipe'] = deltaX < 0 ? 'left' : 'right';
      this.element.style.transition = '';
      this.context.close();
      return;
    }
    // Not far enough: back in place.
    this.element.style.transition = '';
    this.element.style.translate = '';
    this.element.style.opacity = '';
  }
}
