import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/Icon';
import { CATEGORY_LABELS, getSnippet, getSnippets, durationMs, toPreview, SNIPPET_SOURCE, SKILLS_REPO } from '@/lib/skills';
import { SnippetDetail } from './SnippetDetail';
import { snippetJsonLd, jsonLdString } from '@/lib/skills-seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return getSnippets().map((s) => ({ id: s.id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getSnippet((await params).id);
  if (!s) return {};
  const title = `${s.name}: CSS ${CATEGORY_LABELS[s.category].toLowerCase()} animation`;
  const description = clip(`${s.summary} Use it for ${s.useWhen.charAt(0).toLowerCase()}${s.useWhen.slice(1)} Free code, reduced-motion safe.`, 158);
  return {
    title: `${title} with code — uxe.fyi`,
    description,
    keywords: [...s.tags, `${s.name} animation`, 'CSS animation', 'micro-interaction'],
    alternates: { canonical: `/skills/${s.id}` },
    openGraph: { type: 'article', siteName: 'uxe.fyi', title, description, url: `/skills/${s.id}` },
    twitter: { card: 'summary_large_image', title, description },
  };
}

/** Trims to the last whole word under max characters, for meta descriptions. */
function clip(text: string, max: number) {
  if (text.length <= max) return text;
  return text.slice(0, text.lastIndexOf(' ', max - 1)).replace(/[,.;:]$/, '') + '…';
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
  const related = all.filter((x) => x.category === s.category && x.id !== s.id).slice(0, 3);

  return (
    <section style={{ paddingTop: 'clamp(32px, 5vw, 64px)' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(snippetJsonLd(s)) }} />
      <div className="container">
        <nav aria-label="Breadcrumb" className="mono dim sk-back">
          <Link href="/skills"><Icon name="chev" size={12} /> All animations</Link>
        </nav>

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
            <h2 className="eyebrow sk-h-eyebrow">When to use it</h2>
            <p>{s.useWhen}</p>
            <h2 className="eyebrow sk-h-eyebrow" style={{ marginTop: 16 }}>When to avoid it</h2>
            <p>{s.avoidWhen}</p>
            {s.usage && (<><h2 className="eyebrow sk-h-eyebrow" style={{ marginTop: 16 }}>Implementation notes</h2><p>{s.usage}</p></>)}
          </div>
          <div className="card">
            <h2 className="eyebrow sk-h-eyebrow" style={{ marginBottom: 12 }}>Specs</h2>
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

        {related.length > 0 && (
          <section className="sk-related" aria-labelledby="sk-related-h">
            <h2 id="sk-related-h" className="sk-h2">More {CATEGORY_LABELS[s.category].toLowerCase()} animations</h2>
            <ul>
              {related.map((r) => (
                <li key={r.id}>
                  <Link href={`/skills/${r.id}`} className="card hov">
                    <span className="sk-related-name">{r.name}</span>
                    <span className="dim">{r.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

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
