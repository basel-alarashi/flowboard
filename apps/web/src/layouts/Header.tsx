import { useState } from 'react';
import { DarkThemeIcon, LightThemeIcon, LogoutIcon } from '../assets/Icons';
import { useAuth } from '../features/auth/auth.context';
import './header.css';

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
                <button className='header-btn' data-title={
                    theme === 'dark'
                        ? 'light theme'
                        : 'dark theme'
                } onClick={toggleTheme}>
                    {theme === 'dark'
                        ? <LightThemeIcon style={{ width: 24, height: 24 }} />
                        : <DarkThemeIcon style={{ width: 24, height: 24 }} />}
                </button>
                <button className='header-btn' data-title='logout' onClick={auth ? auth.logout : () => { }}>
                    <LogoutIcon style={{ transform: 'rotate(90deg)', width: 24, height: 24 }} />
                </button>
            </div>
        </header>
    );
};

export default Header;