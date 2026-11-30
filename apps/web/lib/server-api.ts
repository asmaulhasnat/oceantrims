import 'server-only';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import type { User } from './types';

const apiUrl = () => process.env.API_URL || 'http://127.0.0.1:3001';

export async function serverApi<T>(path: string): Promise<T> {
  const token = (await cookies()).get('ocean_session')?.value;
  const response = await fetch(`${apiUrl()}/api/${path}`, {
    headers: token && /^[a-f0-9]{64}$/.test(token) ? { cookie: `ocean_session=${token}` } : {}, cache: 'no-store', signal: AbortSignal.timeout(8000),
  });
  if (response.status === 401) redirect('/login?expired=1');
  if (!response.ok) throw new Error('The workspace service is temporarily unavailable. Please try again.');
  return response.json() as Promise<T>;
}

export const getSession = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get('ocean_session')?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const response = await fetch(`${apiUrl()}/api/auth/me`, { headers: { cookie: `ocean_session=${token}` }, cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error('Unable to verify your session. Please try again.');
  return response.json() as Promise<User>;
});

export async function requireUser() {
  const user = await getSession();
  if (!user) redirect('/login');
  return user;
}
