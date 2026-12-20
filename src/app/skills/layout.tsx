import type { Metadata } from 'next';
import { sectionMetadata } from '@/lib/sections';
import './skills.css';

export const metadata: Metadata = {
  ...sectionMetadata('skills'),
  keywords: [
    'CSS animations', 'micro-interactions', 'UI animation', 'motion design', 'Claude Code plugin', 'Claude skills',
    'Agent Skills', 'AI coding agent', 'prefers-reduced-motion', 'Tailwind animation', 'React animation', 'SwiftUI animation',
  ],
};

export default function SkillsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
