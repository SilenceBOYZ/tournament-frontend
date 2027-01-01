import { Component } from '@angular/core';
import { LucideBadgeCheck, LucideCircleAlert, LucideClock } from '@lucide/angular';
import { Badge, type RegistrationStatus, StatusLabelPipe } from '@shared/ui/badge/badge';
import { type BadgeVariant } from '@shared/ui/badge/badge.variants';
import { Typo } from '@shared/ui/typography/typography';
import { Preview } from '@features/ui-playground/preview/preview';

@Component({
  selector: 'app-badge-page',
  imports: [
    Typo,
    Preview,
    Badge,
    StatusLabelPipe,
    LucideBadgeCheck,
    LucideCircleAlert,
    LucideClock,
  ],
  templateUrl: './badge-page.html',
})
export class BadgePage {
  protected readonly palette: BadgeVariant[] = [
    'cyan',
    'blue',
    'purple',
    'pink',
    'red',
    'orange',
    'yellow',
    'green',
  ];

  protected readonly statuses: RegistrationStatus[] = [
    'NOT_STARTED',
    'DRAFT',
    'PENDING',
    'APPROVED',
    'CHANGES_REQUESTED',
  ];
}
