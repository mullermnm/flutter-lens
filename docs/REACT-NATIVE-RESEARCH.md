# React Native backend investigation

Status: research, not supported. No React Native adapter is exposed.

## Findings

- The official React Native [testing overview](https://reactnative.dev/docs/testing-overview) distinguishes JS component snapshots from native platform rendering. React Native Testing Library's [FAQ](https://oss.callstack.com/react-native-testing-library/docs/guides/faq) describes its simulated JavaScript runtime; neither produces native screen pixels.
- React Native [Headless JS](https://reactnative.dev/docs/headless-js-android) runs background tasks and cannot touch UI. It does not solve screenshot capture.
- [Fabric render pipeline](https://reactnative.dev/architecture/render-pipeline) provides the important boundary: component reconciliation, layout and native mount. Native component measurement and view painting require additional host implementation.
- [rn-quick-render](https://github.com/sterlingwes/rn-quick-render) is a promising existing proof of concept. Its public README describes a Node Fabric capture harness and Android JVM Layoutlib renderer. It reports support for some real application fixtures. Its npm-cli/package.json is marked private; no LICENSE file was located at the root. Its iOS companion uses an external server and actual simulator, outside our device-free local target. These are upstream-reported results, not our independent verification.

## Decision

Do not vendor or redistribute upstream source without an explicit compatible license or permission. Prefer integration or collaboration if licensing and stable distribution are established. Do not silently install private packages, require a cloud service, or substitute browser rendering for native rendering.

## Acceptance criteria for an Android-first backend

1. Pin React Native/Fabric and renderer versions; verify distribution rights and compatible license.
2. Capture actual React component mount instructions in an authorized local project and render with Android Layoutlib (not SVG approximations).
3. Independently verify a fresh PNG from a basic View/Text/Image screen, a scrollable screen and at least one representative real-world fixture.
4. Validate dimensions, fonts, theme and layout against a native baseline; label mock native components and gaps.
5. Expose the same Lens render contract, explicit trust boundary and bounded subprocess lifecycle; keep capture local.
6. Provide a documented installer and CI with no emulator or browser. Only after evidence passes advertise experimental Android React Native support.

iOS-native headless rendering remains a separate problem. A private simulator service does not meet our requirements. Until a viable renderer is identified, report that limitation explicitly.
