import { useGoldRates } from '../hooks/useGoldRates';

export function BullionMarquee() {
  const { city, currentRate, formatINR } = useGoldRates();

  const items = [
    { label: `${city} 24K (999)`, value: `${formatINR(currentRate.k24)}/g` },
    { label: `${city} 22K (916)`, value: `${formatINR(currentRate.k22)}/g`, highlight: true },
    { label: `${city} 18K (750)`, value: `${formatINR(currentRate.k18)}/g` },
    { label: 'Fine Silver', value: `${formatINR(currentRate.silver)}/g` },
    { label: 'BIS HUID Certified', value: '6-Digit Traceable', highlight: true },
    { label: 'Old Gold Upgrade', value: '0% Melting Deduction' },
    { label: 'Golden Eleven Plan', value: 'Up to 100% Off Making' },
  ];

  const renderTrack = (keyPrefix) => (
    <div className="marquee-group" aria-hidden={keyPrefix === 'dup'}>
      {items.map((item, idx) => (
        <span key={`${keyPrefix}-${idx}`} className="marquee-item">
          <span className="marquee-label">{item.label}</span>
          <strong className={item.highlight ? 'marquee-val gold-italic' : 'marquee-val'}>
            {item.value}
          </strong>
          <span className="marquee-sep" aria-hidden="true">◆</span>
        </span>
      ))}
    </div>
  );

  return (
    <section className="bullion-marquee" aria-label="Live Bullion Rates and Trust Promises">
      <div className="marquee-track">
        {renderTrack('main')}
        {renderTrack('dup')}
      </div>
    </section>
  );
}
