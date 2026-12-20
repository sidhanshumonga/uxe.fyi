'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { CATEGORY_LABELS, type Category, type PreviewSnippet } from '@/lib/skills-types';
import { Preview } from './Preview';
import { useReducePreference } from './useReducePreference';

export interface GalleryItem {
  id: string;
  name: string;
  category: Category;
  summary: string;
  tags: string[];
  duration: string;
  preview: PreviewSnippet;
  compositorOnly: boolean;
  isNew: boolean;
}

export function SkillsGallery({ items }: { items: GalleryItem[] }) {
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [q, setQ] = useState('');
  const [reduce, setReduce] = useReducePreference();

  // Deep links: /skills#loading opens that category.
  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (h in CATEGORY_LABELS) setCat(h as Category);
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: items.length };
    for (const i of items) c[i.category] = (c[i.category] ?? 0) + 1;
    return c;
  }, [items]);

  const shown = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((i) => {
      if (cat !== 'all' && i.category !== cat) return false;
      if (!terms.length) return true;
      const hay = `${i.name} ${i.id} ${i.summary} ${i.tags.join(' ')}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [items, cat, q]);

  const pick = (c: Category | 'all') => {
    setCat(c);
    history.replaceState(null, '', c === 'all' ? location.pathname : `#${c}`);
  };

  return (
    <>
      <div className="sk-toolbar">
        <div className="sk-chips" role="tablist" aria-label="Category">
          {(['all', ...Object.keys(CATEGORY_LABELS)] as const).map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={cat === c}
              className={`sk-chip${cat === c ? ' on' : ''}`}
              onClick={() => pick(c as Category | 'all')}
            >
              {c === 'all' ? 'All' : CATEGORY_LABELS[c as Category]} <span className="mono">{counts[c] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="sk-tools">
          <label className="sk-search">
            <Icon name="search" size={14} />
            <input type="search" placeholder="toast, undo, sheet…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search animations" />
          </label>
          <label className="sk-toggle">
            <input type="checkbox" checked={reduce} onChange={(e) => setReduce(e.target.checked)} />
            <span>Reduced motion</span>
          </label>
        </div>
      </div>

      {shown.length ? (
        <div className="sk-grid">
          {shown.map((i) => (
            <article key={i.id} className="sk-tile">
              <Preview snippet={i.preview} title={i.name} reduce={reduce} />
              <Link href={`/skills/${i.id}`} className="sk-tile-body">
                <span className="sk-tile-top">
                  <span className="eyebrow">{CATEGORY_LABELS[i.category]}{i.isNew && <span className="sk-new">new</span>}</span>
                  <span className="mono dim sk-tile-dur">{i.duration}</span>
                </span>
                <span className="sk-tile-name">{i.name}</span>
                <span className="sk-tile-sum dim">{i.summary}</span>
                <span className="sk-tile-cta mono">Code &amp; usage <span className="arr"><Icon name="arrow" size={12} /></span></span>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <p className="dim sk-empty">Nothing matches “{q}”. Try a moment instead of an effect, like “delete” or “loading”.</p>
      )}
    </>
  );
}
