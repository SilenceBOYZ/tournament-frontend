import { computed, Directive, inject, input } from '@angular/core';
import { NgControl } from '@angular/forms';
import { cn } from 'cn';
import { inputVariants, type InputSize } from '@shared/ui/input/input.variants';

/**
 * Angular port of shadcn/ui <Input>.
 * Put it on a native <input> together with an Angular form binding:
 *
 *   <input appInput [formControl]="name" placeholder="Team name" />
 *   <input appInput formControlName="shortName" size="sm" />
 *
 * Sizes: sm | md (default) | lg — heights match Button (h-8 / h-9 / h-10).
 *
 * When the control is invalid and touched, the directive sets `aria-invalid="true"`
 * (Angular forms only add ng-invalid classes) — that turns on shadcn's red border/ring
 * and tells screen readers the field has an error.
 *
 * A `class` you add is merged with cn(), so it overrides the defaults.
 */
@Directive({
  selector: 'input[appInput]',
  host: {
    'data-slot': 'input',
    '[attr.data-size]': 'size()',
    // A native <input> has its own numeric `size` attribute; drop "sm"/"md"/"lg" from the DOM.
    '[attr.size]': 'null',
    '[class]': 'classes()',
    '[attr.aria-invalid]': 'showInvalid() || null',
  },
})
export class Input {
  readonly size = input<InputSize>('md');
  readonly class = input<string>('');

  /** The FormControl bound on this element, if any ([formControl], formControlName, ngModel). */
  private readonly ngControl = inject(NgControl, { self: true, optional: true });

  protected readonly classes = computed(() =>
    cn(inputVariants({ size: this.size() }), this.class()),
  );

  /** Read on every change detection — FormControl state isn't a signal. */
  protected showInvalid(): boolean {
    return !!this.ngControl?.invalid && !!this.ngControl.touched;
  }
}
