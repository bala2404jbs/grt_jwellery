import { Link } from 'react-router-dom';
import { Phone, ShieldCheck, MapPin } from 'lucide-react';
import { BRAND } from '../data/brand';
import { useGoldRates } from '../hooks/useGoldRates';
import { BrandEmblem } from './BrandEmblem';
import './Footer.css';

export function Footer() {
  const { city, currentRate, formatINR } = useGoldRates();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
              <BrandEmblem size={40} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', letterSpacing: '0.08em' }}>
                  GRT JEWELLERS
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--gold)', letterSpacing: '0.14em' }}>
                  PURE TRUST SINCE 1964
                </div>
              </div>
            </Link>

            <p style={{ color: 'var(--muted)', maxWidth: '38ch', margin: '16px 0 18px', fontSize: '0.94rem' }}>
              South India’s trusted heritage jewellery house for BIS 916 HUID gold, temple bridal
              nakshi, IGI-certified Oriana diamonds, and zero-deduction exchange.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <span className="pill pill-emerald">
                <ShieldCheck size={14} /> BIS 916 HUID
              </span>
              <span className="pill pill-gold">
                {city} 22K: {formatINR(currentRate.k22)}/g
              </span>
            </div>
          </div>

          <div className="footer-col">
            <h4>Jewellery</h4>
            <ul>
              <li><Link to="/collections">All Collections</Link></li>
              <li><Link to="/collections?collection=Temple%20Bridal">Temple &amp; Bridal</Link></li>
              <li><Link to="/collections?metal=Diamond">Oriana Diamonds</Link></li>
              <li><Link to="/collections?metal=Platinum">950 Platinum</Link></li>
              <li><Link to="/collections?metal=Silver">Silver &amp; Pooja</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Plans &amp; Calculators</h4>
            <ul>
              <li><Link to="/savings-plans">Golden Eleven Plan</Link></li>
              <li><Link to="/digi-gold">24K Digi Gold</Link></li>
              <li><Link to="/exchange">Old Gold Exchange</Link></li>
              <li><Link to="/purity">Hallmarking &amp; Rate Tool</Link></li>
              <li><Link to="/book-appointment">Live Video Shopping</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Heritage &amp; Care</h4>
            <ul>
              <li><Link to="/about">About GRT (Est. 1964)</Link></li>
              <li><Link to="/showrooms">Showroom Locator</Link></li>
              <li><Link to="/faq">Frequently Asked Questions</Link></li>
              <li><Link to="/contact">Contact Concierge</Link></li>
              <li><Link to="/privacy">Privacy &amp; HUID Policy</Link></li>
            </ul>
            <div style={{ marginTop: 16, display: 'grid', gap: 6, fontSize: '0.84rem', color: 'var(--muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Phone size={13} color="var(--gold)" /> {BRAND.conciergePhone}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={13} color="var(--gold)" /> T. Nagar Flagship, Chennai
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} GRT Jewellers (India) Pvt. Ltd. All rights reserved.</span>
          <span>BIS 916 HUID · PGI 950 Platinum · IGI Certified Diamonds</span>
        </div>
      </div>
    </footer>
  );
}
