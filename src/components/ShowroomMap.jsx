import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTheme } from '../hooks/useTheme';
import { haversineKm } from '../utils/geo';

const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY || '9BSPdkbfE2rv2sjl4BUk';

const DARK_TILES = MAPTILER_KEY
  ? `https://api.maptiler.com/maps/dataviz-dark/{z}/{x}/{y}.png?key=${MAPTILER_KEY}`
  : 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

const LIGHT_TILES = MAPTILER_KEY
  ? `https://api.maptiler.com/maps/dataviz-light/{z}/{x}/{y}.png?key=${MAPTILER_KEY}`
  : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

const TILE_OPTIONS = MAPTILER_KEY
  ? {
      tileSize: 512,
      zoomOffset: -1,
      minZoom: 0,
      maxZoom: 20,
      crossOrigin: true,
      attribution:
        '&copy; <a href="https://www.maptiler.com/copyright/">MapTiler</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }
  : {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 19,
    };

export function ShowroomMap({ showrooms, activeId, onSelect, userCoords, routeCoords }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const prevUserCoordsRef = useRef(null);
  const { theme } = useTheme();

  // Initialize Leaflet map instance once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: [13.0385, 80.2337],
      zoom: 6,
      scrollWheelZoom: false,
    });

    tileLayerRef.current = L.tileLayer(
      theme === 'dark' ? DARK_TILES : LIGHT_TILES,
      TILE_OPTIONS
    ).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap MapTiler Dark/Light style cleanly when theme toggles
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !tileLayerRef.current) return;
    tileLayerRef.current.setUrl(theme === 'dark' ? DARK_TILES : LIGHT_TILES);
  }, [theme]);

  // Render showroom pins & user location pin
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    showrooms.forEach((s) => {
      const isActive = s.id === activeId;
      const marker = L.circleMarker([s.lat, s.lng], {
        radius: isActive ? 10 : 7,
        color: isActive ? '#f6dc9b' : '#2e8b66',
        weight: isActive ? 3 : 2,
        fillColor: isActive ? '#d9b25f' : '#1b5c43',
        fillOpacity: 0.95,
      });

      marker.bindPopup(
        `<div style="font-family:Figtree,sans-serif;min-width:170px">
          <strong style="font-size:13px">${s.name}</strong><br/>
          <span style="font-size:11px;color:#555">${s.city}, ${s.state}</span><br/>
          <span style="font-size:11px">${s.hours}</span>
        </div>`
      );

      marker.on('click', () => {
        onSelect?.(s.id);
      });

      marker.addTo(layer);
      if (isActive) {
        marker.openPopup();
      }
    });

    if (userCoords) {
      L.circleMarker([userCoords.lat, userCoords.lng], {
        radius: 7,
        color: '#ffffff',
        weight: 2,
        fillColor: '#3dd68c',
        fillOpacity: 0.95,
      })
        .bindPopup('<strong>Your Location</strong>')
        .addTo(layer);
    }

    const active = showrooms.find((s) => s.id === activeId);

    if (routeCoords && routeCoords.length > 1) {
      L.polyline(routeCoords, {
        color: '#f6dc9b',
        weight: 3.5,
        opacity: 0.9,
      }).addTo(layer);
    } else if (userCoords && active) {
      L.polyline(
        [
          [userCoords.lat, userCoords.lng],
          [active.lat, active.lng],
        ],
        {
          color: '#f6dc9b',
          weight: 2,
          dashArray: '6 6',
          opacity: 0.72,
        }
      ).addTo(layer);
    }

    const userCoordsChanged = prevUserCoordsRef.current !== userCoords;
    prevUserCoordsRef.current = userCoords;

    if (userCoords && active && userCoordsChanged) {
      const distKm = haversineKm(userCoords.lat, userCoords.lng, active.lat, active.lng);
      if (distKm <= 350) {
        const pairBounds = L.latLngBounds([
          [userCoords.lat, userCoords.lng],
          [active.lat, active.lng],
        ]);
        map.flyToBounds(pairBounds, { padding: [54, 54], maxZoom: 13, duration: 0.75 });
      } else {
        map.flyTo([active.lat, active.lng], 12, { duration: 0.75 });
      }
    } else if (active) {
      map.flyTo([active.lat, active.lng], showrooms.length === 1 ? 13 : 12, {
        duration: 0.65,
      });
    } else if (showrooms.length > 0) {
      const bounds = L.latLngBounds(showrooms.map((s) => [s.lat, s.lng]));
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: 11 });
    }
  }, [showrooms, activeId, onSelect, userCoords, routeCoords]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: 320,
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        border: '1px solid var(--line)',
        zIndex: 1,
      }}
      aria-label="Interactive MapTiler Map of GRT Jewellers Showrooms"
    />
  );
}
