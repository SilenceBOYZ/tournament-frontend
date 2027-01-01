import { Component, input } from '@angular/core';
import { Typo } from '@shared/ui/typography/typography';

/**
 * One example block on a playground page: a title, an optional note and a bordered stage.
 *
 *   <app-preview title="Variants" description="All six variants.">
 *     <button appButton>Default</button>
 *   </app-preview>
 */
@Component({
  selector: 'app-preview',
  imports: [Typo],
  host: { class: 'block mt-10 first:mt-6' },
  template: `
    <h2 appTypo="h4">{{ title() }}</h2>
    @if (description()) {
      <p appTypo="muted" class="mt-1">{{ description() }}</p>
    }
    <div class="mt-4 flex min-h-28 flex-wrap items-center gap-3 rounded-lg border p-6">
      <ng-content />
    </div>
  `,
})
export class Preview {
  readonly title = input.required<string>();
  readonly description = input<string>();
}
