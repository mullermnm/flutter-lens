# Connect a local MCP client

Flutter Lens runs as a local stdio MCP process. Use a machine with Node.js 20+, `npx`, and the Flutter SDK on PATH. Point the server at a Flutter package that contains `pubspec.yaml` and `lib/`. For a Dart Pub workspace, use the Flutter member directory and run `flutter pub get` before rendering.

## Codex or Claude Code

```sh
codex mcp add flutter-lens -- npx --yes --package=https://github.com/mullermnm/flutter-lens/releases/download/v0.1.0-alpha.15/flutter-lens-dev-0.1.0-alpha.15.tgz flutter-lens-mcp --root "/absolute/path/to/flutter-project"
```

Run `codex mcp get flutter-lens` to inspect the configuration, then open a Codex session and confirm the server appears. In Claude Code, replace `codex` with `claude` in the registration command and run `/mcp` inside a session.

If Codex times out on the first package download or a cold widget test, adjust the registered server in `config.toml`:

```toml
[mcp_servers.flutter-lens]
command = "npx"
args = ["--yes", "--package=https://github.com/mullermnm/flutter-lens/releases/download/v0.1.0-alpha.15/flutter-lens-dev-0.1.0-alpha.15.tgz", "flutter-lens-mcp", "--root", "/absolute/path/to/flutter-project"]
startup_timeout_sec = 60
tool_timeout_sec = 150
```

[Codex MCP documentation](https://developers.openai.com/codex/mcp) · [Claude Code stdio example](https://py.sdk.modelcontextprotocol.io/get-started/real-host/)

## Cursor, Claude Desktop or VS Code

For Cursor, add the entry in `.cursor/mcp.json` for the project. For Claude Desktop, add it to `claude_desktop_config.json` and fully quit and reopen the app. Merge with any existing entries.

```json
{
  "mcpServers": {
    "flutter-lens": {
      "command": "npx",
      "args": [
        "--yes",
        "--package=https://github.com/mullermnm/flutter-lens/releases/download/v0.1.0-alpha.15/flutter-lens-dev-0.1.0-alpha.15.tgz",
        "flutter-lens-mcp",
        "--root",
        "/absolute/path/to/flutter-project"
      ]
    }
  }
}
```

In VS Code, put the entry in `.vscode/mcp.json`, use `servers` as the top-level key, and set `"type": "stdio"` on the `flutter-lens` entry. Start the server with **MCP: List Servers**.

If a GUI host cannot find `npx` or Flutter, make the executables available in that host's environment. You can also extract the release and configure an absolute path to `node` as the command, followed by an absolute path to `package/bin/mcp.mjs` and the `--root` arguments. [Pinned GitHub release](https://github.com/mullermnm/flutter-lens/releases/tag/v0.1.0-alpha.15)

[Cursor configuration](https://cursor.com/docs/mcp) · [Claude Desktop configuration paths](https://py.sdk.modelcontextprotocol.io/get-started/real-host/) · [VS Code MCP configuration](https://code.visualstudio.com/docs/agent-customization/mcp-servers)

## Verify the connection and the image

1. Call `discover_screens`. This checks that the server starts and can read Flutter widgets from the selected package.
2. After reviewing the project, append `--trusted-workspace` to the server arguments and restart it. Rendering executes the project's code in a widget test with your local permissions.
3. Call `render_screen` with a discovered file and widget. Confirm the client displays the returned PNG. If it cannot, call with a fresh `outputFile` such as `lens-preview.png` and open the returned workspace path with an image-capable tool.

For clients that reject large inline image responses, call `render_screen` with `imageMode: "file"` and a new workspace-relative `outputFile` (for example, `lens-file-only.png`). The result provides the saved image path, dimensions and hash without base64 data. Open the PNG with an image-capable tool; file creation alone does not verify visual quality.

On versions that advertise file mode for `review_screen`, provide a project-relative reference PNG, `imageMode: "file"` and a fresh `outputFile` for the current PNG. The response includes comparison and diagnostics metadata without image attachments. Use CLI review if you need a saved diff PNG.

If a step fails, report the first failure, client version, operating system, Flutter version, and release version. [Real project feedback](https://github.com/mullermnm/flutter-lens/issues/new?template=agent-feedback.yml)

To compare two saved workspace PNGs in MCP, use `compare_screens`. If your installed server advertises `includeDiff`, set it to `false` to return only pixel-change metrics. The default includes the highlighted diff PNG.
