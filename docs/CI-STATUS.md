# Verification notes

Evidence recorded from GitHub Actions, 2026-12-03:

- Alpha 4 run [46963279215](https://github.com/mullermnm/flutter-lens/actions/runs/46963279215): Linux and Windows unit jobs, Flutter render, actual skill install and real SwiftUI capture passed. macOS unit runner cancelled, release packaging skipped. Android SDK command was missing; Android rendering did not execute.
- Run [46982492783](https://github.com/mullermnm/flutter-lens/actions/runs/46982492783): SwiftUI PNG generation passed again; Linux and Windows unit jobs passed; Compose failed at SDK provisioning.
- CI now provisions Android command-line tools explicitly and combines macOS unit checks and SwiftUI capture on a single runner to reduce contention. SwiftUI experimental failure is non-blocking but remains visible. These changes require a fresh run.
- Real client visual review and package/registry publication are still open.

Artifacts are captured from actual code, not mockups. A successful integration test establishes PNG generation, not visual fidelity.

- Run [46983527623](https://github.com/mullermnm/flutter-lens/actions/runs/46983527623): all six required Flutter release jobs passed, including all three OS unit jobs, actual skill installation, Flutter rendering and release-package (official MCP validation and packed CLI/MCP smoke). The experimental Compose job provisioned the SDK and compiled app code, but Android Kotlin test compilation could not resolve java.awt.image or javax.imageio. The fixture now uses Paparazzi's built-in writer in an isolated output directory; rerun required.

- Independently downloaded, opened and visually reviewed both Flutter PNGs and the SwiftUI PNG from run 46983527623. Installed the CI npm tarball offline into an isolated directory and verified CLI/MCP initialization. See [verification evidence](VERIFICATION-EVIDENCE.md). Current main still requires its own CI results and client review before publication.
