import { HttpInterceptorFn } from '@angular/common/http';
import { isApiRequest } from '../utils/api-url.util';

export const apiCredentialsInterceptor: HttpInterceptorFn = (request, next) => {
  if (!isApiRequest(request.url)) {
    return next(request);
  }

  return next(request.clone({ withCredentials: true }));
};
