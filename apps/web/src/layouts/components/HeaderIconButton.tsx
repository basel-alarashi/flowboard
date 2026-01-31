import React from 'react';

type HeaderIconButtonProps = {
    title: string,
    icon: React.ReactNode,
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => void
};

const HeaderIconButton = ({ title, icon, onClick }: HeaderIconButtonProps) => {
    return (
        <button className='header-btn' data-title={title} onClick={onClick}>
            {icon}
        </button>
    );
};

export default HeaderIconButton;