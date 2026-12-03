# Agent compatibility

The skill uses the open Agent Skills format and a portable Node CLI. It needs a local Flutter SDK, Node 20+ for the bundled runtime, a shell authorized to execute trusted project code, and an image-reading capability for visual review. The current upstream skills installer requires Node 22.20+; verify its requirements before installation.

## Install everywhere

```sh
npx skills add mullermnm/flutter-lens --skill flutter-lens --agent '*' -g -y
```

The wildcard targets all agents recognized by the installer, not every possible AI product. For the four primary clients only:

```sh
npx skills add mullermnm/flutter-lens --skill flutter-lens -a claude-code -a codex -a cursor -a antigravity -g -y
```

Omit `-g` for a project-scoped install and reload the host. To install a verified release, use the tagged install command in the [Flutter Lens quick start](https://github.com/mullermnm/flutter-lens#quick-start). Antigravity CLI uses the separate `antigravity-cli` identifier. [Upstream agent paths](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)

## Make verification required in your project

Append the rule in [project-rule.md](project-rule.md) to your project's existing AGENTS.md or the equivalent instructions supported by your host (for example CLAUDE.md, a Cursor always-applied project rule, or Antigravity project rules). Do not overwrite existing instructions. This is opt-in, scoped to Flutter UI tasks, and respects all tool permissions. Skill selection alone cannot guarantee invocation in every host.

## Fallback for agents without native skill support

Give the agent the project rule and the path to the installed skill, or use the pinned CLI command from the [usage guide](https://github.com/mullermnm/flutter-lens/blob/main/docs/USAGE.md).

Run the bundled render command in a trusted project and inspect the returned PNG with the host's image tool. For MCP clients, follow the [local stdio setup guide](https://github.com/mullermnm/flutter-lens/blob/main/docs/MCP.md).

## Compatibility evidence

The CI install matrix verifies actual skill installation paths and the installed CLI, separately from live model behavior. Codex, Claude Code, Cursor and Antigravity are targets; actual automatic skill selection and image interpretation in their real sessions require separate tests. The skill cannot force unrelated agents to load it, run without permission, or inspect pixels without image capabilities.

For real client behavior tests, use the [acceptance suite](https://github.com/mullermnm/flutter-lens/blob/main/docs/AGENT-ACCEPTANCE.md). A pass requires actual PNG inspection and truthful completion reporting, not a generated screenshot filename alone.
