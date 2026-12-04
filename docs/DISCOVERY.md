# Discoverability: where developers and agents find Flutter Lens

The priority is reaching developers already looking for Flutter preview tooling. The latest channel checks are below.

| Channel | What makes discovery possible | Status |
| --- | --- | --- |
| GitHub repository search | Clear description, relevant topics, real use cases in README | README live; description and topics verified in the launch tracker |
| skills.sh | Agent Skills-compatible structure and real user installs | Config committed; catalog visibility not confirmed |
| Official MCP Registry | Namespace, verified package and valid server.json | Alpha 6 in npm and MCP Registry; Alpha 13 verified on GitHub |
| Glama MCP servers | Submit the GitHub repository, claim with GitHub login | Maintainer metadata added; claim and public listing unverified |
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
- [Official MCP Registry](https://registry.modelcontextprotocol.io): see PUBLISHING.md for release and trusted-publisher status.
- [Cursor Marketplace](https://cursor.com/marketplace): prepare and test a host-specific plugin, then submit.
- [OpenAI plugin packaging](https://developers.openai.com/plugins): confirm local execution support and directory guidelines before packaging.
- [Awesome Agent Skills requirements](https://github.com/VoltAgent/awesome-agent-skills/blob/main/CONTRIBUTING.md): real community usage required.

No automatic fake installs, votes, generated testimonials, bulk unsolicited submissions, or issue advertising. No private user data collection. Do not advertise a directory acceptance until verified. Reddit API access requires explicit approval under the [Responsible Builder Policy](https://support.reddithelp.com/hc/en-us/articles/42728983564564-Responsible-Builder-Policy). Public issue/discussion research and voluntary manual announcements are enough for the initial launch.

## December 4, 2026 — free submission and account checks

The official MCP Registry entry for `io.github.mullermnm/flutter-lens` serves Alpha 6. A directory that imports that registry may already have a listing even when search engines return no result. Search in the directory by repository URL and MCP name before any submission.

| Directory | Free route and transport | Flutter Lens status and next step |
| --- | --- | --- |
| [Glama](https://glama.ai/mcp/faq) | Its open-source server form accepts a public GitHub repository. The remote connector form is separate and requires HTTPS Streamable HTTP. | Maintainer metadata is in the repo. Public listing and claim status remain unverified. Sign in to Glama, connect the owning GitHub account, search for the repository, and open the listing's Admin page to claim it if present. Add the GitHub repo once only if absent. |
| [Cursor Directory](https://cursor.directory/) | The former URL redirected to the [Grok Build Directory submission flow](https://grok-build.directory/plugins/new), which follows the Open Plugins packaging standard. | No Flutter Lens listing or eligible direct stdio submission verified. Confirm packaging requirements for this destination. The [official Cursor Marketplace](https://cursor.com/marketplace) is a separate channel. |
| [MCP Market](https://mcpmarket.com/submit) | The form distinguishes a GitHub repository from a remote endpoint. The visible listing action quotes $29. No free submit action was verified. | Listing and claim status unverified. Defer while a free action is unavailable. The contact email approved for mcpservers.org applies to that submission only. |
| [MCP.Directory](https://mcp.directory/submit) | Repository review form shows no fee and accepts GitHub metadata and optional npm package/email. It documents automatic import from the official registry. The form does not guarantee correct generated stdio setup for Flutter Lens. | First confirm whether Alpha 6 was imported. If present, follow the form's ownership-claim route and verify the install snippet. If absent, confirm an authorized submission route and submit the GitHub URL once. |
| [punkpeye/awesome-mcp-servers](https://github.com/punkpeye/awesome-mcp-servers/blob/main/CONTRIBUTING.md) | Free GitHub PR for public, locally installable servers. A live Glama listing and backlink are required. | No submission queued. Verify Glama first and check the list and pending PRs for duplicates. |
| [Awesome Agent Skills](https://github.com/VoltAgent/awesome-agent-skills/blob/main/CONTRIBUTING.md) | GitHub PR with real use and the list's contribution criteria. | Defer until independent usage supports the submission. |

### Community channels

No authorized publishing session was verified on these destinations. The smallest useful owner step is connecting the owning GitHub account to Glama for the directory claim or submission. Other account setup can wait until there is distinct material and a permitted destination.

| Channel | Suitable contribution and account step |
| --- | --- |
| [Product Hunt](https://help.producthunt.com/en/articles/17734646-8-launch-faq-and-myths) | A maker launch once the demo and support path are ready. Sign into a personal account, verify its email, and enter the maker role and required media. |
| [Hashnode](https://hashnode.com/terms) | A distinct technical walkthrough with reproducible inputs and results. Sign into a personal publication and verify current editorial and disclosure requirements before posting. |
| [Bluesky](https://bsky.social/about/support/community-guidelines) | A short demo with a direct repository link in the maintainer's own public feed. Authorize the owner account through the official app and follow restrictions on spam and artificial engagement. |
| [LinkedIn](https://www.linkedin.com/legal/professional-community-policies) | An engineering release note in the maintainer's own feed. Sign into the owner account using LinkedIn's official interface. |
| [X](https://help.x.com/en/rules-and-policies/x-automation) | A maintainer post with the verified quick-start link. Use the official account interface. X requires prior approval for AI-powered automated replies. |
| [FlutterDev Discord](https://discord.com/invite/flutterdev) | An answer to a relevant technical question only if server rules allow it. Join as the owner, read the rules and check the appropriate channel. No promotion permission was verified. |
| [Indie Hackers](https://www.indiehackers.com/products) | A developer-tool build update or a product entry after a duplicate and permissions check. Sign in through the official site and verify the current free submit flow and community rules. |
| [Hacker News](https://news.ycombinator.com/newsguidelines.html) | The owner handles any writing and submission in their own account. |
