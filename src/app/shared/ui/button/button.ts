import { computed, Directive, input } from '@angular/core';
import { cn } from 'cn';
import { buttonVariants, type ButtonSize, type ButtonVariant } from './button.variants';

/**
 * Angular port of shadcn/ui <Button>.
 * A directive (not a component) so it works on <button> AND <a> —
 * that replaces React's `asChild`.
 *
 *   <button appButton>Save</button>
 *   <button appButton variant="outline" size="sm">Cancel</button>
 *   <a appButton variant="link" routerLink="/teams">Teams</a>
 *
 * Icons: drop a Lucide <svg> inside — the button sizes it (size-4) and spaces it (gap-2).
 *   <button appButton><svg lucidePlus></svg> Add team</button>
 *   <button appButton size="icon" aria-label="Delete"><svg lucideTrash2></svg></button>
 *
 * A `class` you add is merged with cn(), so it overrides the defaults (like React's className).
 */
@Directive({
  selector: 'button[appButton], a[appButton]',
  host: {
    'data-slot': 'button',
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    '[class]': 'classes()',
  },
})
export class Button {
  readonly variant = input<ButtonVariant>('default');
  readonly size = input<ButtonSize>('default');
  readonly class = input<string>('');

  protected readonly classes = computed(() =>
    cn(buttonVariants({ variant: this.variant(), size: this.size() }), this.class()),
  );
}
