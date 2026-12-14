import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Search } from 'lucide-react';
import { FAQ_GROUPS } from '../data/faq';
import { Reveal, SplitHeading } from '../components/motion';

export default function Faq() {
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState('All');
  const [openKey, setOpenKey] = useState('0-0');

  const groups = useMemo(() => ['All', ...FAQ_GROUPS.map((g) => g.group)], []);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_GROUPS.filter((g) => activeGroup === 'All' || g.group === activeGroup)
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (item) =>
            !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [query, activeGroup]);

  return (
    <div className="page-hero" style={{ paddingBottom: 88 }}>
      <div className="container" style={{ maxWidth: 960 }}>
        <Reveal>
          <span className="eyebrow">Buyer Clarity &amp; Policies</span>
          <SplitHeading
            as="h1"
            text="Frequently Asked *Questions*"
            className="display-lg"
          />
          <p className="lead" style={{ marginTop: 10 }}>
            Everything you need to know about BIS HUID verification, Golden Eleven waivers, XRF old
            gold exchange, and live video shopping.
          </p>
        </Reveal>

        <div className="card" style={{ padding: 20, marginTop: 28, display: 'grid', gap: 14 }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: 14, color: 'var(--muted)' }} />
            <input
              type="search"
              className="input"
              placeholder="Search HUID, Golden Eleven, exchange, video call..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ paddingLeft: 38 }}
              aria-label="Search frequently asked questions"
            />
          </div>

          <div className="filter-pills">
            {groups.map((grp) => (
              <button
                key={grp}
                type="button"
                className={`filter-pill ${activeGroup === grp ? 'active' : ''}`}
                onClick={() => setActiveGroup(grp)}
              >
                {grp}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gap: 30, marginTop: 32 }}>
          {filteredGroups.map((group, gIdx) => (
            <section key={group.group}>
              <h2 style={{ fontSize: '1.15rem', color: 'var(--gold)', marginBottom: 14 }}>
                {group.group}
              </h2>
              <div className="faq-list">
                {group.items.map((item, iIdx) => {
                  const key = `${gIdx}-${iIdx}`;
                  const isOpen = openKey === key;
                  return (
                    <div key={item.q} className="faq-item">
                      <button
                        type="button"
                        className="faq-btn"
                        aria-expanded={isOpen}
                        onClick={() => setOpenKey(isOpen ? '' : key)}
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          size={18}
                          color="var(--gold)"
                          style={{
                            flexShrink: 0,
                            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.25s ease',
                          }}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.24 }}
                            style={{ overflow: 'hidden' }}
                          >
                            <div style={{ padding: '0 22px 18px', color: 'var(--muted)', fontSize: '0.94rem' }}>
                              {item.a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
