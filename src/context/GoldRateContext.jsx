import { useMemo, useState } from 'react';
import { GOLD_RATES } from '../data/rates';
import { GoldRateContext, formatINR } from './contexts';

export function GoldRateProvider({ children }) {
  const cityList = useMemo(() => Object.keys(GOLD_RATES.cities), []);
  const [city, setCityState] = useState(() => {
    try {
      const saved = localStorage.getItem('grt-city');
      if (saved && GOLD_RATES.cities[saved]) return saved;
    } catch {
      // ignore
    }
    return 'Chennai';
  });

  const setCity = (nextCity) => {
    if (!GOLD_RATES.cities[nextCity]) return;
    setCityState(nextCity);
    try {
      localStorage.setItem('grt-city', nextCity);
    } catch {
      // ignore
    }
  };

  const currentRate = GOLD_RATES.cities[city] || GOLD_RATES.cities.Chennai;

  const value = useMemo(
    () => ({
      city,
      setCity,
      cities: cityList,
      allRates: GOLD_RATES.cities,
      currentRate,
      updatedAt: GOLD_RATES.updatedAt,
      source: GOLD_RATES.source,
      formatINR,
    }),
    [city, cityList, currentRate]
  );

  return <GoldRateContext.Provider value={value}>{children}</GoldRateContext.Provider>;
}
