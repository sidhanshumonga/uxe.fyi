import { OG_CONTENT_TYPE, OG_SIZE, sectionOg } from '@/lib/og';
import { SECTIONS } from '@/lib/sections';
import { getSnippets } from '@/lib/skills';
import { roundedCount } from '@/lib/skills-types';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = SECTIONS.skills.ogTitle;

export default function Image() {
  return sectionOg({ eyebrow: 'skills', headline: SECTIONS.skills.headline, footer: `${roundedCount(getSnippets().length)} micro-interactions · Claude Code plugin + Agent Skill` });
}
