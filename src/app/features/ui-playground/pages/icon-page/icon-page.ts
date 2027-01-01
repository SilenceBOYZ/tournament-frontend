import { Component } from '@angular/core';
import {
  LucideCalendar,
  LucideMapPin,
  LucideShield,
  LucideTrophy,
  LucideUsers,
  LucideTimer,
} from '@lucide/angular';
import { Typo } from '@shared/ui/typography/typography';
import { Preview } from '@features/ui-playground/preview/preview';

@Component({
  selector: 'app-icon-page',
  imports: [
    Typo,
    Preview,
    LucideTrophy,
    LucideUsers,
    LucideCalendar,
    LucideMapPin,
    LucideTimer,
    LucideShield,
  ],
  templateUrl: './icon-page.html',
})
export class IconPage {}
