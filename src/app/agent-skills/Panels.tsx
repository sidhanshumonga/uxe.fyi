'use client';

import { record } from './referral';
import { useEffect, useState } from 'react';
import { CopyButton } from '../skills/CopyButton';
import { install, plugins, repo } from './directory';
import samples from './samples.json';

const observations = [
  ['3 unchanged stops', '3 visible changes'],
  ['1 unnamed control', 'All 3 controls named'],
  ['3 small targets', 'All targets ≥ 24 px'],
  ['218 px overflow', 'No overflow'],
  ['Below 0.01', 'Below 0.01'],
  ['Under 200 ms', 'Under 200 ms'],
  ['1 loop still running', 'No loops running'],
];

export function AuditSample() {
  const [index, setIndex] = useState(0);
  const sample = samples[index];
  return (
    <div className="as-sheet">
      <div className="as-row">
        <strong className="mono">ui-feel / v1</strong>
        <div className="as-switch" role="group" aria-label="Example audit">
          {['Before', 'After'].map((label, i) => <button key={label} aria-pressed={i === index} onClick={() => setIndex(i)}>{label}</button>)}
        </div>
      </div>
      <div className="as-score" aria-live="polite" aria-atomic="true">
        <strong className="display">{sample.score}</strong><span>/100</span>
        <div>Browser score<br /><small>{sample.points} of 7 points</small></div>
      </div>
      <div className="as-meter" aria-hidden="true">
        {sample.rows.map(row => <i key={row.name} data-result={row.level} />)}
      </div>
      <ul>
        {sample.rows.map((row, i) => <li key={row.name}>
          <b data-result={row.level}><span aria-hidden="true">{{ pass: '✓', warn: '!', fail: '×' }[row.level]}</span><span className="as-sr">{row.level}</span></b>
          <span>{row.name}</span><small>{observations[i][index]}</small>
        </li>)}
      </ul>
      <div className="as-row mono as-caption"><span>Example · {sample.fixture}.html</span><a href="#method">Scoring guide ↓</a></div>
    </div>
  );
}

export function Directory() {
  useEffect(() => { record('visit'); }, []);
  const [active, setActive] = useState(0);
  const [claude, setClaude] = useState(true);
  const plugin = plugins[active];
  const command = install(plugin, claude);
  return (
    <div className="as-directory">
      <div className="as-list" role="group" aria-label="Choose a plugin">
        {plugins.map((item, i) => (
          <button key={item.id} aria-pressed={active === i} aria-controls="installation" onClick={() => {
            setActive(i);
            if (window.matchMedia('(max-width: 840px)').matches) {
              const panel = document.getElementById('installation');
              panel?.focus({ preventScroll: true });
              panel?.scrollIntoView({ block: 'start' });
            }
          }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={item.icon} /></svg>
            <span><strong>{item.title}</strong><small>{item.detail}</small></span>
            <span aria-hidden="true">↗</span>
          </button>
        ))}
      </div>
      <div className="as-install" id="installation" tabIndex={-1} aria-labelledby="plugin-name" role="region">
        <div className="as-row"><h3 id="plugin-name" aria-live="polite">{plugin.id}</h3>
          <a onClick={() => record('source', plugin.id)} href={repo + '/tree/main/plugins/' + plugin.id}>Source ↗</a>
        </div>
        <div className="as-switch" role="group" aria-label="Installation format">
          <button aria-pressed={claude} onClick={() => setClaude(true)}>Claude Code</button>
          <button aria-pressed={!claude} onClick={() => setClaude(false)}>Skill only</button>
        </div>
        <p>{claude ? 'Run in your terminal. Add the marketplace once, then install the plugin.' : 'Install the standalone skill for Codex, Cursor or another compatible agent. Plugin hooks are excluded.'}</p>
        <div className="as-code"><code>{command}</code><CopyButton text={command} onCopied={() => record(claude ? 'copy-plugin' : 'copy-skill', plugin.id)} label="Copy install" className="btn ghost" /></div>
        <h4 className="mono">Try this prompt</h4>
        <blockquote>{plugin.prompt}</blockquote>
        <CopyButton text={plugin.prompt} label="Copy prompt" className="btn ghost" />
      </div>
    </div>
  );
}

export function RepositoryLink() {
  return <a className="btn ghost" href={repo} onClick={() => record('repository')}>GitHub ↗</a>;
}
