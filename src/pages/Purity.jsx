import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Microscope, ShieldCheck } from 'lucide-react';
import { useGoldRates } from '../hooks/useGoldRates';
import { Reveal, SplitHeading } from '../components/motion';

const PURITY_DATA = [
  { karat: '24K (999)', purity: 99.9, alloy: 0.1, use: 'Bullion & Coins', fill: '#f6dc9b' },
  { karat: '22K (916)', purity: 91.6, alloy: 8.4, use: 'Temple & Bridal Gold', fill: '#d9b25f' },
  { karat: '18K (750)', purity: 75.0, alloy: 25.0, use: 'Oriana Diamonds & Rose', fill: '#2e8b66' },
  { karat: '14K (585)', purity: 58.5, alloy: 41.5, use: 'Contemporary Daily', fill: '#7e735f' },
];

export default function Purity() {
  const { city, currentRate, formatINR } = useGoldRates();
  const [karat, setKarat] = useState('22K');
  const [weight, setWeight] = useState(24);
  const [makingPct, setMakingPct] = useState(12);
  const [stoneCost, setStoneCost] = useState(0);

  const estimator = useMemo(() => {
    const rate =
      karat === '24K' ? currentRate.k24 : karat === '18K' ? currentRate.k18 : currentRate.k22;
    const metalVal = Math.round(weight * rate);
    const makingVal = Math.round((metalVal * makingPct) / 100);
    const subTotal = metalVal + makingVal + stoneCost;
    const gst = Math.round(subTotal * 0.03);
    const total = subTotal + gst;
    return { rate, metalVal, makingVal, subTotal, gst, total };
  }, [karat, weight, makingPct, stoneCost, currentRate]);

  return (
    <div className="page-hero" style={{ paddingBottom: 88 }}>
      <div className="container">
        <Reveal>
          <span className="eyebrow">BIS HUID · German XRF Spectroscopy</span>
          <SplitHeading
            as="h1"
            text="Absolute *Purity* & Open *Rate* Tag Math"
            className="display-lg"
          />
          <p className="lead" style={{ marginTop: 10 }}>
            Every gram of GRT gold is verified non-destructively using X-Ray Fluorescence (XRF)
            spectrometers and laser-stamped with a 6-character BIS HUID identity.
          </p>
        </Reveal>

        {/* Purity Chart + HUID Explainer */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))',
            gap: 24,
            marginTop: 32,
          }}
        >
          <div className="card" style={{ padding: 26 }}>
            <span className="eyebrow">Karatage Standards (%)</span>
            <h2 className="display-md" style={{ marginTop: 8, marginBottom: 14 }}>
              Pure Gold Content by Hallmark Grade
            </h2>
            <div style={{ height: 260, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={PURITY_DATA} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(217,178,95,0.12)" />
                  <XAxis dataKey="karat" stroke="var(--muted)" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="var(--muted)" fontSize={12} unit="%" />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--line-strong)',
                      borderRadius: 10,
                    }}
                    formatter={(val) => [`${val}% Pure Gold`, 'Assay']}
                  />
                  <Bar dataKey="purity" radius={[8, 8, 0, 0]}>
                    {PURITY_DATA.map((row) => (
                      <Cell key={row.karat} fill={row.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
              {PURITY_DATA.map((p) => (
                <div
                  key={p.karat}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.86rem',
                    color: 'var(--muted)',
                  }}
                >
                  <span>
                    <strong style={{ color: 'var(--ink)' }}>{p.karat}</strong> — {p.use}
                  </span>
                  <span>{p.purity}% Fine Gold</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gap: 18 }}>
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <ShieldCheck size={24} color="var(--gold)" />
                <h3 style={{ margin: 0 }}>Anatomy of a BIS HUID Stamp</h3>
              </div>
              <p style={{ color: 'var(--muted)', fontSize: '0.92rem', margin: '10px 0 16px' }}>
                Every 22K &amp; 18K piece carries three laser-etched marks verifiable in the official
                BIS Care app:
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 110px), 1fr))', gap: 10 }}>
                <div className="card-glass" style={{ padding: 12, textAlign: 'center' }}>
                  <div style={{ fontWeight: 700, color: 'var(--gold)', fontSize: '1.1rem' }}>BIS △</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 4 }}>
                    Standard Mark
                  </div>
                </div>
                <div className="card-glass" style={{ padding: 12, textAlign: 'center' }}>
                  <div style={{ fontWeight: 700, color: 'var(--gold)', fontSize: '1.1rem' }}>22K916</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 4 }}>
                    Purity Grade
                  </div>
                </div>
                <div className="card-glass" style={{ padding: 12, textAlign: 'center' }}>
                  <div style={{ fontWeight: 700, color: 'var(--gold)', fontSize: '1.1rem' }}>A9K4M2</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 4 }}>
                    6-Digit HUID
                  </div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <Microscope size={24} color="var(--gold)" />
                <h3 style={{ margin: 0 }}>Zero-Damage XRF Karatmeter Testing</h3>
              </div>
              <p style={{ color: 'var(--muted)', fontSize: '0.92rem', margin: '10px 0 12px' }}>
                Unlike acid touchstone scraping, X-Ray Fluorescence reads elemental composition down
                to 0.01% accuracy without scratching or melting your family heirloom.
              </p>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: '0.88rem' }}>
                <CheckCircle2 size={16} color="var(--gold)" />
                <span>Complimentary purity test at all GRT showrooms — no billing required.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Jewellery Price Breakup Estimator */}
        <section id="estimator" className="card" style={{ padding: 'clamp(22px, 4vw, 36px)', marginTop: 38 }}>
          <span className="eyebrow">Live {city} Price Breakup Estimator</span>
          <h2 className="display-md" style={{ marginTop: 8, marginBottom: 22 }}>
            Verify Any Gold Bill Before You Buy
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: 28,
              alignItems: 'start',
            }}
          >
            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <span className="field-label">Select Karatage</span>
                <div className="filter-pills">
                  {['22K', '18K', '24K'].map((k) => (
                    <button
                      key={k}
                      type="button"
                      className={`filter-pill ${karat === k ? 'active' : ''}`}
                      onClick={() => setKarat(k)}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="est-weight">
                  Net Gold Weight (grams)
                </label>
                <input
                  id="est-weight"
                  type="number"
                  min={1}
                  max={500}
                  step={0.5}
                  className="input"
                  value={weight}
                  onChange={(e) => setWeight(Math.max(0.5, Number(e.target.value) || 0.5))}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <label className="field-label" htmlFor="est-making" style={{ margin: 0 }}>
                    Making / VA Percentage
                  </label>
                  <strong>{makingPct}%</strong>
                </div>
                <input
                  id="est-making"
                  type="range"
                  min={0}
                  max={24}
                  step={0.5}
                  value={makingPct}
                  onChange={(e) => setMakingPct(Number(e.target.value))}
                  className="gold-range"
                />
              </div>

              <div>
                <label className="field-label" htmlFor="est-stone">
                  Optional Stones / Kemp / Diamond Value (INR)
                </label>
                <input
                  id="est-stone"
                  type="number"
                  min={0}
                  step={500}
                  className="input"
                  value={stoneCost}
                  onChange={(e) => setStoneCost(Math.max(0, Number(e.target.value) || 0))}
                />
              </div>
            </div>

            <div className="card-glass" style={{ padding: 24 }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--gold)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Itemised Invoice Formula
              </div>
              <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)' }}>
                    Metal Value ({weight}g × {formatINR(estimator.rate)})
                  </span>
                  <strong>{formatINR(estimator.metalVal)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)' }}>Making Charges ({makingPct}%)</span>
                  <strong>{formatINR(estimator.makingVal)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)' }}>Stone / Gem Charges</span>
                  <strong>{formatINR(stoneCost)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)' }}>Subtotal</span>
                  <strong>{formatINR(estimator.subTotal)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--muted)' }}>Statutory GST (3%)</span>
                  <strong>{formatINR(estimator.gst)}</strong>
                </div>
                <div className="divider" />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem' }}>
                  <strong>Final Invoice Total</strong>
                  <strong style={{ color: 'var(--gold)' }}>{formatINR(estimator.total)}</strong>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
