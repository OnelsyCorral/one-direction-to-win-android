import { useContext } from 'react';

import { AuthContext } from '@/features/auth/auth-context';
import type { AuthContextValue } from '@/features/auth/types';

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
