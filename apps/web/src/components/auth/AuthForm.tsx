import type { LoginRequestDTO, RegisterRequestDTO } from '@flowboard/shared';
import { useState } from 'react';
import { NavLink } from 'react-router';

type LoginSubmitHandler = (data: LoginRequestDTO) => void;
type RegisterSubmitHandler = (data: RegisterRequestDTO) => void;

const AuthForm = ({
    onSubmit, register = false
}: {
    onSubmit: LoginSubmitHandler | RegisterSubmitHandler, register?: boolean
}) => {
    const [formData, setFormData] = useState<RegisterRequestDTO>({
        name: '',
        email: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({
        ...prev,
        [e.target!.name!]: e.target.value
    }));

    const submitHandler = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const { name, email, password } = formData;
        onSubmit({ name, email, password });
    };

    return (
        <form onSubmit={submitHandler}>
            <h1>{register ? 'Register' : 'Login'}</h1>
            {register
                ? <div className='form-item'>
                    <label htmlFor='name'>User Name</label>
                    <input id='name' type="text" name='name' value={formData.name} onChange={onChange} />
                </div>
                : null}
            <div className='form-item'>
                <label htmlFor='email'>Email</label>
                <input id='email' type="email" name='email' value={formData.email} onChange={onChange} />
            </div>
            <div className='form-item'>
                <label htmlFor='password'>Password</label>
                <div className='iconed-input'>
                    <input id='password' type={showPassword ? "text" : "password"}
                        name='password'
                        value={formData.password}
                        onChange={onChange} />
                    <i onClick={() => setShowPassword(prev => !prev)}></i>
                </div>
            </div>
            <input type='submit' value='Submit' />
            <NavLink to={register ? '/login' : '/register'}>{register ? "Already" : "Don't"} have an account</NavLink>
        </form>
    );
};

export default AuthForm;