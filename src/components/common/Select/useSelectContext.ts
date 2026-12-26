import { useContext } from 'react';

import { SelectContext } from '@/components/common/Select/selectContext';

const useSelectContext = () => {
  const context = useContext(SelectContext);

  if (!context) {
    throw new Error('Select의 부분 컴포넌트는 Select 안에서만 쓸 수 있습니다.');
  }

  return context;
};

export default useSelectContext;
