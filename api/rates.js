export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');

  const TROY_OZ_TO_GRAMS = 31.1034768;
  // Approximate Indian landed bullion retail parity (customs + bullion desk spread)
  const INDIA_RETAIL_FACTOR = 1.075;

  try {
    const metalKey = process.env.METALPRICE_API_KEY;
    const goldApiKey = process.env.GOLDAPI_KEY;

    let k24PerGram = null;
    let silverPerGram = null;
    let sourceLabel = 'Live International Bullion Parity';

    if (metalKey) {
      const resp = await fetch(
        `https://api.metalpriceapi.com/v1/latest?api_key=${encodeURIComponent(metalKey)}&base=INR&currencies=XAU,XAG`
      );
      if (resp.ok) {
        const data = await resp.json();
        if (data?.rates?.XAU) {
          const inrPerOzGold = 1 / data.rates.XAU;
          k24PerGram = Math.round((inrPerOzGold / TROY_OZ_TO_GRAMS) * INDIA_RETAIL_FACTOR);
        }
        if (data?.rates?.XAG) {
          const inrPerOzSilver = 1 / data.rates.XAG;
          silverPerGram = Math.round((inrPerOzSilver / TROY_OZ_TO_GRAMS) * INDIA_RETAIL_FACTOR);
        }
        sourceLabel = 'MetalpriceAPI Live Spot';
      }
    } else if (goldApiKey) {
      const resp = await fetch('https://www.goldapi.io/api/XAU/INR', {
        headers: { 'x-access-token': goldApiKey },
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.price_gram_24k) {
          k24PerGram = Math.round(data.price_gram_24k * INDIA_RETAIL_FACTOR);
          sourceLabel = 'GoldAPI.io Live Spot';
        }
      }
    }

    // Free public fallback via CoinGecko physical-gold-backed PAXG in INR
    if (!k24PerGram) {
      const cg = await fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=pax-gold,kinesis-silver&vs_currencies=inr'
      );
      if (cg.ok) {
        const cgData = await cg.json();
        const paxgInr = cgData?.['pax-gold']?.inr;
        const kagInr = cgData?.['kinesis-silver']?.inr;
        if (paxgInr) {
          k24PerGram = Math.round((paxgInr / TROY_OZ_TO_GRAMS) * INDIA_RETAIL_FACTOR);
          sourceLabel = 'Live Spot Market Feed (INR)';
        }
        if (kagInr) {
          silverPerGram = Math.round((kagInr / TROY_OZ_TO_GRAMS) * INDIA_RETAIL_FACTOR);
        }
      }
    }

    if (!k24PerGram) {
      return res.status(200).json({ live: false });
    }

    const k22 = Math.round(k24PerGram * 0.9167);
    const k18 = Math.round(k24PerGram * 0.75);

    return res.status(200).json({
      live: true,
      source: sourceLabel,
      updatedAt: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata',
      }) + ' IST',
      base: {
        k24: k24PerGram,
        k22,
        k18,
        silver: silverPerGram || 104,
      },
    });
  } catch {
    return res.status(200).json({ live: false });
  }
}
