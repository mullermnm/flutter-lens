# Architecture

CLI and MCP are frontends to src/index.mjs. The adapter registry selects a framework by ID. An adapter exposes discover({root}) and render(input, options), returning actual image bytes, MIME type, pixel dimensions, framework, viewport and warnings. The Flutter backend creates a temporary widget test, invokes flutter test, validates PNG dimensions and removes the test directory. A user-provided fixture supplies nontrivial app state.

Future adapters must honor the same contract, use explicit workspace authorization and provide real-render tests. No backend should simulate screenshots using image generation. Rendering is not sandboxed. MCP is a minimal stdio implementation; protocol hardening and official SDK migration are planned before stable release.