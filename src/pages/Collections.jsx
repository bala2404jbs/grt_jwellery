import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Columns3,
  Gem,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Video,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  COLLECTIONS_ITEMS,
  METALS,
  SUB_COLLECTIONS,
  computeItemBreakup,
} from '../data/collections';
import { useGoldRates } from '../hooks/useGoldRates';
import { useTrousseau } from '../hooks/useTrousseau';
import { Reveal, SplitHeading } from '../components/motion';
import './Collections.css';

export default function Collections() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { city, currentRate, formatINR } = useGoldRates();
  const { hasItem, toggleItem, openDrawer } = useTrousseau();

  const [category, setCategory] = useState(() => searchParams.get('category') || 'All');
  const [metal, setMetal] = useState(() => searchParams.get('metal') || 'All');
  const [subCollection, setSubCollection] = useState(
    () => searchParams.get('collection') || 'All'
  );
  const [query, setQuery] = useState('');
  const [maxWeight, setMaxWeight] = useState(200);
  const [maxBudgetLakhs, setMaxBudgetLakhs] = useState(12);
  const [sortBy, setSortBy] = useState('featured');

  const [compareSlugs, setCompareSlugs] = useState([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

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

  const compareItems = useMemo(
    () => enrichedItems.filter((item) => compareSlugs.includes(item.slug)),
    [enrichedItems, compareSlugs]
  );

  const toggleCompare = (slug) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 3) return [...prev.slice(1), slug];
      return [...prev, slug];
    });
  };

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

  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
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
            {formatINR(currentRate.k22)}/g), making charges, stone charges, and 3% GST. Shortlist
            pieces into your Trousseau or compare up to 3 side by side.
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
          <div className="catalog-grid" style={{ paddingBottom: 96 }}>
            {filtered.map((item) => {
              const inTrousseau = hasItem(item.slug);
              const isCompared = compareSlugs.includes(item.slug);

              return (
                <article
                  key={item.slug}
                  className="product-card"
                  onMouseMove={handleCardMove}
                >
                  <div className="product-img-box">
                    <Link to={`/collections/${item.slug}`} style={{ display: 'block', width: '100%', height: '100%' }}>
                      <img src={item.image} alt={item.name} loading="lazy" />
                    </Link>
                    <span
                      className="pill pill-emerald"
                      style={{ position: 'absolute', top: 12, left: 12 }}
                    >
                      <ShieldCheck size={13} /> {item.purity}
                    </span>

                    <button
                      type="button"
                      className={`pill ${isCompared ? 'pill-gold' : ''}`}
                      onClick={() => toggleCompare(item.slug)}
                      aria-pressed={isCompared}
                      style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        cursor: 'pointer',
                      }}
                    >
                      {isCompared ? <Check size={13} /> : <Columns3 size={13} />}
                      <span>{isCompared ? 'Comparing' : 'Compare'}</span>
                    </button>

                    <span
                      className="pill"
                      style={{ position: 'absolute', bottom: 12, right: 12 }}
                    >
                      {item.netWeightGrams}g Net
                    </span>
                  </div>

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

                    <div style={{ display: 'grid', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className={`btn btn-sm ${inTrousseau ? 'btn-emerald' : 'btn-secondary'}`}
                          style={{ flex: 1 }}
                          onClick={() => {
                            toggleItem(item.slug);
                            if (!inTrousseau) openDrawer();
                          }}
                        >
                          <Gem size={14} />
                          <span>{inTrousseau ? 'In Trousseau ✓' : '+ Trousseau'}</span>
                        </button>
                        <Link
                          to={`/collections/${item.slug}`}
                          className="btn btn-secondary btn-sm"
                          aria-label={`Inspect ${item.name} details and 2.5x loupe zoom`}
                        >
                          <span>Inspect</span>
                          <ArrowUpRight size={14} />
                        </Link>
                      </div>
                      <Link
                        to={`/book-appointment?item=${encodeURIComponent(item.name)}`}
                        className="btn btn-primary btn-sm"
                      >
                        <Video size={14} />
                        <span>Book Try-On / Video Call</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Compare Tray */}
      <AnimatePresence>
        {compareItems.length > 0 && (
          <motion.div
            className="compare-bar"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Columns3 size={17} color="var(--gold)" />
              <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                {compareItems.length}/3 Selected to Compare
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={compareItems.length < 2}
                onClick={() => setCompareModalOpen(true)}
              >
                {compareItems.length < 2 ? 'Select 1 More' : 'Compare Side by Side'}
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Clear compare selection"
                onClick={() => setCompareSlugs([])}
                style={{ width: 34, height: 34 }}
              >
                <X size={15} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {compareModalOpen && compareItems.length >= 2 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 185,
              background: 'rgba(6, 5, 4, 0.78)',
              backdropFilter: 'blur(8px)',
              display: 'grid',
              placeItems: 'center',
              padding: 16,
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Side by side ornament comparison"
          >
            <div
              className="card"
              style={{
                width: 'min(940px, 100%)',
                maxHeight: '88vh',
                overflowY: 'auto',
                padding: 'clamp(18px, 3vw, 28px)',
                background: 'var(--bg-elevated)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <div>
                  <span className="eyebrow">Side-by-Side Rate Comparison ({city})</span>
                  <h2 className="display-md" style={{ marginTop: 4 }}>
                    Compare Shortlisted Ornaments
                  </h2>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Close comparison"
                  onClick={() => setCompareModalOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="compare-table-wrap">
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th>Attribute</th>
                      {compareItems.map((it) => (
                        <th key={it.slug} style={{ color: 'var(--ink)', textTransform: 'none', fontSize: '0.96rem' }}>
                          {it.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th>Collection</th>
                      {compareItems.map((it) => (
                        <td key={it.slug}>{it.collection}</td>
                      ))}
                    </tr>
                    <tr>
                      <th>Metal &amp; Purity</th>
                      {compareItems.map((it) => (
                        <td key={it.slug}>{it.purity}</td>
                      ))}
                    </tr>
                    <tr>
                      <th>Net Weight</th>
                      {compareItems.map((it) => (
                        <td key={it.slug}><strong>{it.netWeightGrams} g</strong></td>
                      ))}
                    </tr>
                    <tr>
                      <th>Metal Value</th>
                      {compareItems.map((it) => (
                        <td key={it.slug}>{formatINR(it.breakup.metalValue)}</td>
                      ))}
                    </tr>
                    <tr>
                      <th>Making Fee</th>
                      {compareItems.map((it) => (
                        <td key={it.slug}>
                          {it.makingChargePct}% ({formatINR(it.breakup.makingCharges)})
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <th>Stone Value</th>
                      {compareItems.map((it) => (
                        <td key={it.slug}>{formatINR(it.breakup.stoneValue)}</td>
                      ))}
                    </tr>
                    <tr>
                      <th>HUID Code</th>
                      {compareItems.map((it) => (
                        <td key={it.slug}><code>{it.huid}</code></td>
                      ))}
                    </tr>
                    <tr>
                      <th>Est. Total ({city})</th>
                      {compareItems.map((it) => (
                        <td key={it.slug}>
                          <strong style={{ color: 'var(--gold)', fontSize: '1.05rem' }}>
                            {formatINR(it.breakup.total)}
                          </strong>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
