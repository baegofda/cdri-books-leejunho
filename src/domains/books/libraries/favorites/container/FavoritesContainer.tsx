import { NoData } from '@/core/components/NoData';
import { PageTitle } from '@/core/components/PageTitle';
import { SearchCountText } from '@/core/components/SearchCountText';

const FavoritesContainer = () => {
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

export default FavoritesContainer;
