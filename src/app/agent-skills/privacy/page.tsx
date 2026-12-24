import Link from 'next/link';
import { SITE_URL } from '@/lib/site';
import { repo } from '../directory';
import css from './privacy.module.css';

export const metadata = {
  title: 'UXE Skills privacy policy · uxe.fyi',
  description: 'What the eight UXE plugins read, what stays on your machine and what the Agent Skills website logs.',
  alternates: { canonical: SITE_URL + '/agent-skills/privacy' },
};

export default function Privacy() {
  return (
    <article className={css.policy}>
      <Link href="/agent-skills">← Agent Skills</Link>
      <h1 className="display">UXE Skills privacy policy</h1>
      <p className="mono">Updated <time dateTime="2026-12-24">24 December 2026</time></p>
      <p>Sidhanshu Monga maintains the eight UXE Skills plugins and the Agent Skills pages on uxe.fyi.
        The plugins have no telemetry or UXE backend for your prompts, project files or audit reports.
        You can use them without a UXE account.</p>
      <h2>What runs when you install a plugin?</h2>
      <p>Installation downloads files through your chosen host. Your coding assistant can use plugin instructions and
        tool output in its context. Its permissions, cloud processing and retention settings apply independently.
        The plugins do not sell personal information or use it for advertising.</p>
      <dl>
        <dt id="ui-haptics">ui-haptics</dt>
        <dd>Written guidance only. It has no scripts, hooks, connectors or storage. It does not record audio,
          access your microphone or send your device data to UXE.</dd>
        <dt>ui-copy, ui-states and ui-optimistic</dt>
        <dd>When invoked, local scanners read the files or folders you select and print findings.
          Results may include paths and excerpts from your code.</dd>
        <dt>ui-forms, ui-a11y and ui-motion</dt>
        <dd>Local linters read the files you choose. In Claude Code, enabled after-edit hooks can also
          inspect the file your agent just edited. The linters report findings without rewriting the file.</dd>
        <dt>ui-feel and ui-motion browser checks</dt>
        <dd>Chrome opens the URL or file you supply in a temporary profile. The page can make network requests
          to its own servers and third parties, exposing your IP address and request details to them.
          A test action can change page state. Only test pages you trust. Reports may contain visible page text.
          URL credentials, queries and fragments are hidden in the reported target by default.
          Avoid the <code>--show-url</code> option on sensitive links.</dd>
      </dl>
      <h2>What stays on your machine?</h2>
      <p>Browser checks attempt to delete temporary files on exit. An interruption can leave them behind.
        Your terminal history, saved reports, generated code and assistant transcripts can persist until you delete
        them or your tools expire them. UXE does not keep a copy. Disable hooks or uninstall the plugin to stop future runs.</p>
      <h2>Visiting the Agent Skills website</h2>
      <p>Opening a website link is separate from using a plugin. On the Agent Skills landing page we measure visits,
        repository and source clicks, and successful copies of install commands to understand which listings people use.
        A copy does not confirm installation.</p>
      <p>Our event log contains a channel, event type, a recognized source label from the campaign tag or referring site,
        and a plugin ID where relevant. The event code sends no clipboard text, full referring URL, cookies or persistent identifier.
        It skips these events when your browser signals Global Privacy Control or Do Not Track.</p>
      <p>Vercel hosts these pages and processes standard request data, which can include IP addresses, URLs and browser details.
        Events are written to runtime logs and expire under the hosting plan’s log retention settings.
        The site also uses local storage for preferences and contacts GitHub for repository information.
        Clearing site data removes local preferences. External sites apply their own privacy policies.</p>
      <h2>Questions or requests</h2>
      <p>For privacy, access, correction or deletion requests, email <a href="mailto:sidhanshumonga28@gmail.com">sidhanshumonga28@gmail.com</a>.
        Please omit secrets and private project files. We may be unable to identify an individual event.
        For data held by your assistant, contact its provider.</p>
      <p><a href={repo + '/blob/main/SECURITY.md'}>Plugin permissions and security reporting ↗</a></p>
    </article>
  );
}
