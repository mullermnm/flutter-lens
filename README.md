# Flutter Lens

**Give coding agents eyes for the interfaces they build.**

Render actual Flutter UI to PNGs, without opening a phone, emulator or browser. Flutter Lens is a local-first agent skill, CLI and optional MCP server.

[![Verify](https://github.com/mullermnm/flutter-lens/actions/workflows/ci.yml/badge.svg)](https://github.com/mullermnm/flutter-lens/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

> **Developer preview — alpha.6 (development).** Real Flutter rendering, MCP PNG responses and skill installation passed in [Linux CI](https://github.com/mullermnm/flutter-lens/actions/runs/46934380249). All three OS unit jobs and release packaging passed in [CI](https://github.com/mullermnm/flutter-lens/actions/runs/46983527623); actual agent-client visual review remains a stable-release gate (not verified in this alpha). Do not rely on this as your only native-device test.

## Actual render evidence

The example Flutter screenshots and a standalone macOS SwiftUI preview were visually inspected. See [verification evidence](docs/VERIFICATION-EVIDENCE.md) for the downloadable real PNG artifacts, test results, and limitations. These are not generated mockups.

## Install — one command

```sh
npx skills add mullermnm/flutter-lens --skill flutter-lens -g -y
```

Run this once to install the skill in supported detected coding agents. Requires Node.js 20+ and a Flutter SDK on PATH for rendering. Restart or reload your agent if it does not discover the new skill immediately. No manual repo clone or separate Flutter Lens npm package is needed. For project-only installation, omit `-g`. For agent selection, omit `-y`.

### Use it naturally

> Build the dashboard and visually verify it using Flutter Lens.

Or just request a Flutter UI change. The skill description instructs compatible agents to invoke the renderer proactively during relevant UI work. Automatic invocation depends on the agent's skill selection, permissions and available image-reading tools.

**Edit → Render → Inspect actual PNG → Improve → Repeat.**

The skill bundles its own zero-dependency CLI. It discovers candidate widgets, builds temporary widget-test harnesses and saves actual PNGs in a temporary directory. It supports fixtures for complex app states and custom viewports.

## Optional: MCP for direct image responses

No manual clone required. Use the public GitHub package through npm exec:

```sh
codex mcp add flutter-lens -- npx -y --package=github:mullermnm/flutter-lens flutter-lens-mcp --root /absolute/path/to/trusted/project --trusted-workspace
```

```sh
claude mcp add flutter-lens -- npx -y --package=github:mullermnm/flutter-lens flutter-lens-mcp --root /absolute/path/to/trusted/project --trusted-workspace
```

This fetches a GitHub package, not a published npm registry release. Review the repository before trusting it; you may pin a commit using a GitHub package specifier. The MCP server returns image content to compatible clients; actual Codex/Claude image handling is not yet verified. Prefer the installed skill for the simplest workflow.

## Standalone CLI

Run from a trusted Flutter project:

```sh
npx -y --package=github:mullermnm/flutter-lens flutter-lens doctor
npx -y --package=github:mullermnm/flutter-lens flutter-lens discover
npx -y --package=github:mullermnm/flutter-lens flutter-lens render --trusted --file lib/screens/home.dart --widget HomePage
```

The render command returns JSON with the screenshot's absolute path. Add `--out preview.png` to save to a chosen new file. Existing files are never overwritten.

### Complex widgets and real app states

For required constructor arguments, providers, routes, themes or mock data, use an isolated Dart fixture exporting `Widget buildPreview()`. See [the fixture example](examples/basic/lib/preview.dart). Use `--fixture path/to/preview.dart` instead of `--file` and `--widget`. Choose `--device compact|phone|tablet`, `--width`, `--height`, `--pixel-ratio`, `--theme light|dark`, `--settle-ms` and `--font-file` as needed.

## Trust and limitations

Rendering executes project code with your local permissions. Only render trusted projects; this is not a sandbox. No cloud or telemetry is included. The test engine can differ from a real mobile device, especially fonts, platform views, native plugins, safe areas, application state and animations. Declared app fonts and available Flutter SDK Material fonts are loaded for previews; exact device fonts may differ. Discovery is heuristic. A complex widget may require a fixture. See [security](SECURITY.md).

## Troubleshooting

- **The agent does not find the skill:** restart the agent or run the install command with `-a codex`, `-a claude-code`, or the relevant supported agent selected explicitly.
- **Flutter is unavailable:** install the Flutter SDK and ensure `flutter --version` works from the agent's shell. The skill's `doctor` command reports missing prerequisites.
- **The widget needs dependencies:** ask the agent to create an isolated preview fixture that supplies its theme, providers and mock state.
- **The screenshot is not visible:** use the PNG path returned by the CLI and open it with an image-reading tool. Never infer visual quality from a successful command alone.

## Contributors

For development only, clone the repository and run `npm run lint`, `npm test`, and `npm run test:flutter` with Flutter installed. The latter creates real screenshots; set LENS_ARTIFACT_DIR to retain artifacts. [GitHub Actions](https://github.com/mullermnm/flutter-lens/actions) records CI when available.

Start with [CONTRIBUTING.md](CONTRIBUTING.md), [architecture](docs/ARCHITECTURE.md) and [roadmap](docs/ROADMAP.md). The implementation is inside the skill's scripts directory, with thin root CLI and module entry points. Contributions to font handling, fixture coverage, cross-platform support and real agent integration are welcome.

Flutter is the first verified backend on Linux. The experimental SwiftUI/macOS adapter produced PNG screenshots in [CI](https://github.com/mullermnm/flutter-lens/actions/runs/46982492783); macOS SwiftUI is not iOS simulation. Experimental Android Compose/Paparazzi has passed actual PNG capture and visual review in [CI](https://github.com/mullermnm/flutter-lens/actions/runs/46984427589). A separate React Native Skia canvas research prototype has passed its own test, but is not part of this alpha. General React Native rendering is not implemented. See [universal rendering](docs/UNIVERSAL-RENDERING.md) and [maintainer publishing](docs/PUBLISHING.md). The verified alpha release artifact and account-authorized publication steps are in [the publishing guide](docs/PUBLISHING.md). npm and MCP Registry publication are pending owner execution.

[MIT License](LICENSE)

## Development: visual regression

This unreleased alpha.5 development branch adds `inspect --file preview.png` and `compare --before baseline.png --after preview.png --out diff.png --threshold 8` to the CLI, plus MCP `inspect_png` and `compare_screens`. Pixel comparison uses same-size 8-bit non-interlaced grayscale/RGB/RGBA images composited on white. It reports changed pixels, percentage, bounds and maximum/mean differences; the optional PNG highlights pixels over threshold. The validator checks CRC, critical chunks and bounded decompression. These changes require fresh CI and are not part of the verified alpha.4 artifact.

Alpha.5 also adds `matrix --trusted --file lib/page.dart --widget Page --variants phone:light,compact:dark,tablet:light` with per-variant timing, PNGs and a JSON manifest. MCP `render_screen` accepts an optional `outputFile` (new project-relative PNG in an existing directory). Actual Flutter rendering is now tested on Windows/macOS as well as Linux; results for new jobs are pending.

## Alpha.6 development

Read-only Flutter `plan` provides constructor and dependency hints. Opt-in `--diagnostics` returns bounded actual render-tree findings, not an accessibility audit. Source/PNG hashes and elapsed time are included; source hashes alone do not establish deterministic rendering. CI verifies deliberately truncated text. The React Native research code is now in the main repository under `research/` but is not installed as a supported backend.

The local stdio server now has bounded incoming messages and queued requests, cancellation support and a CI smoke test using the official MCP v1 SDK client. It remains a dependency-free legacy-protocol server; full SDK server migration and modern protocol conformance are separate tasks.
