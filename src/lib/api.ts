// Client API helper keeping auth token strictly in memory (never localStorage).

let memoryToken: string | null = (() => {
  try { return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('onespot_access_token') : null; }
  catch { return null; }
})();

export function setAuthToken(token: string | null): void {
  memoryToken = token;
  try {
    if (typeof sessionStorage !== 'undefined') {
      if (token) sessionStorage.setItem('onespot_access_token', token);
      else sessionStorage.removeItem('onespot_access_token');
    }
  } catch { /* session storage can be disabled; in-memory auth still works */ }
}

export function getAuthToken(): string | null {
  return memoryToken;
}

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = 'api_error') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }
  if (options.body && typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(path, { ...options, headers });
  const contentType = res.headers.get('content-type') ?? '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const message =
      (data && (data.message || data.error)) || `Request failed with status ${res.status}`;
    const code = (data && data.error) || 'api_error';
    throw new ApiError(message, res.status, code);
  }
  return data as T;
}
