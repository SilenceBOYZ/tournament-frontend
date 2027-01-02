import { Component } from '@angular/core';
import { Badge } from '@shared/ui/badge/badge';
import { Button } from '@shared/ui/button/button';
import { Typo } from '@shared/ui/typography/typography';
import { Preview } from '@features/ui-playground/preview/preview';

interface Swatch {
  token: string;
  bg: string;
  fg: string;
}

@Component({
  selector: 'app-colors-page',
  imports: [Typo, Preview, Button, Badge],
  templateUrl: './colors-page.html',
})
export class ColorsPage {
  // Full class strings (not built from `token`) so Tailwind can find them in the source.
  protected readonly swatches: Swatch[] = [
    { token: 'background', bg: 'bg-background', fg: 'text-foreground' },
    { token: 'card', bg: 'bg-card', fg: 'text-card-foreground' },
    { token: 'primary', bg: 'bg-primary', fg: 'text-primary-foreground' },
    { token: 'secondary', bg: 'bg-secondary', fg: 'text-secondary-foreground' },
    { token: 'muted', bg: 'bg-muted', fg: 'text-muted-foreground' },
    { token: 'accent', bg: 'bg-accent', fg: 'text-accent-foreground' },
    { token: 'brand', bg: 'bg-brand', fg: 'text-brand-foreground' },
    { token: 'success', bg: 'bg-success', fg: 'text-success-foreground' },
    { token: 'warning', bg: 'bg-warning', fg: 'text-warning-foreground' },
    { token: 'destructive', bg: 'bg-destructive', fg: 'text-white' },
  ];

  protected readonly charts = [
    'bg-chart-1',
    'bg-chart-2',
    'bg-chart-3',
    'bg-chart-4',
    'bg-chart-5',
  ];

  /** The 8 pastel hues — full class strings so Tailwind can find them in the source. */
  protected readonly hues = [
    { name: 'cyan', bg: 'bg-cyan-soft', fg: 'text-cyan-soft-foreground', solid: 'bg-cyan' },
    { name: 'blue', bg: 'bg-blue-soft', fg: 'text-blue-soft-foreground', solid: 'bg-blue' },
    { name: 'purple', bg: 'bg-purple-soft', fg: 'text-purple-soft-foreground', solid: 'bg-purple' },
    { name: 'pink', bg: 'bg-pink-soft', fg: 'text-pink-soft-foreground', solid: 'bg-pink' },
    { name: 'red', bg: 'bg-red-soft', fg: 'text-red-soft-foreground', solid: 'bg-red' },
    { name: 'orange', bg: 'bg-orange-soft', fg: 'text-orange-soft-foreground', solid: 'bg-orange' },
    { name: 'yellow', bg: 'bg-yellow-soft', fg: 'text-yellow-soft-foreground', solid: 'bg-yellow' },
    { name: 'green', bg: 'bg-green-soft', fg: 'text-green-soft-foreground', solid: 'bg-green' },
  ];
}
