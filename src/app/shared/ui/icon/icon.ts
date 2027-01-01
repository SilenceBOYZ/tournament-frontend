import { computed, Directive, input } from '@angular/core';

export type IconSize = 'sm' | 'md' | 'lg';

/** Tailwind class per size — CSS wins over the svg's width/height attributes. */
const SIZE_CLASSES: Record<IconSize, string> = {
  sm: 'size-4',
  md: 'size-5',
  lg: 'size-6',
};

/**
 * Sizes a Lucide icon: sm 16px · md 20px · lg 24px.
 *
 *   <svg lucideTrophy appIcon="lg"></svg>
 *   <svg lucidePlus appIcon></svg>        (empty = md)
 *
 * The size is the attribute value, not a `size` input, because Lucide's icon
 * component already has a numeric `size` input on the same <svg>.
 */
@Directive({
  selector: 'svg[appIcon]',
  host: { '[class]': 'classes()' },
})
export class Icon {
  readonly size = input<IconSize, IconSize | ''>('md', {
    alias: 'appIcon',
    transform: (value) => value || 'md',
  });

  protected readonly classes = computed(() => SIZE_CLASSES[this.size()]);
}
