import { useCallback, useEffect, useMemo, useState } from 'react';
import { GOLD_RATES } from '../data/rates';
import { findNearestCity, reverseGeocodeLabel } from '../utils/geo';
import { GoldRateContext, formatINR } from './contexts';

const LIVE_CACHE_KEY = 'grt-live-rates-cache';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const TROY_OZ_TO_GRAMS = 31.1034768;
const INDIA_RETAIL_FACTOR = 1.075;

const CITY_PREMIUMS = {
  Chennai: 0,
  Coimbatore: 0,
  Madurai: 0,
  Bengaluru: 15,
  Hyderabad: 10,
  Kochi: 5,
  Mumbai: -10,
};

function buildAllCityRates(base) {
  const result = {};
  Object.entries(GOLD_RATES.cities).forEach(([cityName, fallback]) => {
    const diff = CITY_PREMIUMS[cityName] ?? 0;
    const k24 = base.k24 + diff;
    const k22 = base.k22 + Math.round(diff * 0.92);
    const k18 = base.k18 + Math.round(diff * 0.75);
    const delta = k22 - fallback.k22;
    result[cityName] = {
      ...fallback,
      k24,
      k22,
      k18,
      silver: base.silver ?? fallback.silver,
      delta22: delta === 0 ? fallback.delta22 : `${delta > 0 ? '+' : ''}₹${delta}`,
    };
  });
  return result;
}

async function fetchLiveSpotRates() {
  const ctrl = new AbortController();
  const timeout = setTimeout(() => ctrl.abort(), 5500);

  try {
    // 1. Try Vercel serverless proxy (/api/rates) first
    try {
      const apiRes = await fetch('/api/rates', { signal: ctrl.signal });
      const contentType = apiRes.headers.get('content-type') || '';
      if (apiRes.ok && contentType.includes('application/json')) {
        const json = await apiRes.json();
        if (json?.live && json?.base?.k24) {
          return {
            base: json.base,
            source: json.source || 'Live Bullion Feed',
            updatedAt: json.updatedAt || 'Live Now',
          };
        }
      }
    } catch {
      // Fallback to direct public spot feed when /api/rates is unavailable (e.g., local Vite dev)
    }

    // 2. Public CoinGecko LBMA-backed PAXG spot rate in INR (no API key required)
    const cgRes = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=pax-gold,kinesis-silver&vs_currencies=inr',
      { signal: ctrl.signal }
    );
    if (cgRes.ok) {
      const data = await cgRes.json();
      const paxgInr = data?.['pax-gold']?.inr;
      const kagInr = data?.['kinesis-silver']?.inr;
      if (paxgInr) {
        const k24 = Math.round((paxgInr / TROY_OZ_TO_GRAMS) * INDIA_RETAIL_FACTOR);
        const k22 = Math.round(k24 * 0.9167);
        const k18 = Math.round(k24 * 0.75);
        const silver = kagInr
          ? Math.round((kagInr / TROY_OZ_TO_GRAMS) * INDIA_RETAIL_FACTOR)
          : GOLD_RATES.cities.Chennai.silver;
        return {
          base: { k24, k22, k18, silver },
          source: 'Live Spot Market Feed (INR)',
          updatedAt:
            new Date().toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
            }) + ' IST',
        };
      }
    }
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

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

  const [liveState, setLiveState] = useState(() => {
    try {
      const cached = sessionStorage.getItem(LIVE_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Date.now() - parsed.ts < CACHE_TTL_MS && parsed.base) {
          return {
            allRates: buildAllCityRates(parsed.base),
            updatedAt: parsed.updatedAt,
            source: parsed.source,
            isLiveFeed: true,
          };
        }
      }
    } catch {
      // ignore
    }
    return {
      allRates: GOLD_RATES.cities,
      updatedAt: GOLD_RATES.updatedAt,
      source: GOLD_RATES.source,
      isLiveFeed: false,
    };
  });

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [userCoords, setUserCoords] = useState(null);
  const [geoLabel, setGeoLabel] = useState('');
  const [isDetectingCity, setIsDetectingCity] = useState(false);
  const [geoError, setGeoError] = useState('');

  const setCity = useCallback((nextCity) => {
    if (!GOLD_RATES.cities[nextCity]) return;
    setCityState(nextCity);
    try {
      localStorage.setItem('grt-city', nextCity);
    } catch {
      // ignore
    }
  }, []);

  const refreshRates = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const live = await fetchLiveSpotRates();
      if (live?.base) {
        const nextAll = buildAllCityRates(live.base);
        setLiveState({
          allRates: nextAll,
          updatedAt: live.updatedAt,
          source: live.source,
          isLiveFeed: true,
        });
        try {
          sessionStorage.setItem(
            LIVE_CACHE_KEY,
            JSON.stringify({
              ts: Date.now(),
              base: live.base,
              updatedAt: live.updatedAt,
              source: live.source,
            })
          );
        } catch {
          // ignore
        }
      }
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!liveState.isLiveFeed) {
      refreshRates();
    }
  }, [liveState.isLiveFeed, refreshRates]);

  const detectNearestCity = useCallback(() => {
    if (!navigator?.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return Promise.resolve(null);
    }
    setIsDetectingCity(true);
    setGeoError('');

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          const coords = { lat: latitude, lng: longitude };
          setUserCoords(coords);
          const nearest = findNearestCity(latitude, longitude);
          setCity(nearest.city);
          const revLabel = await reverseGeocodeLabel(latitude, longitude);
          setGeoLabel(
            revLabel
              ? `${revLabel} → ${nearest.city} Desk`
              : `${nearest.city} (${nearest.distanceKm} km)`
          );
          setIsDetectingCity(false);
          resolve({ coords, ...nearest });
        },
        () => {
          setGeoError('Location permission denied. Select city manually.');
          setIsDetectingCity(false);
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 9000, maximumAge: 30000 }
      );
    });
  }, [setCity]);

  const currentRate = liveState.allRates[city] || liveState.allRates.Chennai;

  const value = useMemo(
    () => ({
      city,
      setCity,
      cities: cityList,
      allRates: liveState.allRates,
      currentRate,
      updatedAt: liveState.updatedAt,
      source: liveState.source,
      isLiveFeed: liveState.isLiveFeed,
      isRefreshing,
      refreshRates,
      userCoords,
      geoLabel,
      geoError,
      isDetectingCity,
      detectNearestCity,
      formatINR,
    }),
    [
      city,
      setCity,
      cityList,
      liveState,
      currentRate,
      isRefreshing,
      refreshRates,
      userCoords,
      geoLabel,
      geoError,
      isDetectingCity,
      detectNearestCity,
    ]
  );

  return <GoldRateContext.Provider value={value}>{children}</GoldRateContext.Provider>;
}
