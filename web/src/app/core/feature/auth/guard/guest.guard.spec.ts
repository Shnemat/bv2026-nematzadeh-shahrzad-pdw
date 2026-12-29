import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { of, firstValueFrom, isObservable } from 'rxjs';

import { AuthService } from '../service/auth.service';
import { AuthStatus } from '../data/enum/auth-status.enum';
import { guestGuard } from './guest.guard';

describe('guestGuard', () => {
  async function run(status: AuthStatus, restored = false) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { status: () => status, restoreSession: () => of(restored) },
        },
      ],
    });

    const result = TestBed.runInInjectionContext(() =>
      guestGuard({} as ActivatedRouteSnapshot, { url: '/private' } as RouterStateSnapshot),
    );

    return isObservable(result) ? firstValueFrom(result) : await result;
  }

  it('allows the expected session state', async () =>
    expect(await run(AuthStatus.Unauthenticated)).toBe(true));

  it('redirects the opposite session state', async () => {
    const result = await run(AuthStatus.Authenticated);
    expect(result instanceof UrlTree).toBe(true);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/');
  });

  it('waits for unknown session restoration', async () =>
    expect(await run(AuthStatus.Unknown, false)).toBe(true));
});
