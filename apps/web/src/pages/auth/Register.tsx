import AuthForm from '../../features/auth/components/AuthForm';
import { register } from '../../features/auth/auth.api';
import type { ApiResponse, AuthResponseDTO, RegisterRequestDTO, User } from '@flowboard/shared';
import { useNavigate } from 'react-router';

const Register = () => {
  const navigate = useNavigate();

  const onSubmit = async (req: RegisterRequestDTO) => {
    const res = await register(req) as ApiResponse<AuthResponseDTO<User>>;
    if (res.success!) {
      navigate('/login');
    } else {
      alert('Register failed!');
    }
  };

  return (
    <AuthForm onSubmit={onSubmit} register />
  );
};

export default Register;