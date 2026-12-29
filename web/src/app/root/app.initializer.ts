import { NavigationEnd, NavigationError, NavigationSkipped, Router, Event } from '@angular/router';
import { filter, firstValueFrom, take } from 'rxjs';

import { AuthService } from '@auth/service';
import { LoaderStatus } from '@core/data';
import { LoaderService } from '@core/service';

type SessionRestorer = Pick<AuthService, 'restoreSession'>;
type InitialNavigation = Pick<Router, 'events'>;

const isNavigationComplete = (
  event: Event,
): event is NavigationEnd | NavigationError | NavigationSkipped =>
  event instanceof NavigationEnd ||
  event instanceof NavigationError ||
  event instanceof NavigationSkipped;

export const initializeApplication = (
  auth: SessionRestorer,
  loader: LoaderService,
  router: InitialNavigation,
): void => {
  loader.start(LoaderStatus.Initializing);

  const navigationComplete = firstValueFrom(
    router.events.pipe(filter(isNavigationComplete), take(1)),
  ).catch(() => undefined);

  loader.setStatus(LoaderStatus.CheckingSession);

  const restorationComplete = firstValueFrom(auth.restoreSession()).catch(() => false);

  void (async () => {
    await restorationComplete;
    loader.setStatus(LoaderStatus.PreparingWorkspace);
    await navigationComplete;
    loader.stop();
  })();
};
