import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, CheckCircle2, Microscope, Search, ShieldCheck, TrendingUp } from 'lucide-react';
import { COLLECTIONS_ITEMS } from '../data/collections';
import { GRAMS_PER_PAVAN, getSevenDayTrend } from '../data/rates';
import { useGoldRates } from '../hooks/useGoldRates';
import { Reveal, SplitHeading } from '../components/motion';

const PURITY_DATA = [
  { karat: '24K (999)', purity: 99.9, alloy: 0.1, use: 'Bullion & Coins', fill: '#f6dc9b' },
  { karat: '22K (916)', purity: 91.6, alloy: 8.4, use: 'Temple & Bridal Gold', fill: '#d9b25f' },
  { karat: '18K (750)', purity: 75.0, alloy: 25.0, use: 'Oriana Diamonds & Rose', fill: '#2e8b66' },
  { karat: '14K (585)', purity: 58.5, alloy: 41.5, use: 'Contemporary Daily', fill: '#7e735f' },
];

const SAMPLE_HUIDS = ['GRT9A4K21', 'GRT7M2P88', 'ORI4D9V12', 'PT95E7R03', 'GRT5K1M90'];

export default function Purity() {
  const [searchParams] = useSearchParams();
  const { city, currentRate, formatINR } = useGoldRates();

  const [karat, setKarat] = useState('22K');
  const [weight, setWeight] = useState(24);
  const [makingPct, setMakingPct] = useState(12);
  const [stoneCost, setStoneCost] = useState(0);
  const [pavans, setPavans] = useState(3);

  const sevenDayData = useMemo(() => getSevenDayTrend(currentRate), [currentRate]);

  const [huidInput, setHuidInput] = useState(() => searchParams.get('huid') || 'GRT9A4K21');
  const [verifiedQuery, setVerifiedQuery] = useState(() => searchParams.get('huid') || 'GRT9A4K21');

  useEffect(() => {
    const paramHuid = searchParams.get('huid');
    if (paramHuid) {
      setHuidInput(paramHuid);
      setVerifiedQuery(paramHuid);
    }
  }, [searchParams]);

  const matchedHuidItem = useMemo(() => {
    const clean = verifiedQuery.trim().toUpperCase();
    if (!clean) return null;
    return COLLECTIONS_ITEMS.find((it) => it.huid.toUpperCase() === clean) || null;
  }, [verifiedQuery]);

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

        {/* Interactive BIS HUID Certificate Verifier */}
        <section id="verify" className="card" style={{ padding: 'clamp(22px, 4vw, 36px)', marginTop: 38 }}>
          <span className="eyebrow">Instant Registry Check</span>
          <h2 className="display-md" style={{ marginTop: 8, marginBottom: 10 }}>
            BIS HUID &amp; Assay Certificate Verifier
          </h2>
          <p style={{ color: 'var(--muted)', margin: '0 0 20px', maxWidth: '64ch', fontSize: '0.94rem' }}>
            Enter a GRT ornament HUID code (or tap a sample code below) to inspect its hallmarking
            registry record, net/gross weight, and craft lineage.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 290px), 1fr))',
              gap: 24,
              alignItems: 'start',
            }}
          >
            <div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setVerifiedQuery(huidInput);
                }}
                style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}
              >
                <div style={{ position: 'relative', flex: '1 1 200px' }}>
                  <Search size={16} style={{ position: 'absolute', left: 12, top: 14, color: 'var(--muted)' }} />
                  <input
                    type="text"
                    className="input"
                    value={huidInput}
                    onChange={(e) => setHuidInput(e.target.value)}
                    placeholder="e.g. GRT9A4K21"
                    aria-label="Enter HUID certificate code"
                    style={{ paddingLeft: 38, textTransform: 'uppercase' }}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">
                  Verify HUID
                </button>
              </form>

              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 8 }}>
                  Try Sample Catalog HUIDs:
                </div>
                <div className="filter-pills">
                  {SAMPLE_HUIDS.map((code) => (
                    <button
                      key={code}
                      type="button"
                      className={`filter-pill ${verifiedQuery.toUpperCase() === code ? 'active' : ''}`}
                      onClick={() => {
                        setHuidInput(code);
                        setVerifiedQuery(code);
                      }}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              {matchedHuidItem ? (
                <div
                  className="card-glass"
                  style={{
                    padding: 20,
                    borderColor: 'var(--gold)',
                    background: 'linear-gradient(155deg, var(--surface-2) 0%, var(--emerald-soft) 100%)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <span className="pill pill-emerald">
                      <CheckCircle2 size={13} /> Verified Authentic
                    </span>
                    <code style={{ color: 'var(--gold)', fontWeight: 700 }}>{matchedHuidItem.huid}</code>
                  </div>
                  <h3 style={{ margin: '0 0 6px', fontSize: '1.14rem' }}>{matchedHuidItem.name}</h3>
                  <div style={{ fontSize: '0.84rem', color: 'var(--muted)', marginBottom: 12 }}>
                    {matchedHuidItem.collection} · Assay Centre: Chennai T. Nagar BIS Lab
                  </div>

                  <div className="breakup-box" style={{ marginBottom: 14 }}>
                    <div className="breakup-row">
                      <span>Hallmark Grade</span>
                      <strong>{matchedHuidItem.purity}</strong>
                    </div>
                    <div className="breakup-row">
                      <span>Gross / Net Weight</span>
                      <strong>
                        {matchedHuidItem.grossWeightGrams}g / {matchedHuidItem.netWeightGrams}g
                      </strong>
                    </div>
                    <div className="breakup-row">
                      <span>Guild Lineage</span>
                      <strong>{matchedHuidItem.artisanNotes}</strong>
                    </div>
                  </div>

                  <Link
                    to={`/collections/${matchedHuidItem.slug}`}
                    className="btn btn-secondary btn-sm"
                  >
                    <span>Open Full Ornament Tag</span>
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              ) : (
                <div className="card-glass" style={{ padding: 20 }}>
                  <div style={{ fontWeight: 600, marginBottom: 6 }}>
                    External or Custom HUID Lookup: <code>{verifiedQuery || '—'}</code>
                  </div>
                  <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>
                    This code is not in the featured online catalog preview. For any vintage or
                    in-store GRT ornament, verify directly via the official{' '}
                    <strong>BIS Care App</strong> or bring it to any GRT showroom for complimentary
                    XRF spectrometry testing.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 7-Day Gold Rate Trend & Sovereign (Pavan = 8g) Converter */}
        <section id="trend-pavan" className="card" style={{ padding: 'clamp(22px, 4vw, 36px)', marginTop: 38 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
              gap: 28,
              alignItems: 'center',
            }}
          >
            <div>
              <span className="eyebrow">{city} Bullion Desk · 7-Day Trend</span>
              <h2 className="display-md" style={{ marginTop: 8, marginBottom: 8 }}>
                22K Rate Trend &amp; Sovereign (Pavan) Converter
              </h2>
              <p style={{ color: 'var(--muted)', margin: '0 0 18px', fontSize: '0.92rem' }}>
                Convert South Indian Sovereigns (<strong>1 Pavan = {GRAMS_PER_PAVAN}g</strong>) into
                grams and live bullion values before locking a rate or planning bridal budgets.
              </p>

              <div className="split-2" style={{ marginBottom: 14 }}>
                <div>
                  <label className="field-label" htmlFor="pavan-input">
                    Sovereigns (Pavan)
                  </label>
                  <input
                    id="pavan-input"
                    type="number"
                    min={0.5}
                    max={100}
                    step={0.5}
                    className="input"
                    value={pavans}
                    onChange={(e) => {
                      const next = Math.max(0.5, Number(e.target.value) || 0.5);
                      setPavans(next);
                      setWeight(Number((next * GRAMS_PER_PAVAN).toFixed(1)));
                    }}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="pavan-grams">
                    Equivalent Grams
                  </label>
                  <input
                    id="pavan-grams"
                    type="number"
                    min={1}
                    max={800}
                    step={1}
                    className="input"
                    value={Number((pavans * GRAMS_PER_PAVAN).toFixed(1))}
                    onChange={(e) => {
                      const g = Math.max(1, Number(e.target.value) || 1);
                      setPavans(Number((g / GRAMS_PER_PAVAN).toFixed(2)));
                      setWeight(g);
                    }}
                  />
                </div>
              </div>

              <div className="breakup-box">
                <div className="breakup-row">
                  <span>{pavans} Pavan ({(pavans * GRAMS_PER_PAVAN).toFixed(1)}g) · 22K (916)</span>
                  <strong style={{ color: 'var(--gold)' }}>
                    {formatINR(pavans * GRAMS_PER_PAVAN * currentRate.k22)}
                  </strong>
                </div>
                <div className="breakup-row">
                  <span>{pavans} Pavan · 24K (999) Bullion</span>
                  <strong>{formatINR(pavans * GRAMS_PER_PAVAN * currentRate.k24)}</strong>
                </div>
                <div className="breakup-row">
                  <span>{pavans} Pavan · 18K (750)</span>
                  <strong>{formatINR(pavans * GRAMS_PER_PAVAN * currentRate.k18)}</strong>
                </div>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: '0.84rem', color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <TrendingUp size={15} color="var(--gold)" /> {city} 22K Movement (Last 7 Days)
                </span>
                <span className="pill pill-emerald">+₹115 / g (+1.57%)</span>
              </div>
              <div style={{ height: 240, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sevenDayData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="purityTrendGold" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#d9b25f" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#d9b25f" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(217,178,95,0.12)" />
                    <XAxis dataKey="day" stroke="var(--muted)" fontSize={12} />
                    <YAxis
                      domain={['dataMin - 40', 'dataMax + 30']}
                      stroke="var(--muted)"
                      fontSize={12}
                      tickFormatter={(v) => `₹${v}`}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--line-strong)',
                        borderRadius: 10,
                      }}
                      formatter={(val) => [formatINR(val), '22K / g']}
                    />
                    <Area
                      type="monotone"
                      dataKey="k22"
                      stroke="#f6dc9b"
                      strokeWidth={2.5}
                      fill="url(#purityTrendGold)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </section>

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
