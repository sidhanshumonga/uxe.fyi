// Vendors the motion catalog from github.com/sidhanshumonga/uxe-skills into
// src/data/skills-catalog.json, which /skills renders at build time.
//
//   npm run skills:sync                          fetch main from GitHub
//   npm run skills:sync -- ../uxe-skills         copy from a local checkout
//   npm run skills:sync -- --ref <branch|sha>    fetch a specific ref
//
// Vendoring (instead of fetching during `next build`) keeps builds offline-safe
// and means every catalog change reaches the site through a reviewed PR.

import fs from 'node:fs';
import path from 'node:path';
import { Catalog } from '../src/lib/skills-schema';

const CATALOG_PATH = 'plugins/ui-motion/skills/motion/catalog.json';
const out = path.join(process.cwd(), 'src', 'data', 'skills-catalog.json');

async function load(): Promise<string> {
  const args = process.argv.slice(2);
  const refAt = args.indexOf('--ref');
  const ref = refAt >= 0 ? args[refAt + 1] : 'main';
  const local = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--ref');
  if (local) return fs.readFileSync(path.resolve(local, CATALOG_PATH), 'utf8');
  const url = `https://raw.githubusercontent.com/sidhanshumonga/uxe-skills/${ref}/${CATALOG_PATH}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GET ${url} → ${res.status}`);
  return res.text();
}

async function main() {
  const text = await load();
  const parsed = Catalog.parse(JSON.parse(text)); // fail loudly on schema drift
  const prev = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  if (prev === text) {
    console.log(`skills catalog unchanged (${parsed.count} snippets)`);
    return;
  }
  fs.writeFileSync(out, text);
  const before = prev ? (JSON.parse(prev).snippets as { id: string }[]).map((s) => s.id) : [];
  const added = parsed.snippets.map((s) => s.id).filter((id) => !before.includes(id));
  console.log(`skills catalog updated: ${parsed.count} snippets${added.length ? ` (new: ${added.join(', ')})` : ''}`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
