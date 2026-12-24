# Marquee

Your content written once and repeated to fill, at a speed in pixels a second, in four directions; it waits under the pointer and with focus, pauses on a button, and stands still for reduced motion.

## Architecture

```
[scMarquee] (aria-label · direction: start | end | left | right | up | down · speed — px/s · gap — px · paused — two-way · fade · decorative)
├── <ng-template scMarqueeContent> — your content, written once
└── button[scMarqueePause]          — pause / play, beside the content (not there for reduced motion: nothing moves)
```

## Usage

```html
<section scMarquee #logos="scMarquee" aria-label="Our users" fade [gap]="48">
  <ng-template scMarqueeContent>
    @for (brand of brands; track brand) {
    <a [href]="brand.url">{{ brand.name }}</a>
    }
  </ng-template>
  <button scMarqueePause>
    @if (logos.paused()) {
    <svg siPlayIcon></svg><span class="sr-only">Play</span>
    } @else {
    <svg siPauseIcon></svg><span class="sr-only">Pause</span>
    }
  </button>
</section>
```

A vertical marquee needs a height (`class="h-80"`).

`direction` is logical: `start` (the default) moves toward the reading start — to the left, and to the right in a right-to-left page, as Arabic tickers run; `end` the other way. Nothing to change for right to left. `left` and `right` are fixed: the same way whatever the page (start and end are turned into them, once).

## How it moves

- The template is repeated as often as it takes to fill what shows, and once more — the loop is seamless. The copies are `inert` and `aria-hidden`: screen readers and Tab meet your content once.
- `speed` is in pixels a second: the duration follows the content's size, so short and long content move at the same pace.
- It moves with the Web Animations API — no stylesheet — and pauses where it is.

## When it waits

- Under the pointer, and with focus in the content (Tab into a link): it waits, and goes on after.
- `paused` (two-way), with `scMarqueePause`: the way to stop it (WCAG 2.2.2). Focus on the button does not hold it.
- `prefers-reduced-motion`: it does not move — one copy, a row (or column) to scroll, with the keyboard too; `data-still` on it.

## Accessibility

- Name it: `aria-label`, or `aria-labelledby` with the id of its heading. Still for reduced motion, its content not fitting, what scrolls is a tab stop with that name (`role="group"`): the arrow keys scroll it, the marquee shows the focus ring. In motion, or once all fits, it is no longer one.
- On a `section`, the name is the region's too. A `div` has no role, so no name of its own: only what scrolls takes it. Without a name, it warns in development.
- On a `div` with a role of yours, write the role as an attribute (`role="region"`), not a binding: it is read once, as the marquee is created. With `[attr.role]`, the region would have no name.
- Only decoration, such as the page's title again? `decorative`: screen readers and Tab pass its content, and still, it is cut, not a row to scroll. It needs no name, but still a pause button.
- Write the pause button's name from `paused()`.
- Links and buttons in the content stay usable: it waits for them.

## Not here

Dragging it by hand, a count of loops.
