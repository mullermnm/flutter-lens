# Flutter Lens

**Give coding agents eyes for the interfaces they build.**

Headless Flutter screenshots for AI-assisted mobile development. Render real widgets to PNGs using Flutter's test engine, without a phone, emulator, browser or cloud account.

[![Verify](https://github.com/mullermnm/flutter-lens/actions/workflows/ci.yml/badge.svg)](https://github.com/mullermnm/flutter-lens/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

> **Developer preview:** The source is available for early testing. Real Flutter rendering, screenshot fidelity and coding-agent compatibility are release gates. npm packages are not published yet.

## Quick start

Requires Node.js 20+, Flutter SDK on PATH, and a trusted Flutter project with `flutter_test` in dev_dependencies.

```sh
git clone https://github.com/mullermnm/flutter-lens.git
cd flutter-lens
npm test
cd examples/basic
flutter pub get
cd ../..
node bin/lens.mjs render --root examples/basic --trusted --file lib/dashboard.dart --widget DashboardPage --out dashboard.png
```

Open the resulting PNG. For your own app, run `flutter pub get` in the project and use its path as `--root`. Output files must not already exist.

```sh
node bin/lens.mjs discover --root examples/basic
node bin/lens.mjs devices
```

## Connect your coding agent

Use absolute paths and authorize only a trusted project.

```sh
codex mcp add flutter-lens -- node /absolute/path/flutter-lens/bin/mcp.mjs --root /absolute/path/project --trusted-workspace
claude mcp add flutter-lens -- node /absolute/path/flutter-lens/bin/mcp.mjs --root /absolute/path/project --trusted-workspace
```

For JSON-based MCP clients:

```json
{"mcpServers":{"flutter-lens":{"command":"node","args":["/absolute/path/flutter-lens/bin/mcp.mjs","--root","/absolute/path/project","--trusted-workspace"]}}}
```

Ask the agent to discover a screen, render it, inspect the screenshot and improve the design. The server returns MCP image content; client image handling is not yet verified. CLI output is the fallback.

Copy the [agent skill](skills/flutter-lens/SKILL.md) into your client's supported skills directory.

## Preview real application states

A public zero-argument widget can be rendered directly. For required constructor arguments, providers, routes, app themes and mock data, create a fixture exporting a top-level `Widget buildPreview()`:

```sh
node bin/lens.mjs render --root examples/basic --trusted --fixture lib/preview.dart --out fixture.png
```

See [the example](examples/basic/lib/preview.dart). Options: `--device compact|phone|tablet`, `--width`, `--height`, `--pixel-ratio`, `--theme light|dark`, `--settle-ms`, `--font-file` (project-relative).

## Why Flutter Lens?

Source code cannot tell an agent whether a design actually looks right. Flutter Lens aims to close the loop: **edit → render → inspect → improve**. It provides heuristic widget discovery, disposable test harnesses, local execution and an adapter boundary for future mobile frameworks.

## Verification

```sh
npm run lint
npm test
npm run test:flutter
```

The last command requires Flutter and produces real dashboard and fixture screenshots. Set LENS_ARTIFACT_DIR to retain them. Review [GitHub Actions](https://github.com/mullermnm/flutter-lens/actions) for actual CI results; a test passing is not itself proof of visual quality.

## Limitations and security

Widget tests do not reproduce native platform behavior exactly. Fonts, animations, native plugins, safe areas and app initialization may differ. Complex apps may need fixtures. Discovery is heuristic. The MCP server implements a limited legacy stdio protocol. Rendering executes local project code with your permissions: **only render trusted projects**. No sandbox or telemetry is provided. See [SECURITY.md](SECURITY.md).

## Contribute

Read [CONTRIBUTING.md](CONTRIBUTING.md) and [the roadmap](docs/ROADMAP.md). Reproducible failures, font handling, state fixtures, operating system support and client integration tests are especially welcome.

Flutter is the first adapter. React Native, SwiftUI and Jetpack Compose are research targets, not supported features.

## License

[MIT](LICENSE).
