import { useCallback, useEffect, useMemo, useState } from 'react';
import { COLLECTIONS_ITEMS } from '../data/collections';
import { TrousseauContext } from './contexts';

const STORAGE_KEY = 'grt-trousseau';

export function TrousseauProvider({ children }) {
  const [entries, setEntries] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore storage errors
    }
  }, [entries]);

  const addItem = useCallback((slug, note = '') => {
    setEntries((prev) => {
      const existing = prev.find((e) => e.slug === slug);
      if (existing) {
        if (!note || existing.note === note) return prev;
        return prev.map((e) => (e.slug === slug ? { ...e, note } : e));
      }
      return [...prev, { slug, note }];
    });
  }, []);

  const removeItem = useCallback((slug) => {
    setEntries((prev) => prev.filter((e) => e.slug !== slug));
  }, []);

  const toggleItem = useCallback((slug, note = '') => {
    setEntries((prev) => {
      if (prev.some((e) => e.slug === slug)) {
        return prev.filter((e) => e.slug !== slug);
      }
      return [...prev, { slug, note }];
    });
  }, []);

  const clearTrousseau = useCallback(() => setEntries([]), []);

  const items = useMemo(() => {
    return entries
      .map((entry) => {
        const product = COLLECTIONS_ITEMS.find((p) => p.slug === entry.slug);
        if (!product) return null;
        return { ...product, customNote: entry.note || '' };
      })
      .filter(Boolean);
  }, [entries]);

  const hasItem = useCallback(
    (slug) => entries.some((e) => e.slug === slug),
    [entries]
  );

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      isOpen,
      openDrawer: () => setIsOpen(true),
      closeDrawer: () => setIsOpen(false),
      addItem,
      removeItem,
      toggleItem,
      clearTrousseau,
      hasItem,
    }),
    [items, isOpen, addItem, removeItem, toggleItem, clearTrousseau, hasItem]
  );

  return <TrousseauContext.Provider value={value}>{children}</TrousseauContext.Provider>;
}
