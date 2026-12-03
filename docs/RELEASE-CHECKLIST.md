# Release checklist

- [x] Public source and MIT license
- [x] One-command skill installation documented; runtime bundled
- [x] GitHub package execution documented
- [x] CI actual skills CLI installation and render smoke test passed on Linux (run 46934380249)
- [ ] Live Codex/Claude testing (owner requested post-alpha-publication; stable gate)
- [x] CI real Flutter screenshot and MCP PNG integration passed on Linux (run 46934380249)
- [x] Cross-platform unit matrix passed after macOS path fix (run 46983527623; latest changes require re-verification)
- [x] Flutter example PNGs visually inspected (see VERIFICATION-EVIDENCE.md; real agent-client check separate)
- [ ] Live Codex and Claude Code image inspection verified (stable gate, not initial alpha gate)
- [ ] Representative real projects and Windows/macOS checked
- [x] Prepare synchronized npm metadata, MCP server.json and release-package workflow
- [x] Prepare manually authorized, verified-artifact npm/MCP publication workflow with OIDC
- [x] Official MCP metadata validation passed (run 46983527623)
- [ ] Authorized live registry publication passes
- [ ] Verify package name, npm publisher ownership and registry authentication
- [x] Packed release candidate generated and smoke-tested in CI (run 46983527623)
- [x] Prior verified alpha.4 tarball inspected and installed offline; CLI/MCP entry points confirmed
- [x] Exact alpha.4 candidate from fully green run 46984427589 inspected and installed offline
- [ ] Verify public npm installation after owner publication
- [ ] Publish signed/versioned release and package; register MCP only after verification
- [ ] Check each launch community's self-promotion rules and publish accurate demo
- [ ] Collect opt-in feedback and report retention without invented metrics

A scoped alpha announcement may follow owner-authorized publication. No claims of verified live agent compatibility or stable/native-device parity until those checks pass. The GitHub source preview can be used by developers willing to test an alpha. To start CI manually use the Verify workflow's Run workflow button (repository maintainer access required).

## Experimental backends (not Flutter stable release gates)

- [x] Real macOS SwiftUI fixture integration passed and PNG artifacts uploaded (runs 46963279215 and 46982492783)
- [x] SwiftUI screenshot visually inspected (see VERIFICATION-EVIDENCE.md)
- [x] Real Linux Compose/Paparazzi fixture integration passed and PNG inspected (run 46984427589)
- [x] Scoped React Native Skia research canvas rendered and inspected (run 46986775125; not shipped)
- [ ] General React Native/Fabric native-view renderer implemented and verified
