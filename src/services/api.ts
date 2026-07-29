// ── API Base URLs ──────────────────────────────────────────────────────────
//
// In LOCAL DEVELOPMENT:  each service runs on its own port (localhost:808x)
//                        → set via .env.development (or defaults below)
//
// In PRODUCTION (EKS):   all services sit behind a single AWS ALB.
//                        Every constant resolves to the same ALB base URL.
//                        The Ingress routes requests to the right service
//                        based on the URL path (e.g. /auth/*, /api/v1/appointments/*)
//                        → set VITE_API_BASE_URL at Docker build time:
//                          docker build --build-arg VITE_API_BASE_URL=http://<ALB_URL> .
//
// ⚠️  Vite bakes these values into the JS bundle at build time.
//     Never put secrets here — only base URLs.
// ──────────────────────────────────────────────────────────────────────────

const getApiUrl = (fallbackPortUrl: string): string => {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  if (typeof window !== 'undefined') {
    // In browser: if not running on local Vite dev server port 5173 or 3000,
    // use relative path "" so requests route through Nginx proxy / Ingress
    if (window.location.port !== '5173' && window.location.port !== '3000') {
      return '';
    }
  }
  return fallbackPortUrl;
};

export const AUTH_API         = getApiUrl(import.meta.env.VITE_AUTH_API         ?? 'http://localhost:8081');
export const PHARMACY_API     = getApiUrl(import.meta.env.VITE_PHARMACY_API     ?? 'http://localhost:8082');
export const LAB_API          = getApiUrl(import.meta.env.VITE_LAB_API          ?? 'http://localhost:8083');
export const PATIENT_API      = getApiUrl(import.meta.env.VITE_PATIENT_API      ?? 'http://localhost:8084');
export const DOCTOR_API       = getApiUrl(import.meta.env.VITE_DOCTOR_API       ?? 'http://localhost:8085');
export const APPOINTMENT_API  = getApiUrl(import.meta.env.VITE_APPOINTMENT_API  ?? 'http://localhost:8086');
export const BILLING_API      = getApiUrl(import.meta.env.VITE_BILLING_API      ?? 'http://localhost:8087');
export const NOTIFICATION_API = getApiUrl(import.meta.env.VITE_NOTIFICATION_API ?? 'http://localhost:8088');
export const ADMISSIONS_API   = getApiUrl(import.meta.env.VITE_ADMISSIONS_API   ?? 'http://localhost:8089');
export const INVENTORY_API    = getApiUrl(import.meta.env.VITE_INVENTORY_API    ?? 'http://localhost:8090');

const TOKEN_KEY = 'token';
const REFRESH_TOKEN_KEY = 'refreshToken';

// ── Token helpers ─────────────────────────────────────────────────────────
export const getAuthToken = () => sessionStorage.getItem(TOKEN_KEY);
export const getRefreshToken = () => sessionStorage.getItem(REFRESH_TOKEN_KEY);

/** Stores both tokens returned by /auth/login, /auth/refresh, etc. */
export const setAuthTokens = (accessToken: string, refreshToken?: string) => {
  sessionStorage.setItem(TOKEN_KEY, accessToken);
  if (refreshToken) sessionStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

export const removeAuthTokens = () => {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
};

/**
 * Reads the backend's ApiErrorResponse shape:
 * { status, error, message, timestamp, validationErrors? }
 * and returns the most useful message to show a user — field-level
 * validation errors if present (the generic top-level message on those
 * is just "One or more fields failed validation", which isn't useful on
 * its own), otherwise the top-level message, otherwise a fallback.
 */
export const parseApiError = async (response: Response, fallback: string): Promise<string> => {
  try {
    const data = await response.json();
    if (data.validationErrors && Object.keys(data.validationErrors).length > 0) {
      return Object.values(data.validationErrors).join(' ');
    }
    return data.message || fallback;
  } catch {
    return fallback;
  }
};

// ── Token refresh (single-flight — concurrent 401s share one refresh call) ─
let refreshPromise: Promise<string | null> | null = null;

const performRefresh = async (): Promise<string | null> => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await fetch(`${AUTH_API}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!response.ok) return null;

    const data = await response.json();
    setAuthTokens(data.accessToken, data.refreshToken);
    return data.accessToken as string;
  } catch {
    return null;
  }
};

const refreshAccessToken = (): Promise<string | null> => {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
};

const forceLogout = () => {
  removeAuthTokens();
  if (window.location.pathname !== '/') {
    window.location.href = '/';
  }
};

/**
 * A thin wrapper around fetch that attaches the Authorization header,
 * transparently refreshes an expired access token once on a 401, and
 * throws on non-ok HTTP responses (using parseApiError for a useful message).
 */
export const authFetch = async (url: string, options: RequestInit = {}) => {
  const isAuthEndpoint = url.includes('/auth/refresh') || url.includes('/auth/login');

  const doFetch = async (): Promise<Response> => {
    const token = getAuthToken();
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    return fetch(url, { ...options, headers });
  };

  let response = await doFetch();

  if (response.status === 401 && !isAuthEndpoint && getRefreshToken()) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      response = await doFetch(); // retry once with the refreshed token
    } else {
      forceLogout();
      throw new Error('Your session has expired. Please log in again.');
    }
  }

  if (!response.ok) {
    throw new Error(await parseApiError(response, `HTTP Error ${response.status}`));
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
};
