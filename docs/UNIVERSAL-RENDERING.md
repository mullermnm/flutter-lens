# Universal mobile rendering development

Goal: one local PNG contract for different UI frameworks, no synthetic screenshots, no universal fidelity claims.

| Backend | Approach | Status |
| --- | --- | --- |
| Flutter | flutter test + RepaintBoundary | Linux real-render CI passed |
| SwiftUI | macOS swiftc + SwiftUI ImageRenderer | Experimental; macOS PNG capture passed twice (runs 46963279215 and 46982492783); example visual review passed (see VERIFICATION-EVIDENCE.md) |
| Android/Jetpack Compose | JVM layoutlib via Paparazzi | Experimental; Experimental; actual PNG integration and visual review passed (run 46984427589) |
| React Native Skia | Headless CanvasKit CPU rendering | Research branch only; real canvas PNG verified |
| General React Native | Fabric to native rendering | Research; no adapter yet |

## SwiftUI prototype

Requires macOS 13+, Xcode command-line tools and Node 20+. Create a standalone Swift file importing SwiftUI and exporting @MainActor func buildPreview() -> some View. It must compile on macOS; this is NOT an iOS simulator or an iPhone-accurate renderer. The fixture may include app view source via repeated --source flags, provided the files are independently compilable and use no iOS-only APIs.

From a trusted workspace:
```sh
node /path/to/flutter-lens/bin/lens.mjs render --framework swiftui --trusted --fixture Preview.swift --out preview.png
```
The MCP render_screen tool accepts framework: swiftui, fixture and optional sources. Output shares the Flutter image contract. The SwiftUI backend compiles a temporary executable with swiftc, invokes ImageRenderer and cleans it up. The CI job exercises actual PNG production. An example is in examples/swiftui/Preview.swift.

## Compose prototype

Requires Linux/macOS, Java 17, Android SDK 34, and a project configured for Paparazzi. The example pins Paparazzi 1.3.4, Gradle 8.7, AGP 8.3.2 and Kotlin 1.9.24; compatibility with newer versions is not verified. A dedicated test uses Paparazzi's built-in HtmlReportWriter in a fresh temporary directory and copies its single PNG to FLUTTER_LENS_PNG, using the supplied width, height, pixel ratio and theme environment variables. It rejects record/verify modes and never selects an existing report image. No golden baseline is recorded. The normal Gradle unit test task is run with a precise class filter. The wrapper is preferred; the example can use Gradle 8.7 on PATH. See examples/compose/app/src/test/java/example/lens/LensPreviewTest.kt.

```sh
node bin/lens.mjs render --root examples/compose --framework compose --trusted --gradle-task :app:testDebugUnitTest --test-class example.lens.LensPreviewTest --pixel-ratio 1
```

MCP uses framework: compose, gradleTask and testClass. Native Compose setup is explicitly experimental; Windows and automatic discovery are not supported. Paparazzi reference: https://github.com/cashapp/paparazzi.

## Next

See [React Native backend research](REACT-NATIVE-RESEARCH.md) for a promising Fabric → Android Layoutlib approach, upstream licensing and distribution blockers, and acceptance criteria. Do not pretend browser rendering or Skia-only canvases are equivalent to native view rendering.

The separate [Skia research branch](https://github.com/mullermnm/flutter-lens/tree/research/rn-skia-headless) passed [its actual PNG test](https://github.com/mullermnm/flutter-lens/actions/runs/46986775125). It renders a compatible Skia scene, not ordinary RN views. It is not in the alpha npm package.
