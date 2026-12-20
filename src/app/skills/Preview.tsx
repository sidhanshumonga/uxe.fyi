'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { PreviewSnippet } from '@/lib/skills-types';
import { buildSrcdoc } from '@/lib/skills-preview';

interface PreviewProps {
  snippet: PreviewSnippet;
  title: string;
  /** Emulate prefers-reduced-motion inside the frame. */
  reduce?: boolean;
  /** Override --ux-dur in ms (null = snippet default). */
  durationMs?: number | null;
  /** Bump to replay. */
  playKey?: number;
  /** Tiles mount lazily and replay one-shot animations on hover; the detail page mounts eagerly. */
  lazy?: boolean;
  className?: string;
}

// One sandboxed iframe per snippet. Tiles only create their iframe near the
// viewport and drop it again far outside it, so off-screen loops cost nothing.
export function Preview({ snippet, title, reduce = false, durationMs = null, playKey = 0, lazy = true, className }: PreviewProps) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(!lazy);
  const [ready, setReady] = useState(false);
  // srcdoc is built once per snippet; settings travel as messages, so they never reload the frame.
  const srcdoc = useMemo(() => buildSrcdoc(snippet), [snippet]);

  useEffect(() => {
    if (!lazy || !box.current) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '300px 0px' });
    io.observe(box.current);
    return () => io.disconnect();
  }, [lazy]);

  useEffect(() => { if (!near) setReady(false); }, [near]);

  const post = (msg: object) => frame.current?.contentWindow?.postMessage(msg, '*');

  useEffect(() => { if (ready) post({ type: 'ux-reduce', on: reduce }); }, [reduce]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ready) post({ type: 'ux-dur', ms: durationMs }); }, [durationMs]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ready && playKey) post({ type: 'ux-play' }); }, [playKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // One-shot animations replay when the pointer or keyboard focus arrives; loops just keep running.
  const replay = snippet.trigger === 'loop' ? undefined : () => post({ type: 'ux-play' });

  return (
    <div ref={box} className={`sk-preview ${className ?? ''}`} onPointerEnter={replay} onFocus={replay}>
      {near && (
        <iframe
          ref={frame}
          title={`${title}: live preview`}
          srcDoc={srcdoc}
          sandbox="allow-scripts"
          loading="lazy"
          tabIndex={-1}
          onLoad={() => {
            setReady(true);
            // Settings may have changed before the frame existed.
            if (durationMs) post({ type: 'ux-dur', ms: durationMs });
            if (reduce) post({ type: 'ux-reduce', on: true });
          }}
        />
      )}
    </div>
  );
}
