# Discoverability and launch

## Current public distribution

- [GitHub repository](https://github.com/mullermnm/flutter-lens) and real [demo](assets/demo/demo.gif).
- [Verified Alpha 7 GitHub release](https://github.com/mullermnm/flutter-lens/releases/tag/v0.1.0-alpha.7), twelve verification jobs passed.
- [npm package](https://www.npmjs.com/package/flutter-lens-dev): Alpha 6 published; Alpha 7 npm/MCP authorization blocked.
- Official MCP namespace io.github.mullermnm/flutter-lens: Alpha 6 registry publication succeeded.
- skills.sh catalog: installer-compatible skill; public catalog entry not independently verified. Per [Vercel's guide](https://vercel.com/kb/guide/agent-skills-creating-installing-and-sharing-reusable-agent-context), real installs drive discovery. No artificial installs or telemetry manipulation.

## Audience and messaging

Lead with the job, not the technology: help Flutter coding agents inspect actual widgets and fix visual problems before launching a device. Demonstrate the real before/after example. Explain Flutter SDK and Node prerequisites, and the limitations of widget tests. Avoid speed claims, universal compatibility and invented customer stories.

## Channel actions

| Channel | Next publication action | Status |
| --- | --- | --- |
| GitHub | README/demo, issue forms, searchable guides, tags | Repository assets public |
| skills.sh | Genuine user installs and repo customization | Config added; listing unverified |
| npm/MCP | Resolve trusted publishing and integrity check | Alpha 7 blocked; Alpha 6 available |
| r/FlutterDev | Read current rules and ask moderators if needed; technical walkthrough, affiliation disclosed | Draft only |
| r/ClaudeCode | Weekly showcase thread per current guidance | Draft only |
| r/codex, Cursor, Antigravity | Check current community rules; use approved showcase channels only | Not posted |
| LinkedIn | Personal project update with real demo | Draft only; requires connected authorized account |
| Show HN | Maintainer writes own submission and comments; working tool and source available | Not posted; HN prohibits AI-generated and AI-edited text |
| Curated lists | Check actual inclusion rules and relevance; submit only when eligible | Not submitted |
| GitHub Pages | Deployment requires enabling Pages; no live site currently | Not enabled |

Do not post advertisements on external issue trackers. No cross-post automation, fake votes, fake installs, unsolicited messages or engagement incentives. Use [HN guidelines](https://news.ycombinator.com/newsguidelines.html), [Show HN](https://news.ycombinator.com/showhn.html), [FlutterDev rules](https://www.reddit.com/r/FlutterDev/about/rules/), [ClaudeCode rules](https://www.reddit.com/r/ClaudeCode/about/rules/) and [Codex rules](https://www.reddit.com/r/codex/about/rules/).

## Technical launch draft (where permitted)

Title: Flutter Lens — headless screenshot feedback for AI-assisted Flutter development

I maintain Flutter Lens, an MIT-licensed skill and CLI that renders Flutter widgets to actual PNGs without launching an emulator or browser. I built it to give coding agents visual evidence while changing UI, instead of relying on source-code guesses.

The demo renders a deliberately clipped label, detects the truncation, changes the layout and renders again. The actual diagnostic disappears; the screenshots are included in the repository. Alpha 7 also supports bounded interactions, element geometry, viewports, text scaling and reference comparison.

Install: `npx skills add mullermnm/flutter-lens@v0.1.0-alpha.7 --skill flutter-lens --agent '*' -g -y`

Source and demo: https://github.com/mullermnm/flutter-lens

CI verifies Flutter rendering on Linux, Windows and macOS and installation/rendering for four agent targets. This is an alpha: real autonomous agent selection and device parity aren't yet verified, and complex provider/plugin setups may need fixtures. I'd appreciate feedback from people using Flutter with agents, especially real-project render failures and whether this reduces manual UI checks.

## Measure genuine adoption

Weekly: public stars/forks, genuine independent issue reports, installed-to-rendered-to-inspected-to-corrected funnel based on opt-in feedback, repeat usage, top blockers. Separate counts from rates; no conversion percentages without denominators. GitHub traffic requires authorized insights access. npm downloads may include CI; skills.sh install counts are not active users. No paid advertising unless explicitly approved.
