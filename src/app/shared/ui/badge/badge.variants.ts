import { cva, type VariantProps } from 'class-variance-authority';

/**
 * Ported 1:1 from shadcn/ui
 * apps/v4/registry/new-york-v4/ui/badge.tsx (badgeVariants).
 */
export const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground [a&]:hover:bg-primary/90',
        secondary: 'bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90',
        destructive:
          'bg-destructive text-white focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40 [a&]:hover:bg-destructive/90',
        outline:
          'border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground',
        ghost: '[a&]:hover:bg-accent [a&]:hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 [a&]:hover:underline',
        // FIBA additions (not in shadcn): pastel palette — badge only.
        success: 'bg-green-soft text-green-soft-foreground [a&]:hover:bg-green-soft/80',
        warning: 'bg-yellow-soft text-yellow-soft-foreground [a&]:hover:bg-yellow-soft/80',
        cyan: 'bg-cyan-soft text-cyan-soft-foreground [a&]:hover:bg-cyan-soft/80',
        blue: 'bg-blue-soft text-blue-soft-foreground [a&]:hover:bg-blue-soft/80',
        purple: 'bg-purple-soft text-purple-soft-foreground [a&]:hover:bg-purple-soft/80',
        pink: 'bg-pink-soft text-pink-soft-foreground [a&]:hover:bg-pink-soft/80',
        red: 'bg-red-soft text-red-soft-foreground [a&]:hover:bg-red-soft/80',
        orange: 'bg-orange-soft text-orange-soft-foreground [a&]:hover:bg-orange-soft/80',
        yellow: 'bg-yellow-soft text-yellow-soft-foreground [a&]:hover:bg-yellow-soft/80',
        green: 'bg-green-soft text-green-soft-foreground [a&]:hover:bg-green-soft/80',
      },
      size: {
        sm: 'px-1.5 py-0 text-[10px] [&>svg]:size-2.5',
        md: 'px-2 py-0.5 text-xs',
        lg: 'px-2.5 py-1 text-sm [&>svg]:size-3.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
);

export type BadgeVariants = VariantProps<typeof badgeVariants>;
export type BadgeVariant = NonNullable<BadgeVariants['variant']>;
export type BadgeSize = NonNullable<BadgeVariants['size']>;
