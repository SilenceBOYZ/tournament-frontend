import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Button } from '@shared/ui/button/button';
import { Typo } from '@shared/ui/typography/typography';

/** Sidebar + outlet. Add a nav item here when you add a page to ui-playground.routes.ts. */
@Component({
  selector: 'app-ui-playground-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Button, Typo],
  templateUrl: './ui-playground-layout.html',
})
export class UiPlaygroundLayout {
  protected readonly navItems = [
    { path: 'colors', label: 'Colors' },
    { path: 'typography', label: 'Typography' },
    { path: 'button', label: 'Button' },
    { path: 'badge', label: 'Badge' },
    { path: 'input', label: 'Input' },
    { path: 'date-picker', label: 'Date Picker' },
    { path: 'select', label: 'Select' },
    { path: 'icon', label: 'Icon' },
    { path: 'table', label: 'Table' },
  ];
}
