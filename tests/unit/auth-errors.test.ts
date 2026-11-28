import { describe, expect, it } from 'vitest';
import { getAuthErrorMessage } from '@/lib/auth/errors';

describe('getAuthErrorMessage', () => {
  it('maps duplicate email and Prisma unique constraint errors cleanly', () => {
    expect(getAuthErrorMessage({ code: 'P2002', message: 'Unique constraint failed' })).toBe(
      'An account with this email already exists. Try signing in.'
    );
    expect(getAuthErrorMessage({ code: 'user_already_exists', message: 'User already registered' })).toBe(
      'An account with this email already exists. Try signing in.'
    );
    expect(getAuthErrorMessage(new Error('A user with this email address has already been registered'))).toBe(
      'An account with this email already exists. Try signing in.'
    );
  });

  it('maps confirmation email and rate limit errors to clear user messages', () => {
    expect(getAuthErrorMessage(new Error('Error sending confirmation email'))).toBe(
      'We could not send the verification email right now. Please wait a moment and try again.'
    );
    expect(getAuthErrorMessage({ code: 'over_email_send_rate_limit', message: 'Too many requests' })).toBe(
      'Too many attempts. Please wait a moment and try again.'
    );
  });
});
