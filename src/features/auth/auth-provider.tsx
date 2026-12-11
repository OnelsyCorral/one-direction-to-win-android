import { useEffect, useState, type ReactNode } from 'react';

import { useAccountRefresh } from '@/features/auth/hooks/use-account-refresh';
import { AuthContext } from '@/features/auth/auth-context';
import type { AuthUser } from '@/features/auth/types';
import { useOdiStore } from '@/features/odi/store/odi-store';
import { authClient, clearAuthTokens } from '@/lib/auth';

/**
 * Owns the session. The account data itself never lives here: when a session appears the
 * ODIN store reads it from the server, and when it ends the local copy is dropped.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const refreshAccount = useOdiStore((s) => s.refresh);
  const clearAccount = useOdiStore((s) => s.clearAccount);

  async function fetchUser() {
    try {
      setLoading(true);
      // The bearer is stored by authClient's `onSuccess` hook from the `set-auth-jwt`
      // header this call brings back; the session id in the body is not a JWT.
      const session = await authClient.getSession();
      if (session?.data?.user) {
        setUser(session.data.user as AuthUser);
        return;
      }
      if (!session?.error || session.error.status === 401) {
        // Signed out for real: a 5xx or a network error says nothing about the session.
        setUser(null);
        await clearAuthTokens();
        return;
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUser();
    const intervalID = setInterval(fetchUser, 5 * 60 * 1000);
    return () => clearInterval(intervalID);
  }, []);

  // A session means server-backed data: read it, and on every return to the app re-read it
  // so a change approved elsewhere (a deposit, a settled bet) shows without reopening.
  useAccountRefresh(user?.id, refreshAccount);

  useEffect(() => {
    if (!user) clearAccount();
  }, [user?.id]);

  async function signInWithEmail(email: string, password: string) {
    const { error } = await authClient.signIn.email({ email: email.trim(), password });
    if (error) throw new Error(error.message || 'No pudimos iniciar sesión con esos datos.');
    await fetchUser();
  }

  async function signUpWithEmail(email: string, password: string, name?: string) {
    const { error } = await authClient.signUp.email({ email: email.trim(), password, name: name ?? '' });
    if (error) throw new Error(error.message || 'No pudimos crear la cuenta.');
    await fetchUser();
  }

  async function signOut() {
    try {
      await authClient.signOut();
    } catch {
      // The local session goes regardless: what matters is that this phone forgets it.
    }
    setUser(null);
    await clearAuthTokens();
  }

  async function requestPasswordReset(email: string) {
    const { error } = await authClient.requestPasswordReset({ email: email.trim() });
    if (error) throw new Error(error.message || 'No pudimos enviar el enlace de recuperación.');
  }

  async function resetPassword(token: string, newPassword: string) {
    const { error } = await authClient.resetPassword({ token, newPassword });
    if (error) throw new Error(error.message || 'No pudimos cambiar la contraseña.');
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        fetchUser,
        requestPasswordReset,
        resetPassword,
      }}>
      {children}
    </AuthContext.Provider>
  );
}
