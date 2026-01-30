import { useEffect, useState } from 'react';
import { AuthContext } from './auth.context';
import { tokenStorage } from './auth.storage';
import { getMe } from './auth.api';
import type { User, ApiResponse } from '@flowboard/shared';

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const token = tokenStorage.get();
        if (!token) {
            setIsLoading(false);
            return;
        }

        const fetchData = async () => {
            try {
                const res = await getMe() as ApiResponse<User>;
                setUser(res.data!);
            } catch (error) {
                console.log(error);
                tokenStorage.clear();
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const value = {
        user,
        setUser,
        isAuthenticated: !!user,
        isLoading,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
