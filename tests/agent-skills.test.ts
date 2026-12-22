import { describe, it, expect } from 'vitest';
import { plugins, install } from '../src/app/agent-skills/directory';
import samples from '../src/app/agent-skills/samples.json';

describe('Agent skills directory', () => {
  it('pairs every plugin with its standalone skill', () => {
    expect(new Set(plugins.map(p => p.id)).size).toBe(8);
    for (const p of plugins) {
      expect(install(p, true)).toContain('claude plugin install ' + p.id + '@uxe-skills');
      expect(install(p, false)).toContain('--skill ' + p.skill);
    }
  });
  it.each(samples)('shows the measured $fixture score', sample => {
    expect(sample.rows).toHaveLength(7);
    const points = sample.rows.reduce((sum, r) => sum + r.points, 0);
    expect(sample.points).toBe(points);
    expect(sample.score).toBe(Math.round(100 * points / sample.rows.length));
    expect(sample.runs).toEqual(Array(3).fill(sample.score));
  });
});
