import { useState, type ChangeEvent } from 'react';
import { HideIcon, ShowIcon } from '../../../assets/Icons';

type AuthFormItemProps = {
    type: string,
    name: string,
    label: string,
    placeholder: string,
    value: string,
    error: string,
    onChange: (e: ChangeEvent<HTMLInputElement>) => void
};

const AuthFormItem = ({ type, name, label, placeholder, value, error, onChange }: AuthFormItemProps) => {
    const [showPassword, setShowPassword] = useState<boolean>(false);

    return (
        <div className='form-item'>
            <label htmlFor={name}>{label}</label>
            {type === 'password'
                ? <div className='iconed-input'>
                    <input
                        autoComplete='off'
                        id={name}
                        placeholder={placeholder}
                        type={showPassword ? "text" : "password"}
                        name={name}
                        value={value}
                        onChange={onChange} />
                    <i onClick={() => setShowPassword(prev => !prev)}>
                        {showPassword ? <HideIcon /> : <ShowIcon />}
                    </i>
                </div>
                : <input
                    autoComplete='off'
                    placeholder={placeholder}
                    id={name}
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange} />
            }
            <span className='form-error'>{error}</span>
        </div>
    );
};

export default AuthFormItem;