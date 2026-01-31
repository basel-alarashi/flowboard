import AuthForm from '../../features/auth/components/AuthForm';
import { login } from '../../features/auth/auth.api';
import type { ApiResponse, AuthResponseDTO, LoginRequestDTO, User } from '@flowboard/shared';
import { useAuth } from '../../features/auth/auth.context';
import { useNavigate } from 'react-router';

const Login = () => {
    const auth = useAuth();
    const navigate = useNavigate();

    const onSubmit = async (req: LoginRequestDTO) => {
        const res = await login(req) as ApiResponse<AuthResponseDTO<User>>;
        if (res.success! && auth && auth.login) {
            auth.login(res.data!.accessToken);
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