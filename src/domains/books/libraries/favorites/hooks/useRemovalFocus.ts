import { type MouseEvent, useCallback, useRef } from 'react';

import useRemovalFocusEffect from '@/domains/books/libraries/favorites/hooks/effects/useRemovalFocusEffect';
import type {
  PendingRemovalFocus,
  RemovalFocusParams,
} from '@/domains/books/libraries/favorites/types/removalFocus';

const useRemovalFocus = ({ favorites }: RemovalFocusParams) => {
  const listRef = useRef<HTMLUListElement>(null);
  const countRef = useRef<HTMLParagraphElement>(null);
  const pendingRef = useRef<PendingRemovalFocus>(null);

  useRemovalFocusEffect({ listRef, countRef, pendingRef, favorites });

  const onRemovalFocusRequest = useCallback(
    ({ currentTarget }: MouseEvent<HTMLButtonElement>) => {
      const rows = [...(listRef.current?.children ?? [])];
      pendingRef.current = {
        rowIndex: rows.findIndex((row) => row.contains(currentTarget)),
      };
    },
    [],
  );

  return { listRef, countRef, onRemovalFocusRequest };
};

export default useRemovalFocus;
