import { Link } from 'react-router';

import type { HeaderMenuLinkProps } from '@/components/layout/HeaderMenuLink.types';

const HeaderMenuLink = ({ path, label, isCurrent }: HeaderMenuLinkProps) => {
  return (
    <Link
      aria-current={isCurrent ? 'page' : undefined}
      className='relative rounded-sm text-body-1 whitespace-nowrap text-text-primary after:absolute after:inset-x-0 after:top-7.25 after:h-px hover:after:bg-palette-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-palette-primary aria-[current=page]:after:bg-palette-primary'
      to={path}
    >
      {label}
    </Link>
  );
};

export default HeaderMenuLink;
