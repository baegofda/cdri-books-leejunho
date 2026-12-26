import { createContext } from 'react';

import type { SelectContextValue } from '@/components/common/Select/Select.types';

export const SelectContext = createContext<SelectContextValue | undefined>(
  undefined,
);
