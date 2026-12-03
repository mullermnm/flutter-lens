# Flutter Lens

**Give coding agents eyes for the interfaces they build.**

Render actual Flutter UI to PNGs, without opening a phone, emulator or browser. Flutter Lens is a local-first agent skill, CLI and optional MCP server.

[![Verify](https://github.com/mullermnm/flutter-lens/actions/workflows/ci.yml/badge.svg)](https://github.com/mullermnm/flutter-lens/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

> **Public developer preview — Alpha 6.** [Download the verified GitHub prerelease](https://github.com/mullermnm/flutter-lens/releases/tag/v0.1.0-alpha.6). All nine [main CI jobs](https://github.com/mullermnm/flutter-lens/actions/runs/47095698811) passed, including actual Flutter rendering on Linux, Windows and macOS. Live agent selection and native-device parity are not yet verified.

## Actual render evidence

The example Flutter screenshots and a standalone macOS SwiftUI preview were visually inspected. See [verification evidence](docs/VERIFICATION-EVIDENCE.md) for the downloadable real PNG artifacts, test results, and limitations. These are not generated mockups.

## Install the verified CLI directly from GitHub

No npm registry publication or manual clone is needed. From a trusted Flutter project:

```sh
npx --yes --package=https://github.com/mullermnm/flutter-lens/releases/download/v0.1.0-alpha.6/flutter-lens-dev-0.1.0-alpha.6.tgz flutter-lens doctor
```

For the self-contained agent skill, use the one-command skill installation below. The [release page](https://github.com/mullermnm/flutter-lens/releases/tag/v0.1.0-alpha.6) also includes the exact npm tarball and registry metadata. See [verification evidence](docs/VERIFICATION-EVIDENCE.md).

## Install for all supported coding agents — one command

```sh
npx skills add mullermnm/flutter-lens --skill flutter-lens --agent '*' -g -y
```

For Claude Code, Codex, Cursor and Antigravity only:

```sh
npx skills add mullermnm/flutter-lens --skill flutter-lens -a claude-code -a codex -a cursor -a antigravity -g -y
```

The upstream installer targets supported clients, including Gemini CLI, OpenCode, Windsurf and more. See [agent compatibility](skills/flutter-lens/references/agent-compatibility.md). The current skills installer requires Node 22.20+; the bundled renderer requires Node 20+.

### Require it for Flutter UI work

Append the [project rule](skills/flutter-lens/references/project-rule.md) to your existing project instructions (AGENTS.md, CLAUDE.md or the relevant client rules). This makes render → inspect → fix → re-render a declared completion requirement. It cannot override host permissions or guarantee automatic skill selection.

Run this once to install the skill in supported detected coding agents. Requires a compatible Node version and a Flutter SDK on PATH for rendering. Restart or reload your agent if it does not discover the new skill immediately. No manual repo clone or separate Flutter Lens npm package is needed. For project-only installation, omit `-g`. For interactive agent selection, omit `--agent '*'` and `-y`.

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

Flutter rendering is verified on Linux, Windows and macOS. The experimental SwiftUI/macOS adapter produced PNG screenshots in [CI](https://github.com/mullermnm/flutter-lens/actions/runs/46982492783); macOS SwiftUI is not iOS simulation. Experimental Android Compose/Paparazzi has passed actual PNG capture and visual review in [CI](https://github.com/mullermnm/flutter-lens/actions/runs/46984427589). A separate React Native Skia canvas research prototype has passed its own test, but is not part of this alpha. General React Native rendering is not implemented. See [universal rendering](docs/UNIVERSAL-RENDERING.md) and [maintainer publishing](docs/PUBLISHING.md). The verified alpha release artifact and account-authorized publication steps are in [the publishing guide](docs/PUBLISHING.md). The GitHub prerelease is public. The maintainer reported npm accepted Alpha 6; public npm availability and MCP Registry registration still need verification. The latest repository skill instructions are newer than the frozen Alpha 6 package.

[MIT License](LICENSE)

## Visual regression

Alpha 6 includes `inspect --file preview.png` and `compare --before baseline.png --after preview.png --out diff.png --threshold 8` to the CLI, plus MCP `inspect_png` and `compare_screens`. Pixel comparison uses same-size 8-bit non-interlaced grayscale/RGB/RGBA images composited on white. It reports changed pixels, percentage, bounds and maximum/mean differences; the optional PNG highlights pixels over threshold. The validator checks CRC, critical chunks and bounded decompression. The features passed Alpha 6 verification.

Alpha.5 also adds `matrix --trusted --file lib/page.dart --widget Page --variants phone:light,compact:dark,tablet:light` with per-variant timing, PNGs and a JSON manifest. MCP `render_screen` accepts an optional `outputFile` (new project-relative PNG in an existing directory). Actual Flutter rendering passed on Windows, macOS and Linux.

## Preview planning and diagnostics

Read-only Flutter `plan` provides constructor and dependency hints. Opt-in `--diagnostics` returns bounded actual render-tree findings, not an accessibility audit. Source/PNG hashes and elapsed time are included; source hashes alone do not establish deterministic rendering. CI verifies deliberately truncated text. The React Native research code is now in the main repository under `research/` but is not installed as a supported backend.

The local stdio server now has bounded incoming messages and queued requests, cancellation support and a CI smoke test using the official MCP v1 SDK client. It remains a dependency-free legacy-protocol server; full SDK server migration and modern protocol conformance are separate tasks.

## Interactive widget previews (Alpha 7 development)

Render a real final-state screenshot after bounded tap, enterText, drag, presence assertion and pump steps. See [interaction scenarios](skills/flutter-lens/references/interaction-scenarios.md). New CI validates a real changed state before this capability is released. [Product research](docs/PRODUCT-RESEARCH.md) explains the differentiation and evidence-led priorities.

Alpha 7 development also adds bounded element snapshots (widget types, ValueKeys and logical geometry), opt-in Text labels, text scaling, RTL and synthetic safe-area inputs. No native-device or accessibility certification is implied. CI must verify the new implementation before release.

Alpha 7 adds one-command reference review (current screenshot, pixel diff, diagnostics) and reusable named preview cases for explicit app states and independent animation-time samples. See [review recipes](skills/flutter-lens/references/review-recipes.md). These are development features pending verification.

### Preview parameterized widgets (Alpha 8 development)

Pass primitive constructor values via `--args-json '{"named":{"title":"Example"}}'` or MCP `constructorArgs`. No arbitrary Dart expressions are accepted. Complex app initialization still requires a fixture. This development feature needs CI verification before release.
