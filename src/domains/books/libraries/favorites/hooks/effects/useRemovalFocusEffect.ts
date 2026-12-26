import { useEffect } from 'react';

import { FAVORITE_BUTTON_SELECTOR } from '@/domains/books/libraries/favorites/constants/favoriteButtonSelector';
import type { RemovalFocusEffectParams } from '@/domains/books/libraries/favorites/types/removalFocus';

const useRemovalFocusEffect = ({
  listRef,
  countRef,
  pendingRef,
  favorites,
}: RemovalFocusEffectParams) => {
  useEffect(() => {
    const pending = pendingRef.current;

    if (!pending) return;

    pendingRef.current = null;
    const rows = [...(listRef.current?.children ?? [])];
    const nextRow = rows[pending.rowIndex] ?? rows.at(-1);
    const nextButton = nextRow?.querySelector<HTMLButtonElement>(
      FAVORITE_BUTTON_SELECTOR,
    );
    const nextTarget = nextButton ?? countRef.current;
    nextTarget?.focus();
  }, [listRef, countRef, pendingRef, favorites]);
};

export default useRemovalFocusEffect;
