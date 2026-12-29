import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { of } from 'rxjs';

import { guestGuard } from './guest.guard';
import { AuthService } from '../service/auth.service';
import { AuthStatus } from '../data/enum/auth-status.enum';
import { AppRoutes } from '@core/data';

describe('guestGuard', () => {
  let authService: {
    status: ReturnType<typeof vi.fn>;
    restoreSession: ReturnType<typeof vi.fn>;
  };

  let router: {
    createUrlTree: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    authService = {
      status: vi.fn(),
      restoreSession: vi.fn(),
    };

    router = {
      createUrlTree: vi.fn().mockReturnValue('home-url-tree'),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router },
      ],
    });
  });

  it('redirige un utilisateur authentifié vers l’accueil', () => {
    authService.status.mockReturnValue(AuthStatus.Authenticated);

    const result = TestBed.runInInjectionContext(() =>
      guestGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

    expect(result).toBe('home-url-tree');
    expect(router.createUrlTree).toHaveBeenCalledWith([AppRoutes.SECURE_HOME]);
  });

  it('autorise un utilisateur non authentifié', () => {
    authService.status.mockReturnValue(AuthStatus.Unauthenticated);

    const result = TestBed.runInInjectionContext(() =>
      guestGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

    expect(result).toBe(true);
    expect(router.createUrlTree).not.toHaveBeenCalled();
  });

  it('restaure la session avant de décider', () => {
    authService.status.mockReturnValue(AuthStatus.Unknown);
    authService.restoreSession.mockReturnValue(of(false));

    const result = TestBed.runInInjectionContext(() =>
      guestGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

    expect(authService.restoreSession).toHaveBeenCalled();

    if (result instanceof Object && 'subscribe' in result) {
      result.subscribe((value) => {
        expect(value).toBe(true);
      });
    } else {
      throw new Error('Le guard devait retourner un Observable');
    }
  });
});
