import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of, throwError } from 'rxjs';

import { AuthService } from './auth.service';
import { ApiService } from '@api/service';
import { API_ENDPOINTS } from '@api/data';
import { AuthStatus } from '../data/enum/auth-status.enum';

describe('AuthService', () => {
  let service: AuthService;

  const api = {
    get: vi.fn(),
    post: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    TestBed.configureTestingModule({
      providers: [AuthService, { provide: ApiService, useValue: api }],
    });

    service = TestBed.inject(AuthService);
  });

  it('commence avec un statut Unknown', () => {
    expect(service.status()).toBe(AuthStatus.Unknown);
    expect(service.session()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
  });

  it('connecte un utilisateur lorsque la réponse est authentifiée', async () => {
    api.post.mockReturnValue(
      of({
        result: true,
        data: {
          authenticated: true,
          accountId: 'account-123',
          email: 'test@example.com',
        },
      }),
    );

    await firstValueFrom(
      service.login({
        email: 'test@example.com',
        password: 'Password123!',
      } as never),
    );

    expect(service.status()).toBe(AuthStatus.Authenticated);
    expect(service.session()).toEqual({
      accountId: 'account-123',
      email: 'test@example.com',
    });
  });

  it('restaure une session existante', async () => {
    api.get.mockReturnValue(
      of({
        result: true,
        data: {
          id: 'account-123',
        },
      }),
    );

    const result = await firstValueFrom(service.restoreSession());

    expect(result).toBe(true);
    expect(service.status()).toBe(AuthStatus.Authenticated);
    expect(service.session()).toEqual({
      accountId: 'account-123',
      email: null,
    });
    expect(api.get).toHaveBeenCalledWith(API_ENDPOINTS.account.me);
  });

  it('expire la session si la restauration échoue', async () => {
    api.get.mockReturnValue(throwError(() => new Error('Erreur réseau')));

    const result = await firstValueFrom(service.restoreSession());

    expect(result).toBe(false);
    expect(service.status()).toBe(AuthStatus.Unauthenticated);
    expect(service.session()).toBeNull();
  });

  it('renouvelle une session avec succès', async () => {
    api.post.mockReturnValue(
      of({
        result: true,
        data: {
          authenticated: true,
          accountId: 'account-456',
        },
      }),
    );

    const result = await firstValueFrom(service.refreshSession());

    expect(result).toBe(true);
    expect(service.status()).toBe(AuthStatus.Authenticated);
    expect(service.session()?.accountId).toBe('account-456');
  });

  it('expire la session si le renouvellement échoue', async () => {
    api.post.mockReturnValue(throwError(() => new Error('Erreur réseau')));

    const result = await firstValueFrom(service.refreshSession());

    expect(result).toBe(false);
    expect(service.status()).toBe(AuthStatus.Unauthenticated);
    expect(service.session()).toBeNull();
  });

  it('expire la session après une déconnexion réussie', async () => {
    api.post.mockReturnValue(
      of({
        result: true,
        data: {},
      }),
    );

    const result = service.logout();

    await firstValueFrom(result);

    expect(service.status()).toBe(AuthStatus.Unauthenticated);
    expect(service.session()).toBeNull();
    expect(api.post).toHaveBeenCalledWith(API_ENDPOINTS.auth.logout);
  });

  it('expire la session même si la déconnexion échoue', async () => {
    api.post.mockReturnValue(throwError(() => new Error('Erreur réseau')));

    await expect(firstValueFrom(service.logout())).rejects.toThrow('Erreur réseau');

    expect(service.status()).toBe(AuthStatus.Unauthenticated);
    expect(service.session()).toBeNull();
  });
});
