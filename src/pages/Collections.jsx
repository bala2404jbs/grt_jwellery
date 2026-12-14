import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ShieldCheck, SlidersHorizontal, Video, ArrowUpRight } from 'lucide-react';
import {
  CATEGORIES,
  COLLECTIONS_ITEMS,
  METALS,
  SUB_COLLECTIONS,
  computeItemBreakup,
} from '../data/collections';
import { useGoldRates } from '../hooks/useGoldRates';
import { Reveal, SplitHeading } from '../components/motion';
import './Collections.css';

export default function Collections() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { city, currentRate, formatINR } = useGoldRates();

  const [category, setCategory] = useState(() => searchParams.get('category') || 'All');
  const [metal, setMetal] = useState(() => searchParams.get('metal') || 'All');
  const [subCollection, setSubCollection] = useState(
    () => searchParams.get('collection') || 'All'
  );
  const [query, setQuery] = useState('');
  const [maxWeight, setMaxWeight] = useState(200);
  const [maxBudgetLakhs, setMaxBudgetLakhs] = useState(12);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    const col = searchParams.get('collection');
    const met = searchParams.get('metal');
    const cat = searchParams.get('category');
    if (col) setSubCollection(col);
    if (met) setMetal(met);
    if (cat) setCategory(cat);
  }, [searchParams]);

  const enrichedItems = useMemo(() => {
    return COLLECTIONS_ITEMS.map((item) => ({
      ...item,
      breakup: computeItemBreakup(item, currentRate),
    }));
  }, [currentRate]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const budgetCap = maxBudgetLakhs * 100000;

    const list = enrichedItems.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (metal !== 'All' && item.metal !== metal) return false;
      if (subCollection !== 'All' && item.collection !== subCollection) return false;
      if (item.netWeightGrams > maxWeight) return false;
      if (item.breakup.total > budgetCap) return false;
      if (
        q &&
        !`${item.name} ${item.collection} ${item.category} ${item.metal} ${item.huid}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.breakup.total - b.breakup.total);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.breakup.total - a.breakup.total);
    }
    if (sortBy === 'weight-asc') {
      return [...list].sort((a, b) => a.netWeightGrams - b.netWeightGrams);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [enrichedItems, category, metal, subCollection, maxWeight, maxBudgetLakhs, query, sortBy]);

  const resetFilters = () => {
    setCategory('All');
    setMetal('All');
    setSubCollection('All');
    setQuery('');
    setMaxWeight(200);
    setMaxBudgetLakhs(12);
    setSortBy('featured');
    setSearchParams({});
  };

  return (
    <div className="page-hero">
      <div className="container">
        <Reveal>
          <span className="eyebrow">Live {city} Rate Tag Catalog</span>
          <SplitHeading
            as="h1"
            text="Heirloom *Gold*, *Temple* Craft & *Oriana* Diamonds"
            className="display-lg"
          />
          <p className="lead" style={{ marginTop: 10 }}>
            Every ornament displays transparent net weight, {city} board rate (22K{' '}
            {formatINR(currentRate.k22)}/g), making charges, stone charges, and 3% GST.
          </p>
        </Reveal>

        <div className="catalog-toolbar" style={{ marginTop: 28 }}>
          <div>
            <span className="field-label">Category</span>
            <div className="filter-pills" role="group" aria-label="Filter by Category">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-pill ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="catalog-controls-row">
            <div>
              <label className="field-label" htmlFor="catalog-search">
                Search Ornament / HUID
              </label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  style={{ position: 'absolute', left: 12, top: 14, color: 'var(--muted)' }}
                />
                <input
                  id="catalog-search"
                  type="search"
                  className="input"
                  placeholder="Haram, Jhumka, HUID..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  style={{ paddingLeft: 38 }}
                />
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="catalog-metal">
                Metal &amp; Purity
              </label>
              <select
                id="catalog-metal"
                className="select"
                value={metal}
                onChange={(e) => setMetal(e.target.value)}
              >
                {METALS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="catalog-subbrand">
                Collection Line
              </label>
              <select
                id="catalog-subbrand"
                className="select"
                value={subCollection}
                onChange={(e) => setSubCollection(e.target.value)}
              >
                {SUB_COLLECTIONS.map((sc) => (
                  <option key={sc} value={sc}>
                    {sc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="catalog-sort">
                Sort By
              </label>
              <select
                id="catalog-sort"
                className="select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">Curated Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="weight-asc">Weight: Light to Heavy</option>
              </select>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
              gap: 18,
              alignItems: 'center',
              paddingTop: 6,
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 6 }}>
                <span style={{ color: 'var(--muted)' }}>Max Net Weight</span>
                <strong>Up to {maxWeight}g</strong>
              </div>
              <input
                type="range"
                min={5}
                max={200}
                step={5}
                value={maxWeight}
                onChange={(e) => setMaxWeight(Number(e.target.value))}
                className="gold-range"
                aria-label="Maximum weight in grams"
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 6 }}>
                <span style={{ color: 'var(--muted)' }}>Max Estimated Budget</span>
                <strong>Up to ₹{maxBudgetLakhs} Lakhs</strong>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                step={1}
                value={maxBudgetLakhs}
                onChange={(e) => setMaxBudgetLakhs(Number(e.target.value))}
                className="gold-range"
                aria-label="Maximum budget in Lakhs"
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>
                Showing <strong style={{ color: 'var(--ink)' }}>{filtered.length}</strong> ornaments
              </span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
                <SlidersHorizontal size={14} />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="card" style={{ padding: 48, textAlign: 'center', marginBottom: 64 }}>
            <h2 style={{ marginTop: 0 }}>No ornaments match these exact filters</h2>
            <p style={{ color: 'var(--muted)' }}>
              Widen your weight or budget slider, or reset filters to view the full GRT showcase.
            </p>
            <button type="button" className="btn btn-primary" onClick={resetFilters}>
              Show All Ornaments
            </button>
          </div>
        ) : (
          <div className="catalog-grid" style={{ paddingBottom: 72 }}>
            {filtered.map((item) => (
              <article key={item.slug} className="product-card">
                <Link to={`/collections/${item.slug}`} className="product-img-box">
                  <img src={item.image} alt={item.name} loading="lazy" />
                  <span
                    className="pill pill-emerald"
                    style={{ position: 'absolute', top: 12, left: 12 }}
                  >
                    <ShieldCheck size={13} /> {item.purity}
                  </span>
                  <span
                    className="pill"
                    style={{ position: 'absolute', bottom: 12, right: 12 }}
                  >
                    {item.netWeightGrams}g Net
                  </span>
                </Link>

                <div className="product-body">
                  <div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--gold)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      {item.collection} · {item.category}
                    </div>
                    <Link to={`/collections/${item.slug}`}>
                      <h2 style={{ margin: '6px 0 8px', fontSize: '1.14rem' }}>{item.name}</h2>
                    </Link>

                    <div className="breakup-box">
                      <div className="breakup-row">
                        <span>Metal ({item.netWeightGrams}g × {formatINR(item.breakup.perGram)})</span>
                        <strong>{formatINR(item.breakup.metalValue)}</strong>
                      </div>
                      <div className="breakup-row">
                        <span>Making ({item.makingChargePct}%)</span>
                        <strong>{formatINR(item.breakup.makingCharges)}</strong>
                      </div>
                      {item.breakup.stoneValue > 0 && (
                        <div className="breakup-row">
                          <span>Diamonds / Kemp Stones</span>
                          <strong>{formatINR(item.breakup.stoneValue)}</strong>
                        </div>
                      )}
                      <div className="breakup-row">
                        <span>GST (3%)</span>
                        <strong>{formatINR(item.breakup.gst)}</strong>
                      </div>
                      <div className="divider" style={{ marginBlock: 2 }} />
                      <div className="breakup-row" style={{ fontSize: '0.92rem' }}>
                        <strong style={{ color: 'var(--gold)' }}>Est. Total ({city})</strong>
                        <strong style={{ color: 'var(--gold)' }}>{formatINR(item.breakup.total)}</strong>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <Link
                      to={`/book-appointment?item=${encodeURIComponent(item.name)}`}
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                    >
                      <Video size={14} />
                      <span>Book Try-On / Video Call</span>
                    </Link>
                    <Link
                      to={`/collections/${item.slug}`}
                      className="btn btn-secondary btn-sm"
                      aria-label={`View details for ${item.name}`}
                    >
                      <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
