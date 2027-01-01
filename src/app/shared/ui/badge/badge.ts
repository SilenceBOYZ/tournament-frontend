import { computed, Directive, input, Pipe, type PipeTransform } from '@angular/core';
import { cn } from 'cn';
import { badgeVariants, type BadgeSize, type BadgeVariant } from '@shared/ui/badge/badge.variants';

/** Registration status flow from the BRD (D15). */
export type RegistrationStatus =
  'NOT_STARTED' | 'DRAFT' | 'PENDING' | 'APPROVED' | 'CHANGES_REQUESTED';

const STATUS_VARIANTS: Record<RegistrationStatus, BadgeVariant> = {
  NOT_STARTED: 'outline',
  DRAFT: 'blue',
  PENDING: 'warning',
  APPROVED: 'success',
  CHANGES_REQUESTED: 'red',
};

const STATUS_LABELS: Record<RegistrationStatus, string> = {
  NOT_STARTED: 'Not started',
  DRAFT: 'Draft',
  PENDING: 'Pending',
  APPROVED: 'Approved',
  CHANGES_REQUESTED: 'Changes requested',
};

/**
 * Angular port of shadcn/ui <Badge>.
 * Directive on <span> (or <a> for a clickable badge — replaces React's `asChild`).
 *
 *   <span appBadge>Approved</span>
 *   <span appBadge variant="outline" size="sm"><svg lucideCheck></svg> Verified</span>
 *   <a appBadge variant="secondary" routerLink="/teams/1">Saigon Heat</a>
 *
 * Registration status: `status` picks the colour, the pipe gives the label.
 *   <span appBadge [status]="team.status">{{ team.status | statusLabel }}</span>
 *
 * Hover styles only apply on <a> (shadcn's `[a&]:hover:` selector).
 * A `class` you add is merged with cn(), so it overrides the defaults.
 */
@Directive({
  selector: 'span[appBadge], a[appBadge]',
  host: {
    'data-slot': 'badge',
    '[attr.data-variant]': 'resolvedVariant()',
    '[attr.data-size]': 'size()',
    '[class]': 'classes()',
  },
})
export class Badge {
  readonly variant = input<BadgeVariant>('default');
  readonly size = input<BadgeSize>('md');
  /** When set, overrides `variant` with the colour for that registration status. */
  readonly status = input<RegistrationStatus>();
  readonly class = input<string>('');

  protected readonly resolvedVariant = computed(() => {
    const status = this.status();
    return status ? STATUS_VARIANTS[status] : this.variant();
  });

  protected readonly classes = computed(() =>
    cn(badgeVariants({ variant: this.resolvedVariant(), size: this.size() }), this.class()),
  );
}

/** Label for a registration status — the UI never shows the raw enum code. */
@Pipe({ name: 'statusLabel' })
export class StatusLabelPipe implements PipeTransform {
  transform(status: RegistrationStatus): string {
    return STATUS_LABELS[status];
  }
}
