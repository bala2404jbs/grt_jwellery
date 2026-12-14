import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts';
import {
  ArrowUpRight,
  ChevronDown,
  Gem,
  LocateFixed,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  RefreshCw,
  Sun,
  TrendingUp,
  Video,
  X,
} from 'lucide-react';
import { BRAND } from '../data/brand';
import { GRAMS_PER_PAVAN, getSevenDayTrend } from '../data/rates';
import { useTheme } from '../hooks/useTheme';
import { useGoldRates } from '../hooks/useGoldRates';
import { useTrousseau } from '../hooks/useTrousseau';
import { BrandEmblem } from './BrandEmblem';
import './Nav.css';

const MOBILE_ROUTES = [
  { num: '01', label: 'Home & Heritage', to: '/' },
  { num: '02', label: 'Jewellery Collections', to: '/collections' },
  { num: '03', label: 'Golden Eleven & Digi Gold', to: '/savings-plans' },
  { num: '04', label: 'Old Gold Exchange', to: '/exchange' },
  { num: '05', label: 'Purity & Rate Estimator', to: '/purity' },
  { num: '06', label: 'Showrooms Locator', to: '/showrooms' },
  { num: '07', label: 'Book Video / Bridal Visit', to: '/book-appointment' },
];

export function Nav() {
  const { theme, toggleTheme } = useTheme();
  const {
    city,
    setCity,
    cities,
    currentRate,
    updatedAt,
    source,
    isLiveFeed,
    isRefreshing,
    refreshRates,
    isDetectingCity,
    detectNearestCity,
    geoLabel,
    formatINR,
  } = useGoldRates();
  const { count: trousseauCount, openDrawer: openTrousseau } = useTrousseau();
  const reduced = useReducedMotion();
  const location = useLocation();

  const [hidden, setHidden] = useState(false);
  const [activePillar, setActivePillar] = useState(null);
  const [pinnedPillar, setPinnedPillar] = useState(false);
  const [rateOpen, setRateOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);

  const lastScrollY = useRef(0);
  const navRef = useRef(null);
  const closeTimerRef = useRef(null);
  const { scrollY, scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleCloseMenu = () => {
    if (pinnedPillar) return;
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setActivePillar(null);
    }, 180);
  };

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const delta = latest - lastScrollY.current;
    if (latest < 80) {
      setHidden(false);
    } else if (delta > 6 && !activePillar && !rateOpen && !drawerOpen) {
      setHidden(true);
    } else if (delta < -6) {
      setHidden(false);
    }
    lastScrollY.current = latest;
  });

  // Close menus on route change
  useEffect(() => {
    clearCloseTimer();
    setActivePillar(null);
    setPinnedPillar(false);
    setRateOpen(false);
    setDrawerOpen(false);
  }, [location.pathname, location.search]);

  // Close menus on Escape or outside click
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        clearCloseTimer();
        setActivePillar(null);
        setPinnedPillar(false);
        setRateOpen(false);
        setDrawerOpen(false);
        setFabOpen(false);
      }
    };
    const onOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        clearCloseTimer();
        setActivePillar(null);
        setPinnedPillar(false);
        setRateOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onOutside);
    return () => {
      clearCloseTimer();
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
    };
  }, []);

  const currentPillarObj = BRAND.pillars.find((p) => p.id === activePillar);

  const whatsappText = encodeURIComponent(
    `Namaskaram GRT Concierge! Today's ${city} 22K rate is ${formatINR(currentRate.k22)}/g. I would like to enquire / book a Live Video Shopping session.`
  );

  return (
    <>
      {!reduced && <motion.div className="scroll-hairline" style={{ scaleX }} aria-hidden="true" />}

      <motion.header
        ref={navRef}
        className="site-header"
        animate={{ y: hidden ? -110 : 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        onMouseEnter={clearCloseTimer}
        onMouseLeave={scheduleCloseMenu}
      >
        <nav className="nav-shell" aria-label="Primary Navigation">
          <Link to="/" className="nav-brand" aria-label="GRT Jewellers Home">
            <BrandEmblem size={34} />
            <span className="nav-brand-text">
              <span className="nav-brand-name">GRT Jewellers</span>
              <span className="nav-brand-sub">Est. 1964</span>
            </span>
          </Link>

          <div className="nav-links" role="menubar">
            {BRAND.pillars.map((pillar) => {
              const isOpen = activePillar === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  className={`nav-trigger ${isOpen ? 'active' : ''}`}
                  aria-expanded={isOpen}
                  aria-controls={`mega-${pillar.id}`}
                  onMouseEnter={() => {
                    clearCloseTimer();
                    if (!pinnedPillar || activePillar === pillar.id) {
                      setActivePillar(pillar.id);
                      setRateOpen(false);
                    }
                  }}
                  onClick={() => {
                    clearCloseTimer();
                    if (isOpen && pinnedPillar) {
                      setActivePillar(null);
                      setPinnedPillar(false);
                    } else {
                      setActivePillar(pillar.id);
                      setPinnedPillar(true);
                      setRateOpen(false);
                    }
                  }}
                >
                  {isOpen && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="nav-active-bg"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    />
                  )}
                  <span>{pillar.title}</span>
                  <ChevronDown
                    size={15}
                    style={{
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease',
                    }}
                  />
                </button>
              );
            })}

            <NavLink
              to="/showrooms"
              className={({ isActive }) => `nav-trigger ${isActive && !activePillar ? 'active' : ''}`}
            >
              {({ isActive }) => (
                <>
                  {isActive && !activePillar && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="nav-active-bg"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    />
                  )}
                  <span>Showrooms</span>
                </>
              )}
            </NavLink>
            <NavLink
              to="/purity"
              className={({ isActive }) => `nav-trigger ${isActive && !activePillar ? 'active' : ''}`}
            >
              {({ isActive }) => (
                <>
                  {isActive && !activePillar && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="nav-active-bg"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    />
                  )}
                  <span>HUID Purity</span>
                </>
              )}
            </NavLink>
          </div>

          <div className="nav-actions">
            <div className="rate-pill-wrap">
              <button
                type="button"
                className="rate-pill-btn"
                aria-expanded={rateOpen}
                aria-label={`Today's gold rate for ${city}: 22K ${formatINR(currentRate.k22)} per gram`}
                onClick={() => {
                  setRateOpen((o) => !o);
                  setActivePillar(null);
                }}
              >
                <span className="rate-dot" aria-hidden="true" />
                <span className="rate-city-label">{city}</span>
                <span>22K {formatINR(currentRate.k22)}/g</span>
                <ChevronDown size={14} />
              </button>

              <AnimatePresence>
                {rateOpen && (
                  <motion.div
                    className="rate-popover"
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 10,
                        gap: 8,
                      }}
                    >
                      <span className="eyebrow">{isLiveFeed ? 'Live Spot Sync' : 'Board Rate'}</span>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>
                          {updatedAt}
                        </span>
                        <button
                          type="button"
                          onClick={refreshRates}
                          disabled={isRefreshing}
                          aria-label="Refresh live gold rate"
                          title={`Source: ${source}`}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            padding: 2,
                            color: 'var(--gold)',
                            display: 'grid',
                            placeItems: 'center',
                          }}
                        >
                          <RefreshCw
                            size={13}
                            style={{
                              animation: isRefreshing ? 'spin-seal 1s linear infinite' : 'none',
                            }}
                          />
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <label className="field-label" htmlFor="nav-city-select" style={{ margin: 0 }}>
                        Select City
                      </label>
                      <button
                        type="button"
                        onClick={detectNearestCity}
                        disabled={isDetectingCity}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          padding: 0,
                          fontSize: '0.74rem',
                          color: 'var(--gold)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <LocateFixed size={12} />
                        <span>{isDetectingCity ? 'Locating...' : 'Detect City'}</span>
                      </button>
                    </div>
                    {geoLabel && (
                      <div style={{ fontSize: '0.72rem', color: '#45d490', marginBottom: 6 }}>
                        {geoLabel}
                      </div>
                    )}
                    <select
                      id="nav-city-select"
                      className="select"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      style={{ marginBottom: 12, padding: '8px 10px' }}
                    >
                      {cities.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div className="pill" style={{ justifyContent: 'space-between' }}>
                        <span>24K (999)</span>
                        <strong>{formatINR(currentRate.k24)}</strong>
                      </div>
                      <div className="pill pill-gold" style={{ justifyContent: 'space-between' }}>
                        <span>22K (916)</span>
                        <strong>{formatINR(currentRate.k22)}</strong>
                      </div>
                      <div className="pill" style={{ justifyContent: 'space-between' }}>
                        <span>18K (750)</span>
                        <strong>{formatINR(currentRate.k18)}</strong>
                      </div>
                      <div className="pill" style={{ justifyContent: 'space-between' }}>
                        <span>Silver 1g</span>
                        <strong>{formatINR(currentRate.silver)}</strong>
                      </div>
                    </div>

                    <div
                      className="pill pill-emerald"
                      style={{
                        width: '100%',
                        justifyContent: 'space-between',
                        marginTop: 8,
                        padding: '7px 12px',
                      }}
                    >
                      <span>1 Sovereign / Pavan ({GRAMS_PER_PAVAN}g 22K)</span>
                      <strong>{formatINR(currentRate.k22 * GRAMS_PER_PAVAN)}</strong>
                    </div>

                    <div
                      style={{
                        marginTop: 10,
                        padding: '8px 10px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--surface)',
                        border: '1px solid var(--line)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--muted)', marginBottom: 4 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <TrendingUp size={12} color="var(--gold)" /> 7-Day 22K Trend
                        </span>
                        <strong style={{ color: '#45d490' }}>+₹115 / 7d</strong>
                      </div>
                      <div style={{ height: 52, width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={getSevenDayTrend(currentRate)}>
                            <defs>
                              <linearGradient id="navSparkGold" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#d9b25f" stopOpacity={0.5} />
                                <stop offset="95%" stopColor="#d9b25f" stopOpacity={0.0} />
                              </linearGradient>
                            </defs>
                            <Tooltip
                              contentStyle={{
                                background: 'var(--bg-elevated)',
                                border: '1px solid var(--line-strong)',
                                borderRadius: 8,
                                fontSize: '0.72rem',
                                padding: '4px 8px',
                              }}
                              formatter={(val) => [formatINR(val), '22K/g']}
                            />
                            <Area
                              type="monotone"
                              dataKey="k22"
                              stroke="#f6dc9b"
                              strokeWidth={2}
                              fill="url(#navSparkGold)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between' }}>
                      <Link
                        to="/purity#estimator"
                        style={{ fontSize: '0.82rem', color: 'var(--gold)' }}
                        onClick={() => setRateOpen(false)}
                      >
                        Price Breakup Tool →
                      </Link>
                      <Link
                        to="/exchange"
                        style={{ fontSize: '0.82rem', color: 'var(--gold)' }}
                        onClick={() => setRateOpen(false)}
                      >
                        Exchange Gold →
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              className="icon-btn trousseau-trigger"
              onClick={openTrousseau}
              aria-label={`Open Bridal Trousseau Tray (${trousseauCount} items)`}
              title="Bridal Trousseau Shortlist"
            >
              <Gem size={17} color={trousseauCount > 0 ? 'var(--gold)' : 'currentColor'} />
              {trousseauCount > 0 && <span className="trousseau-badge">{trousseauCount}</span>}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'warm ivory light' : 'obsidian dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <Link
              to="/book-appointment"
              className="btn btn-primary btn-sm nav-cta-desktop"
              aria-label="Book Video Shopping or Bridal Appointment"
            >
              <Video size={15} />
              <span>Video Shop</span>
            </Link>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
            >
              <Menu size={18} />
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {currentPillarObj && (
            <motion.div
              className="mega-menu-bridge"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              onMouseEnter={clearCloseTimer}
              onMouseLeave={scheduleCloseMenu}
            >
              <div id={`mega-${currentPillarObj.id}`} className="mega-menu">
                <div>
                  <span className="eyebrow">{currentPillarObj.kicker}</span>
                  <h3 className="display-md" style={{ marginTop: 8, marginBottom: 10 }}>
                    {currentPillarObj.title}
                  </h3>
                  <p style={{ color: 'var(--muted)', margin: '0 0 18px', fontSize: '0.94rem' }}>
                    {currentPillarObj.summary}
                  </p>
                  <Link
                    to={currentPillarObj.route}
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setActivePillar(null);
                      setPinnedPillar(false);
                    }}
                  >
                    <span>Explore {currentPillarObj.title}</span>
                    <ArrowUpRight size={15} />
                  </Link>
                </div>

                <div className="mega-links">
                  {currentPillarObj.links.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="mega-link-card"
                      onClick={() => {
                        setActivePillar(null);
                        setPinnedPillar(false);
                      }}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight size={15} color="var(--gold)" />
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Mobile Full-Screen Numbered Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            className="mobile-drawer"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.28 }}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Menu"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                <BrandEmblem size={32} />
                <span style={{ fontWeight: 700, letterSpacing: '0.08em' }}>GRT JEWELLERS</span>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close navigation menu"
                onClick={() => setDrawerOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="mobile-drawer-list">
              {MOBILE_ROUTES.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="mobile-drawer-item"
                  onClick={() => setDrawerOpen(false)}
                >
                  <div>
                    <span className="mobile-drawer-num">{item.num}</span>
                    <span className="mobile-drawer-label">{item.label}</span>
                  </div>
                  <ArrowUpRight size={20} color="var(--gold)" />
                </Link>
              ))}
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              <div className="card" style={{ padding: 14, display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                    {city} Board Rate
                  </div>
                  <div style={{ fontWeight: 700, color: 'var(--gold)' }}>
                    22K {formatINR(currentRate.k22)}/g · 24K {formatINR(currentRate.k24)}/g
                  </div>
                </div>
                <MapPin size={18} color="var(--gold)" />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => {
                    setDrawerOpen(false);
                    openTrousseau();
                  }}
                >
                  <Gem size={16} />
                  <span>Trousseau ({trousseauCount})</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={toggleTheme}
                >
                  {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp Concierge FAB */}
      <div className="concierge-fab">
        <AnimatePresence>
          {fabOpen && (
            <motion.div
              className="concierge-card"
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="eyebrow">GRT Concierge</span>
                <button
                  type="button"
                  onClick={() => setFabOpen(false)}
                  aria-label="Close concierge widget"
                  style={{ background: 'transparent', border: 'none', color: 'var(--muted)' }}
                >
                  <X size={16} />
                </button>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)', margin: '8px 0 12px' }}>
                {city} Live Rate: <strong style={{ color: 'var(--ink)' }}>22K {formatINR(currentRate.k22)}/g</strong>
              </p>
              <div style={{ display: 'grid', gap: 8 }}>
                <a
                  href={`https://wa.me/${BRAND.whatsappNumber}?text=${whatsappText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-emerald btn-sm"
                >
                  <MessageCircle size={15} />
                  <span>WhatsApp Today’s Rate</span>
                </a>
                <Link
                  to="/book-appointment"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setFabOpen(false)}
                >
                  <Video size={15} />
                  <span>Schedule Video Shop</span>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          className="concierge-btn"
          aria-expanded={fabOpen}
          aria-label="Open Today's Rate and Video Shop Concierge"
          onClick={() => setFabOpen((o) => !o)}
        >
          <MessageCircle size={18} />
          <span>Today’s Rate / Video Shop</span>
        </button>
      </div>
    </>
  );
}
