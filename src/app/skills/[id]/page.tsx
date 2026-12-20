import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { CATEGORY_LABELS, getSnippet, getSnippets, durationMs, toPreview, SNIPPET_SOURCE, SKILLS_REPO } from '@/lib/skills';
import { SnippetDetail } from './SnippetDetail';

export const dynamicParams = false;

export function generateStaticParams() {
  return getSnippets().map((s) => ({ id: s.id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getSnippet((await params).id);
  if (!s) return {};
  const title = `${s.name}: ${CATEGORY_LABELS[s.category].toLowerCase()} animation`;
  return {
    title: `${title} — uxe.fyi`,
    description: `${s.summary} Use it for: ${s.useWhen}`,
    alternates: { canonical: `/skills/${s.id}` },
    openGraph: { type: 'website', siteName: 'uxe.fyi', title, description: s.summary, url: `/skills/${s.id}` },
    twitter: { card: 'summary_large_image', title, description: s.summary },
  };
}

const TRIGGER_LABEL = { 'on-event': 'On an event', 'on-mount': 'When it appears', 'in-view': 'When scrolled into view', loop: 'Loops' } as const;

export default async function SnippetPage({ params }: Props) {
  const { id } = await params;
  const all = getSnippets();
  const i = all.findIndex((x) => x.id === id);
  if (i < 0) notFound();
  const s = all[i];
  const prev = all[(i - 1 + all.length) % all.length];
  const next = all[(i + 1) % all.length];

  return (
    <section style={{ paddingTop: 'clamp(32px, 5vw, 64px)' }}>
      <div className="container">
        <Link href="/skills" className="mono dim sk-back"><Icon name="chev" size={12} /> All animations</Link>

        <header className="sk-head">
          <div className="eyebrow">{CATEGORY_LABELS[s.category]} · {TRIGGER_LABEL[s.trigger]}</div>
          <h1 className="display sk-title">{s.name}</h1>
          <p className="sk-lead dim">{s.summary}</p>
        </header>

        <SnippetDetail
          id={s.id}
          name={s.name}
          preview={toPreview(s)}
          defaultMs={durationMs(s.duration)}
          code={s.code}
        />

        <div className="sk-facts">
          <div className="card">
            <div className="eyebrow">Use when</div>
            <p>{s.useWhen}</p>
            <div className="eyebrow" style={{ marginTop: 16 }}>Avoid when</div>
            <p>{s.avoidWhen}</p>
            {s.usage && (<><div className="eyebrow" style={{ marginTop: 16 }}>Notes</div><p>{s.usage}</p></>)}
          </div>
          <div className="card">
            <dl className="sk-dl">
              <dt>Duration</dt><dd className="mono">{s.duration}</dd>
              <dt>Easing</dt><dd className="mono sk-ellipsis" title={s.easing}>{s.easing}</dd>
              <dt>Animates</dt><dd className="mono">{s.properties.join(', ') || 'none (JS-driven)'}</dd>
              <dt>Size</dt><dd className="mono">{(s.bytes / 1024).toFixed(1)} KB{s.badges.zeroJs ? ' · zero JS' : ''}</dd>
              <dt>From</dt>
              <dd>{s.credit.map((c, k) => (
                <span key={c.project}>{k > 0 && ', '}{c.url ? <a href={c.url} target="_blank" rel="noopener noreferrer" className="sk-link">{c.project}</a> : c.project}</span>
              ))}</dd>
            </dl>
            <div className="sk-badges">
              {s.badges.compositorOnly && <span className="pill"><Icon name="bolt" size={11} /> compositor-friendly</span>}
              {s.badges.reducedMotion && <span className="pill"><Icon name="eye" size={11} /> reduced-motion safe</span>}
              {s.code.swift && <span className="pill">SwiftUI</span>}
            </div>
            <a className="btn ghost sk-src" href={SNIPPET_SOURCE(s.id)} target="_blank" rel="noopener noreferrer">
              <Icon name="github" size={14} /> Source on GitHub
            </a>
          </div>
        </div>

        <nav className="sk-pager" aria-label="More animations">
          <Link href={`/skills/${prev.id}`} className="card hov"><span className="eyebrow">Previous</span>{prev.name}</Link>
          <Link href={`/skills/${next.id}`} className="card hov sk-pager-next"><span className="eyebrow">Next</span>{next.name}</Link>
        </nav>

        <p className="mono dim sk-foot">
          Something off? <a className="sk-link" href={`${SKILLS_REPO}/issues/new?template=3-bug.yml&title=${encodeURIComponent(`bug: ${s.id}`)}`} target="_blank" rel="noopener noreferrer">Report it</a>.
        </p>
      </div>
    </section>
  );
}
