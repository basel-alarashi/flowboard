import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

type AppLayoutProps = {
  children: React.ReactNode;
};

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  return (
    <div className='app-wrapper'>
      <Sidebar />
      <div className='app-content'>
        <Header />
        <div className='app-outlet'>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AppLayout;