<h1 align="center">Flutter Lens</h1>

<p align="center"><strong>Let your coding agent see the Flutter UI it builds.</strong></p>

<p align="center">
  <a href="https://github.com/mullermnm/flutter-lens/actions/workflows/ci.yml"><img src="https://github.com/mullermnm/flutter-lens/actions/workflows/ci.yml/badge.svg" alt="Verification"></a>
  <a href="https://www.npmjs.com/package/flutter-lens-dev"><img src="https://img.shields.io/npm/v/flutter-lens-dev/next?label=npm%20next" alt="npm prerelease"></a>
  <a href="https://github.com/mullermnm/flutter-lens/releases"><img src="https://img.shields.io/github/v/release/mullermnm/flutter-lens?include_prereleases&amp;label=release" alt="GitHub release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT license"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#what-it-does">Features</a> ·
  <a href="docs/USAGE.md">Usage</a> ·
  <a href="#compatibility">Compatibility</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

Flutter Lens renders actual Flutter widgets into PNG screenshots on your machine, without launching an emulator, phone or browser. It gives AI coding agents visual feedback while they build and refine mobile interfaces.

<p align="center">
  <img src="docs/assets/demo/demo.gif" width="960" alt="Four-stage Flutter Lens demonstration: render a savings dashboard, detect truncated text, correct the layout, and compare the real screenshots.">
</p>

<p align="center">
  <sub>Actual Flutter renders · scripted walkthrough · <a href="docs/DEMO.md">Reproduce</a> · <a href="docs/assets/demo/before.png">Before</a> · <a href="docs/assets/demo/after.png">After</a> · <a href="docs/assets/demo/evidence.json">Evidence</a></sub>
</p>

**Edit → Render → Inspect → Improve.** Get visual evidence for each change instead of guessing from source code.

