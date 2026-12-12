import { API_URL, BEARER_TOKEN_KEY, tokenStorage } from '@/lib/auth';

export const isBackendConfigured = (): boolean => API_URL.length > 0;

/** The error the server sent, so screens can show its message instead of a generic one. */
export class ApiError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

export const getBearerToken = async (): Promise<string | null> => {
  try {
    return await tokenStorage.getItem(BEARER_TOKEN_KEY);
  } catch {
    return null;
  }
};

export const apiCall = async <T>(endpoint: string, options?: RequestInit): Promise<T> => {
  if (!isBackendConfigured()) throw new ApiError('not_configured', 'Sin conexión al servidor.');

  const token = await getBearerToken();
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string; message?: string };
    throw new ApiError(body.error ?? `http_${response.status}`, body.message ?? 'No se pudo completar la operación.');
  }

  return (await response.json()) as T;
};

export const apiGet = <T>(endpoint: string) => apiCall<T>(endpoint, { method: 'GET' });

export const apiPost = <T>(endpoint: string, data: unknown) =>
  apiCall<T>(endpoint, { method: 'POST', body: JSON.stringify(data) });

export const apiDelete = <T>(endpoint: string) => apiCall<T>(endpoint, { method: 'DELETE' });
