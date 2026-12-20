import { describe, expect, it } from 'vitest';
import { getSnippets, getSnippet, durationMs, toPreview } from '@/lib/skills';
import { buildSrcdoc, escapeFor } from '@/lib/skills-preview';

describe('skills catalog', () => {
  const all = getSnippets();

  it('parses and has unique ids', () => {
    expect(all.length).toBeGreaterThan(0);
    expect(new Set(all.map((s) => s.id)).size).toBe(all.length);
  });

  it('every snippet is credited, scoped and reduced-motion safe', () => {
    for (const s of all) {
      expect(s.credit.length, s.id).toBeGreaterThan(0);
      expect(s.badges.reducedMotion || !/animation|transition/.test(s.code.css), s.id).toBe(true);
      expect(s.code.css, s.id).toContain(`.ux-${s.id}`);
    }
  });

  it('looks snippets up by id', () => {
    expect(getSnippet(all[0].id)?.name).toBe(all[0].name);
    expect(getSnippet('does-not-exist')).toBeUndefined();
  });
});

describe('durationMs', () => {
  it.each([['520ms', 520], ['1.6s', 1600], ['spring(response .5)', 600], ['5000ms', 5000]])('%s → %s', (d, ms) => {
    expect(durationMs(d)).toBe(ms);
  });
});

describe('preview srcdoc', () => {
  it('escapes closing tags so author code cannot break out', () => {
    expect(escapeFor('script', 'a</script><img onerror=x>')).toBe('a<\\/script><img onerror=x>');
    expect(escapeFor('style', 'x</STYLE>')).toBe('x<\\/STYLE>');
  });

  it('ships only what the frame needs', () => {
    const s = getSnippets().find((x) => x.code.swift) ?? getSnippets()[0];
    const p = toPreview(s);
    expect(Object.keys(p.code)).not.toContain('swift');
    const doc = buildSrcdoc(p);
    expect(doc).toContain('<template id="t">');
    expect(doc).toContain("type === 'ux-play'");
  });

  it('blocks network access inside the frame with a CSP', () => {
    const doc = buildSrcdoc(toPreview(getSnippets()[0]));
    const csp = doc.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] ?? '';
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("connect-src 'none'");
    expect(csp).not.toMatch(/https?:/);
    // The policy must come before any snippet code so it applies to all of it.
    expect(doc.indexOf('Content-Security-Policy')).toBeLessThan(doc.indexOf('id="ux-css"'));
  });

  it('every catalog snippet is self-contained (no external URLs the CSP would block)', () => {
    for (const s of getSnippets()) {
      const code = [s.code.html, s.code.css, s.code.js ?? ''].join('\n');
      const external = code.match(/(?:src|href)\s*=\s*["']https?:|url\(\s*["']?https?:|@import|fetch\(/);
      expect(external, s.id).toBeNull();
    }
  });
});

import { roundedCount } from '../src/lib/skills-types';
describe('roundedCount', () => {
  it('rounds down to a "+" figure so copy never goes stale', () => {
    expect(roundedCount(110)).toBe('100+');
    expect(roundedCount(199)).toBe('100+');
    expect(roundedCount(1234)).toBe('1200+');
    expect(roundedCount(47)).toBe('40+');
  });
});
