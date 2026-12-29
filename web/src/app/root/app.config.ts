import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, Router } from '@angular/router';

import { apiCredentialsInterceptor, csrfInterceptor, refreshInterceptor } from '@core/api';

import { AuthService } from '@auth/service';
import { LoaderService } from '@core/service';

import { routes } from './app.routes';
import { initializeApplication } from './app.initializer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([apiCredentialsInterceptor, csrfInterceptor, refreshInterceptor]),
    ),
    provideAppInitializer(() =>
      initializeApplication(inject(AuthService), inject(LoaderService), inject(Router)),
    ),
  ],
};
