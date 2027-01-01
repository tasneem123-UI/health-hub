'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from './hooks';
import { sessionToken } from '../../shared/lib/session';
import type { Session } from './types';
const AuthContext = createContext<{
  token: string | null;
  session?: Session;
  loading: boolean;
  error: Error | null;
  signIn: (token: string) => void;
  signOut: () => void;
  retry: () => void;
} | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const client = useQueryClient();
  const query = useSession(token);
  useEffect(() => {
    setToken(sessionToken.get());
    setReady(true);
  }, []);
  const signOut = useCallback(() => {
    sessionToken.clear();
    setToken(null);
    void client.cancelQueries();
    client.clear();
  }, [client]);
  const signIn = (value: string) => {
    void client.cancelQueries();
    client.clear();
    sessionToken.set(value);
    setToken(value);
  };
  useEffect(() => {
    window.addEventListener('auth:expired', signOut);
    return () => window.removeEventListener('auth:expired', signOut);
  }, [signOut]);
  return (
    <AuthContext.Provider
      value={{
        token,
        session: query.data,
        loading: !ready || (!!token && query.isPending),
        error: query.error,
        signIn,
        signOut,
        retry: () => {
          void query.refetch();
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('AuthProvider is required');
  return value;
}
