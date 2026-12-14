import { motion, useReducedMotion } from 'framer-motion';

export function PageCurtain({ routeKey }) {
  const reduced = useReducedMotion();
  if (reduced) return null;

  return (
    <motion.div
      key={`curtain-${routeKey}`}
      initial={{ scaleY: 1 }}
      animate={{ scaleY: 0 }}
      exit={{ scaleY: 1 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 140,
        pointerEvents: 'none',
        transformOrigin: 'top',
        background:
          'linear-gradient(180deg, var(--curtain-bg) 0%, var(--curtain-bg) 96%, var(--gold) 100%)',
      }}
      aria-hidden="true"
    />
  );
}
