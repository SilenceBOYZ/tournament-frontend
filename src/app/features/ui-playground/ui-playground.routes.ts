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
        path: 'colors',
        title: 'Colors · UI Playground',
        loadComponent: () =>
          import('@features/ui-playground/pages/colors-page/colors-page').then((m) => m.ColorsPage),
      },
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
      {
        path: 'badge',
        title: 'Badge · UI Playground',
        loadComponent: () =>
          import('@features/ui-playground/pages/badge-page/badge-page').then((m) => m.BadgePage),
      },
      {
        path: 'input',
        title: 'Input · UI Playground',
        loadComponent: () =>
          import('@features/ui-playground/pages/input-page/input-page').then((m) => m.InputPage),
      },
      {
        path: 'date-picker',
        title: 'Date Picker · UI Playground',
        loadComponent: () =>
          import('@features/ui-playground/pages/date-picker-page/date-picker-page').then(
            (m) => m.DatePickerPage,
          ),
      },
      {
        path: 'select',
        title: 'Select · UI Playground',
        loadComponent: () =>
          import('@features/ui-playground/pages/select-page/select-page').then((m) => m.SelectPage),
      },
    ],
  },
];
