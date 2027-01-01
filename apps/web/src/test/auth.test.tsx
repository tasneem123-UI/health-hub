import { it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Providers } from '../app/providers';
import { AuthPage } from '../features/auth/AuthPage';
import { api, ApiError } from '../shared/lib/api';
import { sessionToken } from '../shared/lib/session';
const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams(),
}));
it('login stores only the token and loads the current user and memberships from the API', async () => {
  const user = { _id: 'user', name: 'مريض', email: 'patient@example.com', accountType: 'PATIENT' };
  const fetcher = vi.fn(async (url: string) =>
    Response.json(
      url.endsWith('/login') ? { token: 'session-token', user } : { user, memberships: [] },
    ),
  );
  vi.stubGlobal('fetch', fetcher);
  render(
    <Providers>
      <AuthPage />
    </Providers>,
  );
  fireEvent.change(await screen.findByLabelText('Email address'), {
    target: { value: user.email },
  });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } });
  fireEvent.submit(screen.getByLabelText('Email address').closest('form')!);
  await waitFor(() => expect(replace).toHaveBeenCalledWith('/'));
  expect(sessionToken.get()).toBe('session-token');
  await waitFor(() =>
    expect(fetcher).toHaveBeenCalledWith(
      '/api/auth/me',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer session-token' }),
      }),
    ),
  );
  expect(sessionStorage.length).toBe(1);
});
it('expired sessions dispatch an expiry event and preserve the API status', async () => {
  sessionToken.set('expired-token');
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ message: 'Invalid token' }, { status: 401 })),
  );
  const listener = vi.fn();
  window.addEventListener('auth:expired', listener, { once: true });
  await expect(api('/auth/me')).rejects.toMatchObject({
    status: 401,
    message: 'Invalid token',
  });
  expect(listener).toHaveBeenCalledOnce();
});
it('network failures produce a clear API error', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }),
  );
  await expect(api('/doctors')).rejects.toBeInstanceOf(ApiError);
});
