import { Routes } from '@angular/router';
import { authGuard, guestGuard } from '@auth/guard';
import { AppNode } from '@core/data';

export const routes: Routes = [
  {
    path: AppNode.AUTH,
    canActivate: [guestGuard],
    loadChildren: () =>
      import('@auth/auth.routes').then((route) => route.authRoutes),
  },
  {
    path: AppNode.DEFAULT,
    canActivate: [authGuard],
    title: 'Accueil — HOOS',
    loadComponent: () =>
      import('./page').then((page) => page.SessionPage),
  },
  {
    path: '**',
    redirectTo: AppNode.DEFAULT,
  },
];