> **Developer preview.** [Alpha 14](https://github.com/mullermnm/flutter-lens/releases/tag/v0.1.0-alpha.14) passed all twelve verification jobs and is available through GitHub. Use the pinned GitHub release below. The npm `next` tag was last verified at Alpha 6; use the pinned GitHub package for Alpha 14.

## Quick start

**Requirements:** Flutter SDK on PATH, Node.js 22.20+ for the skills installer, and an image-capable coding agent. The bundled renderer itself requires Node.js 20+. No separate MCP server or repository clone is required.

### Try a sample screenshot

With Node.js 20+ and Flutter on PATH, run this in an empty, writable directory:

```sh
npx --yes --package=https://github.com/mullermnm/flutter-lens/releases/download/v0.1.0-alpha.14/flutter-lens-dev-0.1.0-alpha.14.tgz flutter-lens demo --out preview.png
```

Open `preview.png` to see the bundled Flutter screen. The first run may download dependencies.

### 1. Install the skill

```sh
npx skills add mullermnm/flutter-lens@v0.1.0-alpha.14 --skill flutter-lens --agent '*' -g -y
```

The installer supports Claude Code, Codex, Cursor, Antigravity and other compatible hosts. Reload your agent if needed. Omit `-g` for a project-only installation. To try the latest development skill, omit `@v0.1.0-alpha.14`.

### 2. Open your Flutter project and ask your agent

> Build a clean dashboard, render it with Flutter Lens, inspect the screenshot, and fix any visual issues.

The agent can use the bundled renderer to discover the widget, produce a screenshot and iterate. You can also ask it to preview an existing screen before editing it.

### Prefer a terminal?

From the root of a trusted Flutter project:

```sh
npx --yes --package=https://github.com/mullermnm/flutter-lens/releases/download/v0.1.0-alpha.14/flutter-lens-dev-0.1.0-alpha.14.tgz flutter-lens doctor
npx --yes --package=https://github.com/mullermnm/flutter-lens/releases/download/v0.1.0-alpha.14/flutter-lens-dev-0.1.0-alpha.14.tgz flutter-lens render --trusted --file lib/screens/home.dart --widget HomePage
```

Replace the file and widget with your own. The command returns the absolute path of the real PNG. Open that image to inspect the result. Use `--out preview.png` to save it to a new file.

## What it does

| Capability | Use it for |
| --- | --- |
| Headless PNG rendering | See the actual Flutter layout without starting an app |
| Device and theme matrix | Check compact phones, larger screens and light/dark themes |
| Preview fixtures | Supply mock data, providers, app themes and isolated state |
| Layout diagnostics | Identify potentially truncated text and small or unlabeled semantic tap targets |
| Pixel comparison | Review changes against a matching-size reference PNG |
| Local CLI and MCP | Use images and structured results in your preferred agent |

Alpha 14 finds Flutter Hooks and Riverpod Hooks screens, checks the SDK from the selected project, and includes styled labels in opt-in screenshot metadata. MCP clients can request file-only screenshots instead of inline image payloads. The package gate still renders a real 360 × 800 PNG from an empty directory. See the [verification run](https://github.com/mullermnm/flutter-lens/actions/runs/47330991282) and [development status](docs/PRODUCT-TASKS.md).

## Compatibility

| Host or framework | Status |
| --- | --- |
| Flutter · Linux, Windows, macOS | Actual rendering verified |
| Claude Code, Codex, Cursor, Antigravity | Verified skill installation and actual render in CI for all four; live agent behavior unverified |
| Other Agent Skills-compatible hosts | Portable skill; compatibility depends on host capabilities |
| MCP clients | Local stdio server with image responses and SDK smoke tests |
| SwiftUI · macOS / Jetpack Compose · Android Layoutlib | Experimental fixture-based renderers |
| General React Native | Research only; not a supported renderer |

Actual autonomous skill selection and visual reasoning in live agent sessions are not yet verified. The skill is a useful workflow, not a mechanism to force tool invocation. See [agent compatibility](skills/flutter-lens/references/agent-compatibility.md) and [verification evidence](docs/VERIFICATION-EVIDENCE.md).

## Documentation

- [Agent-readable documentation index](llms.txt) — concise entry point for tools and agents

- [Flutter screenshots for AI coding agents](docs/FAQ.md) — use cases and comparison with Widget Previewer
- [Real project feedback](https://github.com/mullermnm/flutter-lens/issues/new?template=agent-feedback.yml) — tell us where the workflow succeeds or fails

- [Reproducible demo](docs/DEMO.md) — real screenshot walkthrough and regeneration
- [Usage guide](docs/USAGE.md) — CLI, fixtures, matrix, comparison and troubleshooting
- [Agent skill](skills/flutter-lens/SKILL.md) — agent-facing workflow and safe execution
- [Architecture](docs/ARCHITECTURE.md) — renderer design and adapter boundaries
- [Roadmap](docs/ROADMAP.md) · [Changelog](CHANGELOG.md) · [Releases](https://github.com/mullermnm/flutter-lens/releases)

<details>
<summary><strong>Optional: install the MCP server</strong></summary>

The published package contains a local stdio MCP server. For Codex:

```sh
codex mcp add flutter-lens -- npx --yes --package=https://github.com/mullermnm/flutter-lens/releases/download/v0.1.0-alpha.14/flutter-lens-dev-0.1.0-alpha.14.tgz flutter-lens-mcp --root /absolute/path/to/project --trusted-workspace
```

For Claude Code, replace `codex` with `claude`. Other clients can configure the same command and arguments in their local MCP settings. Replace the path with your own trusted project. Use the skill alone if you do not need MCP.

</details>

## How it works

Flutter Lens creates a temporary Flutter widget-test harness around the target widget or your explicit preview fixture. Flutter's rendering engine paints the widget tree, then Lens captures a PNG and removes the harness. The agent can inspect the image using its existing image tools and iterate on source code.

## Trust and limitations

Render only projects you trust: the renderer executes local project code with your permissions. It is not a sandbox. No cloud service or telemetry is included. Native platform views, plugins, fonts, system behavior and complex startup may differ from an actual phone. Complex screens may require an isolated fixture. Flutter Lens complements, rather than replaces, device and integration tests. See [SECURITY.md](SECURITY.md).

## Contributing

We welcome reproducible render failures, realistic fixtures, accessibility improvements, cross-platform tests and agent compatibility reports.

Start with [CONTRIBUTING.md](CONTRIBUTING.md), or [open an issue](https://github.com/mullermnm/flutter-lens/issues/new). Include your Flutter and Node versions, a minimal nonprivate example, expected behavior and the actual error or screenshot. For local development:

```sh
git clone https://github.com/mullermnm/flutter-lens.git
cd flutter-lens
npm run lint
npm test
npm run test:flutter
```

The last command requires Flutter and produces actual screenshot evidence. See [development and release instructions](docs/PUBLISHING.md) for maintainer workflows.

## License

[MIT](LICENSE) — free to use, modify and contribute to.
