export const repo = 'https://github.com/sidhanshumonga/uxe-skills';
export const marketplace = 'claude plugin marketplace add sidhanshumonga/uxe-skills';
export const checker = 'node plugins/ui-feel/skills/feel-audit/scripts/feel-check.js';

export const plugins = [
  { id: 'ui-feel', skill: 'feel-audit', title: 'Interface audit', icon: 'M3 13h4l3-9 4 16 3-7h4',
    detail: 'Measure seven aspects of a page in Chrome and prioritize fixes.',
    prompt: 'Audit http://localhost:3000 on phone and desktop. Show the browser scores, then list three fixes with evidence.' },
  { id: 'ui-motion', skill: 'motion', title: 'Motion', icon: 'M2 17h3C16 17 8 6 19 6h3M16 3l5 3-5 4',
    detail: 'Choose a motion pattern, lint it and measure dropped frames.',
    prompt: 'Animate the save confirmation with a reduced-motion alternative. Check layout shift and dropped frames.' },
  { id: 'ui-states', skill: 'states', title: 'Loading & recovery', icon: 'M4 12a8 8 0 1 0 8-8M4 4v6h6',
    detail: 'Plan for slow loads, empty results, partial data and retries.',
    prompt: 'Design loading, empty and error states for the inbox. Keep the search query intact when a retry fails.' },
  { id: 'ui-forms', skill: 'forms', title: 'Forms', icon: 'M4 5h16v14H4zM8 10h8M8 14h4',
    detail: 'Check labels, autofill, mobile keyboards and error recovery.',
    prompt: 'Review the address form. Add autofill and inline errors that explain how to correct each field.' },
  { id: 'ui-a11y', skill: 'interaction-a11y', title: 'Accessibility', icon: 'M3 5V3h4m10 0h4v4m0 10v4h-4M7 21H3v-4M8 8l8 4-4 1-1 4z',
    detail: 'Review focus order, control names and keyboard behavior.',
    prompt: 'Check how the dialog opens, traps focus and returns it to the trigger when dismissed with Escape.' },
  { id: 'ui-optimistic', skill: 'optimistic', title: 'Optimistic updates', icon: 'M4 10h10a6 6 0 0 1 0 12M10 4l-6 6 6 6',
    detail: 'Show changes immediately and recover from failed writes.',
    prompt: 'Make starring an item feel instant. Roll back a rejected write without undoing a newer change.' },
  { id: 'ui-copy', skill: 'microcopy', title: 'Interface copy', icon: 'M4 7V4h16v3M12 4v16M8 20h8',
    detail: 'Give buttons specific labels and errors a useful next step.',
    prompt: 'Rewrite the failed upload message to explain the file size limit and tell the user what to do next.' },
  { id: 'ui-haptics', skill: 'haptics-sound', title: 'Haptics & sound', icon: 'M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4',
    detail: 'Pair touch and audio feedback with visible cues and user preferences.',
    prompt: 'Suggest a subtle haptic cue for a completed timer. Keep the visible completion state and respect mute settings.' },
] as const;

export function install(plugin: typeof plugins[number], claude: boolean) {
  return claude
    ? marketplace + '\nclaude plugin install ' + plugin.id + '@uxe-skills'
    : 'npx skills add sidhanshumonga/uxe-skills --skill ' + plugin.skill;
}
