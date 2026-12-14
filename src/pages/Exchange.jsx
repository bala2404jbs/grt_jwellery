import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { KARAT_PURITY_MAP } from '../data/rates';
import { useGoldRates } from '../hooks/useGoldRates';
import { Reveal, SplitHeading } from '../components/motion';

export default function Exchange() {
  const { city, currentRate, formatINR } = useGoldRates();
  const [grossWeight, setGrossWeight] = useState(40);
  const [stoneDeduction, setStoneDeduction] = useState(1.5);
  const [karat, setKarat] = useState('22K');
  const [isGrtPiece, setIsGrtPiece] = useState(true);

  const calc = useMemo(() => {
    const netWeight = Math.max(0, grossWeight - stoneDeduction);
    const purityInfo = KARAT_PURITY_MAP[karat] || KARAT_PURITY_MAP['22K'];
    const fineGoldGrams = netWeight * purityInfo.factor;
    const alloyGrams = netWeight * (1 - purityInfo.factor);

    // 100% value on 24K equivalent for upgrade
    const upgradeCredit = Math.round(fineGoldGrams * currentRate.k24);
    const cashValue = Math.round(upgradeCredit * (isGrtPiece ? 0.985 : 0.96));
    const typicalCompetitorValue = Math.round(upgradeCredit * 0.92);

    return {
      netWeight: Number(netWeight.toFixed(2)),
      fineGoldGrams: Number(fineGoldGrams.toFixed(2)),
      alloyGrams: Number(alloyGrams.toFixed(2)),
      purityPct: (purityInfo.factor * 100).toFixed(1),
      upgradeCredit,
      cashValue,
      typicalCompetitorValue,
      pieData: [
        { name: 'Pure 24K Fine Gold', value: Number(fineGoldGrams.toFixed(2)), color: '#d9b25f' },
        { name: 'Alloy Metal (Cu/Ag)', value: Number(alloyGrams.toFixed(2)), color: '#2e8b66' },
        { name: 'Stone / Wax Removed', value: Number(stoneDeduction.toFixed(2)), color: '#6b6254' },
      ].filter((d) => d.value > 0),
      barData: [
        { label: 'GRT Jewellery Upgrade', value: upgradeCredit, fill: '#d9b25f' },
        { label: 'GRT Instant Buyback', value: cashValue, fill: '#2e8b66' },
        { label: 'Typical 6–8% Deduction', value: typicalCompetitorValue, fill: '#6b6254' },
      ],
    };
  }, [grossWeight, stoneDeduction, karat, isGrtPiece, currentRate.k24]);

  return (
    <div className="page-hero" style={{ paddingBottom: 88 }}>
      <div className="container">
        <Reveal>
          <span className="eyebrow">Zero-Deduction Old Gold Upgrade</span>
          <SplitHeading
            as="h1"
            text="Transparent *XRF* Old Gold *Exchange* Calculator"
            className="display-lg"
          />
          <p className="lead" style={{ marginTop: 10 }}>
            Estimate your heirloom or broken gold value using {city}’s live 24K bullion desk rate (
            {formatINR(currentRate.k24)}/g). Tested non-destructively in front of you.
          </p>
        </Reveal>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
            gap: 24,
            marginTop: 32,
          }}
        >
          {/* Left Inputs */}
          <div className="card" style={{ padding: 26 }}>
            <h2 className="display-md" style={{ marginBottom: 18 }}>
              Your Ornament Details
            </h2>

            <div style={{ display: 'grid', gap: 18 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <label className="field-label" htmlFor="gross-weight" style={{ margin: 0 }}>
                    Gross Ornament Weight (grams)
                  </label>
                  <strong>{grossWeight} g</strong>
                </div>
                <input
                  id="gross-weight"
                  type="number"
                  min={0.5}
                  max={1000}
                  step={0.5}
                  className="input"
                  value={grossWeight}
                  onChange={(e) => setGrossWeight(Math.max(0, Number(e.target.value) || 0))}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <label className="field-label" htmlFor="stone-deduct" style={{ margin: 0 }}>
                    Stone / Wax / Lac Deduction (grams)
                  </label>
                  <strong>{stoneDeduction} g</strong>
                </div>
                <input
                  id="stone-deduct"
                  type="number"
                  min={0}
                  max={grossWeight}
                  step={0.1}
                  className="input"
                  value={stoneDeduction}
                  onChange={(e) =>
                    setStoneDeduction(Math.min(grossWeight, Math.max(0, Number(e.target.value) || 0)))
                  }
                />
              </div>

              <div>
                <span className="field-label">XRF / Stamped Karatage</span>
                <div className="filter-pills">
                  {Object.keys(KARAT_PURITY_MAP).map((k) => (
                    <button
                      key={k}
                      type="button"
                      className={`filter-pill ${karat === k ? 'active' : ''}`}
                      onClick={() => setKarat(k)}
                    >
                      {k} ({KARAT_PURITY_MAP[k].code})
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={isGrtPiece}
                    onChange={(e) => setIsGrtPiece(e.target.checked)}
                    style={{ width: 18, height: 18, accentColor: 'var(--gold)' }}
                  />
                  <span style={{ fontSize: '0.92rem' }}>
                    Original GRT HUID / Hallmarked Gold Ornament
                  </span>
                </label>
              </div>

              <div className="breakup-box">
                <div className="breakup-row">
                  <span>Net Gold Weight</span>
                  <strong>{calc.netWeight} g</strong>
                </div>
                <div className="breakup-row">
                  <span>Purity ({karat})</span>
                  <strong>{calc.purityPct}%</strong>
                </div>
                <div className="breakup-row">
                  <span>Equivalent 24K Fine Gold</span>
                  <strong>{calc.fineGoldGrams} g</strong>
                </div>
                <div className="divider" style={{ marginBlock: 4 }} />
                <div className="breakup-row" style={{ fontSize: '1.05rem' }}>
                  <strong style={{ color: 'var(--gold)' }}>GRT New Jewellery Credit</strong>
                  <strong style={{ color: 'var(--gold)' }}>{formatINR(calc.upgradeCredit)}</strong>
                </div>
                <div className="breakup-row">
                  <span>Instant Cash / Bank Buyback</span>
                  <strong>{formatINR(calc.cashValue)}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <Link to="/book-appointment" className="btn btn-primary btn-sm">
                  <span>Book XRF Exchange Desk</span>
                  <ArrowRight size={15} />
                </Link>
                <Link to="/collections" className="btn btn-secondary btn-sm">
                  <Sparkles size={15} />
                  <span>Browse Upgrade Designs</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Charts: PieChart + BarChart */}
          <div style={{ display: 'grid', gap: 22 }}>
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span className="eyebrow">Composition Breakdown</span>
                <span className="pill pill-emerald">
                  <ShieldCheck size={13} /> Zero Melting Loss
                </span>
              </div>
              <div style={{ height: 220, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={calc.pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {calc.pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--line-strong)',
                        borderRadius: 10,
                      }}
                      formatter={(val) => [`${val} g`, 'Weight']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
                {calc.pieData.map((entry) => (
                  <span key={entry.name} style={{ fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: entry.color }} />
                    {entry.name}: <strong>{entry.value}g</strong>
                  </span>
                ))}
              </div>
            </div>

            <div className="card" style={{ padding: 24 }}>
              <span className="eyebrow">Exchange Value Comparison</span>
              <div style={{ height: 220, width: '100%', marginTop: 12 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={calc.barData} margin={{ top: 8, right: 10, left: 4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(217,178,95,0.12)" />
                    <XAxis dataKey="label" stroke="var(--muted)" fontSize={11} />
                    <YAxis
                      stroke="var(--muted)"
                      fontSize={11}
                      tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--line-strong)',
                        borderRadius: 10,
                      }}
                      formatter={(val) => [formatINR(val), 'Payout / Credit']}
                    />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {calc.barData.map((entry) => (
                        <Cell key={entry.label} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
