import { computed, Directive, input } from '@angular/core';

/**
 * Typography variants, copied from shadcn/ui's typography examples
 * (apps/v4/registry/new-york-v4/examples/typography-*.tsx).
 */
const TYPO_CLASSES = {
  h1: 'scroll-m-20 text-4xl font-extrabold tracking-tight text-balance',
  h2: 'scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0',
  h3: 'scroll-m-20 text-2xl font-semibold tracking-tight',
  h4: 'scroll-m-20 text-xl font-semibold tracking-tight',
  p: 'leading-7 [&:not(:first-child)]:mt-6',
  blockquote: 'mt-6 border-l-2 pl-6 italic',
  list: 'my-6 ml-6 list-disc [&>li]:mt-2',
  code: 'relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold',
  lead: 'text-xl text-muted-foreground',
  large: 'text-lg font-semibold',
  small: 'text-sm leading-none font-medium',
  muted: 'text-sm text-muted-foreground',
} as const;

export type TypoVariant = keyof typeof TYPO_CLASSES;

/**
 * Put it on the semantic element you want:
 *   <h1 appTypo="h1">Title</h1>
 *   <p appTypo="muted">Helper text</p>
 */
@Directive({
  selector: '[appTypo]',
  host: { '[class]': 'classes()' },
})
export class Typo {
  readonly appTypo = input.required<TypoVariant>();

  protected readonly classes = computed(() => TYPO_CLASSES[this.appTypo()]);
}
