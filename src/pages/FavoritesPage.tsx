import NoData from '@/components/common/NoData/NoData';
import PageTitle from '@/components/common/PageTitle/PageTitle';
import SearchCountText from '@/components/common/SearchCountText/SearchCountText';

const FavoritesPage = () => {
  return (
    <>
      <div className='py-1'>
        <PageTitle>내가 찜한 책</PageTitle>
      </div>
      <div className='pt-3'>
        <SearchCountText count={0} label='찜한 책' />
      </div>
      <div className='flex justify-center pt-30'>
        <NoData message='찜한 책이 없습니다.' />
      </div>
    </>
  );
};

export default FavoritesPage;
