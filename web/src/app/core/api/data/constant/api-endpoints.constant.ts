export const API_ENDPOINTS = {
  auth: {
    register: '/api/auth/register',
    login: '/api/auth/login',
    refresh: '/api/auth/refresh',
    logout: '/api/auth/logout',
    logoutAll: '/api/auth/logout-all',
  },
  account: {
    me: '/api/account/me',
  },
} as const;

export const PUBLIC_AUTH_ENDPOINTS = [
  API_ENDPOINTS.auth.register,
  API_ENDPOINTS.auth.login,
  API_ENDPOINTS.auth.refresh,
] as const;
