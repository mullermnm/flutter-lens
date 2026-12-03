# Technical community launch — December 3, 2026

## New qualitative demand signals

- [Flutter Preview Widget on AntiGravity](https://www.reddit.com/r/FlutterDev/comments/1t9usku/flutter_preview_widget_on_antigravity/) (May 11, 2026): a developer specifically requests preview support in AI-powered IDEs, while a reply prefers hot reload. Treat isolated preview as a complement to full-app development, not a replacement.
- [Open-source Flutter widget generator discussion](https://www.reddit.com/r/FlutterDev/comments/1on33mt) (November 3, 2025): discussion raises visual quality, spacing and typography challenges with AI-generated UI. This is qualitative evidence, not a measured comparison of agent products.
- [Flutter widget library discussion](https://www.reddit.com/r/FlutterDev/comments/1n7cpwd) (September 3, 2025): commenters value real previews, source links and no forced registration. Keep Flutter Lens local, open and demonstrable without a product account.

## Release evidence

Alpha 8 is publicly available at https://github.com/mullermnm/flutter-lens/releases/tag/v0.1.0-alpha.8. Use the exact verified GitHub release; npm and MCP publication of newer versions remain unconfirmed.

Alpha 9 candidate PR #31, Linux run [47197705097](https://github.com/mullermnm/flutter-lens/actions/runs/47197705097), actual-rendered-screens artifact 15769069558: three identical-input StatePage renders produced identical SHA-256 PNGs. Measured 9044, 2544, and 2596 ms after dependency resolution (Flutter 3.50.1, Node 22.23.5, Linux x64). This is one synthetic fixture, not a guarantee or proof of cache acceleration. Alpha 9 is not advertised as released until all gates pass.

## Proposed Reddit launch (not posted)

Title: I built an open-source skill that lets coding agents inspect actual Flutter UI without an emulator

Body:

I maintain Flutter Lens, a local MIT-licensed tool for a problem I run into with AI coding agents: the agent writes Flutter UI but can't necessarily see what it built.

Instead of launching an emulator, Lens runs an isolated Flutter widget test and saves the actual PNG. The agent can inspect the image, identify layout issues, make changes, and render again. Alpha 8 also supports bounded interactions, multiple viewport/theme conditions, screenshot comparison, explicit app-state fixtures, and animation snapshots.

The README includes a real before/after demo where a truncated label was detected and fixed.

Install:
```sh
npx skills add mullermnm/flutter-lens@v0.1.0-alpha.8 --skill flutter-lens --agent '*' -g -y
```

GitHub: https://github.com/mullermnm/flutter-lens

This is an alpha; it needs Flutter installed locally and complex dependencies may need explicit fixtures. It complements real-device tests. CI verifies the installer and actual renders on supported hosts, not autonomous agent behavior.

If you use Claude Code, Codex, Cursor, or Antigravity with Flutter, which screen is hardest for your agent to inspect? I'm interested in actual blockers and reproducible issues.

## Short professional network launch (not posted)

I built Flutter Lens, an open-source skill and MCP tool that gives AI coding agents visual evidence of actual Flutter widgets without launching an emulator.

The verified Alpha 8 GitHub release supports headless PNGs, interaction previews, viewport checks, screenshot comparison, app-state fixtures and animation sampling. See the real before/after demo and install instructions:
https://github.com/mullermnm/flutter-lens

I'd welcome feedback from Flutter teams using coding agents, particularly on difficult provider and routing setups.

## Publication boundaries

Post only with authorized account access and after checking the chosen community's current rules. Use a showcase thread if required; the public rules pages did not expose their full rules text to the research tool. No unsolicited promotional comments on older discussions, fake engagement, or cross-post flooding. Metricool brand 8554828 reports no social network connected. Direct Reddit publishing connector unavailable. No post was sent. Skills.sh catalog entry could not be independently verified; Glama submission is owner-led.

## Zero-budget distribution update

No paid scheduler or ads. Use native site accounts and GitHub Issues/Insights to track qualified installs and feedback. Prioritize FlutterDev, Codex, Claude Code weekly showcase, official Flutter community (https://flutter.dev/community), skills.sh and technical articles. Claude Code moderator guidance: https://www.reddit.com/r/ClaudeCode/comments/1vdcl09/small_rclaudecode_cleanup_new_flairs_rules_filters/. Verify current rules before posting; do not assume a past showcase is still open.

Skills.sh discovery is driven by genuine CLI installation telemetry (https://skills.sh/docs/faq). Do not manufacture installs. Product Hunt offers free launches from personal accounts; no vote solicitation (https://help.producthunt.com/en/articles/17734646-8-launch-faq-and-myths). Show HN is suitable for a working tool, but its rules prohibit AI-generated or AI-edited text; the maintainer must write and submit original text personally (https://news.ycombinator.com/showhn.html and https://news.ycombinator.com/newsguidelines.html).

Record post URL, channel, date, relevant comments, verified installs where available, reproducible issues and subsequent fixes. Missing metrics are unknown, not zero. Do not automate community posts or replies. Use only the verified release and actual demo; no claims of measured adoption before the benchmark is run.
