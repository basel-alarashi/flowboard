import React from 'react';

type AppLayoutProps = {
  children: React.ReactNode;
};

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  return (
    <div>
      AppLayout
      {children}
    </div>
  );
};

export default AppLayout;