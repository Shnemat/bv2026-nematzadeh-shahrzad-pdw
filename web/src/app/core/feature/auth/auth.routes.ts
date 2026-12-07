import { Routes } from '@angular/router';
import { AppNode } from '@core/data';
import { AuthLayout } from './router';

export const authRoutes: Routes = [
  {
    path: AppNode.DEFAULT,
    component: AuthLayout,
    children: [
      {
        path: AppNode.LOGIN,
        title: 'Connexion — HOOS',
        loadComponent: () => import('./page').then((page) => page.LoginPage),
      },
      {
        path: AppNode.REGISTER,
        title: 'Créer un compte — HOOS',
        loadComponent: () => import('./page').then((page) => page.RegisterPage),
      },
      { path: AppNode.DEFAULT, pathMatch: 'full', redirectTo: AppNode.LOGIN },
    ],
  },
];
