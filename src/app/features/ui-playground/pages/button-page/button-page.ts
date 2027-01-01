import { Component } from '@angular/core';
import { LucideChevronRight, LucideLoaderCircle, LucidePlus, LucideTrash2 } from '@lucide/angular';
import { Button } from '@shared/ui/button/button';
import { Typo } from '@shared/ui/typography/typography';
import { Preview } from '@features/ui-playground/preview/preview';

@Component({
  selector: 'app-button-page',
  imports: [
    Typo,
    Preview,
    Button,
    LucidePlus,
    LucideTrash2,
    LucideChevronRight,
    LucideLoaderCircle,
  ],
  templateUrl: './button-page.html',
})
export class ButtonPage {}
