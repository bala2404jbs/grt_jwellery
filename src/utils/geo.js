export const CITY_COORDS = {
  Chennai: { lat: 13.0475, lng: 80.2408 },
  Coimbatore: { lat: 11.0168, lng: 76.9558 },
  Madurai: { lat: 9.9252, lng: 78.1198 },
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
  Kochi: { lat: 9.9312, lng: 76.2673 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
};

export function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestCity(lat, lng) {
  let bestCity = 'Chennai';
  let minKm = Infinity;
  Object.entries(CITY_COORDS).forEach(([name, coord]) => {
    const dist = haversineKm(lat, lng, coord.lat, coord.lng);
    if (dist < minKm) {
      minKm = dist;
      bestCity = name;
    }
  });
  return { city: bestCity, distanceKm: Math.round(minKm) };
}

export async function reverseGeocodeLabel(lat, lng) {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3500);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
      { signal: ctrl.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    return (
      data?.address?.city ||
      data?.address?.town ||
      data?.address?.state_district ||
      null
    );
  } catch {
    return null;
  }
}
