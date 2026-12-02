# Architecture

CLI and MCP are frontends to src/index.mjs. The adapter registry selects a framework by ID. An adapter exposes discover({root}) and render(input, options), returning actual image bytes, MIME type, pixel dimensions, framework, viewport and warnings. The Flutter backend creates a temporary widget test, invokes flutter test, validates PNG dimensions and removes the test directory. A user-provided fixture supplies nontrivial app state.

Future adapters must honor the same contract, use explicit workspace authorization and provide real-render tests. No backend should simulate screenshots using image generation. Rendering is not sandboxed. MCP is a minimal stdio implementation; protocol hardening and official SDK migration are planned before stable release.

## Portable skill

The canonical implementation is in skills/flutter-lens/scripts. Root bin and src modules delegate to it. Installing the skill copies the executable runtime with the instructions, without requiring package resolution or a separate checkout. The MCP server remains optional. CI tests the copied skill outside the repository and, when Flutter is available, verifies actual PNG output through both CLI and MCP.


The adapter registry now exposes framework capability metadata and validates renderer image results. An experimental SwiftUI adapter compiles explicit macOS-compatible fixtures and uses SwiftUI ImageRenderer. Android Compose has an experimental explicit Paparazzi fixture adapter; React Native is not implemented. See [universal rendering](UNIVERSAL-RENDERING.md).
