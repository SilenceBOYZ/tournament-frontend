import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'ui-playground',
    loadChildren: () =>
      import('@features/ui-playground/ui-playground.routes').then((m) => m.UI_PLAYGROUND_ROUTES),
  },
  // No real pages yet — land on the playground while we build the design system.
  { path: '', pathMatch: 'full', redirectTo: 'ui-playground' },
];
