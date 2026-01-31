import type { LoginRequestDTO, RegisterRequestDTO } from '@flowboard/shared';
import { useState } from 'react';
import { NavLink } from 'react-router';
import { HideIcon, ShowIcon } from '../../assets/Icons';
import { validateEmail } from '../../utils/emailValidator';
import { validatePassword } from '../../utils/passwordValidator';
import Loader from '../ui/Loader';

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
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [clicked, setClicked] = useState<boolean>(false);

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
        if (register && !passwordError.isValid) {
            setError(prev => ({ ...prev, password: passwordError.error }));
            setClicked(false);
            return;
        }

        try {
            await onSubmit(formData);
        } catch (error) {
            console.log(error);
        } finally {
            setClicked(false);
        }
    };

    return (
        <form onSubmit={submitHandler}>
            <h1>{register ? 'Register' : 'Login'}</h1>
            {register
                ? <div className='form-item'>
                    <label htmlFor='name'>User Name</label>
                    <input autoComplete='off' id='name' type="text" name='name' value={formData.name} onChange={onChange} />
                    <span className='form-error'>{error.name}</span>
                </div>
                : null}
            <div className='form-item'>
                <label htmlFor='email'>Email</label>
                <input autoComplete='off' id='email' type="text" name='email' value={formData.email} onChange={onChange} />
                <span className='form-error'>{error.email}</span>
            </div>
            <div className='form-item'>
                <label htmlFor='password'>Password</label>
                <div className='iconed-input'>
                    <input autoComplete='off' id='password' type={showPassword ? "text" : "password"}
                        name='password'
                        value={formData.password}
                        onChange={onChange} />
                    <i onClick={() => setShowPassword(prev => !prev)}>
                        {showPassword ? <HideIcon /> : <ShowIcon />}
                    </i>
                </div>
                <span className='form-error'>{error.password}</span>
            </div>
            <button type='submit'>{clicked ? <Loader color='var(--white-100)' /> : 'Submit'}</button>
            <NavLink to={register ? '/login' : '/register'}>{register ? "Already" : "Don't"} have an account</NavLink>
        </form>
    );
};

export default AuthForm;