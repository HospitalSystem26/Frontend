// Base URL comes from .env — see VITE_API_BASE_URL. Vite only exposes env vars
// prefixed with VITE_ to the client, and only import.meta.env (not process.env) works here.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  // Fails loudly at startup instead of silently calling a broken relative URL
  console.warn(
    'VITE_API_BASE_URL is not set — add it to your .env file, e.g. VITE_API_BASE_URL=http://localhost:8080'
  );
}

interface ApiResponseShape<T> {
  success?: boolean;
  message?: string;
  data: T;
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// Central fetch wrapper: builds the full URL, attaches the JWT (if present),
// parses JSON, and unwraps the {message, data} envelope your ApiResponse uses.
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('authToken');

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    const message = body?.message || `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status);
  }

  const parsed = body as ApiResponseShape<T>;
  return parsed.data;
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path, { method: 'GET' }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
};

export { ApiError };