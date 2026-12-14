import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MapPin, ShieldCheck, Video } from 'lucide-react';
import { COLLECTIONS_ITEMS, computeItemBreakup } from '../data/collections';
import { useGoldRates } from '../hooks/useGoldRates';
import { Reveal } from '../components/motion';

export default function CollectionDetail() {
  const { slug } = useParams();
  const { city, currentRate, formatINR } = useGoldRates();

  const item = COLLECTIONS_ITEMS.find((p) => p.slug === slug);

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

  const breakup = computeItemBreakup(item, currentRate);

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
              <img
                src={item.image}
                alt={item.name}
                style={{ width: '100%', aspectRatio: '4 / 3.8', objectFit: 'cover' }}
              />
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                <span className="pill pill-gold">{item.collection}</span>
                <span className="pill pill-emerald">
                  <ShieldCheck size={14} /> {item.purity}
                </span>
                <span className="pill">HUID: {item.huid}</span>
              </div>

              <h1 className="display-lg">{item.name}</h1>
              <p className="lead" style={{ marginTop: 12 }}>
                {item.description}
              </p>

              <div className="card" style={{ padding: 20, marginTop: 22 }}>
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
                      {item.grossWeightGrams}g / {item.stoneWeightGrams}g
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>Net Metal Weight</span>
                    <strong>{item.netWeightGrams}g</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>
                      Metal Value ({item.netWeightGrams}g × {formatINR(breakup.perGram)})
                    </span>
                    <strong>{formatINR(breakup.metalValue)}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--muted)' }}>
                      Artisan Making Charges ({item.makingChargePct}%)
                    </span>
                    <strong>{formatINR(breakup.makingCharges)}</strong>
                  </div>
                  {breakup.stoneValue > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--muted)' }}>
                        Certified Stones {item.caratWeight ? `(${item.caratWeight} ct)` : ''}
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
                <Link
                  to={`/book-appointment?item=${encodeURIComponent(item.name)}`}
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
