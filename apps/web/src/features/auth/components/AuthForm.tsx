import type { LoginRequestDTO, RegisterRequestDTO, ApiResponse } from '@flowboard/shared';
import { useState } from 'react';
import { NavLink } from 'react-router';
import { validateEmail } from '../../../utils/emailValidator';
import { validatePassword } from '../../../utils/passwordValidator';
import Loader from '../../../components/ui/Loader';
import AuthFormItem from './AuthFormItem';
import { useAlert } from '../../../contexts/alert.context';

type LoginSubmitHandler = (data: LoginRequestDTO) => void;
type RegisterSubmitHandler = (data: RegisterRequestDTO) => void;

const initialState = {
    name: '',
    email: '',
    password: ''
};

const AuthForm = ({
    onSubmit, register = false
}: {
    onSubmit: LoginSubmitHandler | RegisterSubmitHandler, register?: boolean
}) => {
    const [formData, setFormData] = useState<RegisterRequestDTO>(initialState);
    const [error, setError] = useState(initialState);
    const [clicked, setClicked] = useState<boolean>(false);
    const alert = useAlert();

    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({
        ...prev,
        [e.target!.name!]: e.target.value
    }));

    const submitHandler = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setClicked(true);
        setError(initialState);

        await new Promise(resolve => setTimeout(resolve, 1000));

        if (register && !formData.name) {
            setError(prev => ({ ...prev, name: 'Name field is required!' }));
            setClicked(false);
            return;
        }

        const emailError = validateEmail(formData.email);
        if (!emailError.isValid) {
            setError(prev => ({ ...prev, email: emailError.error }));
            setClicked(false);
            return;
        }

        const passwordError = validatePassword(formData.password);
        if (!passwordError.isValid) {
            setError(prev => ({ ...prev, password: passwordError.error }));
            setClicked(false);
            return;
        }

        try {
            await onSubmit(formData);
        } catch (error) {
            const err = error as ApiResponse<unknown>;
            console.log(err);

            alert?.error(err.error
                ? `[${err.error.code}]: ${err.error.message}`
                : "Error at logging you in! Try again."
            );
        } finally {
            setClicked(false);
        }
    };

    return (
        <form onSubmit={submitHandler}>
            <h1>{register ? 'Register' : 'Login'}</h1>
            {register
                ? <AuthFormItem
                    type='text'
                    name='name'
                    value={formData.name}
                    label='User Name'
                    placeholder='Enter you name'
                    onChange={onChange}
                    error={error.name} />
                : null}
            <AuthFormItem
                type='text'
                name='email'
                value={formData.email}
                label='Email'
                placeholder='Enter your email'
                onChange={onChange}
                error={error.email} />
            <AuthFormItem
                type='password'
                name='password'
                value={formData.password}
                label='Password'
                placeholder='Enter your password'
                onChange={onChange}
                error={error.password} />
            <button type='submit'>{clicked ? <Loader color='var(--white-100)' /> : 'Submit'}</button>
            <NavLink to={register ? '/login' : '/register'}>{register ? "Already" : "Don't"} have an account</NavLink>
        </form>
    );
};

export default AuthForm;