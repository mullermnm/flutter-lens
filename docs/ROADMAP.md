# Roadmap

- Alpha: local Flutter render, discovery, fixtures, CLI, MCP image responses, skill.
- Release gates: passing real Flutter CI, visually inspected PNGs, real Codex and Claude Code integration tests, representative app fixtures, security review.
- Developer experience: automatic dependency discovery, richer diagnostics, easier installation, comparison and caching.
- Universal mobile infrastructure: separately investigate React Native, SwiftUI and Jetpack Compose offscreen rendering. Only advertise tested backends.
- Distribution: npm, skills.sh, MCP Registry and community launch after verification.

No release dates or compatibility guarantees are implied.

### Current milestone

Alpha 6 is the frozen, verified public developer preview. All nine main CI jobs passed (47095698811). The release adds Flutter fixture planning, bounded layout diagnostics, provenance, request cancellation and official MCP SDK client smoke tests. Both React Native research prototypes are in main but excluded from supported runtime claims. Advanced caching, native Fabric rendering, broader fixture compatibility, complete accessibility analysis, full protocol conformance and live agent testing remain open. Do not block the initial scoped alpha on these subsequent stable-release milestones. See PUBLISHING.md for the exact immutable candidate.
