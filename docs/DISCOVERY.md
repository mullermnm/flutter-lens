# Discoverability: where developers and agents find Flutter Lens

Priority is high-intent search, not indiscriminate social promotion. Verified December 3, 2026.

| Channel | What makes discovery possible | Status |
| --- | --- | --- |
| GitHub repository search | Clear description, relevant topics, real use cases in README | README live; metadata needs repository settings access |
| skills.sh | Agent Skills-compatible structure and real user installs | Config committed; catalog visibility not confirmed |
| Official MCP Registry | Namespace, verified package and valid server.json | Alpha 6 registered; Alpha 7 GitHub release public, npm permission error |
| Glama MCP servers | Submit the GitHub repository, claim with GitHub login | Maintainer metadata added; no submission or acceptance yet |
| Cursor Marketplace | Reviewed plugin package with skills / MCP | Candidate for future packaging; no listing |
| ChatGPT/Codex plugin directory | Reviewed plugin with compatible execution environment | Requires feasibility review of local Flutter SDK and filesystem access; no listing |
| Awesome Agent Skills | Community-adopted working skill with documentation | Defer until genuine community usage; new projects not accepted per CONTRIBUTING.md |
| Developer search and AI research | Useful documentation, concrete evidence, accessible text | FAQ, llms.txt index and demo live in repository |
| Reddit / technical forums | Useful firsthand contribution under community rules | Optional, no account access required for public research |

## Search intent

Support these natural queries with actual technical answers, not keyword stuffing:

- How can Codex or Claude Code see a Flutter screen without an emulator?
- Flutter widget screenshot from terminal, no device.
- Flutter golden screenshot fonts, text clipping, responsive previews.
- Cursor Flutter UI visual feedback skill.
- Flutter widget-test screenshot before and after design changes.

Use the [FAQ](FAQ.md), [usage guide](USAGE.md), and [actual demonstration](DEMO.md). The root llms.txt follows an optional documentation-index convention; no search engine or model is obligated to use it.

## Minimal owner settings

Repository: https://github.com/mullermnm/flutter-lens

Description: Headless Flutter UI screenshots and visual verification for AI coding agents. Agent Skill, CLI and MCP. No emulator required for supported previews.

Topics: flutter, dart, agent-skills, mcp, mcp-server, ai-agents, coding-agents, claude-code, codex, cursor, antigravity, visual-testing, screenshots, widget-testing, developer-tools, mobile-development.

The available GitHub connector cannot change repository metadata, so use the About gear on the repository or an authenticated gh CLI. Never place a token in source or chat.

## Directory submission links

- [Skills docs](https://www.skills.sh/docs): genuine installs drive catalog ranking.
- [Glama server directory](https://glama.ai/mcp/servers) and [submission FAQ](https://glama.ai/mcp/faq): Add MCP Server, provide the public GitHub repo, then sign in with GitHub for administration. Root glama.json identifies the maintainer but is not a submission.
- [Official MCP Registry](https://registry.modelcontextprotocol.io): see PUBLISHING.md for exact Alpha 7 artifact and failed run.
- [Cursor Marketplace](https://cursor.com/marketplace): prepare and test a host-specific plugin, then submit.
- [OpenAI plugin packaging](https://developers.openai.com/plugins): confirm local execution support and directory guidelines before packaging.
- [Awesome Agent Skills requirements](https://github.com/VoltAgent/awesome-agent-skills/blob/main/CONTRIBUTING.md): real community usage required.

No automatic fake installs, votes, generated testimonials, bulk unsolicited submissions, or issue advertising. No private user data collection. Do not advertise a directory acceptance until verified. Reddit API access requires explicit approval under the [Responsible Builder Policy](https://support.reddithelp.com/hc/en-us/articles/42728983564564-Responsible-Builder-Policy). Public issue/discussion research and voluntary manual announcements are enough for the initial launch.
