import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Gem, MapPin, ShieldCheck, Video, ZoomIn } from 'lucide-react';
import { COLLECTIONS_ITEMS, computeItemBreakup } from '../data/collections';
import { useGoldRates } from '../hooks/useGoldRates';
import { useTrousseau } from '../hooks/useTrousseau';
import { Reveal } from '../components/motion';

function getSizePresets(category) {
  if (category === 'Necklaces') {
    return [
      { label: '18" Collar Drape', factor: 0.92 },
      { label: '22" Standard Haram', factor: 1.0 },
      { label: '26" Bridal Long', factor: 1.12 },
    ];
  }
  if (category === 'Bangles') {
    return [
      { label: 'Gauge 2-2', factor: 0.94 },
      { label: 'Gauge 2-4 (Std)', factor: 1.0 },
      { label: 'Gauge 2-6', factor: 1.05 },
      { label: 'Gauge 2-8', factor: 1.1 },
    ];
  }
  if (category === 'Rings') {
    return [
      { label: 'Size 10', factor: 0.95 },
      { label: 'Size 12 (Std)', factor: 1.0 },
      { label: 'Size 14', factor: 1.06 },
      { label: 'Size 16', factor: 1.11 },
    ];
  }
  if (category === 'Chains') {
    return [
      { label: '18" Everyday', factor: 0.9 },
      { label: '20" Classic (Std)', factor: 1.0 },
      { label: '24" Traditional', factor: 1.18 },
    ];
  }
  return [
    { label: 'Standard Temple Finish', factor: 1.0 },
    { label: 'Deep Geru Antique', factor: 1.0 },
  ];
}

