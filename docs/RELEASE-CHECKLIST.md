# Release checklist

- [x] Public source and MIT license
- [x] One-command skill installation documented; runtime bundled
- [x] GitHub package execution documented
- [x] CI actual skills CLI installation and render smoke test passed on Linux (run 46934380249)
- [ ] Actual skills CLI installation tested in Codex and Claude Code
- [x] CI real Flutter screenshot and MCP PNG integration passed on Linux (run 46934380249)
- [ ] Full cross-platform CI passes after macOS path fix
- [ ] Human or vision-enabled agent inspects screenshot typography and content
- [ ] Live Codex and Claude Code image inspection verified
- [ ] Representative real projects and Windows/macOS checked
- [x] Prepare synchronized npm metadata, MCP server.json and release-package workflow
- [x] Prepare manually authorized, verified-artifact npm/MCP publication workflow with OIDC
- [ ] Official MCP metadata validation passes in current CI
- [ ] Authorized live registry publication passes
- [ ] Verify package name, npm publisher ownership and registry authentication
- [ ] Inspect and verify packed release candidate from CI
- [ ] Publish signed/versioned release and package; register MCP only after verification
- [ ] Check each launch community's self-promotion rules and publish accurate demo
- [ ] Collect opt-in feedback and report retention without invented metrics

No broad promotion or stable claims until real-render verification. The GitHub source preview can be used by developers willing to test an alpha. To start CI manually use the Verify workflow's Run workflow button (repository maintainer access required).

## Experimental backends (not Flutter stable release gates)

- [x] Real macOS SwiftUI fixture integration passed and PNG artifacts uploaded (runs 46963279215 and 46982492783)
- [ ] SwiftUI screenshot visually inspected
- [ ] Real Linux Compose/Paparazzi fixture integration passes and PNG inspected
- [ ] React Native offscreen feasibility established with actual rendered native view
