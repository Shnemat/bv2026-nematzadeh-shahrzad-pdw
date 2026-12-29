import { environment } from '../../../../environments/environment';

export function buildApiUrl(path: string): string {
  const baseUrl = environment.apiUrl.replace(/\/+$/, '');
  const endpoint = path.replace(/^\/+/, '');

  return `${baseUrl}/${endpoint}`;
}

export function isApiRequest(url: string): boolean {
  return url.startsWith(environment.apiUrl);
}

export function isApiEndpoint(url: string, endpoint: string): boolean {
  return url === buildApiUrl(endpoint);
}
