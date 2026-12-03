# Rendering and package verification

Reviewed 2026-12-03 from [Verify run 46983527623](https://github.com/mullermnm/flutter-lens/actions/runs/46983527623), commit 95fe322e21a0f518a1db22c63c13805bb5760425. These observations apply to the tested commit, not automatically to later changes.

| Artifact | Evidence | Visual review |
| --- | --- | --- |
| Flutter dashboard, 390 × 844 | [Actual rendered screens](https://github.com/mullermnm/flutter-lens/actions/runs/46983527623/artifacts/15659588657) | Readable text and Material icons; savings card, balance and both transactions visible; no obvious clipping |
| Flutter fixture, 360 × 800 | Same artifact | Theme variation visible; smaller viewport keeps both transactions and amounts legible |
| SwiftUI standalone preview, 390 × 844 | [SwiftUI render](https://github.com/mullermnm/flutter-lens/actions/runs/46983527623/artifacts/15660753400) | Readable text, balance, card and activity list; no obvious clipping |
| Isolated skill install | [Installed skill render](https://github.com/mullermnm/flutter-lens/actions/runs/46983527623/artifacts/15661636056) | Automated installation/render passed; this particular image was not independently reviewed |
| npm candidate | [Release artifact](https://github.com/mullermnm/flutter-lens/actions/runs/46983527623/artifacts/15658948837) | Tarball contents inspected; offline installation into a separate directory succeeded on Node 22.16.0/npm 10.9.2; frameworks CLI and MCP initialize returned successfully |

Tarball: flutter-lens-dev-0.1.0-alpha.4.tgz
SHA-256: 56d91a44779b38e0e13a5f484c09f40d6b3b59adc1594fdf6b3651583ee24fb2

The screenshot review is qualitative, not a pixel-perfect comparison against physical devices. SwiftUI is a macOS fixture capture, not iOS rendering. The test screens are deliberately simple. Real application state, image loading, fonts, different device classes and live Codex/Claude visual review still require broader coverage. The older artifact is for review, not authorization to publish a newer main commit. Use the exact current verified release artifact when publishing.

## Final alpha candidate

[Run 46984427589](https://github.com/mullermnm/flutter-lens/actions/runs/46984427589) passed all jobs. The [Compose PNG artifact](https://github.com/mullermnm/flutter-lens/actions/runs/46984427589/artifacts/15660718954) was visually inspected; the example card, data and layout were legible without obvious clipping. The [release artifact](https://github.com/mullermnm/flutter-lens/actions/runs/46984427589/artifacts/15661513372) was installed offline and its CLI and MCP initialization passed independently. SHA-256 of flutter-lens-dev-0.1.0-alpha.4.tgz: 3c8fefec5691bc46533a5383dc600be42ea6ebbe650a4a7cc04433dbe7de0424.

[Skia research run 46986775125](https://github.com/mullermnm/flutter-lens/actions/runs/46986775125) passed. The [actual 390 x 844 canvas screenshot](https://github.com/mullermnm/flutter-lens/actions/runs/46986775125/artifacts/15662576304) was visually inspected: rounded shapes, card geometry and chart bars are visible. No text or ordinary RN native views were tested. This is separate research, not an additional supported framework in alpha.4.
