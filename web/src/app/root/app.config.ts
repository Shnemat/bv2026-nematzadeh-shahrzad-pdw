import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { apiCredentialsInterceptor, csrfInterceptor, refreshInterceptor } from '@api/interceptor';
import { AuthService } from '@auth/service';
import { LoaderService } from '@core/service';
import { provideRouter, Router } from '@angular/router';
import { initializeApplication } from './app.initializer';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    provideHttpClient(
      withInterceptors([apiCredentialsInterceptor, refreshInterceptor, csrfInterceptor]),
    ),

    provideRouter(routes),

    provideAppInitializer(() =>
      initializeApplication(inject(AuthService), inject(LoaderService), inject(Router)),
    ),
  ],
};
