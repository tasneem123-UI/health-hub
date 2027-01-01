import { sessionToken } from './session';
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
const baseUrl = (process.env.NEXT_PUBLIC_API_URL || '/api').replace(/\/$/, '');
type Options = { method?: string; body?: unknown; signal?: AbortSignal };
export async function api<T>(path: string, options: Options = {}): Promise<T> {
  const token = sessionToken.get();
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: options.method || 'GET',
      signal: options.signal,
      headers: {
        Accept: 'application/json',
        ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError(0, 'errors.network');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && token && token === sessionToken.get())
      window.dispatchEvent(new Event('auth:expired'));
    throw new ApiError(response.status, data?.message || 'errors.request');
  }
  return data as T;
}
export function searchParams(values: Record<string, string | undefined>) {
  const query = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value?.trim()) query.set(key, value.trim());
  });
  return query.size ? `?${query}` : '';
}
