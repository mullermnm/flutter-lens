# Changelog

## 0.1.0-alpha.16

- Compare saved screenshots in MCP with metrics only and skip encoding unused diff images in file-only reference review.
- Inspect and compare PNGs relative to an explicitly selected Flutter workspace member.
- Explain how to restore application localization context when an isolated preview reports a missing ancestor.

## 0.1.0-alpha.15

- The demo, render and review CLI commands reject unusable screenshot destinations before launching Flutter.
- MCP reference review can save the current PNG and return comparison metrics without inline images.
- Flutter preview provenance reports changes to a Pub workspace's shared package configuration during capture.

## 0.1.0-alpha.14

- Screen discovery includes Flutter Hooks and Riverpod Hooks and ignores commented and example-string declarations.
- Doctor checks the Flutter SDK from the selected project directory. Missing GoRouter context now points to a route-aware fixture.
- Opt-in widget snapshots include visible labels from Text.rich and exclude semantics-only replacement text.
- CI verifies workspace-root MCP discovery and rendering of a Flutter member in a Dart Pub workspace.

## 0.1.0-alpha.13

- Constructor planning now distinguishes class member declarations from calls in methods and later classes.
- Read-only scenario assertions no longer advance animation time; explicit pumps control time changes.
- Custom fixtures control their theme, direction and text scaling. Unsupported overrides are rejected rather than falsely labeled.
- MCP render_screen supports opt-in file-only output to avoid embedding base64 PNG data; the agent must still open and inspect the screenshot.
- Successful captures surface actionable font-loading warnings without returning raw child paths.
- Localized fixture workflow documented; native-device parity and autonomous agent invocation remain unverified.

## 0.1.0-alpha.12

- If Flutter setup fails, the bundled demo explains how to check the Flutter SDK in the current shell and keeps the original error.
- Release verification installs the candidate tarball and checks a real 360 × 800 Flutter PNG generated from an empty directory.

## 0.1.0-alpha.11

- Run `flutter-lens demo --out preview.png` with Node.js and Flutter installed to render a bundled screen from an empty directory without a Flutter project checkout or an emulator.
- The local MCP setup guide shows how to verify a server connection and discover a screen before requesting a render.

## 0.1.0-alpha.10

- `doctor` checks for resolved Flutter and Flutter test packages and explains how to fix missing dependencies.
- Dart Pub workspace members can use the shared package configuration for preflight and SDK font discovery. CI renders a real Flutter widget from a workspace member.
- `flutter-lens --version` reports the version of either the installed package or the standalone skill. Release packaging checks that the CLI, MCP server and package agree.

## 0.1.0-alpha.9 — GitHub prerelease

- Project-local cross-process Flutter rendering lock; cancellation-aware waiting and explicit crash recovery.
- Selected-input SHA-256 fingerprints, before/after change detection, OS/architecture provenance. Not a complete transitive cache key.
- Actionable render-error classification for dependencies, providers, plugins, fonts, layout and network images.

## 0.1.0-alpha.8 — development

- Explicit bounded primitive constructor arguments across CLI, MCP, reference review and named cases; reduces manual fixtures for simple parameterized widgets.
- Actual synthetic loading, empty, error and populated case fixture with per-case render timing and independent screenshots.
- Single-session bounded animation sampling with synthetic timestamps and actual frame PNGs; real integration test added.
- No automatic complex provider/mock generation, no cache speedup claim. CI pending.

## 0.1.0-alpha.7 — development

- Skill-first, agent-independent Flutter UI verification completion gate.
- Explicit all-agent and primary four-agent installation commands, project rule and CLI fallback.
- Actual skill installation and rendering matrix for Codex, Claude Code, Cursor and Antigravity (CI verification pending).
- Bounded runtime widget geometry snapshots, optional text labels, text scale, RTL and synthetic safe-area previews.
- Bounded Flutter widget-test interactions and final-state PNG capture; real integration test pending.
- Reference review and bounded reusable state/animation-time case manifests, with measured timings and partial failure reporting.
- Alpha 6 remains the frozen public release; this version is not yet published.


## 0.1.0-alpha.6 (unreleased)

- Bound MCP input and request queue; support cancellation and subprocess cleanup; verify official SDK client interoperability.
- Fix dashboard dark-mode contrast discovered by visual review.
- Read-only Flutter fixture planning with conservative constructor and dependency hints.
- Opt-in actual render-tree text truncation and semantic tap-target diagnostics, bounded and without copying text content.
- Source and screenshot hashes, renderer version and duration metadata.
- React Native research implementations merged into main; not published as general React Native support.

## 0.1.0-alpha.5 (development, unreleased)

- Add responsive render batches, timing, manifest, and confined optional MCP screenshot persistence.
- Add actual Flutter integration jobs on Windows and macOS, and test real multi-viewport rendering.
- Validate PNG chunk CRCs, structure, bounded decompression and scanlines rather than trusting headers alone.
- Add screenshot inspection, pixel-level comparison metrics and highlighted diff PNG via CLI and MCP.
- Add real encoded test fixtures and regression tests for corrupt images, transparency, thresholds and workspace path confinement.

## 0.1.0-alpha.4 (unpublished candidate)

- Experimental Android Compose/Paparazzi adapter using explicit fixture test, temporary PNG and validated viewport.
- Pinned example Gradle project and dedicated Linux integration job.
- Registry/package metadata synchronized; Flutter release still gated on verified CI and real agent review.

## 0.1.0-alpha.3 (unpublished candidate)

- Canonical workspace paths and independent platform CI.
- Synchronized npm and MCP Registry metadata, explicit workspace configuration, packed release smoke tests.
- Experimental SwiftUI macOS renderer, shared PNG result validation, framework capability discovery and actual macOS integration test.
- Linux Flutter rendering and installed skill verified in prior CI; this candidate awaits verification.

## 0.1.0-alpha.2 (source preview)

- Self-contained one-command agent skill installation.
- Proactive UI verification triggers and explicit image inspection workflow.
- Portable CLI and MCP scripts, doctor command, automatically named PNGs.
- GitHub package execution without manual cloning.
- Installed-skill and real MCP image integration tests (CI results pending).
- Detect available SDK Roboto and Material font files locally; add real skills CLI installation CI and packaging checks.

## 0.1.0-alpha.1 (unreleased)

Initial developer preview: Flutter widget-test backend, CLI, MCP stdio server, skill, device presets, fixture examples and verification workflow. Real rendering and client compatibility pending.
