import { createContext } from 'react';

import type { SelectContextValue } from '@/core/components/Select/types';

export const SelectContext = createContext<SelectContextValue | undefined>(
  undefined,
);
