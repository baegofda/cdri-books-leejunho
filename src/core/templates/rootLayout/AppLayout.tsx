import { Outlet } from 'react-router';

import { Header } from '@/core/templates/rootLayout/Header';

const AppLayout = () => {
  return (
    <div className='min-w-251.5'>
      <Header />
      <main className='mx-auto w-240 pt-20'>
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
