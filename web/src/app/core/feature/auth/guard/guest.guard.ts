import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AppRoutes } from '@core/data';
import { AuthStatus } from '../data/enum/auth-status.enum';
import { AuthService } from '../service/auth.service';

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const homeTree = () => router.createUrlTree([AppRoutes.SECURE_HOME]);

  if (auth.status() === AuthStatus.Authenticated) {
    return homeTree();
  }

  if (auth.status() === AuthStatus.Unauthenticated) {
    return true;
  }

  return auth.restoreSession().pipe(map((authenticated) => (authenticated ? homeTree() : true)));
};
