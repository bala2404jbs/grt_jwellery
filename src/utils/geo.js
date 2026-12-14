export const CITY_COORDS = {
  Chennai: { lat: 13.0441, lng: 80.2327 },
  Coimbatore: { lat: 11.0169, lng: 76.9622 },
  Madurai: { lat: 9.9174, lng: 78.116 },
  Bengaluru: { lat: 12.9264, lng: 77.5857 },
  Hyderabad: { lat: 17.4296, lng: 78.4555 },
  Puducherry: { lat: 11.9375, lng: 79.8218 },
  Vijayawada: { lat: 16.5002, lng: 80.6479 },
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

export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const totalMins = Math.round(seconds / 60);
  if (totalMins < 60) return `${totalMins} min`;
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;
}

/**
 * Fetches real driving distances and durations from userCoords to all showrooms via OSRM Table API.
 */
export async function fetchRoadMatrix(userCoords, showrooms) {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5500);
    const coordsStr = [
      `${userCoords.lng},${userCoords.lat}`,
      ...showrooms.map((s) => `${s.lng},${s.lat}`),
    ].join(';');

    const res = await fetch(
      `https://router.project-osrm.org/table/v1/driving/${coordsStr}?sources=0&annotations=distance,duration`,
      { signal: ctrl.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return null;

    const data = await res.json();
    const distances = data?.distances?.[0];
    const durations = data?.durations?.[0];
    if (!Array.isArray(distances) || !Array.isArray(durations)) return null;

    const map = {};
    showrooms.forEach((s, idx) => {
      const meters = distances[idx + 1];
      const secs = durations[idx + 1];
      if (Number.isFinite(meters) && Number.isFinite(secs)) {
        map[s.id] = {
          roadKm: Math.round(meters / 1000),
          durationSec: secs,
          durationLabel: formatDuration(secs),
        };
      }
    });
    return map;
  } catch {
    return null;
  }
}

/**
 * Fetches the driving route polyline coordinates ([lat, lng]) from userCoords to one showroom.
 */
export async function fetchDrivingRoute(userCoords, target) {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5500);
    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${userCoords.lng},${userCoords.lat};${target.lng},${target.lat}?overview=full&geometries=geojson`,
      { signal: ctrl.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return null;

    const data = await res.json();
    const coords = data?.routes?.[0]?.geometry?.coordinates;
    if (!Array.isArray(coords) || coords.length < 2) return null;
    // Convert GeoJSON [lng, lat] -> Leaflet [lat, lng]
    return coords.map(([lng, lat]) => [lat, lng]);
  } catch {
    return null;
  }
}
