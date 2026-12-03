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

## Alpha 5 cross-platform verification

The expanded branch run [47074282418](https://github.com/mullermnm/flutter-lens/actions/runs/47074282418) passed all nine jobs. The merge of PR #13 on main passed all nine again in [47075650043](https://github.com/mullermnm/flutter-lens/actions/runs/47075650043). Actual Flutter artifacts: [Linux](https://github.com/mullermnm/flutter-lens/actions/runs/47075650043/artifacts/15702354874), [Windows](https://github.com/mullermnm/flutter-lens/actions/runs/47075650043/artifacts/15703998868), [macOS](https://github.com/mullermnm/flutter-lens/actions/runs/47075650043/artifacts/15703792098). The corresponding branch artifacts were downloaded and visually reviewed: light-mode dashboard and fixture content was legible; the dark-mode dashboard used a hardcoded light background and had low contrast. This is a real example defect, not evidence of native fidelity. Alpha 6 corrects the example.

The exact [main release artifact](https://github.com/mullermnm/flutter-lens/actions/runs/47075650043/artifacts/15703013706) was downloaded and installed offline, and its SHA-256 matched the reviewed branch tarball: `ff0928397b58462f58d2e23fa968ed3cb29f7bfc741bbf79e1c6ea8998110235`. CLI device/framework discovery, PNG inspection and identical image comparison passed. The package has zero runtime dependencies. The approved public scope is a prerelease; npm/MCP Registry publication and actual Codex/Claude Code integration are not established by CI alone.

## React Native research

The Skia and Android native-view research prototypes were merged by PRs #14 and #15. The Android proof of concept passed [47073415229](https://github.com/mullermnm/flutter-lens/actions/runs/47073415229), producing a real Android Layoutlib PNG with View, Text, Image and ScrollView reconstruction. Its example was visually inspected. This is not execution of the React Native Fabric runtime or proof of general RN parity. Neither research prototype is packaged as a supported backend.

## Approved Alpha 6 — 2026-12-03

PR #16 merged at d74c91d1f2e70fbbb52b6bfdcc0005fe1c01c365. All nine jobs passed in [main run 47095698811](https://github.com/mullermnm/flutter-lens/actions/runs/47095698811). [Exact npm artifact](https://github.com/mullermnm/flutter-lens/actions/runs/47095698811/artifacts/15713705883), SHA-256 `4bcb2941d382a78bc71e41f942723d16cd9540181b767f525c195ef1b9836272`. Independently installed offline on Node 22.16.0 and npm 10.9.2; CLI framework discovery and actual PNG inspection succeeded. [Actual PNG and diagnostics artifact](https://github.com/mullermnm/flutter-lens/actions/runs/47095698811/artifacts/15711763694) includes fixed dark-mode compact dashboard (visually reviewed: readable text and transaction amounts), light dashboard and diagnostic fixture. The diagnostic fixture reports 49 scanned render objects, no truncated scan, and three findings: a line-limited 100 x 20 text paragraph, a 24 x 24 semantic tap-target bounds finding, and an unlabeled tap-target finding. These are engine evidence and heuristics, not accessibility certification. Linux, Windows and macOS actual Flutter render jobs passed. The package's Flutter capability metadata still contains an outdated note about other hosts pending. General React Native and live agent selection remain unverified. This is the frozen approved public alpha; subsequent improvements must use new versions.

## Public GitHub prerelease

[Release workflow 47156556583](https://github.com/mullermnm/flutter-lens/actions/runs/47156556583) succeeded. The [public release](https://github.com/mullermnm/flutter-lens/releases/tag/v0.1.0-alpha.6) contains the exact approved tarball and server.json. GitHub reports the approved SHA-256 digest 4bcb2941d382a78bc71e41f942723d16cd9540181b767f525c195ef1b9836272 for the tarball. The public GitHub release does not establish npm publication or MCP Registry registration.

## Alpha 7 public GitHub prerelease

All twelve main verification jobs passed in [47175216073](https://github.com/mullermnm/flutter-lens/actions/runs/47175216073), including actual Flutter rendering on Linux, Windows and macOS, four agent install/render jobs, and release packaging. [Release workflow 47178914702](https://github.com/mullermnm/flutter-lens/actions/runs/47178914702) created the immutable [Alpha 7 release](https://github.com/mullermnm/flutter-lens/releases/tag/v0.1.0-alpha.7). Tarball SHA-256: `1b95ff9ca19c6364cd87718f8249cb606d4a6914c4d69af6a95419d793571ff7`. Live agent behavior is not established by this installation matrix. npm and MCP Registry publication remain blocked by npm authorization (retry 47179607480).
