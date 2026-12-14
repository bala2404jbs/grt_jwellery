import { Link } from 'react-router-dom';
import { ArrowRight, Award, ShieldCheck, Sparkles } from 'lucide-react';
import { BRAND } from '../data/brand';
import { Counter, ParallaxImage, Reveal, SplitHeading } from '../components/motion';

const TIMELINE = [
  {
    year: '1964',
    title: 'Usman Road Beginnings',
    detail:
      'Founded by Sri G. Rajendran in T. Nagar, Chennai with a simple vow: never compromise on gold fineness or rate-tag honesty.',
  },
  {
    year: '1998',
    title: 'Pioneering Hallmarking & XRF',
    detail:
      'Among the earliest South Indian houses to champion BIS 916 hallmarking and install customer-facing XRF karatmeters.',
  },
  {
    year: '2012',
    title: 'Oriana Diamonds & Silver Mahal',
    detail:
      'Introduced IGI-certified EF-VVS Oriana diamond couture and India’s dedicated heirloom silver pooja galleries.',
  },
  {
    year: 'Today',
    title: '65+ Showrooms & Digital Atelier',
    detail:
      'Serving millions of families across Tamil Nadu, Karnataka, Telangana, Kerala, Maharashtra, and global video shoppers.',
  },
];

export default function About() {
  return (
    <div className="page-hero" style={{ paddingBottom: 88 }}>
      <div className="container">
        <Reveal>
          <span className="eyebrow">Our Heritage · Est. 1964</span>
          <SplitHeading
            as="h1"
            text="Six Decades of *South* *Indian* Gold Trust"
            className="display-lg"
          />
          <p className="lead" style={{ marginTop: 12 }}>
            From a single beloved showroom on Usman Road in Chennai to an emblem of bridal artistry
            across South India, GRT Jewellers stands on transparent weight, temple craft, and
            generational family bonds.
          </p>
        </Reveal>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))',
            gap: 18,
            marginTop: 32,
          }}
        >
          {BRAND.stats.map((s) => (
            <div key={s.label} className="card" style={{ padding: 22 }}>
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--gold)' }}>
                <Counter value={s.value} suffix={s.suffix} />
              </div>
              <div style={{ fontSize: '0.88rem', color: 'var(--muted)', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: 32,
            marginTop: 44,
            alignItems: 'center',
          }}
        >
          <ParallaxImage
            src="/images/showroom-tnagar.jpg"
            alt="GRT Jewellers Chennai T. Nagar Flagship Showroom"
            className="craft-img-frame"
          />

          <div style={{ display: 'grid', gap: 16 }}>
            {TIMELINE.map((t) => (
              <div key={t.year} className="card" style={{ padding: 20 }}>
                <div style={{ color: 'var(--gold)', fontWeight: 700, fontSize: '0.85rem' }}>
                  {t.year}
                </div>
                <h3 style={{ margin: '4px 0 6px' }}>{t.title}</h3>
                <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.92rem' }}>{t.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div
          className="card"
          style={{
            marginTop: 44,
            padding: 28,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <span className="pill pill-emerald">
              <ShieldCheck size={14} /> BIS 916 HUID
            </span>
            <span className="pill pill-gold">
              <Award size={14} /> PGI 950 Platinum
            </span>
            <span className="pill">
              <Sparkles size={14} /> IGI Certified Diamonds
            </span>
          </div>
          <Link to="/collections" className="btn btn-primary btn-sm">
            <span>Explore Collections</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
