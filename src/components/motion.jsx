import { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

const LUX_EASE = [0.22, 1, 0.36, 1];

/**
 * Word-by-word masked reveal heading.
 * Wrap highlighted editorial serif words with *asterisks*, e.g. "South India's *Sacred* House".
 */
export function SplitHeading({ text, as = 'h2', className = '', delay = 0 }) {
  const HeadingTag = as;
  const reduced = useReducedMotion();
  const tokens = text.split(' ');

  return (
    <HeadingTag className={className}>
      {tokens.map((token, index) => {
        const isGold = token.startsWith('*') && token.endsWith('*') && token.length > 2;
        const clean = isGold ? token.slice(1, -1) : token;
        return (
          <span
            key={`${clean}-${index}`}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              verticalAlign: 'bottom',
              marginRight: index < tokens.length - 1 ? '0.26em' : 0,
            }}
          >
            <motion.span
              style={{ display: 'inline-block' }}
              initial={reduced ? { opacity: 1, y: 0 } : { y: '110%', opacity: 0 }}
              whileInView={{ y: '0%', opacity: 1 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{
                duration: 0.72,
                delay: delay + index * 0.045,
                ease: LUX_EASE,
              }}
            >
              {isGold ? <em className="gold-italic">{clean}</em> : clean}
            </motion.span>
          </span>
        );
      })}
    </HeadingTag>
  );
}

/**
 * Blur + fade up reveal block.
 */
export function Reveal({ children, className = '', delay = 0, y = 24 }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={
        reduced
          ? { opacity: 1, y: 0, filter: 'blur(0px)' }
          : { opacity: 0, y, filter: 'blur(8px)' }
      }
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.7, delay, ease: LUX_EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered children wrapper & item.
 */
export function Stagger({ children, className = '', stagger = 0.08, delay = 0 }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 'some' }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={{
        hidden: reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.65, ease: LUX_EASE },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-linked vertical parallax image frame.
 */
export function ParallaxImage({ src, alt, className = '', imgClassName = '', loading = 'lazy' }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['-7%', '7%']);

  return (
    <div ref={ref} className={className} style={{ overflow: 'hidden', position: 'relative' }}>
      <motion.img
        src={src}
        alt={alt}
        loading={loading}
        className={imgClassName}
        style={{ y, scale: reduced ? 1 : 1.12, width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </div>
  );
}

/**
 * Subtle pointer-attraction magnetic wrapper for buttons and interactive pills.
 */
export function Magnetic({ children, strength = 0.25, className = '' }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 });

  const handleMove = (e) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ display: 'inline-block', x: springX, y: springY }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {children}
    </motion.div>
  );
}

/**
 * Animated numeric counter triggered on viewport entry.
 */
export function Counter({ value, suffix = '', prefix = '', decimals = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(() => (reduced ? value : 0));

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.4,
      ease: LUX_EASE,
      onUpdate: (latest) => setDisplay(latest),
    });
    return () => controls.stop();
  }, [inView, value, reduced]);

  const formatted =
    decimals > 0
      ? Number(display).toFixed(decimals)
      : Math.round(display).toLocaleString('en-IN');

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Editorial scroll-lit manifesto paragraph: words illuminate as scroll crosses the container.
 */
function ScrollWord({ word, progress, range, highlight }) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return (
    <motion.span
      style={{
        opacity,
        display: 'inline-block',
        marginRight: '0.28em',
        color: highlight ? 'var(--gold-bright)' : 'inherit',
        fontFamily: highlight ? 'var(--font-serif)' : 'inherit',
        fontStyle: highlight ? 'italic' : 'normal',
      }}
    >
      {word}
    </motion.span>
  );
}

export function ScrollText({ text, className = '' }) {
  const containerRef = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'end 0.45'],
  });

  const words = text.split(' ');

  if (reduced) {
    return (
      <p ref={containerRef} className={className}>
        {words.map((token, idx) => {
          const isHighlight = token.startsWith('*') && token.endsWith('*');
          const clean = isHighlight ? token.slice(1, -1) : token;
          return (
            <span
              key={`${clean}-${idx}`}
              className={isHighlight ? 'gold-italic' : ''}
              style={{ marginRight: '0.28em' }}
            >
              {clean}
            </span>
          );
        })}
      </p>
    );
  }

  return (
    <p ref={containerRef} className={className}>
      {words.map((token, idx) => {
        const isHighlight = token.startsWith('*') && token.endsWith('*');
        const clean = isHighlight ? token.slice(1, -1) : token;
        const start = idx / words.length;
        const end = Math.min(1, start + 1.8 / words.length);
        return (
          <ScrollWord
            key={`${clean}-${idx}`}
            word={clean}
            progress={scrollYProgress}
            range={[start, end]}
            highlight={isHighlight}
          />
        );
      })}
    </p>
  );
}
