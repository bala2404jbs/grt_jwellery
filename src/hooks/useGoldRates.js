import { useContext } from 'react';
import { GoldRateContext } from '../context/contexts';

export function useGoldRates() {
  const ctx = useContext(GoldRateContext);
  if (!ctx) {
    throw new Error('useGoldRates must be used within a GoldRateProvider');
  }
  return ctx;
}
