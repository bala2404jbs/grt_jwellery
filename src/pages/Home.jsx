import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  MapPin,
  ShieldCheck,
  Sparkles,
  Video,
} from 'lucide-react';
import { BRAND } from '../data/brand';
import { ENROLMENT_STEPS } from '../data/schemes';
import { FAQ_GROUPS } from '../data/faq';
import { useGoldRates } from '../hooks/useGoldRates';
import { HeritageSeal, TempleArchBackdrop } from '../components/HeritageSeal';
import { BullionMarquee } from '../components/BullionMarquee';
import {
  Counter,
  Magnetic,
  ParallaxImage,
  Reveal,
  ScrollText,
  SplitHeading,
  Stagger,
  StaggerItem,
} from '../components/motion';
import './Home.css';

export default function Home() {
  const { city, currentRate, updatedAt, formatINR } = useGoldRates();
  const reduced = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 980 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 981px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Hero pointer-parallax tilt
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 140, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 140, damping: 20 });

  const mainX = useTransform(smoothX, [-1, 1], [-12, 12]);
  const mainY = useTransform(smoothY, [-1, 1], [-10, 10]);
  const floatLeftX = useTransform(smoothX, [-1, 1], [18, -18]);
  const floatLeftY = useTransform(smoothY, [-1, 1], [14, -14]);
  const floatRightX = useTransform(smoothX, [-1, 1], [-16, 16]);
  const floatRightY = useTransform(smoothY, [-1, 1], [12, -12]);

  const handleHeroPointer = (e) => {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  // Horizontal sticky scroll showcase
  const promisesRef = useRef(null);
  const { scrollYProgress: promisesProgress } = useScroll({
    target: promisesRef,
    offset: ['start start', 'end end'],
  });
  const railX = useTransform(promisesProgress, [0, 1], ['0%', '-56%']);

  // FAQ preview accordion state
  const [openFaq, setOpenFaq] = useState(0);
  const previewFaqs = FAQ_GROUPS.flatMap((g) => g.items).slice(0, 4);

  return (
    <div>
      {/* 1. HERO */}
      <section className="hero-section" onMouseMove={handleHeroPointer}>
        <div className="hero-glow" aria-hidden="true" />
        <div className="container">
          <div className="hero-grid">
            <div>
              <Reveal delay={0.05}>
                <div className="hero-rate-pill">
                  <span className="rate-dot" aria-hidden="true" />
                  <strong style={{ color: 'var(--gold)' }}>{city} Live Rate:</strong>
                  <span>22K {formatINR(currentRate.k22)}/g</span>
                  <span style={{ color: 'var(--subtle)' }}>·</span>
                  <span>24K {formatINR(currentRate.k24)}/g</span>
                  <span className="pill pill-emerald" style={{ padding: '2px 8px', fontSize: '0.72rem' }}>
                    {currentRate.delta22}
                  </span>
                </div>
              </Reveal>

              <span className="eyebrow">{BRAND.heroEyebrow}</span>
              <SplitHeading
                as="h1"
                text={BRAND.heroHeading}
                className="display-xl"
                delay={0.1}
              />

              <Reveal delay={0.25}>
                <p className="lead" style={{ marginTop: 18 }}>
                  {BRAND.heroSub}
                </p>
              </Reveal>

              <Reveal delay={0.32}>
                <div className="hero-ctas">
                  <Magnetic>
                    <Link to="/collections" className="btn btn-primary">
                      <span>Explore Collections</span>
                      <ArrowRight size={17} />
                    </Link>
                  </Magnetic>
                  <Magnetic>
                    <Link to="/book-appointment" className="btn btn-secondary">
                      <Video size={17} color="var(--gold)" />
                      <span>Book Video Shopping</span>
                    </Link>
                  </Magnetic>
                </div>
              </Reveal>

              <div className="hero-stats">
                {BRAND.stats.map((stat) => (
                  <div key={stat.label}>
                    <div className="hero-stat-val">
                      <Counter value={stat.value} suffix={stat.suffix} />
                    </div>
                    <div className="hero-stat-label">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Pointer-Parallax Jewellery Showcase Cards */}
            <div className="hero-showcase" aria-label="Featured GRT Jewellery Showcase">
              <TempleArchBackdrop />
              <motion.div
                className="showcase-main"
                style={reduced ? {} : { x: mainX, y: mainY }}
              >
                <img
                  src="/images/hero-bridal-haram.jpg"
                  alt="GRT 22K Nakshi Temple Bridal Haram with Kemp Rubies"
                />
                <div className="showcase-caption">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="eyebrow" style={{ fontSize: '0.68rem' }}>Temple Bridal</span>
                    <span className="pill pill-emerald" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>
                      BIS 916 HUID
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '1.02rem', marginTop: 4 }}>
                    Ashtalakshmi Nakshi Haram
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#cfc6b6', marginTop: 2 }}>
                    78.4g Net 22K Gold · Chennai Flagship Atelier
                  </div>
                </div>
              </motion.div>

              <motion.div
                className="showcase-float-left"
                style={reduced ? {} : { x: floatLeftX, y: floatLeftY }}
              >
                <img
                  src="/images/collection-jhumkas.jpg"
                  alt="Meenakshi 22K Gold Peacock Temple Jhumkas"
                  style={{ height: 148, width: '100%', objectFit: 'cover' }}
                />
                <div className="showcase-float-meta">
                  <div style={{ fontWeight: 600 }}>Meenakshi Jhumkas</div>
                  <div style={{ color: 'var(--gold)' }}>22.8g · 916 HUID</div>
                </div>
              </motion.div>

              <motion.div
                className="showcase-float-right"
                style={reduced ? {} : { x: floatRightX, y: floatRightY }}
              >
                <img
                  src="/images/collection-diamond.jpg"
                  alt="Oriana EF-VVS Diamond Collar and Solitaire"
                  style={{ height: 148, width: '100%', objectFit: 'cover' }}
                />
                <div className="showcase-float-meta">
                  <div style={{ fontWeight: 600 }}>Oriana VVS Diamonds</div>
                  <div style={{ color: 'var(--gold)' }}>IGI Certified · 18K</div>
                </div>
              </motion.div>

              <HeritageSeal />
            </div>
          </div>
        </div>
      </section>

      {/* LIVE BULLION & TRUST MARQUEE */}
      <BullionMarquee />

      {/* CURATED BY OCCASION MOODBOARD STRIP */}
      <section className="section-tight" aria-label="Curated Jewellery by Occasion">
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 14,
              marginBottom: 24,
            }}
          >
            <div>
              <span className="eyebrow">Curated By Occasion</span>
              <SplitHeading
                as="h2"
                text="From *Muhurtham* Morning to *Everyday* Grace"
                className="display-md"
              />
            </div>
            <Link to="/collections" style={{ color: 'var(--gold)', fontWeight: 600, fontSize: '0.9rem' }}>
              View Complete Catalog →
            </Link>
          </div>

          <div className="occasions-grid">
            {BRAND.occasions.map((occ) => (
              <Link key={occ.num} to={occ.to} className="occasion-card">
                <img src={occ.image} alt={occ.title} loading="lazy" />
                <div className="occasion-scrim">
                  <div className="occasion-num">{occ.num}</div>
                  <div style={{ fontWeight: 600, fontSize: '1.05rem', marginTop: 6 }}>
                    {occ.title}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#cfc6b6', marginTop: 2 }}>
                    {occ.caption}
                  </div>
                  <div className="occasion-bar" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2. EDITORIAL SCROLL-LIT MANIFESTO */}
      <section className="section">
        <div className="container">
          <div className="manifesto-box">
            <span className="eyebrow">The 1964 Manifesto</span>
            <ScrollText
              className="manifesto-text"
              text="Every GRT ornament begins as *24K* sovereign bullion, shaped by *Chennai* and *Coimbatore* sthapathis, tested non-destructively on German XRF spectrometers, and sealed with *BIS* *HUID* traceability so your family inherits pure *trust*."
            />
            <div style={{ marginTop: 24, fontSize: '0.84rem', color: 'var(--muted)' }}>
              Morning Bullion Desk Update: {updatedAt} · {city}
            </div>
          </div>
        </div>
      </section>

      {/* 3. HORIZONTAL STICKY SCROLL SHOWCASE: 6 PROMISES */}
      <section className="section-tight" aria-label="Six GRT Promises and Collections">
        <div className="container" style={{ marginBottom: 24 }}>
          <span className="eyebrow">Six Sacred Promises</span>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 16,
              marginTop: 10,
            }}
          >
            <SplitHeading
              as="h2"
              text="Crafted for *Bridal* Glory & *Generational* Certainty"
              className="display-lg"
            />
            <Link to="/purity" className="btn btn-secondary btn-sm">
              <span>Inspect Purity Standards</span>
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        <div ref={promisesRef} className="promises-scroll-track">
          <div className="promises-sticky">
            <motion.div
              className="promises-rail"
              style={reduced || !isDesktop ? {} : { x: railX }}
            >
              {BRAND.promises.map((item) => (
                <article key={item.number} className="promise-card">
                  <div className="promise-img-wrap">
                    <img src={item.image} alt={item.title} loading="lazy" />
                    <span
                      className="pill pill-gold"
                      style={{ position: 'absolute', top: 14, left: 14 }}
                    >
                      {item.number} · {item.tag}
                    </span>
                  </div>
                  <div className="promise-body">
                    <div>
                      <h3 style={{ margin: '0 0 6px', fontSize: '1.25rem' }}>{item.title}</h3>
                      <div style={{ fontSize: '0.86rem', color: 'var(--gold)', marginBottom: 10 }}>
                        {item.subtitle}
                      </div>
                      <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.92rem' }}>
                        {item.detail}
                      </p>
                    </div>
                    <Link
                      to={item.route}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        color: 'var(--gold)',
                        fontWeight: 600,
                        fontSize: '0.88rem',
                      }}
                    >
                      <span>Explore Standard</span>
                      <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </article>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. THREE PILLAR DIVISIONS */}
      <section className="section">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Three Houses Under One Roof</span>
            <SplitHeading
              as="h2"
              text="Explore the *GRT* *Divisions*"
              className="display-lg"
            />
          </Reveal>

          <Stagger className="pillars-grid" stagger={0.1}>
            {BRAND.pillars.map((pillar) => (
              <StaggerItem key={pillar.id}>
                <div className="card pillar-card" style={{ marginTop: 28, height: '100%' }}>
                  <div>
                    <span className="eyebrow">{pillar.kicker}</span>
                    <h3 className="display-md" style={{ marginTop: 10, marginBottom: 10 }}>
                      {pillar.title}
                    </h3>
                    <p style={{ color: 'var(--muted)', margin: '0 0 18px', fontSize: '0.94rem' }}>
                      {pillar.summary}
                    </p>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
                      {pillar.links.map((lnk) => (
                        <li key={lnk.to}>
                          <Link
                            to={lnk.to}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              padding: '9px 12px',
                              borderRadius: 'var(--radius-sm)',
                              background: 'var(--surface-2)',
                              border: '1px solid var(--line)',
                              fontSize: '0.88rem',
                            }}
                          >
                            <span>{lnk.label}</span>
                            <ArrowUpRight size={14} color="var(--gold)" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link to={pillar.route} className="btn btn-secondary">
                    <span>Open {pillar.title}</span>
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 5. PURITY & CRAFT */}
      <section className="section" style={{ background: 'var(--bg-elevated)' }}>
        <div className="container">
          <div className="craft-split">
            <ParallaxImage
              src="/images/craft-goldsmith.jpg"
              alt="Master GRT South Indian goldsmith hand-chasing 22K temple Nakshi ornament"
              className="craft-img-frame"
            />

            <div>
              <Reveal>
                <span className="eyebrow">XRF Assay &amp; Temple Craft</span>
                <SplitHeading
                  as="h2"
                  text="Watch Every *Gram* Tested Before Your *Eyes*"
                  className="display-lg"
                />
                <p className="lead" style={{ marginTop: 14 }}>
                  Whether commissioning a custom temple Oddiyanam or exchanging heirloom gold from
                  decades past, GRT pairs traditional sthapathi artistry with clinical German XRF
                  spectroscopy and itemised rate tags.
                </p>

                <div style={{ display: 'grid', gap: 12, marginTop: 22 }}>
                  <div className="card" style={{ padding: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
                    <ShieldCheck size={22} color="var(--gold)" />
                    <div>
                      <strong>6-Digit BIS HUID Verification</strong>
                      <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                        Every 22K (916) and 18K (750) ornament is traceably assayed.
                      </div>
                    </div>
                  </div>
                  <div className="card" style={{ padding: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
                    <Sparkles size={22} color="var(--gold)" />
                    <div>
                      <strong>Transparent Net-Weight Billing</strong>
                      <div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                        Stone weights excluded from gold value; zero hidden wastage surprises.
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 26 }}>
                  <Link to="/exchange" className="btn btn-primary">
                    <span>Old Gold Exchange Calculator</span>
                    <ArrowRight size={16} />
                  </Link>
                  <Link to="/purity#estimator" className="btn btn-secondary">
                    <span>Price Breakup Estimator</span>
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 6. STEP-BY-STEP GOLDEN ELEVEN GUIDE */}
      <section className="section">
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 16,
              marginBottom: 32,
            }}
          >
            <div>
              <span className="eyebrow">Golden Eleven Monthly Plan</span>
              <SplitHeading
                as="h2"
                text="Four Steps to *Zero* Making Charge Bridal *Gold*"
                className="display-lg"
              />
            </div>
            <Link to="/savings-plans" className="btn btn-primary btn-sm">
              <span>Simulate Maturity Value</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <Stagger className="steps-grid">
            {ENROLMENT_STEPS.map((st) => (
              <StaggerItem key={st.step}>
                <div className="step-card" style={{ height: '100%' }}>
                  <div style={{ color: 'var(--gold)', fontWeight: 700, fontSize: '0.85rem' }}>
                    STEP {st.step}
                  </div>
                  <h3 style={{ margin: '10px 0 8px', fontSize: '1.1rem' }}>{st.title}</h3>
                  <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>
                    {st.detail}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 7. FAQ PREVIEW & CONTACT STRIP */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div style={{ maxWidth: 880, marginInline: 'auto', marginBottom: 64 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 24,
              }}
            >
              <div>
                <span className="eyebrow">Clarity &amp; Assurance</span>
                <h2 className="display-md" style={{ marginTop: 6 }}>
                  Frequently Asked Questions
                </h2>
              </div>
              <Link to="/faq" style={{ color: 'var(--gold)', fontWeight: 600, fontSize: '0.9rem' }}>
                View All FAQs →
              </Link>
            </div>

            <div className="faq-list">
              {previewFaqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="faq-item">
                    <button
                      type="button"
                      className="faq-btn"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        size={18}
                        color="var(--gold)"
                        style={{
                          flexShrink: 0,
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.25s ease',
                        }}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          style={{ overflow: 'hidden' }}
                        >
                          <div style={{ padding: '0 22px 18px', color: 'var(--muted)', fontSize: '0.94rem' }}>
                            {item.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="contact-strip">
            <div>
              <span className="eyebrow">Private Bridal Lounge &amp; Video Atelier</span>
              <h2 className="display-md" style={{ marginTop: 8 }}>
                Plan Your Wedding Trousseau With Our Master Stylists
              </h2>
              <p style={{ color: 'var(--muted)', margin: '8px 0 0', maxWidth: '58ch' }}>
                Visit our T. Nagar, Coimbatore, Bengaluru, or Hyderabad flagships — or inspect live
                weight &amp; drape via HD Video Shopping from anywhere in the world.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link to="/book-appointment" className="btn btn-primary">
                <Video size={17} />
                <span>Book Video / Store Visit</span>
              </Link>
              <Link to="/showrooms" className="btn btn-secondary">
                <MapPin size={17} />
                <span>Find Nearest Showroom</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
