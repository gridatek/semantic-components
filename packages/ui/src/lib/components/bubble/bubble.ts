import { Directive, computed, input } from '@angular/core';
import { cva } from 'class-variance-authority';
import { cn } from 'cn';

export type ScBubbleVariant =
  | 'default'
  | 'secondary'
  | 'muted'
  | 'tinted'
  | 'outline'
  | 'ghost'
  | 'destructive';

// The same in every style (shadcn's bubbleVariants): the variants colour the
// content, so the bubble itself stays a transparent alignment wrapper.
const bubbleVariants = cva(
  'group/bubble relative flex w-fit max-w-[80%] min-w-0 flex-col gap-1 group-data-[align=end]/message:self-end data-[align=end]:self-end data-[variant=ghost]:max-w-full',
  {
    variants: {
      variant: {
        default:
          '*:data-[slot=bubble-body]:bg-primary *:data-[slot=bubble-body]:text-primary-foreground [&>[data-slot=bubble-body]:is(button,a):hover]:bg-primary/80',
        secondary:
          '*:data-[slot=bubble-body]:bg-secondary *:data-[slot=bubble-body]:text-secondary-foreground [&>[data-slot=bubble-body]:is(button,a):hover]:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]',
        muted:
          '*:data-[slot=bubble-body]:bg-muted [&>[data-slot=bubble-body]:is(button,a):hover]:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_5%)]',
        tinted:
          '*:data-[slot=bubble-body]:bg-[oklch(from_var(--primary)_0.93_calc(c*0.4)_h)] *:data-[slot=bubble-body]:text-foreground dark:*:data-[slot=bubble-body]:bg-[oklch(from_var(--primary)_0.3_calc(c*0.4)_h)] [&>[data-slot=bubble-body]:is(button,a):hover]:bg-[oklch(from_var(--primary)_0.88_calc(c*0.5)_h)] dark:[&>[data-slot=bubble-body]:is(button,a):hover]:bg-[oklch(from_var(--primary)_0.35_calc(c*0.5)_h)]',
        outline:
          '*:data-[slot=bubble-body]:border-border *:data-[slot=bubble-body]:bg-background [&>[data-slot=bubble-body]:is(button,a):hover]:bg-muted [&>[data-slot=bubble-body]:is(button,a):hover]:text-foreground dark:[&>[data-slot=bubble-body]:is(button,a):hover]:bg-input/30',
        ghost:
          'border-none *:data-[slot=bubble-body]:rounded-none *:data-[slot=bubble-body]:bg-transparent *:data-[slot=bubble-body]:p-0 [&>[data-slot=bubble-body]:is(button,a):hover]:bg-muted [&>[data-slot=bubble-body]:is(button,a):hover]:text-foreground dark:[&>[data-slot=bubble-body]:is(button,a):hover]:bg-muted/50',
        destructive:
          '*:data-[slot=bubble-body]:bg-destructive/10 *:data-[slot=bubble-body]:text-destructive dark:*:data-[slot=bubble-body]:bg-destructive/20 [&>[data-slot=bubble-body]:is(button,a):hover]:bg-destructive/20 dark:[&>[data-slot=bubble-body]:is(button,a):hover]:bg-destructive/30',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

/**
 * A message's surface, at the start or the end of the conversation; its
 * variant colours its content.
 */
@Directive({
  selector: 'div[scBubble]',
  host: {
    'data-slot': 'bubble',
    '[attr.data-align]': 'alignment()',
    '[attr.data-variant]': 'variant()',
    '[class]': 'class()',
  },
})
export class ScBubble {
  readonly classInput = input<string>('', { alias: 'class' });
  readonly alignment = input<'start' | 'end'>('start');
  readonly variant = input<ScBubbleVariant>('default');

  private readonly class = computed(() =>
    cn(bubbleVariants({ variant: this.variant() }), this.classInput()),
  );
}
