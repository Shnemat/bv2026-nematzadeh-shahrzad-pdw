import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { ApiResponse } from '../data/model/api-response.model';
import { buildApiUrl } from '../utils/api-url.util';
import { ApiErrorService } from './api-error.service';

export interface ApiGetOptions {
  params?: HttpParams;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly errors = inject(ApiErrorService);

  get<T>(path: string, options?: ApiGetOptions): Observable<ApiResponse<T>> {
    return this.handle(this.http.get<ApiResponse<T>>(buildApiUrl(path), options));
  }

  post<T>(path: string, payload: unknown = null): Observable<ApiResponse<T>> {
    return this.handle(this.http.post<ApiResponse<T>>(buildApiUrl(path), payload));
  }

  put<T>(path: string, payload: unknown): Observable<ApiResponse<T>> {
    return this.handle(this.http.put<ApiResponse<T>>(buildApiUrl(path), payload));
  }

  patch<T>(path: string, payload: unknown): Observable<ApiResponse<T>> {
    return this.handle(this.http.patch<ApiResponse<T>>(buildApiUrl(path), payload));
  }

  delete<T>(path: string): Observable<ApiResponse<T>> {
    return this.handle(this.http.delete<ApiResponse<T>>(buildApiUrl(path)));
  }

  private handle<T>(request: Observable<ApiResponse<T>>): Observable<ApiResponse<T>> {
    return request.pipe(
      catchError((error: unknown) => throwError(() => this.errors.normalize(error))),
    );
  }
}
