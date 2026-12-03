# Roadmap

- Alpha: local Flutter render, discovery, fixtures, CLI, MCP image responses, skill.
- Release gates: passing real Flutter CI, visually inspected PNGs, real Codex and Claude Code integration tests, representative app fixtures, security review.
- Developer experience: automatic dependency discovery, richer diagnostics, easier installation, comparison and caching.
- Universal mobile infrastructure: separately investigate React Native, SwiftUI and Jetpack Compose offscreen rendering. Only advertise tested backends.
- Distribution: npm, skills.sh, MCP Registry and community launch after verification.

No release dates or compatibility guarantees are implied.

### Current milestone

Alpha 5 passed real Flutter rendering across Linux, Windows and macOS, responsive previews, PNG validation/comparison, installation and packaging. SwiftUI/macOS and Compose/Linux remain experimental verified fixture backends. Both React Native proofs of concept live in main under research; full Fabric-native runtime rendering remains unsupported. See [verified release instructions](PUBLISHING.md) and [verification evidence](VERIFICATION-EVIDENCE.md). Alpha 6 work adds planning, diagnostics and protocol hardening; completion requires fresh CI. The maintainer may publish a reviewed alpha before live agent validation, but stable promotion remains gated on real agent use, representative applications, native-fidelity and security work.
