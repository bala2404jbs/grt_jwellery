export const SAVINGS_PLANS = [
  {
    id: 'golden-eleven-flexi',
    name: 'Golden Eleven Flexi Plan',
    badge: 'Most Popular Bridal Choice',
    durationMonths: 11,
    minMonthly: 2000,
    maxMonthly: 100000,
    stepMonthly: 1000,
    bonusDescription: 'Up to 100% off on Making Charges (VA up to 18%) on accumulated weight',
    effectiveYieldPct: 14.5,
    mode: 'Weight Accumulation',
    highlights: [
      'Each monthly instalment converts immediately into 22K gold weight at that day’s GRT rate.',
      'Redeem 100% accumulated grams after 11 months with zero making charges up to 18% VA.',
      'Flexible top-ups allowed; pay seamlessly via UPI, showroom desk, or auto-mandate.',
    ],
  },
  {
    id: 'golden-eleven-value',
    name: 'Golden Eleven Value Advantage',
    badge: 'Fixed Value + Bonus',
    durationMonths: 11,
    minMonthly: 2500,
    maxMonthly: 100000,
    stepMonthly: 500,
    bonusDescription: 'GRT contributes a bonus equivalent to 75%–100% of one monthly instalment at maturity',
    effectiveYieldPct: 11.2,
    mode: 'Value Protection',
    highlights: [
      'Fixed monthly rupee contribution ideal for diamond, platinum, or silver pooja purchases.',
      'Zero making charges up to 14% on 22K gold or flat 8% bonus credit on Oriana diamond jewellery.',
      'Redeem across all GRT showrooms in India with family member nominee protection.',
    ],
  },
  {
    id: 'advance-gold-booking',
    name: 'Swarna Rate-Lock Advance',
    badge: 'Wedding Trousseau',
    durationMonths: 6,
    minMonthly: 25000,
    maxMonthly: 500000,
    stepMonthly: 5000,
    bonusDescription: 'Freeze today’s 22K rate for 180 days with 40% initial booking deposit',
    effectiveYieldPct: 9.0,
    mode: 'Rate Lock',
    highlights: [
      'Shield wedding budgets from bullion spikes by locking today’s 22K per-gram rate.',
      'If the gold rate drops on your billing day, you automatically receive the lower rate.',
      'Includes complimentary bridal custom-sizing and temple haram reservation.',
    ],
  },
];

export const ENROLMENT_STEPS = [
  {
    step: '01',
    title: 'Choose Plan & Monthly Comfort',
    detail: 'Select Golden Eleven Flexi (weight) or Value Advantage starting from ₹2,000/month.',
  },
  {
    step: '02',
    title: 'Lock Weight Every Month',
    detail: 'Pay via UPI, NetBanking, or any GRT showroom. Weight is credited at that day’s 22K rate.',
  },
  {
    step: '03',
    title: 'Complete 11 Months Effortlessly',
    detail: 'Track passbook grams, live value, and maturity date inside your digital ledger.',
  },
  {
    step: '04',
    title: 'Redeem With Zero Making Fee',
    detail: 'Visit your nearest flagship or book a Video Concierge slot to claim your HUID jewellery.',
  },
];
