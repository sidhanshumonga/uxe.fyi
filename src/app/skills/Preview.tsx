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
  // srcdoc is built once per snippet; settings travel as messages, so they never reload the frame.
  const srcdoc = useMemo(() => buildSrcdoc(snippet), [snippet]);

  useEffect(() => {
    if (!lazy || !box.current) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '300px 0px' });
    io.observe(box.current);
    return () => io.disconnect();
  }, [lazy]);

  // A server-rendered iframe can finish loading before hydration attaches onLoad.
  // Send changes immediately, and use onLoad below for frames still loading.
  const post = (msg: object) => frame.current?.contentWindow?.postMessage(msg, '*');

  useEffect(() => { post({ type: 'ux-reduce', on: reduce }); }, [reduce]);
  useEffect(() => { post({ type: 'ux-dur', ms: durationMs }); }, [durationMs]);
  useEffect(() => { if (playKey) post({ type: 'ux-play' }); }, [playKey]);

  // Only gallery tiles auto-replay. Preserve focus and user input on detail pages.
  const replay = !lazy || snippet.trigger === 'loop' ? undefined : () => post({ type: 'ux-play' });

  return (
    <div ref={box} className={`sk-preview ${className ?? ''}`} onPointerEnter={replay} onFocus={replay}>
      {near && (
        <iframe
          ref={frame}
          title={`${title}: live preview`}
          srcDoc={srcdoc}
          sandbox="allow-scripts"
          loading="lazy"
          tabIndex={lazy ? -1 : undefined}
          onLoad={() => {
            // Settings may have changed before the frame existed.
            if (durationMs) post({ type: 'ux-dur', ms: durationMs });
            if (reduce) post({ type: 'ux-reduce', on: true });
          }}
        />
      )}
    </div>
  );
}
