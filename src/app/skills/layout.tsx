import type { Metadata } from 'next';
import { sectionMetadata } from '@/lib/sections';
import './skills.css';

export const metadata: Metadata = sectionMetadata('skills');

export default function SkillsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
