import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { of } from 'rxjs';

import { authGuard } from './auth.guard';
import { AuthService } from '../service/auth.service';
import { AuthStatus } from '../data/enum/auth-status.enum';
import { AppRoutes } from '@core/data';

describe('authGuard', () => {
  let authService: {
    status: ReturnType<typeof vi.fn>;
    restoreSession: ReturnType<typeof vi.fn>;
  };

  let router: {
    createUrlTree: ReturnType<typeof vi.fn>;
  };

  const state = {
    url: '/dashboard',
  } as RouterStateSnapshot;

  beforeEach(() => {
    authService = {
      status: vi.fn(),
      restoreSession: vi.fn(),
    };

    router = {
      createUrlTree: vi.fn().mockReturnValue('login-url-tree'),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router },
      ],
    });
  });

  it('autorise un utilisateur authentifié', () => {
    authService.status.mockReturnValue(AuthStatus.Authenticated);

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, state),
    );

    expect(result).toBe(true);
    expect(router.createUrlTree).not.toHaveBeenCalled();
  });

  it('redirige un utilisateur non authentifié vers la connexion', () => {
    authService.status.mockReturnValue(AuthStatus.Unauthenticated);

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, state),
    );

    expect(result).toBe('login-url-tree');
    expect(router.createUrlTree).toHaveBeenCalledWith([AppRoutes.AUTH_LOGIN], {
      queryParams: { returnUrl: '/dashboard' },
    });
  });

  it('restaure la session avant de décider', () => {
    authService.status.mockReturnValue(AuthStatus.Unknown);
    authService.restoreSession.mockReturnValue(of(true));

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, state),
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
