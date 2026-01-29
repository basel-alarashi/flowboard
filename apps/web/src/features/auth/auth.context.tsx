import { createContext } from 'react';
import type { User } from '@flowboard/shared';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthState | null>(null);
