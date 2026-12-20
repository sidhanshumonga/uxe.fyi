// Client-safe constants and types for /skills. No zod and no catalog import here,
// so client components stay tiny. The data itself is only read on the server (lib/skills.ts).

export const CATEGORY_LABELS = {
  feedback: 'Feedback',
  loading: 'Loading',
  entrance: 'Entrances',
  playful: 'Playful',
  surface: 'Surfaces',
  ambient: 'Ambient',
} as const;
export type Category = keyof typeof CATEGORY_LABELS;

export type Trigger = 'on-event' | 'on-mount' | 'in-view' | 'loop';

export interface SnippetCode {
  html: string;
  css: string;
  js?: string;
  swift?: string;
}

/** What the sandboxed preview iframe needs, and nothing more. */
export interface PreviewSnippet {
  id: string;
  trigger: Trigger;
  code: Pick<SnippetCode, 'html' | 'css' | 'js'>;
}

/** The catalog keeps growing, so public copy shows a rounded count: 110 → "100+", 1234 → "1200+". */
export const roundedCount = (n: number): string =>
  n >= 100 ? `${Math.floor(n / 100) * 100}+` : `${Math.floor(n / 10) * 10}+`;
