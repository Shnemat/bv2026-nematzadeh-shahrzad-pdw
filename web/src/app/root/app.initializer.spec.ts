import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';

import { initializeApplication } from './app.initializer';
import { AuthService } from '@auth/service';
import { LoaderStatus } from '@core/data';
import { LoaderService } from '@core/service';

describe('initializeApplication', () => {
  let auth: { restoreSession: ReturnType<typeof vi.fn> };
  let loader: {
    start: ReturnType<typeof vi.fn>;
    setStatus: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
  };
  let router: { events: Subject<unknown> };

  beforeEach(() => {
    auth = { restoreSession: vi.fn() };
    loader = {
      start: vi.fn(),
      setStatus: vi.fn(),
      stop: vi.fn(),
    };
    router = { events: new Subject<unknown>() };
  });

  it('démarre le chargement et vérifie la session', () => {
    auth.restoreSession.mockReturnValue(Promise.resolve(true));

    initializeApplication(
      auth as unknown as AuthService,
      loader as unknown as LoaderService,
      router as unknown as Router,
    );

    expect(loader.start).toHaveBeenCalledWith(LoaderStatus.Initializing);
    expect(loader.setStatus).toHaveBeenCalledWith(LoaderStatus.CheckingSession);
    expect(auth.restoreSession).toHaveBeenCalledTimes(1);
  });

  it('arrête le chargement après la restauration et la navigation', async () => {
    auth.restoreSession.mockReturnValue(Promise.resolve(true));

    initializeApplication(
      auth as unknown as AuthService,
      loader as unknown as LoaderService,
      router as unknown as Router,
    );

    router.events.next(new NavigationEnd(1, '/', '/'));

    await vi.waitFor(() => {
      expect(loader.stop).toHaveBeenCalledTimes(1);
    });

    expect(loader.setStatus).toHaveBeenCalledWith(LoaderStatus.PreparingWorkspace);
  });
});
