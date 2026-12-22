import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';
import { Icon } from '@/components/Icon';
import { getSnippets, isNewSnippet, toPreview, INSTALL_PLUGIN, INSTALL_SKILL, SKILLS_REPO, CATEGORY_LABELS } from '@/lib/skills';

const ORDER = Object.keys(CATEGORY_LABELS);
import { SkillsGallery, type GalleryItem } from './SkillsGallery';
import { CopyButton } from './CopyButton';
import { RepoShowcase } from './RepoShowcase';
import { galleryJsonLd, jsonLdString } from '@/lib/skills-seo';
import { roundedCount } from '@/lib/skills-types';

export default function SkillsPage() {
  const snippets = getSnippets();
  // Newest additions first, then by category and name.
  const items: GalleryItem[] = [...snippets]
    .sort((a, b) => Number(isNewSnippet(b)) - Number(isNewSnippet(a)) || ORDER.indexOf(a.category) - ORDER.indexOf(b.category) || a.name.localeCompare(b.name))
    .map((s) => ({
      id: s.id,
      name: s.name,
      category: s.category,
      summary: s.summary,
      tags: s.tags,
      duration: s.duration,
      compositorOnly: s.badges.compositorOnly,
      isNew: isNewSnippet(s),
      preview: toPreview(s),
    }));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(galleryJsonLd(snippets)) }} />
      <PageHeader
        eyebrow="Skills · ui-motion"
        title="Motion your agent"
        italic="can actually ship."
        lead={`${roundedCount(snippets.length)} micro-interactions, many from real products, as a Claude Code plugin and an open Agent Skill. Every one animates only compositor-friendly properties, respects reduced motion, and stays under 6 KB. Hover to replay.`}
      />

      <section className="tight">
        <div className="container">
          <div className="sk-install">
            <div className="sk-install-row">
              <span className="eyebrow">Claude Code plugin</span>
              <code className="mono">{INSTALL_PLUGIN}</code>
              <CopyButton text={INSTALL_PLUGIN} />
            </div>
            <div className="sk-install-row">
              <span className="eyebrow">Any agent (skill)</span>
              <code className="mono">{INSTALL_SKILL}</code>
              <CopyButton text={INSTALL_SKILL} />
            </div>
          </div>
        </div>
      </section>

      <div className="container"><Link className="btn ghost" href="/agent-skills">Explore all eight agent plugins →</Link></div>
      <RepoShowcase snippetCount={snippets.length} />

      <section style={{ paddingTop: 0 }} aria-labelledby="sk-all">
        <div className="container">
          <h2 id="sk-all" className="sk-h2">All animations</h2>
          <SkillsGallery items={items} />

          <div className="sk-cta card">
            <div>
              <div className="eyebrow">Missing a moment?</div>
              <p className="display sk-cta-title">
                Request an animation, <span className="serif-italic" style={{ color: 'var(--accent)' }}>or send yours.</span>
              </p>
              <p className="dim">New snippets are curated every day and land as pull requests a human reviews. Requests with a link to a product that does it well get picked up first.</p>
            </div>
            <div className="sk-cta-actions">
              <a className="btn primary" href={`${SKILLS_REPO}/issues/new?template=1-request.yml`} target="_blank" rel="noopener noreferrer">
                <Icon name="plus" size={14} /> Request an animation
              </a>
              <a className="btn ghost" href={`${SKILLS_REPO}/blob/main/CONTRIBUTING.md`} target="_blank" rel="noopener noreferrer">
                <Icon name="github" size={14} /> Contribute a snippet
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
