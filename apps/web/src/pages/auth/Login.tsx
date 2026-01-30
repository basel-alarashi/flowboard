import AuthForm from '../../components/auth/AuthForm';
import { login } from '../../features/auth/auth.api';
import type { ApiResponse, AuthResponseDTO, LoginRequestDTO, User } from '@flowboard/shared';
import { useAuth } from '../../features/auth/AuthContext';
import { tokenStorage } from '../../features/auth/auth.storage';
import { useNavigate } from 'react-router';

const Login = () => {
    const auth = useAuth();
    const navigate = useNavigate();

    const onSubmit = async (req: LoginRequestDTO) => {
        const res = await login(req) as ApiResponse<AuthResponseDTO<User>>;
        if (res.success!) {
            if (auth && typeof auth.setUser === 'function') {
                auth.setUser(res.data!.user);
            }
            tokenStorage.set(res.data!.accessToken);
            navigate('/boards');
        } else {
            alert('Login failed!');
        }
    }

    return (
        <AuthForm onSubmit={onSubmit} />
    );
};

export default Login;