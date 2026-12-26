import type { PageTitleProps } from '@/components/common/PageTitle/PageTitle.types';

const PageTitle = ({ children }: PageTitleProps) => {
  return <h1 className='text-title-2 text-[#1a1e27]'>{children}</h1>;
};

export default PageTitle;
