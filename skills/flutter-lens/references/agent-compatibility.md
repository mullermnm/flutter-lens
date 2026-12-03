# Agent compatibility

The skill uses the open Agent Skills format and a portable Node CLI. It needs a local Flutter SDK, Node 20+ for the bundled runtime, a shell authorized to execute trusted project code, and an image-reading capability for visual review. The current upstream skills installer requires Node 22.20+; verify its requirements before installation.

## Install in one project

Use the exact public release command in the [repository quick start](https://github.com/mullermnm/flutter-lens#quick-start). Run it from the project root and select one host with `-a codex`, `-a claude-code`, `-a cursor` or `-a antigravity`. Add `-g` only if you want the skill across projects. Reload or restart the host afterward. See [upstream agent paths](https://github.com/vercel-labs/skills/blob/main/docs/agents.md). Antigravity CLI uses a separate `antigravity-cli` identifier. Claude Code is a coding host, not the Claude web chat.

## Make verification required in your project

Append the rule in [project-rule.md](project-rule.md) to your project's existing AGENTS.md or the equivalent instructions supported by your host (for example CLAUDE.md, a Cursor always-applied project rule, or Antigravity project rules). Do not overwrite existing instructions. This is opt-in, scoped to Flutter UI tasks, and respects all tool permissions. Skill selection alone cannot guarantee invocation in every host.

## Fallback for agents without native skill support

Give the agent the project rule and the installed skill path, or use the pinned CLI tarball in the [repository quick start](https://github.com/mullermnm/flutter-lens#prefer-a-terminal).

Run the bundled render command in a trusted project; inspect the returned PNG with the host's image tool. If no visual tool exists, do not label the visual review complete. For MCP clients, the same tool is available as a local stdio server; use the documented workspace trust configuration. No account authentication is needed for the GitHub release.

## Compatibility evidence

The CI install matrix verifies actual skill installation paths and the installed CLI, separately from live model behavior. Codex, Claude Code, Cursor and Antigravity are targets; actual automatic skill selection and image interpretation in their real sessions require separate tests. The skill cannot force unrelated agents to load it, run without permission, or inspect pixels without image capabilities.

For real client behavior tests, use the [acceptance suite](https://github.com/mullermnm/flutter-lens/blob/main/docs/AGENT-ACCEPTANCE.md). A pass requires actual PNG inspection and truthful completion reporting, not a generated screenshot filename alone.
