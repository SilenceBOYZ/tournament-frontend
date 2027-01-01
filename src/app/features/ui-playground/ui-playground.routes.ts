import { isDevMode } from '@angular/core';
import { Routes } from '@angular/router';

export const UI_PLAYGROUND_ROUTES: Routes = [
  {
    path: '',
    canMatch: [() => isDevMode()],
    loadComponent: () =>
      import('@features/ui-playground/layout/ui-playground-layout').then(
        (m) => m.UiPlaygroundLayout,
      ),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'typography' },
      {
        path: 'typography',
        title: 'Typography · UI Playground',
        loadComponent: () =>
          import('@features/ui-playground/pages/typography-page/typography-page').then(
            (m) => m.TypographyPage,
          ),
      },
      {
        path: 'button',
        title: 'Button · UI Playground',
        loadComponent: () =>
          import('@features/ui-playground/pages/button-page/button-page').then((m) => m.ButtonPage),
      },
      {
        path: 'icon',
        title: 'Icon · UI Playground',
        loadComponent: () =>
          import('@features/ui-playground/pages/icon-page/icon-page').then((m) => m.IconPage),
      },
      {
        path: 'table',
        title: 'Table · UI Playground',
        loadComponent: () =>
          import('@features/ui-playground/pages/table-page/table-page').then((m) => m.TablePage),
      },
    ],
  },
];
