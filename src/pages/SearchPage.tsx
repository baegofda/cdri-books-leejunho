import NoData from '@/components/common/NoData/NoData';
import PageTitle from '@/components/common/PageTitle/PageTitle';
import SearchCountText from '@/components/common/SearchCountText/SearchCountText';

const SearchPage = () => {
  return (
    <>
      <PageTitle>도서 검색</PageTitle>
      <div className='pt-25.75'>
        <SearchCountText count={0} label='도서 검색 결과' />
      </div>
      <div className='flex justify-center pt-30'>
        <NoData message='검색된 결과가 없습니다.' />
      </div>
    </>
  );
};

export default SearchPage;
