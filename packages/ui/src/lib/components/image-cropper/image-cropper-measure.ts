import type { ScImageCropperSize } from './image-cropper-geometry';

/**
 * The room for an image placed in an element (`absolute`): its size inside
 * its borders, its padding included — in fractions of a pixel, where
 * `clientWidth` is rounded (a hairline beside the image).
 */
export function innerSize({
  target,
  contentRect,
}: ResizeObserverEntry): ScImageCropperSize {
  const { paddingLeft, paddingRight, paddingTop, paddingBottom } =
    getComputedStyle(target);
  return {
    width:
      contentRect.width + parseFloat(paddingLeft) + parseFloat(paddingRight),
    height:
      contentRect.height + parseFloat(paddingTop) + parseFloat(paddingBottom),
  };
}
