import { plugins } from './directory';

const sources = ['github', 'uxe-skills', 'uxe-fyi', 'skills.sh', 'skillsmp', 'agensi', 'claude',
  'cursor', 'claudemarketplaces', 'skillsdepository', 'hotskills', 'peerlist', 'producthunt', 'devto'];

// Never forward arbitrary query values, paths or referring URLs.
export function sourceFor(search: string, referrer: string) {
  const candidate = new URLSearchParams(search).get('utm_source')?.toLowerCase();
  if (candidate && sources.includes(candidate)) return candidate;
  if (!referrer) return 'direct';
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '');
    if (host === 'uxe.fyi') return 'internal';
    if (host === 'skills.sh') return host;
    if (host === 'dev.to') return 'devto';
    const source = sources.find(s => ['.com', '.io', '.ai', '.directory', '.dev'].some(t => s + t === host));
    return source ?? 'other';
  } catch { return 'other'; }
}

export function validEvent(event: string, source: string, plugin: string) {
  if (![...sources, 'direct', 'internal', 'other'].includes(source)) return false;
  if (event === 'visit' || event === 'repository') return plugin === '';
  return ['source', 'copy-plugin', 'copy-skill'].includes(event) && plugins.some(p => p.id === plugin);
}

export function record(event: string, plugin = '') {
  if (navigator.doNotTrack === '1' || ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl)) return;
  const source = sourceFor(location.search, document.referrer);
  void fetch('/api/distribution', {
    method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
    headers: { 'x-event': event, 'x-source': source, 'x-plugin': plugin }
  }).catch(() => {});
}
