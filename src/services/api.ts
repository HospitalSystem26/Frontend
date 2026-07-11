export const AUTH_API = 'http://localhost:8081';
export const PHARMACY_API = 'http://localhost:8082';
export const LAB_API = 'http://localhost:8083';

// ── Token helpers ─────────────────────────────────────────────────────────
// All three functions read/write from localStorage under the key 'authToken'
// so they stay in sync with useAuth.tsx and axiosInstance.ts which both
// use localStorage.getItem('authToken').
export const getAuthToken = () => localStorage.getItem('authToken');
export const setAuthToken = (token: string) => localStorage.setItem('authToken', token);
export const removeAuthToken = () => localStorage.removeItem('authToken');

/**
 * A thin wrapper around fetch that attaches the Authorization header
 * and throws on non-ok HTTP responses.
 */
export const authFetch = async (url: string, options: RequestInit = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(url, { ...options, headers });

  if (!response.ok) {
    let errorMessage = `HTTP Error ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorMessage;
    } catch (e) {
      // Not JSON — keep the default message
    }
    throw new Error(errorMessage);
  }

  // Return null on 204 No Content
  if (response.status === 204) {
    return null;
  }

  return response.json();
};