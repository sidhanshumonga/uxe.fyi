# Security policy

uxe.fyi is a mostly static site: content is built from this repository at deploy time, it has no user accounts, and it stores no personal data. The main things that could go wrong are cross-site scripting through contributed content, a vulnerable dependency, or a misconfiguration in how the site is built and served.

## Supported versions

Only the latest version on the `main` branch (what's live at [www.uxe.fyi](https://www.uxe.fyi)) receives fixes.

## Reporting a vulnerability

**Please don't open a public issue for security problems.** Email the maintainer at [sidhanshumonga28@gmail.com](mailto:sidhanshumonga28@gmail.com) with:

- what you found and where (a URL, file or dependency)
- steps to reproduce, or a proof of concept
- what an attacker could do with it

You'll get an acknowledgement within 72 hours and an update on the fix within 7 days. Once it's fixed, you'll be credited in the commit and release notes unless you'd rather stay anonymous.

## Contributed content and trust boundaries

Contributions run with different levels of trust, and each is guarded differently:

| What | How it runs | Guard |
|---|---|---|
| MDX lessons, essays and write-ups | Rendered at build time | JavaScript expressions are blocked (see `src/components/Mdx.tsx`) |
| Motion snippets on /skills (vendored from uxe-skills) | Inside `<iframe sandbox="allow-scripts">` with an opaque origin | No access to the site, its cookies or storage; a per-frame Content-Security-Policy (`src/lib/skills-preview.ts`) blocks all network requests and external resources |
| Breakdown demos (`content/breakdowns/*/Demo.tsx`) | Imported into the app as React components | Full site privileges, so they are reviewed as code changes by a code owner (`.github/CODEOWNERS`) before merge |

The motion catalog is vendored, not fetched at build time: `npm run skills:sync` copies it into `src/data/skills-catalog.json`, validates it against a schema, and records the exact uxe-skills commit in `src/data/skills-catalog.source.json`. Every catalog change arrives through a reviewed pull request.

The site sends baseline security headers (`next.config.ts`): `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, and a Content-Security-Policy in report-only mode while it is tested. HTTPS and HSTS are handled by the host.

If you find a way around any of these guards, that counts as a vulnerability — please report it as above.

## Automated checks

The Security workflow scans the checked-out files and reachable Git history with Gitleaks on pull requests, pushes to main and Mondays. It redacts matches in logs. If a real credential is flagged, revoke or rotate it before removing it from the repository. Review any false positive before adding a narrowly scoped exception.

The npm audit includes development dependencies from the lockfile. High and critical advisories fail the check.

## Testing CSP enforcement

The site defaults to report-only mode. Set `UXE_ENFORCE_CSP=1` during both build and start on a preview to test enforcement. Check the theme toggle, gallery previews, demos and GitHub images for browser policy violations before enabling it in production. Unset the variable and rebuild to restore report-only mode. CI tests the headers returned by the production build. HSTS is set by the host.
