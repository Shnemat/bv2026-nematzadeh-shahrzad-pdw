import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { csrfInterceptor } from './csrf.interceptor';
import { CsrfTokenService } from '../service/csrf-token.service';
import { buildApiUrl } from '../utils/api-url.util';

describe('csrfInterceptor', () => {
  let httpTesting: HttpTestingController;
  let http: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([csrfInterceptor])),
        provideHttpClientTesting(),
        {
          provide: CsrfTokenService,
          useValue: { read: () => 'test-csrf-token' },
        },
      ],
    });

    httpTesting = TestBed.inject(HttpTestingController);
    http = TestBed.inject(HttpClient);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('ajoute le token CSRF aux requêtes API qui modifient les données', () => {
    const url = buildApiUrl('test');

    http.post(url, {}).subscribe();

    const request = httpTesting.expectOne(url);

    expect(request.request.headers.get('X-CSRF-Token')).toBe('test-csrf-token');

    request.flush({});
  });

  it('ne modifie pas les requêtes GET', () => {
    const url = buildApiUrl('test');

    http.get(url).subscribe();

    const request = httpTesting.expectOne(url);

    expect(request.request.headers.has('X-CSRF-Token')).toBe(false);

    request.flush({});
  });

  it('ne modifie pas les requêtes qui ne concernent pas l’API', () => {
    const url = '/assets/test';

    http.post(url, {}).subscribe();

    const request = httpTesting.expectOne(url);

    expect(request.request.headers.has('X-CSRF-Token')).toBe(false);

    request.flush({});
  });
});
