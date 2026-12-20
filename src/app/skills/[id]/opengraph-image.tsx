import { OG_CONTENT_TYPE, OG_SIZE, articleOg } from '@/lib/og';
import { CATEGORY_LABELS, getSnippet, getSnippets } from '@/lib/skills';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'A UI animation from the uxe.fyi motion skills catalog';

export function generateStaticParams() {
  return getSnippets().map((s) => ({ id: s.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const s = getSnippet((await params).id);
  if (!s) return new Response('Not found', { status: 404 });
  return articleOg({
    eyebrow: `skills · ${CATEGORY_LABELS[s.category].toLowerCase()}`,
    title: s.name,
    description: s.summary,
    footer: `${s.duration} · ${s.badges.compositorOnly ? 'GPU-friendly' : 'lightweight'} · reduced-motion safe · free code`,
  });
}
