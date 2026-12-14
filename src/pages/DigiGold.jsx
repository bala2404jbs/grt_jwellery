import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { useGoldRates } from '../hooks/useGoldRates';
import { Reveal, SplitHeading } from '../components/motion';

export default function DigiGold() {
  const { city, currentRate, formatINR } = useGoldRates();
  const [mode, setMode] = useState('onetime');
  const [amount, setAmount] = useState(10000);
  const [months, setMonths] = useState(12);

  const calc = useMemo(() => {
    const preTax = amount / 1.03;
    const gst = amount - preTax;
    const gramsPerPurchase = preTax / currentRate.k24;
    const totalGrams = mode === 'sip' ? gramsPerPurchase * months : gramsPerPurchase;
    const totalInvested = mode === 'sip' ? amount * months : amount;
    return {
      preTax,
      gst,
      gramsPerPurchase: Number(gramsPerPurchase.toFixed(4)),
      totalGrams: Number(totalGrams.toFixed(4)),
      totalInvested,
    };
  }, [amount, months, mode, currentRate.k24]);

  return (
    <div className="page-hero" style={{ paddingBottom: 88 }}>
      <div className="container">
        <Reveal>
          <span className="eyebrow">24K (999) Insured Bullion Vault</span>
          <SplitHeading
            as="h1"
            text="Start With *₹500*. Redeem As *GRT* *Jewellery*."
            className="display-lg"
          />
          <p className="lead" style={{ marginTop: 10 }}>
            Accumulate 24K 999 fine digital gold at today’s {city} rate ({formatINR(currentRate.k24)}/g),
            stored in insured vaults and convertible 1:1 into HUID ornaments or 999 coins across any
            GRT showroom.
          </p>
        </Reveal>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: 28,
            marginTop: 34,
          }}
        >
          <div className="card" style={{ padding: 28 }}>
            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
              <button
                type="button"
                className={`filter-pill ${mode === 'onetime' ? 'active' : ''}`}
                onClick={() => setMode('onetime')}
              >
                One-Time Buy
              </button>
              <button
                type="button"
                className={`filter-pill ${mode === 'sip' ? 'active' : ''}`}
                onClick={() => setMode('sip')}
              >
                Monthly Auto-Save (SIP)
              </button>
            </div>

            <label className="field-label" htmlFor="digi-amount">
              {mode === 'sip' ? 'Monthly Amount (INR)' : 'Purchase Amount (INR)'}
            </label>
            <input
              id="digi-amount"
              type="number"
              min={500}
              max={500000}
              step={500}
              className="input"
              value={amount}
              onChange={(e) => setAmount(Math.max(500, Number(e.target.value) || 500))}
            />

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
              {[1000, 5000, 10000, 25000, 50000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`filter-pill ${amount === preset ? 'active' : ''}`}
                  onClick={() => setAmount(preset)}
                >
                  {formatINR(preset)}
                </button>
              ))}
            </div>

            {mode === 'sip' && (
              <div style={{ marginTop: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <label className="field-label" htmlFor="digi-months" style={{ margin: 0 }}>
                    Horizon
                  </label>
                  <strong>{months} Months</strong>
                </div>
                <input
                  id="digi-months"
                  type="range"
                  min={3}
                  max={36}
                  value={months}
                  onChange={(e) => setMonths(Number(e.target.value))}
                  className="gold-range"
                />
              </div>
            )}

            <div className="breakup-box" style={{ marginTop: 22 }}>
              <div className="breakup-row">
                <span>Live 24K (999) Rate ({city})</span>
                <strong>{formatINR(currentRate.k24)}/g</strong>
              </div>
              <div className="breakup-row">
                <span>Gold Value (Excl. 3% GST)</span>
                <strong>{formatINR(calc.preTax)}</strong>
              </div>
              <div className="breakup-row">
                <span>Statutory GST (3%)</span>
                <strong>{formatINR(calc.gst)}</strong>
              </div>
              <div className="divider" style={{ marginBlock: 4 }} />
              <div className="breakup-row" style={{ fontSize: '0.98rem' }}>
                <strong style={{ color: 'var(--gold)' }}>
                  {mode === 'sip' ? `Projected ${months}-Mo Grams` : 'Instant Gold Credited'}
                </strong>
                <strong style={{ color: 'var(--gold)' }}>{calc.totalGrams} g (24K)</strong>
              </div>
            </div>

            <Link to="/book-appointment" className="btn btn-primary" style={{ width: '100%', marginTop: 20 }}>
              <span>Activate Vault With Concierge</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div style={{ display: 'grid', gap: 18 }}>
            <div className="card" style={{ padding: 24 }}>
              <Lock size={22} color="var(--gold)" />
              <h3 style={{ margin: '12px 0 6px' }}>100% Physical 24K Backing</h3>
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.94rem' }}>
                Every micro-gram you accumulate is backed by physical 999.9 bullion held in
                Brinks-audited, insured vaults under independent trustee oversight.
              </p>
            </div>
            <div className="card" style={{ padding: 24 }}>
              <ShieldCheck size={22} color="var(--gold)" />
              <h3 style={{ margin: '12px 0 6px' }}>Seamless Jewellery Conversion</h3>
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.94rem' }}>
                Redeem accumulated Digi Gold toward 22K temple bridal pieces, Oriana diamonds, or
                minted coins at any GRT flagship showroom without lock-in penalties.
              </p>
            </div>
            <div className="card" style={{ padding: 24 }}>
              <Sparkles size={22} color="var(--gold)" />
              <h3 style={{ margin: '12px 0 6px' }}>Pair With Golden Eleven</h3>
              <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.94rem' }}>
                Looking for making-charge waivers up to 18% VA? Compare Digi Gold with our{' '}
                <Link to="/savings-plans" style={{ color: 'var(--gold)', textDecoration: 'underline' }}>
                  Golden Eleven Monthly Plan
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
