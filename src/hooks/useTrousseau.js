import { useContext } from 'react';
import { TrousseauContext } from '../context/contexts';

export function useTrousseau() {
  const ctx = useContext(TrousseauContext);
  if (!ctx) {
    throw new Error('useTrousseau must be used within a TrousseauProvider');
  }
  return ctx;
}
