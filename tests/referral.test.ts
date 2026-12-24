import { expect, test, vi } from 'vitest';
import { sourceFor } from '@/app/agent-skills/referral';
import { POST } from '@/app/api/distribution/route';

test('only known attribution labels survive', () => {
  expect(sourceFor('?utm_source=UXE-SKILLS', '')).toBe('uxe-skills');
  expect(sourceFor('?utm_source=user@example.com', 'https://github.com/private')).toBe('github');
  expect(sourceFor('', 'https://github.com.invalid/')).toBe('other');
  expect(sourceFor('', '')).toBe('direct');
});

test('rejects arbitrary metadata and cross-site events before logging', () => {
  const log = vi.spyOn(console, 'info').mockImplementation(() => {});
  const send = (plugin: string, site = 'same-origin') => POST(new Request('https://www.uxe.fyi/api/distribution', {
    method: 'POST', headers: { 'sec-fetch-site': site, 'x-plugin': plugin, 'x-event': 'copy-plugin', 'x-source': 'github' }
  })).status;
  try {
    expect(send('ui-motion', 'cross-site')).toBe(403);
    expect(send('private')).toBe(400);
    expect(send('ui-feel')).toBe(204);
    expect(log).toHaveBeenCalledTimes(1);
  } finally { log.mockRestore(); }
});
