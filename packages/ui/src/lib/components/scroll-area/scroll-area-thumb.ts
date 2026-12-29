import { Directive, computed, inject, input } from '@angular/core';
import { cn } from 'cn';
import { injectStyle } from '../../config/style';
import { ScScrollAreaScrollbar } from './scroll-area-scrollbar';
import { ScScrollAreaState } from './scroll-area-state';

/**
 * The scrollbar's thumb, in the style's look: as long as the share of the
 * content in view, where the scroll is. Dragged, it scrolls.
 * As Base UI's ScrollArea.Thumb.
 */
@Directive({
  selector: 'div[scScrollAreaThumb]',
  host: {
    '[attr.data-orientation]': 'bar.orientation()',
    '[attr.data-scrolling]': 'area.scrolling() ? "" : null',
    '[style.height.px]': 'vertical() ? length() : null',
    '[style.width.px]': 'vertical() ? null : length()',
    '[style.transform]': 'transform()',
    '[class]': 'class()',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'onPointerUp($event)',
    '(pointercancel)': 'onPointerUp($event)',
  },
})
export class ScScrollAreaThumb {
  private readonly styles = injectStyle().scrollArea;
  private readonly area = inject(ScScrollAreaState);
  private readonly bar = inject(ScScrollAreaScrollbar);
  private readonly length = this.bar.ɵthumbLength;
  readonly classInput = input<string>('', { alias: 'class' });

  private readonly vertical = computed(
    () => this.bar.orientation() === 'vertical',
  );
  /** Where the pointer took it, from the thumb's start (px). */
  private grip: number | null = null;

  private readonly transform = computed(() => {
    const offset = this.bar.ɵthumbOffset();
    if (this.vertical()) return `translate3d(0, ${offset}px, 0)`;
    // A right-to-left bar starts at the right: the thumb moves left.
    return `translate3d(${this.area.isRtl() ? -offset : offset}px, 0, 0)`;
  });

  private readonly class = computed(() =>
    cn(this.styles.thumb, this.classInput()),
  );

  private onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.grip = this.bar.ɵpointerOffset(event) - this.bar.ɵthumbOffset();
  }

  private onPointerMove(event: PointerEvent): void {
    if (this.grip === null) return;
    this.bar.ɵscrollToThumb(this.bar.ɵpointerOffset(event) - this.grip);
  }

  private onPointerUp(event: PointerEvent): void {
    if (this.grip === null) return;
    this.grip = null;
    (event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
  }
}
