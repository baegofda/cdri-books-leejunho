import type { LinkProps } from 'react-router';

export interface HeaderMenuLinkProps {
  path: LinkProps['to'];
  label: string;
  isCurrent: boolean;
}
