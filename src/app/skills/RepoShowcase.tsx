import { Icon } from '@/components/Icon';
import { getRepoStats } from '@/lib/github';
import { SKILLS_REPO } from '@/lib/skills';
import { roundedCount } from '@/lib/skills-types';

const TREE = `uxe-skills/
├── .claude-plugin/marketplace.json
├── plugins/ui-motion/
│   ├── skills/
│   │   ├── motion/          ← loads on its own
│   │   │   ├── SKILL.md
│   │   │   ├── snippets/    ← one folder per animation
│   │   │   └── scripts/     ← search · lint
│   │   ├── animate/         ← /ui-motion:animate
│   │   ├── audit-motion/    ← /ui-motion:audit-motion
│   │   └── motion-perf/     ← measures CLS, paint, frames
│   └── hooks/hooks.json     ← lint after every edit
├── CONTRIBUTING.md
└── LICENSE                  ← MIT`;

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));

// Server component: stars and forks come from the GitHub API, cached for an hour.
// If GitHub is unreachable the card still renders, just without the live numbers.
export async function RepoShowcase({ snippetCount }: { snippetCount: number }) {
  const stats = await getRepoStats('uxe-skills');
  const facts: [string, string][] = [
    // Social proof only once there is some: a brand-new repo shouldn't advertise zeros.
    ...(stats && stats.stars > 0 ? ([[fmt(stats.stars), stats.stars === 1 ? 'star' : 'stars']] as [string, string][]) : []),
    ...(stats && stats.forks > 0 ? ([[fmt(stats.forks), stats.forks === 1 ? 'fork' : 'forks']] as [string, string][]) : []),
    [roundedCount(snippetCount), 'animations'],
    ['4', 'skills + lint hook'],
    ['~300', 'tokens per session'],
    ['MIT', 'licence'],
  ];

  return (
    <section className="tight" aria-labelledby="sk-repo-title">
      <div className="container">
        <div className="sk-repo card">
          <div className="sk-repo-main">
            <div className="eyebrow">Open source · the plugin behind this page</div>
            <h2 id="sk-repo-title" className="sk-repo-title">
              <a href={SKILLS_REPO} target="_blank" rel="noopener noreferrer">
                <Icon name="github" size={22} /> <span className="mono">sidhanshumonga/<b>uxe-skills</b></span>
              </a>
            </h2>
            <p className="dim sk-repo-desc">
              A Claude Code plugin marketplace and open Agent Skills for UI craft. <code className="mono">ui-motion</code> gives
              your coding agent this whole catalog, the timing and performance rules behind it, a linter that flags janky or
              inaccessible animation right after each edit, and <code className="mono">motion-perf</code>, which measures what your
              page&apos;s motion really costs: layout shift, content hidden or pushed around, paint delay and dropped frames. It works
              in Claude Code, Codex, Cursor and Copilot.
            </p>
            <dl className="sk-repo-facts">
              {facts.map(([v, l]) => (
                <div key={l}><dt className="mono">{v}</dt><dd>{l}</dd></div>
              ))}
            </dl>
            <div className="sk-repo-actions">
              <a className="btn primary" href={SKILLS_REPO} target="_blank" rel="noopener noreferrer">
                <Icon name="star" size={14} /> Star on GitHub
              </a>
              <a className="btn ghost" href={`${SKILLS_REPO}/tree/main/plugins/ui-motion`} target="_blank" rel="noopener noreferrer">
                <Icon name="code" size={14} /> Browse the plugin
              </a>
              <a className="btn ghost" href={`${SKILLS_REPO}/blob/main/CONTRIBUTING.md`} target="_blank" rel="noopener noreferrer">
                Contribute <Icon name="arrowUR" size={13} />
              </a>
            </div>
          </div>
          <pre className="sk-repo-tree mono" aria-label="Repository structure">{TREE}</pre>
        </div>
      </div>
    </section>
  );
}
