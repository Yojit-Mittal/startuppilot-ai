import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  cookieDelete: vi.fn(),
  cookieSet: vi.fn(),
  cookies: vi.fn(),
  createClient: vi.fn(),
  getAuthErrorMessage: vi.fn((error: unknown) => error instanceof Error ? error.message : 'Authentication failed'),
  headers: vi.fn(),
  revalidatePath: vi.fn(),
  syncAuthUser: vi.fn(),
}));

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('next/headers', () => ({ cookies: mocks.cookies, headers: mocks.headers }));
vi.mock('@/lib/auth/errors', () => ({ getAuthErrorMessage: mocks.getAuthErrorMessage }));
vi.mock('@/lib/auth/user-sync', () => ({ syncAuthUser: mocks.syncAuthUser }));
vi.mock('@/lib/supabase/server', () => ({ createClient: mocks.createClient }));

import { forgotPasswordAction, loginAction, logoutAction, resetPasswordAction, signupAction } from '@/app/auth/actions';

const password = 'StrongPass1!';
const auth = {
  getUser: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  signUp: vi.fn(),
  updateUser: vi.fn(),
};

describe('email and password authentication actions', () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';
    mocks.cookieDelete.mockReset();
    mocks.cookieSet.mockReset();
    mocks.cookies.mockResolvedValue({
      delete: mocks.cookieDelete,
      get: vi.fn(),
      set: mocks.cookieSet,
    });
    mocks.headers.mockResolvedValue(new Headers());
    mocks.createClient.mockResolvedValue({ auth });
    mocks.getAuthErrorMessage.mockClear();
    mocks.revalidatePath.mockReset();
    mocks.syncAuthUser.mockReset();
    Object.values(auth).forEach((method) => method.mockReset());
  });

  afterEach(() => {
    delete process.env.NEXT_PUBLIC_APP_URL;
  });

  it('signs up with email/password and sends verification through the shared callback', async () => {
    const user = { id: 'new-user' };
    auth.signUp.mockResolvedValue({ data: { session: null, user }, error: null });

    await expect(signupAction({
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      password,
      confirmPassword: password,
      acceptTerms: true,
    })).resolves.toMatchObject({ success: true, requiresVerification: true });

    expect(auth.signUp).toHaveBeenCalledWith(expect.objectContaining({
      email: 'ada@example.com',
      password,
      options: expect.objectContaining({
        data: { full_name: 'Ada Lovelace' },
        emailRedirectTo: 'http://localhost:3000/auth/callback?next=%2Flogin%3Fverified%3D1',
      }),
    }));
    expect(mocks.syncAuthUser).toHaveBeenCalledWith(user);
  });

  it('returns a friendly message when signup detects an already-registered email via empty identities', async () => {
    auth.signUp.mockResolvedValue({ data: { session: null, user: { id: 'existing', identities: [] } }, error: null });

    await expect(signupAction({
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      password,
      confirmPassword: password,
      acceptTerms: true,
    })).resolves.toMatchObject({
      success: false,
      message: 'An account with this email already exists. Try signing in.',
    });

    expect(mocks.syncAuthUser).not.toHaveBeenCalled();
  });

  it('signs in with email/password and preserves the requested session duration', async () => {
    const user = { id: 'existing-user' };
    auth.signInWithPassword.mockResolvedValue({ data: { session: { access_token: 'token' }, user }, error: null });

    await expect(loginAction({ email: 'ada@example.com', password, rememberMe: true })).resolves.toMatchObject({ success: true });

    expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: 'ada@example.com', password });
    expect(mocks.syncAuthUser).toHaveBeenCalledWith(user);
    expect(mocks.cookieSet).toHaveBeenCalledWith('sp_remember', '1', expect.objectContaining({ httpOnly: true, maxAge: 2_592_000 }));
  });

  it('sends reset links through the callback and updates an authenticated recovery session', async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ error: null });
    await expect(forgotPasswordAction({ email: 'ada@example.com' })).resolves.toMatchObject({ success: true });
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith('ada@example.com', {
      redirectTo: 'http://localhost:3000/auth/callback?next=%2Freset-password',
    });

    auth.getUser.mockResolvedValue({ data: { user: { id: 'existing-user' } } });
    auth.updateUser.mockResolvedValue({ error: null });
    auth.signOut.mockResolvedValue({ error: null });
    await expect(resetPasswordAction({ password, confirmPassword: password })).resolves.toMatchObject({ success: true });
    expect(auth.updateUser).toHaveBeenCalledWith({ password });
    expect(auth.signOut).toHaveBeenCalledTimes(1);
  });

  it('signs out and clears the remember-me cookie', async () => {
    auth.signOut.mockResolvedValue({ error: null });

    await logoutAction();

    expect(auth.signOut).toHaveBeenCalledTimes(1);
    expect(mocks.cookieDelete).toHaveBeenCalledWith('sp_remember');
  });
});
