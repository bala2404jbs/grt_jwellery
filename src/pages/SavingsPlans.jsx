import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, CheckCircle2, Coins, ShieldCheck, Sparkles } from 'lucide-react';
import { ENROLMENT_STEPS, SAVINGS_PLANS } from '../data/schemes';
import { useGoldRates } from '../hooks/useGoldRates';
import { Reveal, SplitHeading } from '../components/motion';

export default function SavingsPlans() {
  const { city, currentRate, formatINR } = useGoldRates();
  const [selectedPlanId, setSelectedPlanId] = useState(SAVINGS_PLANS[0].id);
  const [monthlyAmount, setMonthlyAmount] = useState(15000);
  const [targetMakingPct, setTargetMakingPct] = useState(14);

  const plan = SAVINGS_PLANS.find((p) => p.id === selectedPlanId) || SAVINGS_PLANS[0];

  const { chartData, totalPaid, makingWaiverBonus, totalRedeemable, estimatedGrams } = useMemo(() => {
    const months = plan.durationMonths;
    const rows = [];
    let cumPaid = 0;

    for (let m = 1; m <= months; m++) {
      cumPaid += monthlyAmount;
      const bonusShare =
        plan.id === 'golden-eleven-flexi'
          ? Math.round((cumPaid * Math.min(targetMakingPct, 18)) / 100)
          : plan.id === 'golden-eleven-value'
          ? Math.round((m / months) * monthlyAmount)
          : Math.round((cumPaid * 0.06));

      rows.push({
        month: `M${m}`,
        paid: cumPaid,
        redeemable: cumPaid + bonusShare,
      });
    }

    const finalRow = rows[rows.length - 1];
    const grams = Number((finalRow.paid / currentRate.k22).toFixed(2));

    return {
      chartData: rows,
      totalPaid: finalRow.paid,
      makingWaiverBonus: finalRow.redeemable - finalRow.paid,
      totalRedeemable: finalRow.redeemable,
      estimatedGrams: grams,
    };
  }, [plan, monthlyAmount, targetMakingPct, currentRate.k22]);

  return (
    <div className="page-hero" style={{ paddingBottom: 88 }}>
      <div className="container">
        <Reveal>
          <span className="eyebrow">Golden Eleven &amp; Wedding Savings</span>
          <SplitHeading
            as="h1"
            text="Accumulate *Pure* Gold With *Zero* Making Charges"
            className="display-lg"
          />
          <p className="lead" style={{ marginTop: 10 }}>
            Plan bridal trousseaus or family milestones systematically. Compare monthly deposits
            against making-charge waivers at today’s {city} 22K rate ({formatINR(currentRate.k22)}/g).
          </p>
        </Reveal>

        {/* Plan Comparison Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 20,
            marginTop: 32,
          }}
        >
          {SAVINGS_PLANS.map((item) => {
            const active = item.id === selectedPlanId;
            return (
              <div
                key={item.id}
                className="card"
                style={{
                  padding: 24,
                  borderColor: active ? 'var(--gold)' : 'var(--line)',
                  background: active
                    ? 'linear-gradient(160deg, var(--surface) 0%, var(--emerald-soft) 100%)'
                    : 'var(--surface)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 18,
                }}
              >
                <div>
                  <span className="pill pill-gold">{item.badge}</span>
                  <h2 style={{ margin: '12px 0 6px', fontSize: '1.25rem' }}>{item.name}</h2>
                  <div style={{ fontSize: '0.86rem', color: 'var(--gold)', marginBottom: 12 }}>
                    {item.durationMonths} Months · {item.mode}
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--muted)', margin: '0 0 14px' }}>
                    {item.bonusDescription}
                  </p>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
                    {item.highlights.map((hl) => (
                      <li
                        key={hl}
                        style={{ display: 'flex', gap: 8, fontSize: '0.86rem', color: 'var(--muted)' }}
                      >
                        <CheckCircle2 size={16} color="var(--gold)" style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  className={`btn ${active ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                  onClick={() => {
                    setSelectedPlanId(item.id);
                    if (monthlyAmount < item.minMonthly) setMonthlyAmount(item.minMonthly);
                  }}
                >
                  {active ? 'Active in Calculator' : 'Simulate This Plan'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Interactive Calculator + AreaChart */}
        <section id="calculator" className="card" style={{ padding: 'clamp(22px, 4vw, 36px)', marginTop: 40 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 32,
              alignItems: 'center',
            }}
          >
            <div>
              <span className="eyebrow">Maturity Calculator</span>
              <h2 className="display-md" style={{ marginTop: 8, marginBottom: 16 }}>
                {plan.name}
              </h2>

              <div style={{ display: 'grid', gap: 18 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <label className="field-label" htmlFor="monthly-slider" style={{ margin: 0 }}>
                      Monthly Instalment
                    </label>
                    <strong style={{ color: 'var(--gold)', fontSize: '1.08rem' }}>
                      {formatINR(monthlyAmount)} / mo
                    </strong>
                  </div>
                  <input
                    id="monthly-slider"
                    type="range"
                    min={plan.minMonthly}
                    max={Math.min(plan.maxMonthly, 150000)}
                    step={plan.stepMonthly}
                    value={monthlyAmount}
                    onChange={(e) => setMonthlyAmount(Number(e.target.value))}
                    className="gold-range"
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <label className="field-label" htmlFor="va-slider" style={{ margin: 0 }}>
                      Target Jewellery Making Charge (VA %)
                    </label>
                    <strong>{targetMakingPct}%</strong>
                  </div>
                  <input
                    id="va-slider"
                    type="range"
                    min={6}
                    max={20}
                    step={1}
                    value={targetMakingPct}
                    onChange={(e) => setTargetMakingPct(Number(e.target.value))}
                    className="gold-range"
                  />
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: 12,
                  }}
                >
                  <div className="card-glass" style={{ padding: 14 }}>
                    <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                      Your {plan.durationMonths}-Month Contribution
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: 4 }}>
                      {formatINR(totalPaid)}
                    </div>
                  </div>
                  <div className="card-glass" style={{ padding: 14 }}>
                    <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                      Making Waiver / Bonus Saved
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#45d490', marginTop: 4 }}>
                      +{formatINR(makingWaiverBonus)}
                    </div>
                  </div>
                  <div className="card-glass" style={{ padding: 14 }}>
                    <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                      Total Redeemable Value
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--gold)', marginTop: 4 }}>
                      {formatINR(totalRedeemable)}
                    </div>
                  </div>
                  <div className="card-glass" style={{ padding: 14 }}>
                    <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                      Est. 22K Gold Accumulated
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: 4 }}>
                      {estimatedGrams} g
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <Link to="/book-appointment" className="btn btn-primary btn-sm">
                    <span>Enrol With Stylist</span>
                    <ArrowRight size={15} />
                  </Link>
                  <Link to="/digi-gold" className="btn btn-secondary btn-sm">
                    <Coins size={15} />
                    <span>Explore 24K Digi Gold</span>
                  </Link>
                </div>
              </div>
            </div>

            <div style={{ height: 340, width: '100%' }}>
              <div style={{ fontSize: '0.84rem', color: 'var(--muted)', marginBottom: 10 }}>
                Cumulative Paid vs Total Jewellery Value ({plan.durationMonths} Months)
              </div>
              <ResponsiveContainer width="100%" height="90%">
                <AreaChart data={chartData} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="goldAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#d9b25f" stopOpacity={0.55} />
                      <stop offset="95%" stopColor="#d9b25f" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="emeraldAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2e8b66" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#2e8b66" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(217,178,95,0.14)" />
                  <XAxis dataKey="month" stroke="var(--muted)" fontSize={12} />
                  <YAxis
                    stroke="var(--muted)"
                    fontSize={12}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--line-strong)',
                      borderRadius: 10,
                    }}
                    formatter={(val, name) => [
                      formatINR(val),
                      name === 'redeemable' ? 'Redeemable Value' : 'Instalments Paid',
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="redeemable"
                    stroke="#f6dc9b"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#goldAreaGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="paid"
                    stroke="#2e8b66"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#emeraldAreaGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Enrolment Steps */}
        <section id="advance-booking" style={{ marginTop: 48 }}>
          <span className="eyebrow">How Enrolment Works</span>
          <h2 className="display-md" style={{ marginTop: 8, marginBottom: 22 }}>
            From First Instalment to Bridal Vault Redemption
          </h2>
          <div className="steps-grid">
            {ENROLMENT_STEPS.map((s) => (
              <div key={s.step} className="step-card">
                <div style={{ color: 'var(--gold)', fontWeight: 700, fontSize: '0.84rem' }}>
                  STEP {s.step}
                </div>
                <h3 style={{ margin: '8px 0', fontSize: '1.08rem' }}>{s.title}</h3>
                <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>{s.detail}</p>
              </div>
            ))}
          </div>

          <div
            className="card"
            style={{
              marginTop: 28,
              padding: 22,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <ShieldCheck size={24} color="var(--gold)" />
              <div>
                <strong>Need a Custom Wedding Trousseau Rate-Lock?</strong>
                <div style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
                  Freeze today’s {city} 22K rate for 180 days with Swarna Advance Booking.
                </div>
              </div>
            </div>
            <Link to="/book-appointment" className="btn btn-primary btn-sm">
              <Sparkles size={15} />
              <span>Reserve Bridal Consultation</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
