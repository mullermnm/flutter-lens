# Universal mobile rendering development

Goal: one local PNG contract for different UI frameworks, no synthetic screenshots, no universal fidelity claims.

| Backend | Approach | Status |
| --- | --- | --- |
| Flutter | flutter test + RepaintBoundary | Linux real-render CI passed |
| SwiftUI | macOS swiftc + SwiftUI ImageRenderer | Experimental implementation; actual macOS verification pending |
| Android/Jetpack Compose | JVM layoutlib via Paparazzi | Research; no adapter yet |
| React Native | Investigate supported offscreen native renderers | Research; no adapter yet |

## SwiftUI prototype

Requires macOS 13+, Xcode command-line tools and Node 20+. Create a standalone Swift file importing SwiftUI and exporting @MainActor func buildPreview() -> some View. It must compile on macOS; this is NOT an iOS simulator or an iPhone-accurate renderer. The fixture may include app view source via repeated --source flags, provided the files are independently compilable and use no iOS-only APIs.

From a trusted workspace:
```sh
node /path/to/flutter-lens/bin/lens.mjs render --framework swiftui --trusted --fixture Preview.swift --out preview.png
```
The MCP render_screen tool accepts framework: swiftui, fixture and optional sources. Output shares the Flutter image contract. The SwiftUI backend compiles a temporary executable with swiftc, invokes ImageRenderer and cleans it up. The CI job exercises actual PNG production. An example is in examples/swiftui/Preview.swift.

## Next

Paparazzi can render Android/Compose via layoutlib without an emulator (https://github.com/cashapp/paparazzi). Build a reproducible version-pinned Android fixture and CI, then integrate an explicit test target without overwriting existing golden baselines. React Native's general native view tree is platform-bound; do not pretend browser rendering or Skia-only canvases are equivalent. Require verified offscreen rendering before exposing either as supported.
