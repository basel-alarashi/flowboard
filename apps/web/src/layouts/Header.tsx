import { useState } from 'react';
import { DarkThemeIcon, LightThemeIcon, LogoutIcon } from '../assets/Icons';
import { useAuth } from '../contexts/auth.context';
import './styles/header.css';
import HeaderIconButton from './components/HeaderIconButton';

const Header = () => {
    const [theme, setTheme] = useState<string>(document.documentElement.dataset.theme!);
    const auth = useAuth();

    const toggleTheme = () => {
        const newTheme = theme === 'dark'
            ? 'light'
            : 'dark';
        document.documentElement.dataset.theme = newTheme;
        setTheme(newTheme);
    };

    return (
        <header className='header'>
            <div className='header-item'></div>
            <div className='header-item'>
                <HeaderIconButton
                    title={theme === 'dark' ? 'light theme' : 'dark theme'}
                    icon={
                        theme === 'dark'
                            ? <LightThemeIcon className='header-icon' />
                            : <DarkThemeIcon className='header-icon' />
                    } onClick={toggleTheme} />
                <HeaderIconButton
                    title='logout'
                    onClick={auth ? auth.logout : () => { }}
                    icon={<LogoutIcon style={{ transform: 'rotate(90deg)', width: 24, height: 24 }} />} />
            </div>
        </header>
    );
};

export default Header;