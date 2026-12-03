# Alpha launch kit

Status: public GitHub Alpha 6 released; community posts prepared, not posted. The maintainer reported npm accepted Alpha 6, but public npm lookup and MCP registration remain unverified. Never claim live agent compatibility, native-device parity, measured speedups or general React Native support.

## Primary launch: r/FlutterDev

Check current rules at https://www.reddit.com/r/FlutterDev/about/rules/ and ask moderators if unclear. The open-source source code must be directly accessible. Don't repeatedly post the same project or use a brand-new account to bypass posting restrictions.

Title: I built a headless screenshot skill for Flutter coding agents — looking for real-project feedback

Body:
I maintain Flutter Lens, a free MIT-licensed tool for the missing visual-feedback loop in AI-assisted Flutter development. It uses the Flutter widget-test engine to render an actual widget to a PNG, then the agent can inspect it and iterate.

Install: `npx skills add mullermnm/flutter-lens --skill flutter-lens --agent '*' -g -y`

Source: https://github.com/mullermnm/flutter-lens
Verified release: https://github.com/mullermnm/flutter-lens/releases/tag/v0.1.0-alpha.6
Actual rendering and package checks: https://github.com/mullermnm/flutter-lens/actions/runs/47095698811

Actual Flutter rendering passed on Linux, Windows and macOS. Example screenshots and skill installation tests passed. Complex screens may require explicit fixtures for providers, native plugins or fonts. This is a public alpha; I haven't yet verified live automatic skill selection in Codex or Claude Code. I'd like to learn which app setups fail and what developers need most. Please report reproducible errors through GitHub issues.

Attach an actual Flutter PNG from the verified artifacts, not a mockup.

## Claude Code community

Follow https://www.reddit.com/r/ClaudeCode/about/rules/ and the weekly showcase guidance at https://www.reddit.com/r/ClaudeCode/comments/1vdcl09/small_rclaudecode_cleanup_new_flairs_rules_filters/. Use the weekly showcase rather than a separate promotional post.

Suggested comment: I'm maintaining Flutter Lens, an MIT headless Flutter screenshot skill designed for coding agents. CI verified the renderer and installed skill; live Claude Code automatic invocation is still an open test. If you work with Flutter, I'd appreciate reproducible feedback. Source and one-command installation: https://github.com/mullermnm/flutter-lens.

## Codex community

Check https://www.reddit.com/r/codex/about/rules/ and pinned threads. If project promotion is restricted, use the designated showcase or ask moderators first. Suggested short comment: Flutter Lens lets agents render a real Flutter widget PNG without an emulator. The alpha's renderer and installation passed automated tests; I'm looking for Codex users to verify skill discovery and screenshot inspection on real projects. https://github.com/mullermnm/flutter-lens.

## Feedback and measures

Invite opt-in reports of OS, Flutter and Node versions, installation success, elapsed render time, real screenshot review, fixture requirements and whether the tool was reused. Keep private screenshots and credentials out of public issues. No fake testimonials, votes or mass cross-posting. Record observed outcomes, not invented adoption metrics.
