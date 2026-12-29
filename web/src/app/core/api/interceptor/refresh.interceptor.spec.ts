import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';

import { refreshInterceptor } from './refresh.interceptor';
import { AuthService } from '@auth/service';
import { buildApiUrl } from '../utils/api-url.util';
import { API_ENDPOINTS } from '../data/constant/api-endpoints.constant';

describe('refreshInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;

  let authService: {
    refreshSession: ReturnType<typeof vi.fn>;
    expireSession: ReturnType<typeof vi.fn>;
  };

  let router: {
    url: string;
    navigate: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    authService = {
      refreshSession: vi.fn(),
      expireSession: vi.fn(),
    };

    router = {
      url: '/dashboard',
      navigate: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([refreshInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('rafraîchit la session après une erreur 401 et rejoue la requête', () => {
    authService.refreshSession.mockReturnValue(of(true));

    const url = buildApiUrl('test');
    let response: unknown;

    http.get(url).subscribe((result) => {
      response = result;
    });

    const firstRequest = httpTesting.expectOne(url);

    firstRequest.flush(
      { code: 'api.auth.unauthorized' },
      { status: 401, statusText: 'Unauthorized' },
    );

    const retriedRequest = httpTesting.expectOne(url);

    expect(authService.refreshSession).toHaveBeenCalledTimes(1);

    retriedRequest.flush({ result: true });

    expect(response).toEqual({ result: true });
  });

  it('ne rafraîchit pas la session pour les endpoints publics', () => {
    const url = buildApiUrl(API_ENDPOINTS.auth.login);
    let receivedError: unknown;

    http.post(url, {}).subscribe({
      error: (error) => {
        receivedError = error;
      },
    });

    const request = httpTesting.expectOne(url);

    request.flush({ code: 'api.auth.unauthorized' }, { status: 401, statusText: 'Unauthorized' });

    expect(authService.refreshSession).not.toHaveBeenCalled();
    expect(receivedError).toBeInstanceOf(HttpErrorResponse);
  });

  it('expire la session si le rafraîchissement échoue', () => {
    authService.refreshSession.mockReturnValue(of(false));

    const url = buildApiUrl('test');
    let receivedError: unknown;

    http.get(url).subscribe({
      error: (error) => {
        receivedError = error;
      },
    });

    const request = httpTesting.expectOne(url);

    request.flush({ code: 'api.auth.unauthorized' }, { status: 401, statusText: 'Unauthorized' });

    expect(authService.expireSession).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalled();
    expect(receivedError).toBeInstanceOf(HttpErrorResponse);
  });

  it('ne modifie pas les requêtes qui ne concernent pas l’API', () => {
    const url = '/assets/test';

    http.get(url).subscribe();

    const request = httpTesting.expectOne(url);

    expect(authService.refreshSession).not.toHaveBeenCalled();

    request.flush({});
  });
});
