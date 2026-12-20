import { z } from 'zod';
import { CATEGORY_LABELS, type Category } from './skills-types';

// Schema for the vendored motion catalog. Kept free of path aliases and JSON
// imports so scripts/sync-skills-catalog.ts can use it directly.


const Snippet = z.object({
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  name: z.string(),
  category: z.enum(Object.keys(CATEGORY_LABELS) as [Category, ...Category[]]),
  summary: z.string(),
  useWhen: z.string(),
  avoidWhen: z.string(),
  trigger: z.enum(['on-event', 'on-mount', 'in-view', 'loop']),
  duration: z.string(),
  easing: z.string(),
  tags: z.array(z.string()),
  usage: z.string().optional(),
  credit: z.array(z.object({ project: z.string(), url: z.string().url().optional() })).min(1),
  author: z.string(),
  added: z.string(),
  properties: z.array(z.string()),
  badges: z.object({ compositorOnly: z.boolean(), reducedMotion: z.boolean(), zeroJs: z.boolean() }),
  bytes: z.number(),
  code: z.object({ html: z.string(), css: z.string(), js: z.string().optional(), swift: z.string().optional() }),
});
export type Snippet = z.infer<typeof Snippet>;

export const Catalog = z.object({ version: z.literal(1), count: z.number(), snippets: z.array(Snippet) });
