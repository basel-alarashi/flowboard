import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from '../auth.context';
import { tokenStorage } from '../../features/auth/auth.storage';
import { getMe } from '../../features/auth/auth.api';
import type { User, ApiResponse, AuthResponseDTO } from '@flowboard/shared';
import { useAlert } from '../alert.context';

function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const alert = useAlert();

    const hydrate = useCallback(async function () {
        const token = tokenStorage.get();
        if (!token) return setIsLoading(false);

        try {
            const res = await getMe() as ApiResponse<User>;
            setUser(res.data!);
        } catch (error) {
            const err = error as ApiResponse<unknown>;
            console.log(err);
            alert?.error(err.error
                ? `[${err.error.code}]: ${err.error.message}`
                : "Error at logging you in! Try again."
            );
            tokenStorage.clear();
        } finally {
            setIsLoading(false);
        }
    }, [alert]);

    function login(data: AuthResponseDTO<User>) {
        tokenStorage.set(data.accessToken!);
        setUser(data.user!);
    }

    function logout() {
        tokenStorage.clear();
        setUser(null);
    }

    useEffect(() => {
        hydrate();
    }, [hydrate]);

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

export default AuthProvider;