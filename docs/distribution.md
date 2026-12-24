# UXE.fyi distribution

## Proposed GitHub About

An open-source UX engineering handbook with learning paths, interactive UI breakdowns, 100+ motion demos and eight plugins for coding agents.

- Homepage [www.uxe.fyi](https://www.uxe.fyi)
- Topics `ux-engineering`, `design-engineering`, `frontend`, `accessibility`, `interaction-design`, `micro-interactions`, `css-animations`, `agent-skills`, `claude-code`, `nextjs`, `typescript`
- Upload the [1200 × 630 site card](../src/app/opengraph-image.png) as the GitHub social preview. The Agent Skills page has its own preview.
- [Plugin listing copy and demo assets](https://github.com/sidhanshumonga/uxe-skills/blob/main/docs/distribution.md) accompany the skills distribution release.

## Referral measurement

Use [the tagged Agensi link](https://www.uxe.fyi/agent-skills?utm_source=agensi) and replace the source for each placement. The [source list](../src/app/agent-skills/referral.ts) defines allowed values. A recognized tag takes precedence over the browser referrer. Attribution lasts for the landing page only.

Filter production runtime logs for `"channel":"agent-skills"` on POST /api/distribution. Group by source and event over the same time window. Exclude previews and your own testing.

| Event | Meaning |
| --- | --- |
| visit | Directory mounted |
| repository | Hero GitHub link clicked |
| source | Plugin source link clicked |
| copy-plugin | Claude plugin command copied |
| copy-skill | Standalone skill command copied |

Divide total copies by visits to compare placements. Repeated actions can push this above one. These are directional counts, not unique people or completed installs. Check the directory's install reporting independently. Log retention depends on hosting configuration. Events can be blocked, replayed or spoofed.

The client honors Do Not Track and Global Privacy Control. No cookies, storage, raw URLs, commands or identifiers are added to event data. The host may retain standard request logs. The endpoint checks same-origin browser metadata and validates all logged fields. A blocked request never prevents copying or navigation.
