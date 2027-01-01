import { Component } from '@angular/core';
import { Typo } from '@shared/ui/typography/typography';
import { Preview } from '@features/ui-playground/preview/preview';

@Component({
  selector: 'app-typography-page',
  imports: [Typo, Preview],
  templateUrl: './typography-page.html',
})
export class TypographyPage {}