export default function CollectionDetail() {
  const { slug } = useParams();
  const { city, currentRate, formatINR } = useGoldRates();
  const { hasItem, toggleItem, openDrawer } = useTrousseau();

  const item = COLLECTIONS_ITEMS.find((p) => p.slug === slug);

  const sizeOptions = useMemo(
    () => (item ? getSizePresets(item.category) : []),
    [item]
  );

  const [selectedSizeIdx, setSelectedSizeIdx] = useState(1);
  const [loupeEnabled, setLoupeEnabled] = useState(true);
  const [loupeActive, setLoupeActive] = useState(false);
  const [lensPos, setLensPos] = useState({ x: 50, y: 50 });

  const activePreset = sizeOptions[selectedSizeIdx] || sizeOptions[0];

  const adjustedItem = useMemo(() => {
    if (!item || !activePreset) return item;
    const scaledNet = Number((item.netWeightGrams * activePreset.factor).toFixed(1));
    const scaledGross = Number((scaledNet + (item.stoneWeightGrams || 0)).toFixed(1));
    return {
      ...item,
      netWeightGrams: scaledNet,
      grossWeightGrams: scaledGross,
    };
  }, [item, activePreset]);

  if (!item) {
    return (
      <div className="page-hero">
        <div className="container" style={{ paddingBlock: 72, textAlign: 'center' }}>
          <h1 className="display-md">Ornament Not Found</h1>
          <p className="lead" style={{ marginInline: 'auto' }}>
            This design may have moved to a private bridal vault. Explore our active catalog below.
          </p>
          <Link to="/collections" className="btn btn-primary" style={{ marginTop: 18 }}>
            Back to Collections
          </Link>
        </div>
      </div>
    );
  }

  const breakup = computeItemBreakup(adjustedItem, currentRate);
  const inTrousseau = hasItem(item.slug);

  const updateLens = (clientX, clientY, rect) => {
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setLensPos({ x, y });
  };

  return (
    <div className="page-hero" style={{ paddingBottom: 80 }}>
      <div className="container">
        <Link
          to="/collections"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            color: 'var(--gold)',
            fontSize: '0.9rem',
            marginBottom: 24,
          }}
        >
          <ArrowLeft size={16} />
          <span>Back to Collections</span>
        </Link>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
            gap: 'clamp(28px, 4vw, 56px)',
            alignItems: 'start',
          }}
        >
          <Reveal>
            <div className="card" style={{ overflow: 'hidden', borderRadius: 'var(--radius-lg)' }}>
              <div
                style={{
                  position: 'relative',
                  cursor: loupeEnabled ? 'crosshair' : 'default',
                  touchAction: loupeEnabled ? 'none' : 'auto',
                }}
                onMouseEnter={() => loupeEnabled && setLoupeActive(true)}
                onMouseLeave={() => setLoupeActive(false)}
                onMouseMove={(e) => {
                  if (!loupeEnabled) return;
                  updateLens(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
                }}
                onTouchStart={(e) => {
                  if (!loupeEnabled || !e.touches[0]) return;
                  setLoupeActive(true);
                  updateLens(
                    e.touches[0].clientX,
                    e.touches[0].clientY,
                    e.currentTarget.getBoundingClientRect()
                  );
                }}
                onTouchMove={(e) => {
                  if (!loupeEnabled || !e.touches[0]) return;
                  updateLens(
                    e.touches[0].clientX,
                    e.touches[0].clientY,
                    e.currentTarget.getBoundingClientRect()
                  );
                }}
                onTouchEnd={() => setLoupeActive(false)}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: '100%', aspectRatio: '4 / 3.8', objectFit: 'cover' }}
                />

                {/* 2.5x Jeweller's Loupe Lens */}
                {loupeEnabled && loupeActive && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: `calc(${lensPos.x}% - 76px)`,
                      top: `calc(${lensPos.y}% - 76px)`,
                      width: 152,
                      height: 152,
                      borderRadius: '50%',
                      border: '2px solid var(--gold-bright)',
                      boxShadow: '0 14px 40px rgba(0, 0, 0, 0.7), inset 0 0 18px rgba(217, 178, 95, 0.3)',
                      backgroundImage: `url(${item.image})`,
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: '250% 250%',
                      backgroundPosition: `${lensPos.x}% ${lensPos.y}%`,
                      pointerEvents: 'none',
                    }}
                  />
                )}
              </div>

              <div
                style={{
                  padding: '12px 16px',
                  borderTop: '1px solid var(--line)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  background: 'var(--surface-2)',
                }}
              >
                <span style={{ fontSize: '0.82rem', color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <ZoomIn size={15} color="var(--gold)" />
                  {loupeEnabled
                    ? 'Hover or drag across ornament for 2.5× Jeweller’s Loupe'
                    : 'Loupe zoom paused'}
                </span>
                <button
                  type="button"
                  className={`filter-pill ${loupeEnabled ? 'active' : ''}`}
                  onClick={() => setLoupeEnabled((v) => !v)}
                  style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                >
                  {loupeEnabled ? '2.5× Loupe On' : 'Enable Loupe'}
                </button>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                <span className="pill pill-gold">{item.collection}</span>
                <span className="pill pill-emerald">
                  <ShieldCheck size={14} /> {item.purity}
                </span>
                <Link to={`/purity?huid=${encodeURIComponent(item.huid)}#verify`} className="pill">
                  HUID: {item.huid} (Verify ↗)
                </Link>
              </div>

              <h1 className="display-lg">{item.name}</h1>
              <p className="lead" style={{ marginTop: 12 }}>
                {item.description}
              </p>

              {/* Live Custom Sizing / Finish Selector */}
              <div style={{ marginTop: 20 }}>
                <span className="field-label">Select Custom Fit / Finish (Updates Weight &amp; Price)</span>
                <div className="filter-pills">
                  {sizeOptions.map((opt, idx) => (
                    <button
                      key={opt.label}
                      type="button"
                      className={`filter-pill ${selectedSizeIdx === idx ? 'active' : ''}`}
                      onClick={() => setSelectedSizeIdx(idx)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="card" style={{ padding: 20, marginTop: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <span className="eyebrow">Transparent {city} Rate Tag</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                    22K {formatINR(currentRate.k22)}/g
                  </span>
                </div>

                <div style={{ display: 'grid', gap: 10, fontSize: '0.94rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>Gross Weight / Stone Weight</span>
                    <strong>
                      {adjustedItem.grossWeightGrams}g / {adjustedItem.stoneWeightGrams}g
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>Net Metal Weight</span>
                    <strong>{adjustedItem.netWeightGrams}g</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>
                      Metal Value ({adjustedItem.netWeightGrams}g × {formatINR(breakup.perGram)})
                    </span>
                    <strong>{formatINR(breakup.metalValue)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>
                      Artisan Making Charges ({adjustedItem.makingChargePct}%)
                    </span>
                    <strong>{formatINR(breakup.makingCharges)}</strong>
                  </div>
                  {breakup.stoneValue > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--muted)' }}>
                        Certified Stones {adjustedItem.caratWeight ? `(${adjustedItem.caratWeight} ct)` : ''}
                      </span>
                      <strong>{formatINR(breakup.stoneValue)}</strong>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>GST (3%)</span>
                    <strong>{formatINR(breakup.gst)}</strong>
                  </div>
                  <div className="divider" />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem' }}>
                    <strong>Estimated Invoice Value</strong>
                    <strong style={{ color: 'var(--gold)' }}>{formatINR(breakup.total)}</strong>
                  </div>
                </div>
              </div>

              <div
                style={{
                  marginTop: 18,
                  padding: 14,
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--emerald-soft)',
                  border: '1px solid rgba(46, 139, 102, 0.35)',
                  display: 'flex',
                  gap: 10,
                  alignItems: 'center',
                  fontSize: '0.9rem',
                }}
              >
                <CheckCircle2 size={18} color="var(--gold)" />
                <span>{item.artisanNotes}</span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
                <button
                  type="button"
                  className={`btn ${inTrousseau ? 'btn-emerald' : 'btn-secondary'}`}
                  onClick={() => {
                    toggleItem(item.slug, activePreset?.label || '');
                    if (!inTrousseau) openDrawer();
                  }}
                >
                  <Gem size={17} />
                  <span>{inTrousseau ? 'Shortlisted in Trousseau ✓' : '+ Add to Trousseau'}</span>
                </button>
                <Link
                  to={`/book-appointment?item=${encodeURIComponent(
                    `${item.name} (${activePreset?.label || ''})`
                  )}`}
                  className="btn btn-primary"
                >
                  <Video size={17} />
                  <span>Book Live Video Try-On</span>
                </Link>
                <Link to="/showrooms" className="btn btn-secondary">
                  <MapPin size={17} />
                  <span>Check Flagship Availability</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
