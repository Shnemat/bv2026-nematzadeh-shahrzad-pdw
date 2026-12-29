import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';

import { AuthService } from '@auth/service';
import { AppRoutes } from '@core/data';
import { API_ENDPOINTS } from '../data/constant/api-endpoints.constant';
import { isApiEndpoint, isApiRequest } from '../utils/api-url.util';

const PUBLIC_AUTH_ENDPOINTS = [
  API_ENDPOINTS.auth.register,
  API_ENDPOINTS.auth.login,
  API_ENDPOINTS.auth.refresh,
];

export const refreshInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (
    !isApiRequest(request.url) ||
    PUBLIC_AUTH_ENDPOINTS.some((endpoint) => isApiEndpoint(request.url, endpoint))
  ) {
    return next(request);
  }

  return next(request).pipe(
    catchError((error: unknown) => {
      if (
        !(error instanceof HttpErrorResponse) ||
        error.status !== 401 ||
        error.error?.code !== 'api.auth.unauthorized'
      ) {
        return throwError(() => error);
      }

      return auth.refreshSession().pipe(
        switchMap((refreshed) => {
          if (refreshed) {
            return next(request);
          }

          auth.expireSession();
          void router.navigate([AppRoutes.AUTH_LOGIN]);

          return throwError(() => error);
        }),
      );
    }),
  );
};
