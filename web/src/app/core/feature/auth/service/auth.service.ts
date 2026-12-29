import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, finalize, map, Observable, of, shareReplay, tap, throwError } from 'rxjs';

import { API_ENDPOINTS, ApiResponse } from '@api/data';
import { ApiService } from '@api/service';
import { AccountResponseDto } from '../data/dto/account-response.dto';
import { AuthSessionDto } from '../data/dto/auth-session.dto';
import { LoginResponseDto } from '../data/dto/login-response.dto';
import { RegistrationResponseDto } from '../data/dto/registration-response.dto';
import { AuthStatus } from '../data/enum/auth-status.enum';
import { AuthSession } from '../data/model/auth-session.model';
import { LoginPayload } from '../data/payload/login.payload';
import { RegisterPayload } from '../data/payload/register.payload';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly statusState = signal(AuthStatus.Unknown);
  private readonly sessionState = signal<AuthSession | null>(null);

  private refreshInFlight$: Observable<boolean> | null = null;
  private restoreInFlight$: Observable<boolean> | null = null;

  readonly status = this.statusState.asReadonly();
  readonly session = this.sessionState.asReadonly();
  readonly isAuthenticated = computed(() => this.statusState() === AuthStatus.Authenticated);

  register(payload: RegisterPayload): Observable<ApiResponse<RegistrationResponseDto>> {
    return this.api.post<RegistrationResponseDto>(API_ENDPOINTS.auth.register, payload);
  }

  login(payload: LoginPayload): Observable<ApiResponse<LoginResponseDto>> {
    return this.api.post<LoginResponseDto>(API_ENDPOINTS.auth.login, payload).pipe(
      tap((response) => {
        if (response.result && response.data?.authenticated) {
          this.setAuthenticated(response.data.accountId, response.data.email);
        }
      }),
    );
  }

  logout(): Observable<ApiResponse<AuthSessionDto>> {
    return this.api.post<AuthSessionDto>(API_ENDPOINTS.auth.logout).pipe(
      tap(() => this.expireSession()),
      catchError((error: unknown) => {
        this.expireSession();
        return throwError(() => error);
      }),
    );
  }

  restoreSession(): Observable<boolean> {
    if (this.statusState() !== AuthStatus.Unknown) {
      return of(this.isAuthenticated());
    }

    if (this.restoreInFlight$) {
      return this.restoreInFlight$;
    }

    const restore$ = this.api.get<AccountResponseDto>(API_ENDPOINTS.account.me).pipe(
      map((response) => {
        if (!response.result || !response.data) {
          this.expireSession();
          return false;
        }

        this.setAuthenticated(response.data.id, null);
        return true;
      }),
      catchError(() => {
        this.expireSession();
        return of(false);
      }),
      finalize(() => {
        this.restoreInFlight$ = null;
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    this.restoreInFlight$ = restore$;
    return restore$;
  }

  refreshSession(): Observable<boolean> {
    if (this.refreshInFlight$) {
      return this.refreshInFlight$;
    }

    const refresh$ = this.api.post<AuthSessionDto>(API_ENDPOINTS.auth.refresh).pipe(
      map((response) => {
        if (!response.result || !response.data?.authenticated) {
          this.expireSession();
          return false;
        }

        this.setAuthenticated(response.data.accountId, this.sessionState()?.email ?? null);
        return true;
      }),
      catchError(() => {
        this.expireSession();
        return of(false);
      }),
      finalize(() => {
        this.refreshInFlight$ = null;
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    this.refreshInFlight$ = refresh$;
    return refresh$;
  }

  expireSession(): void {
    this.sessionState.set(null);
    this.statusState.set(AuthStatus.Unauthenticated);
  }

  private setAuthenticated(accountId: string, email: string | null): void {
    this.sessionState.set({ accountId, email });
    this.statusState.set(AuthStatus.Authenticated);
  }
}
