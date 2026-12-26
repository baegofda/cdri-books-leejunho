import { matchPath, useLocation } from 'react-router';

import { HEADER_MENUS } from '@/core/templates/rootLayout/Header/constants';
import HeaderMenuLink from '@/core/templates/rootLayout/Header/HeaderMenuLink';

const Header = () => {
  const { pathname } = useLocation();

  return (
    <header className='flex h-20 justify-center bg-palette-white'>
      <div className='flex w-full max-w-480 items-center pl-40'>
        <img
          alt='CERTICOS BOOKS'
          className='mr-100'
          height={32}
          src='/images/logo.svg'
          width={207}
        />
        <nav className='flex gap-14'>
          {HEADER_MENUS.map(({ path, label }) => {
            return (
              <HeaderMenuLink
                isCurrent={Boolean(matchPath(path, pathname))}
                key={path}
                label={label}
                path={path}
              />
            );
          })}
        </nav>
      </div>
    </header>
  );
};

export default Header;
