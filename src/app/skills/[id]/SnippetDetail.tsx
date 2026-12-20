'use client';

import { useState } from 'react';
import { Icon } from '@/components/Icon';
import type { PreviewSnippet, SnippetCode } from '@/lib/skills-types';
import { Preview } from '../Preview';
import { CopyButton } from '../CopyButton';
import { useReducePreference } from '../useReducePreference';

type Tab = 'html' | 'css' | 'js' | 'swift' | 'prompt';
const TAB_LABEL: Record<Tab, string> = { html: 'HTML', css: 'CSS', js: 'JS', swift: 'SwiftUI', prompt: 'Agent prompt' };

interface Props {
  id: string;
  name: string;
  preview: PreviewSnippet;
  defaultMs: number;
  code: SnippetCode;
}

export function SnippetDetail({ id, name, preview, defaultMs, code }: Props) {
  const [reduce, setReduce] = useReducePreference();
  const [scale, setScale] = useState(1);
  const [playKey, setPlayKey] = useState(0);
  const prompt = `Using the ui-motion skill, add the "${id}" animation (${name}) to <describe the element and the moment>. Adapt it to this project's stack and design tokens, keep its reduced-motion handling, and run the motion linter afterwards.`;
  const tabs = (['html', 'css', 'js', 'swift', 'prompt'] as Tab[]).filter((t) => t === 'prompt' || code[t as keyof typeof code]);
  const [tab, setTab] = useState<Tab>('css');
  const text = tab === 'prompt' ? prompt : (code[tab as keyof typeof code] ?? '');
  const ms = Math.round(defaultMs * scale);

  return (
    <div className="sk-detail">
      <div className="sk-stage-wrap">
        <Preview
          snippet={preview}
          title={name}
          reduce={reduce}
          durationMs={scale === 1 ? null : ms}
          playKey={playKey}
          lazy={false}
          className="sk-stage"
        />
        <div className="sk-controls">
          <button type="button" className="btn ghost" onClick={() => setPlayKey((k) => k + 1)}>
            <Icon name="sparkle" size={13} /> Replay
          </button>
          <label className="sk-range">
            <span className="mono dim">Duration</span>
            <input type="range" min={0.25} max={3} step={0.05} value={scale} onChange={(e) => setScale(Number(e.target.value))} aria-valuetext={`${ms} milliseconds`} />
            <span className="mono">{ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${ms}ms`}</span>
          </label>
          <label className="sk-toggle">
            <input type="checkbox" checked={reduce} onChange={(e) => setReduce(e.target.checked)} />
            <span>Reduced motion</span>
          </label>
        </div>
      </div>

      <div className="sk-code">
        <div className="sk-tabs" role="tablist" aria-label="Code">
          {tabs.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} className={`sk-tab${tab === t ? ' on' : ''}`} onClick={() => setTab(t)}>
              {TAB_LABEL[t]}
            </button>
          ))}
          <CopyButton text={text} label={tab === 'prompt' ? 'Copy prompt' : `Copy ${TAB_LABEL[tab]}`} />
        </div>
        <pre className="sk-pre" tabIndex={0}><code>{text}</code></pre>
      </div>
    </div>
  );
}
