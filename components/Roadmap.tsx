'use client';

import { useMemo, useState } from 'react';
import CategoryTabs from './CategoryTabs';
import RoadmapHeader, { type HeaderStats } from './RoadmapHeader';
import TimelineRow from './TimelineRow';
import { GROUP_ORDER, ITEMS, ITEMS_2027, QUARTER_MONTHS, YEAR_MONTHS } from '@/lib/data';
import { deriveItem } from '@/lib/derive';

const ACCENT = '#D9CDF2';

export default function Roadmap() {
  const [view, setView] = useState<'2027' | '2026'>('2027');
  const [cat, setCat] = useState('All');
  const is2027 = view === '2027';
  const pool = is2027 ? ITEMS_2027 : ITEMS;
  const monthLabels = is2027 ? YEAR_MONTHS : QUARTER_MONTHS;
  const MONTHS = monthLabels.length;
  const [expandedId, setExpandedId] = useState<string | null>(null);
  // Bumped on every tab switch; alternates the row animation name so React
  // replays the stagger instead of reusing settled nodes.
  const [animTick, setAnimTick] = useState(0);

  const rows = useMemo(() => {
    const sorted = is2027
      ? [...pool]
      : [...pool].sort((a, b) => GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group));
    const visible = cat === 'All' ? sorted : sorted.filter((it) => it.area === cat);
    const q3Groups = ['0', '1a', '1b', '2a', '2b', '2c'];
    const firstQ4Idx = visible.findIndex((it) => !q3Groups.includes(it.group));
    return visible.map((it, i) => ({ ...deriveItem(it, MONTHS), q4Banner: !is2027 && i === firstQ4Idx }));
  }, [cat, is2027, pool, MONTHS]);

  const stats: HeaderStats = useMemo(() => {
    const total = rows.length || 1;
    const avg = Math.round(rows.reduce((s, r) => s + r.progress, 0) / total);
    const crit = rows.filter((r) => r.priority === 'Critical').length;
    return {
      period: is2027 ? '2027 plan' : 'Q3–Q4 2026 delivery',
      avg,
      status: is2027
        ? 'Planning'
        : avg >= 80 ? 'Ahead of schedule' : avg >= 55 ? 'On track' : avg >= 30 ? 'In motion' : 'Ramping up',
      priorityMix: is2027
        ? `${rows.length} initiatives`
        : crit === rows.length
          ? `All ${rows.length} rated Critical priority`
          : `${crit}/${rows.length} rated Critical priority`,
    };
  }, [rows, is2027]);

  return (
    <div
      style={{
        width: 1280,
        margin: '0 auto',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-lg)',
        overflow: 'hidden',
        fontFamily: 'var(--font-body)',
        color: 'var(--txt)',
        background: 'radial-gradient(120% 100% at 15% -10%, #8578B8 0%, #665896 42%, #4C4076 100%)',
      }}
    >
      <RoadmapHeader accent={ACCENT} stats={stats} />

      <div style={{ padding: '26px 40px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {(['2027', '2026'] as const).map((y) => {
            const on = view === y;
            return (
              <button
                key={y}
                onClick={() => {
                  setView(y);
                  setCat('All');
                  setExpandedId(null);
                  setAnimTick((t) => t + 1);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontFamily: 'var(--font-display)',
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: -0.2,
                  padding: '9px 20px',
                  border: '1px solid',
                  borderRadius: 999,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  background: on ? `color-mix(in srgb, ${ACCENT} 24%, transparent)` : 'rgba(255,255,255,0.04)',
                  color: on ? '#FFFFFF' : '#E4DCF5',
                  borderColor: on ? ACCENT : 'rgba(255,255,255,0.16)',
                }}
              >
                <span>{y}</span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '1px 6px',
                    borderRadius: 4,
                    background: on ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.08)',
                    color: '#FFFFFF',
                  }}
                >
                  {y === '2027' ? ITEMS_2027.length : ITEMS.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ padding: '18px 40px 0' }}>
        <CategoryTabs
          items={pool}
          active={cat}
          accent={ACCENT}
          onSelect={(c) => {
            setCat(c);
            setExpandedId(null);
            setAnimTick((t) => t + 1);
          }}
        />
      </div>

      <div style={{ padding: '22px 40px 8px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', columnGap: 32 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '0 16px 18px 0',
              fontFamily: 'var(--font-display)',
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: -0.2,
              color: 'var(--txt-muted)',
              borderRight: '1px solid var(--row-border)',
            }}
          >
            Initiative
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${MONTHS},minmax(0,1fr))` }}>
            {monthLabels.map((m, i) => (
              <div
                key={m}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 30,
                  paddingBottom: 12,
                  fontFamily: 'var(--font-display)',
                  fontSize: 13,
                  fontWeight: 600,
                  letterSpacing: -0.2,
                  color: 'var(--txt-muted)',
                  borderLeft: i === 0 ? 'none' : '1px solid var(--grid-col)',
                }}
              >
                {m}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ padding: '0 40px 36px' }}>
        {rows.map((item, i) => (
          <div key={item.id}>
            {item.q4Banner && (
              <div style={{ padding: '18px 0 18px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    width: '100%',
                    padding: '9px 14px',
                    borderRadius: 10,
                    background: `color-mix(in srgb, ${ACCENT} 22%, transparent)`,
                    boxShadow: `inset 0 0 0 1.5px ${ACCENT}`,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: 0.6,
                    color: 'var(--txt)',
                  }}
                >
                  <span style={{ width: 7, height: 7, borderRadius: 999, flex: '0 0 auto', background: ACCENT }} />
                  Q4 initiatives
                </div>
              </div>
            )}
            <TimelineRow
              item={item}
              months={MONTHS}
              expanded={expandedId === item.id}
              dimmed={expandedId !== null && expandedId !== item.id}
              delay={i * 34}
              animName={animTick % 2 ? 'rowInB' : 'rowIn'}
              onToggle={() => setExpandedId((cur) => (cur === item.id ? null : item.id))}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
