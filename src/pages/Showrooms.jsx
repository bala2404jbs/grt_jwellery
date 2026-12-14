import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ExternalLink, LocateFixed, MapPin, Phone, Sparkles, Video } from 'lucide-react';
import { SHOWROOMS } from '../data/showrooms';
import { useGoldRates } from '../hooks/useGoldRates';
import { fetchDrivingRoute, fetchRoadMatrix, haversineKm } from '../utils/geo';
import { ShowroomMap } from '../components/ShowroomMap';
import { Reveal, SplitHeading } from '../components/motion';

export default function Showrooms() {
  const { userCoords, geoLabel, geoError, isDetectingCity, detectNearestCity } = useGoldRates();

  const states = useMemo(
    () => ['All', ...Array.from(new Set(SHOWROOMS.map((s) => s.state)))],
    []
  );
  const [selectedState, setSelectedState] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');
  const [activeId, setActiveId] = useState(SHOWROOMS[0].id);
  const [roadMetrics, setRoadMetrics] = useState({});
  const [routeCoords, setRouteCoords] = useState(null);

  const cities = useMemo(() => {
    const base =
      selectedState === 'All'
        ? SHOWROOMS
        : SHOWROOMS.filter((s) => s.state === selectedState);
    return ['All', ...Array.from(new Set(base.map((s) => s.city)))];
  }, [selectedState]);

  const filtered = useMemo(() => {
    const list = SHOWROOMS.filter((s) => {
      if (selectedState !== 'All' && s.state !== selectedState) return false;
      if (selectedCity !== 'All' && s.city !== selectedCity) return false;
      return true;
    }).map((s) => {
      const road = roadMetrics[s.id];
      const airKm = userCoords
        ? Math.round(haversineKm(userCoords.lat, userCoords.lng, s.lat, s.lng))
        : null;
      return {
        ...s,
        distanceKm: road ? road.roadKm : airKm,
        durationLabel: road ? road.durationLabel : '',
        isRoadDistance: Boolean(road),
      };
    });

    if (userCoords) {
      return [...list].sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
    }
    return list;
  }, [selectedState, selectedCity, userCoords, roadMetrics]);

  const activeShowroom =
    filtered.find((s) => s.id === activeId) || filtered[0] || SHOWROOMS[0];

  useEffect(() => {
    if (!userCoords) return undefined;
    let cancelled = false;

    fetchRoadMatrix(userCoords, SHOWROOMS).then((matrix) => {
      if (cancelled || !matrix) return;
      setRoadMetrics(matrix);
      let closestId = SHOWROOMS[0].id;
      let minKm = Infinity;
      SHOWROOMS.forEach((s) => {
        const km = matrix[s.id]?.roadKm ?? Infinity;
        if (km < minKm) {
          minKm = km;
          closestId = s.id;
        }
      });
      if (minKm < Infinity) {
        setActiveId(closestId);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [userCoords]);

  useEffect(() => {
    if (!userCoords || !activeShowroom) {
      setRouteCoords(null);
      return undefined;
    }
    let cancelled = false;
    fetchDrivingRoute(userCoords, activeShowroom).then((pts) => {
      if (!cancelled) setRouteCoords(pts);
    });
    return () => {
      cancelled = true;
    };
  }, [userCoords, activeShowroom]);

  useEffect(() => {
    if (!userCoords) return;
    let closest = SHOWROOMS[0];
    let minKm = Infinity;
    SHOWROOMS.forEach((s) => {
      const d = haversineKm(userCoords.lat, userCoords.lng, s.lat, s.lng);
      if (d < minKm) {
        minKm = d;
        closest = s;
      }
    });
    setActiveId(closest.id);
  }, [userCoords]);

  const handleFindNearest = async () => {
    setSelectedState('All');
    setSelectedCity('All');
    const result = await detectNearestCity();
    if (result?.coords) {
      let closest = SHOWROOMS[0];
      let minKm = Infinity;
      SHOWROOMS.forEach((s) => {
        const d = haversineKm(result.coords.lat, result.coords.lng, s.lat, s.lng);
        if (d < minKm) {
          minKm = d;
          closest = s;
        }
      });
      setActiveId(closest.id);
    }
  };

  return (
    <div className="page-hero" style={{ paddingBottom: 88 }}>
      <div className="container">
        <Reveal>
          <span className="eyebrow">South India &amp; Flagship Network</span>
          <SplitHeading
            as="h1"
            text="Visit a *GRT* *Flagship* Showroom Near You"
            className="display-lg"
          />
          <p className="lead" style={{ marginTop: 10 }}>
            Anchored by our iconic 6-floor Usman Road T. Nagar flagship in Chennai, explore bridal
            studios, XRF purity desks, and Silver Mahals on our interactive map.
          </p>
        </Reveal>

        {/* Filters + Geolocation */}
        <div
          className="card"
          style={{
            padding: 20,
            marginTop: 28,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))',
            gap: 16,
            alignItems: 'end',
          }}
        >
          <div>
            <label className="field-label" htmlFor="state-filter">
              Filter by State
            </label>
            <select
              id="state-filter"
              className="select"
              value={selectedState}
              onChange={(e) => {
                setSelectedState(e.target.value);
                setSelectedCity('All');
              }}
            >
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label" htmlFor="city-filter">
              Filter by City
            </label>
            <select
              id="city-filter"
              className="select"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
            <button
              type="button"
              className="btn btn-emerald btn-sm"
              onClick={handleFindNearest}
              disabled={isDetectingCity}
            >
              <LocateFixed size={15} />
              <span>{isDetectingCity ? 'Locating...' : 'Nearest Showroom'}</span>
            </button>

            {(selectedState !== 'All' || selectedCity !== 'All') && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSelectedState('All');
                  setSelectedCity('All');
                }}
              >
                Show All ({SHOWROOMS.length})
              </button>
            )}
          </div>
        </div>

        {(geoLabel || geoError) && (
          <div style={{ marginTop: 12, fontSize: '0.86rem', color: geoError ? '#e07a7a' : 'var(--gold)' }}>
            {geoError || `Location detected: ${geoLabel} — sorted by distance`}
          </div>
        )}

        {/* Interactive Leaflet Map + Spotlight Card */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))',
            gap: 24,
            marginTop: 26,
          }}
        >
          <div className="card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span className="eyebrow">Live OpenStreetMap Locator</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                Click any marker to focus
              </span>
            </div>

            <ShowroomMap
              showrooms={filtered}
              activeId={activeShowroom?.id}
              onSelect={setActiveId}
              userCoords={userCoords}
              routeCoords={routeCoords}
            />
          </div>

          {/* Active Showroom Spotlight */}
          <div className="card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ height: 190, position: 'relative' }}>
              <img
                src={activeShowroom.image}
                alt={activeShowroom.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              {activeShowroom.isFlagship && (
                <span className="pill pill-gold" style={{ position: 'absolute', top: 14, left: 14 }}>
                  <Sparkles size={13} /> Flagship Studio
                </span>
              )}
              {activeShowroom.distanceKm !== null && activeShowroom.distanceKm !== undefined && (
                <span className="pill pill-emerald" style={{ position: 'absolute', bottom: 12, right: 12, whiteSpace: 'nowrap' }}>
                  {activeShowroom.isRoadDistance
                    ? `${activeShowroom.distanceKm} km · ${activeShowroom.durationLabel} drive`
                    : `~${activeShowroom.distanceKm} km away`}
                </span>
              )}
            </div>
            <div style={{ padding: 22, display: 'grid', gap: 10 }}>
              <h2 style={{ margin: 0, fontSize: '1.28rem' }}>{activeShowroom.name}</h2>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--muted)' }}>
                {activeShowroom.highlights}
              </p>
              <div style={{ fontSize: '0.88rem', display: 'grid', gap: 6, marginTop: 4 }}>
                <span style={{ display: 'flex', gap: 8 }}>
                  <MapPin size={16} color="var(--gold)" style={{ flexShrink: 0 }} />
                  {activeShowroom.address}
                </span>
                <span style={{ display: 'flex', gap: 8 }}>
                  <Phone size={16} color="var(--gold)" />
                  {activeShowroom.phone}
                </span>
                <span style={{ display: 'flex', gap: 8 }}>
                  <Clock size={16} color="var(--gold)" />
                  {activeShowroom.hours}
                </span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                {activeShowroom.tags.map((t) => (
                  <span key={t} className="pill">
                    {t}
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
                <Link
                  to={`/book-appointment?showroom=${encodeURIComponent(activeShowroom.name)}`}
                  className="btn btn-primary btn-sm"
                >
                  <Video size={14} />
                  <span>Book Visit / Video Slot</span>
                </Link>
                <a
                  href={
                    activeShowroom.googleMapsUrl ||
                    `https://www.google.com/maps/search/?api=1&query=${activeShowroom.lat},${activeShowroom.lng}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <span>Google Maps</span>
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Showroom Cards Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
            gap: 20,
            marginTop: 28,
          }}
        >
          {filtered.map((s) => {
            const isActive = s.id === activeShowroom.id;
            return (
              <div
                key={s.id}
                className="card"
                style={{
                  padding: 22,
                  borderColor: isActive ? 'var(--gold)' : 'var(--line)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 14,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.76rem', color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      {s.city}, {s.state}
                    </span>
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      {s.distanceKm !== null && (
                        <span
                          className="pill pill-emerald"
                          style={{ fontSize: '0.72rem', whiteSpace: 'nowrap', flexShrink: 0 }}
                        >
                          {s.durationLabel ? `${s.distanceKm} km · ${s.durationLabel}` : `${s.distanceKm} km`}
                        </span>
                      )}
                      {s.isFlagship && (
                        <span
                          className="pill pill-gold"
                          style={{ fontSize: '0.72rem', whiteSpace: 'nowrap', flexShrink: 0 }}
                        >
                          Flagship
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 style={{ margin: '8px 0 8px', fontSize: '1.12rem' }}>{s.name}</h3>
                  <p style={{ margin: '0 0 12px', color: 'var(--muted)', fontSize: '0.88rem' }}>
                    {s.address}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {s.tags.map((tag) => (
                      <span key={tag} className="pill" style={{ fontSize: '0.72rem' }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setActiveId(s.id)}
                  >
                    Highlight on Map
                  </button>
                  <a
                    href={
                      s.googleMapsUrl ||
                      `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: '0.84rem', color: 'var(--gold)', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    Directions <ExternalLink size={13} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
