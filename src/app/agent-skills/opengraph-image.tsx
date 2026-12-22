import { OG_CONTENT_TYPE, OG_SIZE, sectionOg } from '@/lib/og';
import { SECTIONS } from '@/lib/sections';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = SECTIONS.agentSkills.ogTitle;

export default function Image() {
  return sectionOg({ eyebrow: 'agent skills', headline: SECTIONS.agentSkills.headline, footer: 'Eight open-source plugins for coding agents' });
}
