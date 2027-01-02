import { cva, type VariantProps } from 'class-variance-authority';

/**
 * Base styles ported from shadcn/ui apps/v4/registry/new-york-v4/ui/input.tsx.
 * Changes: focus uses the primary token; height/padding/text moved into `size`
 * (md = shadcn's original h-9 px-3, heights match Button sm/md/lg).
 * Disabled: grey muted background + muted text instead of opacity-50, and no
 * pointer-events-none (it would hide the not-allowed cursor).
 */
export const inputVariants = cva(
  'w-full min-w-0 rounded-sm border border-input bg-transparent py-1 shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground file:inline-flex file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground dark:bg-input/30 dark:disabled:bg-muted focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
  {
    variants: {
      size: {
        sm: 'h-8 px-2.5 text-base file:h-6 md:text-sm',
        md: 'h-9 px-3 text-base file:h-7 md:text-sm',
        lg: 'h-10 px-4 text-base file:h-8',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

export type InputVariants = VariantProps<typeof inputVariants>;
export type InputSize = NonNullable<InputVariants['size']>;
