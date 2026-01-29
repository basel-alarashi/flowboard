import { useAuth } from './features/auth/AuthContext';
import { Navigate } from 'react-router-dom';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
    const auth = useAuth();

    if (auth?.isLoading) return null;
    if (!auth?.isAuthenticated) return <Navigate to="/login" />;

    return children;
}
