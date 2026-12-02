# Release checklist

- [x] Public source and MIT license
- [x] One-command skill installation documented; runtime bundled
- [x] GitHub package execution documented
- [x] CI actual skills CLI installation and render smoke test passed on Linux (run 46934380249)
- [ ] Actual skills CLI installation tested in Codex and Claude Code
- [x] CI real Flutter screenshot and MCP PNG integration passed on Linux (run 46934380249)
- [x] Cross-platform unit matrix passed after macOS path fix (run 46983527623; latest changes require re-verification)
- [ ] Human or vision-enabled agent inspects screenshot typography and content
- [ ] Live Codex and Claude Code image inspection verified
- [ ] Representative real projects and Windows/macOS checked
- [x] Prepare synchronized npm metadata, MCP server.json and release-package workflow
- [x] Prepare manually authorized, verified-artifact npm/MCP publication workflow with OIDC
- [x] Official MCP metadata validation passed (run 46983527623)
- [ ] Authorized live registry publication passes
- [ ] Verify package name, npm publisher ownership and registry authentication
- [x] Packed release candidate generated and smoke-tested in CI (run 46983527623)
- [ ] Inspect exact release tarball and verify live package installation
- [ ] Publish signed/versioned release and package; register MCP only after verification
- [ ] Check each launch community's self-promotion rules and publish accurate demo
- [ ] Collect opt-in feedback and report retention without invented metrics

No broad promotion or stable claims until real-render verification. The GitHub source preview can be used by developers willing to test an alpha. To start CI manually use the Verify workflow's Run workflow button (repository maintainer access required).

## Experimental backends (not Flutter stable release gates)

- [x] Real macOS SwiftUI fixture integration passed and PNG artifacts uploaded (runs 46963279215 and 46982492783)
- [ ] SwiftUI screenshot visually inspected
- [ ] Real Linux Compose/Paparazzi fixture integration passes and PNG inspected
- [ ] React Native offscreen feasibility established with actual rendered native view
