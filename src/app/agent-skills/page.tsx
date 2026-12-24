import Link from 'next/link';
import { sectionMetadata } from '@/lib/sections';
import { getSnippets } from '@/lib/skills';
import { CopyButton } from '../skills/CopyButton';
import { AuditSample, Directory, RepositoryLink } from './Panels';
import { repo, checker } from './directory';
import './agent.css';

export const metadata = sectionMetadata('agentSkills');

export default function AgentSkills() {
  const commands = ['bad', 'good'].map(name => checker + ' tests/fixtures/ui-feel/' + name + '.html --json').join('\n');
  return (
    <div className="container as-page">
      <section className="as-intro">
        <div>
          <div className="as-kicker mono"><span aria-hidden="true">✳</span> uxe-skills &nbsp; / &nbsp; Open source</div>
          <h1 className="display">Agent skills for<br /><em className="serif-italic">UX engineering.</em></h1>
          <p>Give your coding agent eight plugins for the details people notice, from keyboard focus and failed saves to the timing of a button press.</p>
          <div className="as-actions"><a className="btn primary" href="#plugins">Choose a plugin ↓</a><RepositoryLink /></div>
          <Link className="as-link" href="/skills">Explore {getSnippets().length} live motion examples →</Link>
        </div>
        <AuditSample />
      </section>
      <section id="plugins">
        <div className="as-kicker mono">01 / Plugin directory</div>
        <h2 className="display">What are you working on?</h2>
        <p>Select a plugin for its install command and a prompt you can try.</p>
        <Directory />
      </section>
      <section id="method">
        <div className="as-kicker mono">02 / Browser audit</div>
        <h2 className="display">How the score works</h2>
        <div className="as-method">
          <div>
            <p>Each of seven dimensions earns 1 point for a pass, ½ for a warning or 0 for a failure. The worst finding in each dimension counts once. Divide by the number measured, exclude skipped dimensions and round to the nearest percent.</p>
            <p>In the first example, two passes and two warnings earn 3 of 7 points. Restoring focus rings, naming the icon button, enlarging targets, fixing layout and respecting reduced motion bring the second example to 7 of 7.</p>
            <p>These are two small test pages. A perfect score still leaves manual checks for clarity, recovery and accessibility.</p>
            <a className="as-link" href={repo + '/blob/main/plugins/ui-feel/skills/feel-audit/references/scoring.md'}>Read the thresholds and limitations ↗</a>
          </div>
          <div>
            <h3>Reproduce the example</h3>
            <p>Run each command separately in a clone of <a href={repo}>uxe-skills</a> with Node 22+ and Chrome. The first page intentionally fails and exits with code 1.</p>
            <div className="as-code"><code>{commands}</code><CopyButton text={commands} label="Copy commands" className="btn ghost" /></div>
            <p>ui-feel/1 · 390 × 844 · 4× CPU slowdown during load · up to 40 Tab presses. Three runs per page returned 43 and 100 respectively. Timings can vary.</p>
          </div>
        </div>
      </section>
      <section className="as-trust">
        <h2 className="display">What runs locally?</h2>
        <p>In Claude Code, motion, forms and accessibility plugins can lint files after edits. Browser checks open the page you specify in Chrome, including its network requests. Review the scripts before installing. <Link href="/agent-skills/privacy">Read the privacy policy</Link>.</p>
        <a className="as-link" href={repo + '/blob/main/SECURITY.md'}>Review permissions by plugin ↗</a>
      </section>
    </div>
  );
}
