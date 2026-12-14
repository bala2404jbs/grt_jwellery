import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BrandEmblem } from './BrandEmblem';

const TAGLINES = [
  'BIS 916 HUID Hallmarked Purity',
  'Hand-Chased Temple Nakshi Heritage',
  'Zero-Deduction Old Gold Exchange',
];

export function Preloader({ onFinish }) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(() => !reduced);
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    if (reduced) {
      setVisible(false);
      onFinish?.();
      return;
    }

    const cycle = setInterval(() => {
      setLineIndex((prev) => (prev + 1) % TAGLINES.length);
    }, 520);

    const timer = setTimeout(() => {
      setVisible(false);
      onFinish?.();
    }, 1550);

    return () => {
      clearInterval(cycle);
      clearTimeout(timer);
    };
  }, [reduced, onFinish]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 200,
            background: 'var(--bg)',
            display: 'grid',
            placeItems: 'center',
            padding: '24px',
          }}
          role="status"
          aria-label="Loading GRT Jewellers"
        >
          <div style={{ textAlign: 'center', maxWidth: 420 }}>
            <motion.div
              initial={{ scale: 0.78, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              style={{ display: 'inline-flex', marginBottom: 18 }}
            >
              <BrandEmblem size={64} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              style={{
                fontSize: '0.78rem',
                letterSpacing: '0.26em',
                textTransform: 'uppercase',
                color: 'var(--gold)',
                fontWeight: 600,
              }}
            >
              GRT Jewellers · Est. 1964
            </motion.div>

            <div style={{ height: 28, marginTop: 10, overflow: 'hidden', position: 'relative' }}>
              <AnimatePresence mode="wait">
                <motion.p
                  key={lineIndex}
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ duration: 0.28 }}
                  style={{
                    margin: 0,
                    fontFamily: 'var(--font-serif)',
                    fontStyle: 'italic',
                    fontSize: '1.15rem',
                    color: 'var(--ink)',
                  }}
                >
                  {TAGLINES[lineIndex]}
                </motion.p>
              </AnimatePresence>
            </div>

            <div
              style={{
                marginTop: 18,
                height: 2,
                width: 180,
                marginInline: 'auto',
                background: 'var(--line)',
                borderRadius: 999,
                overflow: 'hidden',
              }}
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  height: '100%',
                  transformOrigin: 'left',
                  background: 'var(--gold-grad)',
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setVisible(false);
                onFinish?.();
              }}
              style={{
                marginTop: 20,
                background: 'transparent',
                border: 'none',
                color: 'var(--muted)',
                fontSize: '0.78rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
              }}
            >
              Enter Atelier →
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
