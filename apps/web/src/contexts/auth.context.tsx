import { createContext, useContext } from 'react';
import type { AuthResponseDTO, User } from '@flowboard/shared';

export interface AuthState {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: AuthResponseDTO<User>) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthState | null>(null);

export const useAuth = () => useContext(AuthContext);
