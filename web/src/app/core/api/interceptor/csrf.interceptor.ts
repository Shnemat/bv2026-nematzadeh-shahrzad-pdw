import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { CsrfTokenService } from '../service/csrf-token.service';
import { isApiRequest } from '../utils/api-url.util';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export const csrfInterceptor: HttpInterceptorFn = (request, next) => {
  if (!isApiRequest(request.url) || SAFE_METHODS.has(request.method.toUpperCase())) {
    return next(request);
  }

  const csrfToken = inject(CsrfTokenService).read();

  if (!csrfToken) {
    return next(request);
  }

  return next(
    request.clone({
      setHeaders: { 'X-CSRF-Token': csrfToken },
    }),
  );
};
