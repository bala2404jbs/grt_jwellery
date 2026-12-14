export const GOLD_RATES = {
  updatedAt: 'Today, 09:30 AM IST',
  source: 'GRT Bullion Desk · Morning Fix',
  cities: {
    Chennai: {
      state: 'Tamil Nadu',
      k24: 8140,
      k22: 7462,
      k18: 6105,
      silver: 104,
      delta22: '+₹35',
    },
    Coimbatore: {
      state: 'Tamil Nadu',
      k24: 8140,
      k22: 7462,
      k18: 6105,
      silver: 104,
      delta22: '+₹35',
    },
    Madurai: {
      state: 'Tamil Nadu',
      k24: 8140,
      k22: 7462,
      k18: 6105,
      silver: 104,
      delta22: '+₹35',
    },
    Bengaluru: {
      state: 'Karnataka',
      k24: 8155,
      k22: 7475,
      k18: 6118,
      silver: 103,
      delta22: '+₹40',
    },
    Hyderabad: {
      state: 'Telangana',
      k24: 8150,
      k22: 7470,
      k18: 6112,
      silver: 105,
      delta22: '+₹30',
    },
    Kochi: {
      state: 'Kerala',
      k24: 8145,
      k22: 7466,
      k18: 6109,
      silver: 104,
      delta22: '+₹35',
    },
    Puducherry: {
      state: 'Puducherry',
      k24: 8140,
      k22: 7462,
      k18: 6105,
      silver: 104,
      delta22: '+₹35',
    },
    Vijayawada: {
      state: 'Andhra Pradesh',
      k24: 8150,
      k22: 7470,
      k18: 6112,
      silver: 105,
      delta22: '+₹30',
    },
    Mumbai: {
      state: 'Maharashtra',
      k24: 8130,
      k22: 7452,
      k18: 6098,
      silver: 102,
      delta22: '+₹25',
    },
  },
};

export const KARAT_PURITY_MAP = {
  '24K': { code: '999', factor: 0.999, label: '24K Pure Bullion (99.9%)' },
  '22K': { code: '916', factor: 0.916, label: '22K Standard Jewellery (91.6%)' },
  '20K': { code: '833', factor: 0.833, label: '20K Heritage (83.3%)' },
  '18K': { code: '750', factor: 0.75, label: '18K Diamond & Rose (75.0%)' },
  '14K': { code: '585', factor: 0.585, label: '14K Everyday Wear (58.5%)' },
};

export const GRAMS_PER_PAVAN = 8;

const TREND_OFFSETS_22K = [
  { day: '6d ago', offset: -115 },
  { day: '5d ago', offset: -80 },
  { day: '4d ago', offset: -95 },
  { day: '3d ago', offset: -50 },
  { day: '2d ago', offset: -20 },
  { day: 'Yest', offset: -35 },
  { day: 'Today', offset: 0 },
];

export function getSevenDayTrend(cityRate) {
  return TREND_OFFSETS_22K.map((pt) => ({
    day: pt.day,
    k22: cityRate.k22 + pt.offset,
    k24: cityRate.k24 + Math.round(pt.offset * 1.09),
  }));
}
