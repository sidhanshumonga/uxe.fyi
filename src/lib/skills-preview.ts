import type { PreviewSnippet } from './skills-types';

// Builds the srcdoc for a snippet preview. Each preview runs in an
// <iframe sandbox="allow-scripts"> with an opaque origin, so snippet CSS and JS
// can never touch the site, its cookies or each other.
//
// The harness inside the frame understands three messages from the parent:
//   { type: 'ux-play' }               restart: fresh copy of the markup, re-run mount()
//   { type: 'ux-dur', ms: number|null } override --ux-dur on every snippet element
//   { type: 'ux-reduce', on: boolean }  emulate prefers-reduced-motion, then restart

/** Keeps author content from closing the surrounding tag early. */
export const escapeFor = (tag: 'script' | 'style', s: string) => s.replace(new RegExp(`</(${tag})`, 'gi'), '<\\/$1');

const STAGE_CSS = `
html,body{margin:0;height:100%;background:transparent}
body{display:grid;place-items:center;overflow:hidden;font-family:system-ui,-apple-system,sans-serif;color:#16140f;-webkit-font-smoothing:antialiased}
#s{position:fixed;inset:0;display:grid;place-items:center;padding:16px;box-sizing:border-box}
#w{display:grid;place-items:center;width:max-content;height:max-content}
`;

const HARNESS = `
(() => {
  const stage = document.getElementById('s');
  const tpl = document.getElementById('t');
  const live = document.getElementById('ux-css');
  const source = live.textContent;
  const dur = document.getElementById('ux-dur');
  const realMM = window.matchMedia.bind(window);
  const rewrite = (on) => { live.textContent = on ? source.replace(/@media\\s*\\(\\s*prefers-reduced-motion:\\s*reduce\\s*\\)/g, '@media all') : source; };
  let reduce = window.__uxReduce === true, cleanup = null;
  if (reduce) rewrite(true);
  window.matchMedia = (q) => (reduce && /prefers-reduced-motion:\\s*reduce/.test(q))
    ? { matches: true, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } }
    : realMM(q);
  const wrap = document.createElement('div');
  wrap.id = 'w';
  stage.appendChild(wrap);
  // Scale snippets wider or taller than the stage down to fit; never up.
  // offsetWidth/offsetHeight are layout sizes, so mid-animation transforms don't skew them.
  function fit() {
    wrap.style.zoom = '1';
    const w = wrap.offsetWidth, h = wrap.offsetHeight;
    const aw = stage.clientWidth - 32, ah = stage.clientHeight - 32;
    if (!w || !h || aw <= 0 || ah <= 0) return;
    const z = Math.min(1, aw / w, ah / h);
    if (z < 1) wrap.style.zoom = String(Math.max(0.4, z));
  }
  new ResizeObserver(fit).observe(stage);
  function play() {
    try { cleanup && cleanup(); } catch (e) {}
    cleanup = null;
    wrap.replaceChildren(tpl.content.cloneNode(true));
    fit();
    if (typeof mount === 'function') { try { cleanup = mount(wrap) || null; } catch (e) { console.warn(e); } }
  }
  addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.type === 'ux-play') play();
    else if (d.type === 'ux-dur') { dur.textContent = d.ms ? '[class*="ux-"]{--ux-dur:' + d.ms + 'ms !important}' : ''; play(); }
    else if (d.type === 'ux-reduce') {
      reduce = !!d.on;
      rewrite(reduce);
      play();
    }
  });
  play();
})();
`;

// The frame already has an opaque origin (no allow-same-origin). This policy also
// stops a snippet from loading or sending anything over the network: snippets are
// self-contained by rule, so only inline code and data:/blob: media are allowed.
export const PREVIEW_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  'img-src data: blob:',
  'media-src data: blob:',
  'font-src data:',
  "connect-src 'none'",
  "form-action 'none'",
  "base-uri 'none'",
].join('; ');

export function buildSrcdoc(s: PreviewSnippet, opts: { reduce?: boolean } = {}): string {
  return [
    `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${PREVIEW_CSP}"><meta name="viewport" content="width=device-width,initial-scale=1">`,
    `<style>${STAGE_CSS}</style>`,
    `<style id="ux-css">${escapeFor('style', s.code.css)}</style>`,
    '<style id="ux-dur"></style>',
    `</head><body><div id="s"></div><template id="t">${s.code.html}</template>`,
    `<script>${escapeFor('script', s.code.js ?? '')}\n${opts.reduce ? 'window.__uxReduce=true;' : ''}${HARNESS}</script>`,
    '</body></html>',
  ].join('');
}
