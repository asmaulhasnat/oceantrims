'use client';

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/${path}`, {
    ...options, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  const body = await response.json().catch(() => ({}));
  if (response.status === 401 && !path.startsWith('auth/login')) window.location.assign('/login?expired=1');
  if (!response.ok) throw new Error(Array.isArray(body.message) ? body.message.join('. ') : body.message || 'Unable to complete the request. Please try again.');
  return body as T;
}
