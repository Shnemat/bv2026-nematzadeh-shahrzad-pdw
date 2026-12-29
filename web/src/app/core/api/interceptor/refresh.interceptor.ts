import { inject } from '@angular/core';
import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';

import { AuthService } from '@auth/service';
import { AppRoutes } from '@core/data';
import { PUBLIC_AUTH_ENDPOINTS } from '../data/constant/api-endpoints.constant';
import { ApiResponse } from '../data/model/api-response.model';
import { isApiEndpoint, isApiRequest } from '../utils/api-url.util';

const AUTH_RETRY_ATTEMPTED = new HttpContextToken<boolean>(() => false);

const hasUnauthorizedCode = (error: HttpErrorResponse): boolean => {
  if (!error.error || typeof error.error !== 'object') {
    return false;
  }

  return (error.error as Partial<ApiResponse<unknown>>).code === 'api.auth.unauthorized';
};

const isPublicAuthRequest = (url: string): boolean =>
  PUBLIC_AUTH_ENDPOINTS.some((endpoint) => isApiEndpoint(url, endpoint));

const shouldRefresh = (error: unknown, url: string, alreadyRetried: boolean): boolean =>
  !alreadyRetried &&
  !isPublicAuthRequest(url) &&
  error instanceof HttpErrorResponse &&
  error.status === 401 &&
  hasUnauthorizedCode(error);

export const refreshInterceptor: HttpInterceptorFn = (request, next) => {
  if (!isApiRequest(request.url)) {
    return next(request);
  }

  const auth = inject(AuthService);
  const router = inject(Router);

  return next(request).pipe(
    catchError((error: unknown) => {
      if (!shouldRefresh(error, request.url, request.context.get(AUTH_RETRY_ATTEMPTED))) {
        return throwError(() => error);
      }

      return auth.refreshSession().pipe(
        switchMap((refreshed) => {
          if (!refreshed) {
            auth.expireSession();

            const returnUrl = router.url.startsWith(AppRoutes.AUTH) ? undefined : router.url;

            void router.navigate([AppRoutes.AUTH_LOGIN], {
              queryParams: returnUrl ? { returnUrl } : undefined,
            });

            return throwError(() => error);
          }

          return next(
            request.clone({
              context: request.context.set(AUTH_RETRY_ATTEMPTED, true),
            }),
          );
        }),
      );
    }),
  );
};
