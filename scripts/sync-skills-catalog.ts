// Vendors the motion catalog from github.com/sidhanshumonga/uxe-skills into
// src/data/skills-catalog.json, which /skills renders at build time.
//
//   npm run skills:sync                          fetch main from GitHub
//   npm run skills:sync -- ../uxe-skills         copy from a local checkout
//   npm run skills:sync -- --ref <branch|sha>    fetch a specific ref
//
// Vendoring (instead of fetching during `next build`) keeps builds offline-safe
// and means every catalog change reaches the site through a reviewed PR.
// The exact uxe-skills commit each update came from is recorded in
// src/data/skills-catalog.source.json, and remote refs are resolved to a commit
// before downloading, so the vendored file always matches one known revision.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { Catalog } from '../src/lib/skills-schema';

const REPO = 'sidhanshumonga/uxe-skills';
const CATALOG_PATH = 'catalog.json';
const LEGACY_PATH = 'plugins/ui-motion/skills/motion/catalog.json';
const out = path.join(process.cwd(), 'src', 'data', 'skills-catalog.json');
const sourceOut = path.join(process.cwd(), 'src', 'data', 'skills-catalog.source.json');

type Source = { repo: string; path: string; commit: string | null; from: 'github' | 'local-checkout'; ref?: string };

async function load(): Promise<{ text: string; source: Source }> {
  const args = process.argv.slice(2);
  const refAt = args.indexOf('--ref');
  const ref = refAt >= 0 ? args[refAt + 1] : 'main';
  const local = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--ref');
  if (local) {
    const catalogPath = fs.existsSync(path.resolve(local, CATALOG_PATH)) ? CATALOG_PATH : LEGACY_PATH;
    let commit: string | null = null;
    try {
      commit = execFileSync('git', ['-C', path.resolve(local), 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
      const dirty = execFileSync('git', ['-C', path.resolve(local), 'status', '--porcelain', '--', catalogPath], { encoding: 'utf8' }).trim();
      if (dirty) console.warn(`warning: ${catalogPath} has uncommitted changes in ${local}; the recorded commit won't match it exactly`);
    } catch {
      console.warn(`warning: ${local} is not a git checkout; no commit recorded`);
    }
    return { text: fs.readFileSync(path.resolve(local, catalogPath), 'utf8'), source: { repo: REPO, path: catalogPath, commit, from: 'local-checkout' } };
  }
  // Resolve the ref to one commit first, then download that exact revision.
  const shaRes = await fetch(`https://api.github.com/repos/${REPO}/commits/${encodeURIComponent(ref)}`, { headers: { Accept: 'application/vnd.github.sha' } });
  if (!shaRes.ok) throw new Error(`could not resolve ${REPO}@${ref} → ${shaRes.status}`);
  const commit = (await shaRes.text()).trim();
  if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error(`unexpected commit for ${ref}: ${commit.slice(0, 60)}`);
  for (const catalogPath of [CATALOG_PATH, LEGACY_PATH]) {
    const url = `https://raw.githubusercontent.com/${REPO}/${commit}/${catalogPath}`;
    const res = await fetch(url);
    if (res.status === 404 && catalogPath === CATALOG_PATH) continue;
    if (!res.ok) throw new Error(`GET ${url} → ${res.status}`);
    return { text: await res.text(), source: { repo: REPO, path: catalogPath, commit, from: 'github', ref } };
  }
  throw new Error(`Missing catalog at ${commit}`);
}

async function main() {
  const { text, source } = await load();
  const parsed = Catalog.parse(JSON.parse(text)); // fail loudly on schema drift
  const prev = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  if (prev === text && fs.existsSync(sourceOut)) {
    console.log(`skills catalog unchanged (${parsed.count} snippets)`);
    return;
  }
  fs.writeFileSync(out, text);
  fs.writeFileSync(sourceOut, JSON.stringify(source, null, 2) + '\n');
  const before = prev ? (JSON.parse(prev).snippets as { id: string }[]).map((s) => s.id) : [];
  const added = parsed.snippets.map((s) => s.id).filter((id) => !before.includes(id));
  console.log(`skills catalog updated: ${parsed.count} snippets${added.length ? ` (new: ${added.join(', ')})` : ''} from ${source.repo}@${source.commit?.slice(0, 7) ?? 'unknown'}`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
