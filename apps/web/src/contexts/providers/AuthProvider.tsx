import { useEffect, useState } from 'react';
import { AuthContext } from '../auth.context';
import { tokenStorage } from '../../features/auth/auth.storage';
import { getMe } from '../../features/auth/auth.api';
import type { User, ApiResponse } from '@flowboard/shared';

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    async function hydrate() {
        const token = tokenStorage.get();
        if (!token) return setIsLoading(false);

        try {
            const res = await getMe() as ApiResponse<User>;
            setUser(res.data!);
        } catch (error) {
            console.log(error);
            tokenStorage.clear();
        } finally {
            setIsLoading(false);
        }
    }

    function login(token: string) {
        tokenStorage.set(token);
        hydrate();
    }

    function logout() {
        tokenStorage.clear();
        setUser(null);
    }

    useEffect(() => {
        hydrate();
    }, []);

    const value = {
        user,
        setUser,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
