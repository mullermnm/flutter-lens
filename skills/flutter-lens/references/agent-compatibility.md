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

Omit `-g` for a project-scoped install. Reload/restart the host. For an immutable release use `mullermnm/flutter-lens@v0.1.0-alpha.6` (older skill instructions). For the latest instructions install from the repository default branch. See [upstream agent paths](https://github.com/vercel-labs/skills/blob/main/docs/agents.md). Antigravity CLI uses a separate `antigravity-cli` identifier. Claude Code is a coding host, not the Claude web chat.

## Make verification required in your project

Append the rule in [project-rule.md](project-rule.md) to your project's existing AGENTS.md or the equivalent instructions supported by your host (for example CLAUDE.md, a Cursor always-applied project rule, or Antigravity project rules). Do not overwrite existing instructions. This is opt-in, scoped to Flutter UI tasks, and respects all tool permissions. Skill selection alone cannot guarantee invocation in every host.

## Fallback for agents without native skill support

Give the agent the project rule and the path to the installed skill, or install the immutable CLI using the public release tarball:

```sh
npx --yes --package=https://github.com/mullermnm/flutter-lens/releases/download/v0.1.0-alpha.6/flutter-lens-dev-0.1.0-alpha.6.tgz flutter-lens doctor
```

Run the bundled render command in a trusted project; inspect the returned PNG with the host's image tool. If no visual tool exists, do not label the visual review complete. For MCP clients, the same tool is available as a local stdio server; use the documented workspace trust configuration. No account authentication is needed for the GitHub release.

## Compatibility evidence

The CI install matrix verifies actual skill installation paths and the installed CLI, separately from live model behavior. Codex, Claude Code, Cursor and Antigravity are targets; actual automatic skill selection and image interpretation in their real sessions require separate tests. The skill cannot force unrelated agents to load it, run without permission, or inspect pixels without image capabilities.

For real client behavior tests, use the [acceptance suite](https://github.com/mullermnm/flutter-lens/blob/main/docs/AGENT-ACCEPTANCE.md). A pass requires actual PNG inspection and truthful completion reporting, not a generated screenshot filename alone.
