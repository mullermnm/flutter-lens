# Research: headless React Native Skia

This proof of concept uses the documented [React Native Skia v2 headless API](https://wcandillon.github.io/react-native-skia/v2/docs/getting-started/headless/) on Node. It renders a real Skia scene to PNG via CPU CanvasKit, no browser or emulator. It does **not** render general React Native View, Text, Image, or Fabric component trees. Do not treat it as general React Native support or merge it into the released skill until a scoped product decision and real CI verification.

The example pins React 19.0.0 and @shopify/react-native-skia 2.14.0 (MIT). Dependencies are installed separately for this research fixture and are not bundled with Flutter Lens. The worker loads the project's dependencies and a project-owned CommonJS fixture in an isolated subprocess. It requires explicit trust, validates screenshot dimensions, and cleans up temporary files.

Run from the repository:
```sh
npm install --prefix research/react-native-skia/example --ignore-scripts
node --test research/react-native-skia/test.mjs
```

The experimental workflow captures the actual PNG for review. A real project must export a headless-compatible Skia scene; an ordinary React Native page will not work. General Android-first Fabric rendering remains a separate research project; see docs/REACT-NATIVE-RESEARCH.md. Do not claim full native-device parity or report that the branch is tested until the actual CI run passes.
