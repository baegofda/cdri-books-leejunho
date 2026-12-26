import { useEffect } from 'react';

import type { InitialFocusEffectParams } from '@/domains/books/libraries/search/types/detailSearch';

const useInitialFocusEffect = ({ elementRef }: InitialFocusEffectParams) => {
  useEffect(() => {
    elementRef.current?.focus();
  }, [elementRef]);
};

export default useInitialFocusEffect;
