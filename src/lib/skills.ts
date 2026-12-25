import raw from '@/data/skills-catalog.json';
import { Catalog, type Snippet } from './skills-schema';

export type { Snippet } from './skills-schema';
export { CATEGORY_LABELS, type Category, type PreviewSnippet } from './skills-types';
import type { PreviewSnippet } from './skills-types';

// The motion catalog is vendored from github.com/sidhanshumonga/uxe-skills
// (see skills-catalog.source.json for the pinned path and revision) by `npm run skills:sync`.
// Never edit src/data/skills-catalog.json by hand: change the snippet in uxe-skills.

export const SKILLS_REPO = 'https://github.com/sidhanshumonga/uxe-skills';
export const SNIPPET_SOURCE = (id: string) => `${SKILLS_REPO}/tree/main/plugins/ui-motion/skills/motion/snippets/${id}`;
export const INSTALL_PLUGIN = 'claude plugin marketplace add sidhanshumonga/uxe-skills && claude plugin install ui-motion@uxe-skills';
export const INSTALL_SKILL = 'npx skills add sidhanshumonga/uxe-skills --skill motion';

const catalog = Catalog.parse(raw);

// Evaluated once when the module loads, which is build time for the static /skills pages.
const BUILT_AT = Date.now();
const FIRST_RELEASE = catalog.snippets.reduce((m, s) => (s.added < m ? s.added : m), catalog.snippets[0]?.added ?? '');

/** Added after the first release and within the last 14 days of the build. */
export function isNewSnippet(s: Snippet): boolean {
  return s.added > FIRST_RELEASE && BUILT_AT - Date.parse(s.added) < 14 * 86_400_000;
}

export function getSnippets(): Snippet[] {
  return catalog.snippets;
}

export function getSnippet(id: string): Snippet | undefined {
  return catalog.snippets.find((s) => s.id === id);
}

/** "520ms" → 520, "1.6s" → 1600. Falls back to 600 for descriptive values. */
export function durationMs(d: string): number {
  const m = d.match(/(\d*\.?\d+)\s*(ms|s)\b/);
  if (!m) return 600;
  return m[2] === 's' ? parseFloat(m[1]) * 1000 : parseFloat(m[1]);
}

/** Preview data for the client: only what the sandboxed iframe needs. */
export const toPreview = (s: Snippet): PreviewSnippet => ({
  id: s.id,
  trigger: s.trigger,
  code: { html: s.code.html, css: s.code.css, ...(s.code.js && { js: s.code.js }) },
});
