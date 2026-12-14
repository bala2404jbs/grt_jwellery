import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Gem, MessageCircle, Sparkles, Trash2, Video, X } from 'lucide-react';
import { BRAND } from '../data/brand';
import { computeItemBreakup } from '../data/collections';
import { useGoldRates } from '../hooks/useGoldRates';
import { useTrousseau } from '../hooks/useTrousseau';

export function TrousseauDrawer() {
  const { items, count, isOpen, closeDrawer, removeItem, clearTrousseau } = useTrousseau();
  const { city, currentRate, formatINR } = useGoldRates();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, closeDrawer]);

  const totals = useMemo(() => {
    return items.reduce(
      (acc, item) => {
        const b = computeItemBreakup(item, currentRate);
        acc.netGrams += item.netWeightGrams;
        acc.total += b.total;
        acc.makingSavings += b.makingCharges;
        return acc;
      },
      { netGrams: 0, total: 0, makingSavings: 0 }
    );
  }, [items, currentRate]);

  const whatsappBody = encodeURIComponent(
    `Namaskaram GRT Bridal Concierge!\nHere is my shortlisted Trousseau (${city} rates):\n` +
      items
        .map(
          (item, i) =>
            `${i + 1}. ${item.name} (${item.netWeightGrams}g${item.customNote ? ` · ${item.customNote}` : ''})`
        )
        .join('\n') +
      `\nTotal Net Weight: ${totals.netGrams.toFixed(1)}g\nEst. Trousseau Value: ${formatINR(totals.total)}`
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 170,
              background: 'rgba(6, 5, 4, 0.72)',
              backdropFilter: 'blur(6px)',
            }}
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Bridal Trousseau Shortlist"
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              bottom: 0,
              width: 'min(440px, 100vw)',
              zIndex: 180,
              background: 'var(--bg-elevated)',
              borderLeft: '1px solid var(--line-strong)',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '-24px 0 60px rgba(0, 0, 0, 0.55)',
            }}
          >
            <div
              style={{
                padding: '20px 22px',
                borderBottom: '1px solid var(--line)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <span className="eyebrow">Bridal Shortlist</span>
                <h2 style={{ margin: '4px 0 0', fontSize: '1.22rem' }}>
                  My Trousseau Tray ({count})
                </h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={closeDrawer}
                aria-label="Close Trousseau Tray"
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px', display: 'grid', gap: 14, alignContent: 'start' }}>
              {items.length === 0 ? (
                <div className="card" style={{ padding: 28, textAlign: 'center', marginTop: 24 }}>
                  <Gem size={28} color="var(--gold)" style={{ marginInline: 'auto', marginBottom: 12 }} />
                  <h3 style={{ margin: '0 0 8px' }}>Your Trousseau Tray Is Empty</h3>
                  <p style={{ margin: '0 0 18px', color: 'var(--muted)', fontSize: '0.9rem' }}>
                    Shortlist necklaces, jhumkas, bangles, or diamonds from our catalog to calculate
                    combined gram weight and Golden Eleven making savings.
                  </p>
                  <Link to="/collections" className="btn btn-primary btn-sm" onClick={closeDrawer}>
                    Explore Collections
                  </Link>
                </div>
              ) : (
                items.map((item) => {
                  const breakup = computeItemBreakup(item, currentRate);
                  return (
                    <div
                      key={item.slug}
                      className="card"
                      style={{
                        padding: 12,
                        display: 'grid',
                        gridTemplateColumns: '74px 1fr auto',
                        gap: 12,
                        alignItems: 'center',
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{
                          width: 74,
                          height: 74,
                          borderRadius: 'var(--radius-sm)',
                          objectFit: 'cover',
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <Link
                          to={`/collections/${item.slug}`}
                          onClick={closeDrawer}
                          style={{ fontWeight: 600, fontSize: '0.94rem', display: 'block' }}
                        >
                          {item.name}
                        </Link>
                        <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 2 }}>
                          {item.netWeightGrams}g · {item.purity}
                          {item.customNote ? ` · ${item.customNote}` : ''}
                        </div>
                        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--gold)', marginTop: 4 }}>
                          {formatINR(breakup.total)}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Remove ${item.name} from trousseau`}
                        onClick={() => removeItem(item.slug)}
                        style={{ width: 32, height: 32 }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {items.length > 0 && (
              <div
                style={{
                  padding: '18px 22px 22px',
                  borderTop: '1px solid var(--line)',
                  background: 'var(--surface)',
                  display: 'grid',
                  gap: 12,
                }}
              >
                <div className="breakup-box">
                  <div className="breakup-row">
                    <span>Combined Net Weight</span>
                    <strong>{totals.netGrams.toFixed(1)} g</strong>
                  </div>
                  <div className="breakup-row">
                    <span>Golden Eleven Est. Making Waiver</span>
                    <strong style={{ color: '#45d490' }}>−{formatINR(totals.makingSavings)}</strong>
                  </div>
                  <div className="divider" style={{ marginBlock: 2 }} />
                  <div className="breakup-row" style={{ fontSize: '0.96rem' }}>
                    <strong style={{ color: 'var(--gold)' }}>Trousseau Est. ({city})</strong>
                    <strong style={{ color: 'var(--gold)' }}>{formatINR(totals.total)}</strong>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: 8 }}>
                  <Link
                    to="/book-appointment?trousseau=1"
                    className="btn btn-primary btn-sm"
                    onClick={closeDrawer}
                  >
                    <Video size={15} />
                    <span>Book Video Try-On for This Trousseau</span>
                  </Link>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <a
                      href={`https://wa.me/${BRAND.whatsappNumber}?text=${whatsappBody}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-emerald btn-sm"
                      style={{ flex: 1 }}
                    >
                      <MessageCircle size={15} />
                      <span>WhatsApp List</span>
                    </a>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={clearTrousseau}
                    >
                      <Sparkles size={14} />
                      <span>Clear</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
