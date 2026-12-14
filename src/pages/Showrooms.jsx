import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ExternalLink, MapPin, Phone, Sparkles, Video } from 'lucide-react';
import { SHOWROOMS } from '../data/showrooms';
import { Reveal, SplitHeading } from '../components/motion';

export default function Showrooms() {
  const states = useMemo(
    () => ['All', ...Array.from(new Set(SHOWROOMS.map((s) => s.state)))],
    []
  );
  const [selectedState, setSelectedState] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');
  const [activeId, setActiveId] = useState(SHOWROOMS[0].id);

  const cities = useMemo(() => {
    const base =
      selectedState === 'All'
        ? SHOWROOMS
        : SHOWROOMS.filter((s) => s.state === selectedState);
    return ['All', ...Array.from(new Set(base.map((s) => s.city)))];
  }, [selectedState]);

  const filtered = useMemo(() => {
    return SHOWROOMS.filter((s) => {
      if (selectedState !== 'All' && s.state !== selectedState) return false;
      if (selectedCity !== 'All' && s.city !== selectedCity) return false;
      return true;
    });
  }, [selectedState, selectedCity]);

  const activeShowroom =
    SHOWROOMS.find((s) => s.id === activeId) || filtered[0] || SHOWROOMS[0];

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
            studios, XRF purity desks, and Silver Mahals across India.
          </p>
        </Reveal>

        {/* Filters */}
        <div
          className="card"
          style={{
            padding: 20,
            marginTop: 28,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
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

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
              <strong>{filtered.length}</strong> showrooms displayed
            </span>
            {(selectedState !== 'All' || selectedCity !== 'All') && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSelectedState('All');
                  setSelectedCity('All');
                }}
              >
                Show All
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Map Preview + Highlight Card */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))',
            gap: 24,
            marginTop: 26,
          }}
        >
          <div className="card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span className="eyebrow">Interactive Network Map</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Click a pin to inspect</span>
            </div>

            <div
              style={{
                position: 'relative',
                borderRadius: 'var(--radius-md)',
                background:
                  'radial-gradient(circle at 55% 70%, rgba(217,178,95,0.14), rgba(25,84,62,0.12) 55%, var(--bg-elevated) 100%)',
                border: '1px solid var(--line)',
                height: 310,
                overflow: 'hidden',
              }}
            >
              <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }} aria-label="Showrooms location map">
                {/* Stylized Peninsular India coastline silhouette */}
                <path
                  d="M22 25 L48 16 L76 26 L70 50 L66 78 L51 94 L39 85 L28 58 Z"
                  fill="rgba(217,178,95,0.06)"
                  stroke="rgba(217,178,95,0.3)"
                  strokeWidth="0.6"
                />
                {filtered.map((s) => {
                  const isSel = s.id === activeShowroom.id;
                  return (
                    <g
                      key={s.id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setActiveId(s.id)}
                    >
                      {isSel && (
                        <circle
                          cx={s.coords.x}
                          cy={s.coords.y}
                          r={4.8}
                          fill="rgba(217, 178, 95, 0.25)"
                        />
                      )}
                      <circle
                        cx={s.coords.x}
                        cy={s.coords.y}
                        r={isSel ? 2.4 : 1.8}
                        fill={isSel ? '#f6dc9b' : '#2e8b66'}
                        stroke="#0b0a08"
                        strokeWidth="0.6"
                      />
                      <text
                        x={s.coords.x + 3}
                        y={s.coords.y + 1}
                        fill={isSel ? '#f6dc9b' : '#b5aa96'}
                        fontSize="3.2"
                        fontWeight={isSel ? '700' : '500'}
                      >
                        {s.city}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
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
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeShowroom.mapQuery)}`}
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.76rem', color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      {s.city}, {s.state}
                    </span>
                    {s.isFlagship && <span className="pill pill-gold">Flagship</span>}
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
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.mapQuery)}`}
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
