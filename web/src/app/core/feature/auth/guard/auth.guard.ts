import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';

import { AppRoutes } from '@core/data';
import { AuthStatus } from '../data/enum/auth-status.enum';
import { AuthService } from '../service/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const loginTree = () =>
    router.createUrlTree([AppRoutes.AUTH_LOGIN], {
      queryParams: { returnUrl: state.url },
    });

  if (auth.status() === AuthStatus.Authenticated) {
    return true;
  }

  if (auth.status() === AuthStatus.Unauthenticated) {
    return loginTree();
  }

  return auth.restoreSession().pipe(map((authenticated) => (authenticated ? true : loginTree())));
};
