import { SITE_URL } from './site';
import { SKILLS_REPO, SNIPPET_SOURCE, CATEGORY_LABELS, type Snippet } from './skills';
import { roundedCount } from './skills-types';

// schema.org structured data for /skills and /skills/[id]. The ids link the
// graphs together so search engines see one repo, one collection, many items.

const REPO_ID = `${SKILLS_REPO}#repo`;
const COLLECTION_ID = `${SITE_URL}/skills#collection`;

const repoNode = {
  '@type': 'SoftwareSourceCode',
  '@id': REPO_ID,
  name: 'uxe-skills: ui-motion',
  description: 'A Claude Code plugin and open Agent Skill with linted, performance-measured CSS micro-interactions, motion rules and an animation linter for AI coding agents.',
  codeRepository: SKILLS_REPO,
  programmingLanguage: ['CSS', 'JavaScript', 'Swift'],
  runtimePlatform: ['Claude Code', 'Agent Skills'],
  license: 'https://opensource.org/licenses/MIT',
  author: { '@type': 'Person', name: 'Sidhanshu Monga', url: 'https://sidhanshumonga.com' },
  publisher: { '@id': `${SITE_URL}/#org` },
  keywords: 'CSS animation, micro-interactions, motion design, Claude Code plugin, Agent Skills, prefers-reduced-motion, UI animation',
};

const crumbs = (items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE_URL}${path}` })),
});

export function galleryJsonLd(snippets: Snippet[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': COLLECTION_ID,
        url: `${SITE_URL}/skills`,
        name: 'Motion skills: CSS micro-interactions for AI coding agents',
        description: `${roundedCount(snippets.length)} performance-measured UI animations with live previews and copyable code, shipped as a Claude Code plugin and an open Agent Skill.`,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': REPO_ID },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: snippets.length,
          itemListElement: snippets.map((s, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `${SITE_URL}/skills/${s.id}`,
            name: s.name,
          })),
        },
      },
      repoNode,
      crumbs([['Home', '/'], ['Skills', '/skills']]),
    ],
  };
}

export function snippetJsonLd(s: Snippet) {
  const url = `${SITE_URL}/skills/${s.id}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareSourceCode',
        '@id': `${url}#code`,
        url,
        name: `${s.name}: ${CATEGORY_LABELS[s.category].toLowerCase()} animation`,
        description: `${s.summary} ${s.useWhen}`,
        codeRepository: SNIPPET_SOURCE(s.id),
        programmingLanguage: ['HTML', 'CSS', ...(s.code.js ? ['JavaScript'] : []), ...(s.code.swift ? ['Swift'] : [])],
        license: 'https://opensource.org/licenses/MIT',
        dateCreated: s.added,
        keywords: [...s.tags, 'CSS animation', 'micro-interaction'].join(', '),
        isPartOf: [{ '@id': REPO_ID }, { '@id': COLLECTION_ID }],
        author: { '@type': 'Person', name: s.author === 'uxe curator' ? 'Sidhanshu Monga' : s.author },
      },
      repoNode,
      crumbs([['Home', '/'], ['Skills', '/skills'], [s.name, `/skills/${s.id}`]]),
    ],
  };
}

/** Safe to inline in <script type="application/ld+json">: escapes "<" so content can't close the tag. */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
