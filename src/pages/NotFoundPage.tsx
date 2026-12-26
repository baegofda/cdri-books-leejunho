import { Link } from 'react-router';

import PageTitle from '@/components/common/PageTitle/PageTitle';
import { ROUTE_PATHS } from '@/constants/routePaths';

const NotFoundPage = () => {
  return (
    <div className='flex flex-col items-center gap-6 pt-47'>
      <PageTitle>페이지를 찾을 수 없습니다.</PageTitle>
      <Link
        className='rounded-sm text-caption text-palette-primary underline focus-outline'
        to={ROUTE_PATHS.SEARCH}
      >
        도서 검색으로 가기
      </Link>
    </div>
  );
};

export default NotFoundPage;
