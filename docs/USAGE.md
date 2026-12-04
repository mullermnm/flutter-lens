# Flutter Lens usage guide

The commands below use the verified Alpha 14 GitHub prerelease. The npm `next` tag was last verified at Alpha 6; use the GitHub package for Alpha 14.

## Install

```sh
npx skills add mullermnm/flutter-lens@v0.1.0-alpha.14 --skill flutter-lens --agent '*' -g -y
```

For only four target clients, use `-a claude-code -a codex -a cursor -a antigravity` instead of the wildcard. Restart the client after installation if discovery is delayed. See [agent compatibility](../skills/flutter-lens/references/agent-compatibility.md). The upstream installer needs Node 22.20+; the renderer needs Node 20+ and Flutter SDK.

## CLI basics

From a trusted Flutter package directory, including a member package in a Dart Pub workspace:

```sh
npx --yes --package=https://github.com/mullermnm/flutter-lens/releases/download/v0.1.0-alpha.14/flutter-lens-dev-0.1.0-alpha.14.tgz flutter-lens doctor
npx --yes --package=https://github.com/mullermnm/flutter-lens/releases/download/v0.1.0-alpha.14/flutter-lens-dev-0.1.0-alpha.14.tgz flutter-lens discover
npx --yes --package=https://github.com/mullermnm/flutter-lens/releases/download/v0.1.0-alpha.14/flutter-lens-dev-0.1.0-alpha.14.tgz flutter-lens render --trusted --file lib/screens/home.dart --widget HomePage --out preview.png
```

The commands use the exact [Alpha 14 GitHub release tarball](https://github.com/mullermnm/flutter-lens/releases/tag/v0.1.0-alpha.14). The examples below assume the CLI is available on PATH; otherwise prefix each with the pinned npm exec invocation above.

### Fixtures

For required constructor arguments, providers, themes, routers or data models, use an isolated Dart file exporting `Widget buildPreview()`. See [example](../examples/basic/lib/preview.dart). Supply realistic synthetic data and local test doubles, never real payments or credentials.

```sh
flutter-lens render --trusted --fixture lib/preview.dart --out preview.png
```

For translated screens, use the [localized fixture recipe](../skills/flutter-lens/references/review-recipes.md#localized-previews) to retain your app's actual localization delegates, fonts and supported locales.

### Responsive previews

```sh
flutter-lens matrix --trusted --file lib/page.dart --widget Page --variants phone:light,compact:dark,tablet:light
```

Use `--device compact|phone|tablet`, custom width/height, pixel ratio, theme, settle duration and project-relative font override. The matrix writes PNGs and a per-variant manifest.

### Diagnose and compare

```sh
flutter-lens plan --file lib/page.dart --widget Page
flutter-lens render --trusted --file lib/page.dart --widget Page --diagnostics
flutter-lens inspect --file preview.png
flutter-lens compare --before baseline.png --after preview.png --out diff.png --threshold 8
```

Comparison supports same-size, non-interlaced 8-bit grayscale/RGB/RGBA PNGs composited over white. Results include changed pixels, bounds and channel differences, not an aesthetic score. Inspect the actual images. The diagnostics are bounded engine findings and heuristics, not accessibility certification.

## Optional local MCP

Follow the [local MCP setup guide](MCP.md) for Codex, Claude Code, Cursor, Claude Desktop or VS Code. It starts with discovery and adds workspace trust after you've reviewed the project. The official registry identifier is `io.github.mullermnm/flutter-lens`.

## Interactive review features

The verified GitHub release includes:

- [Interaction scenarios](../skills/flutter-lens/references/interaction-scenarios.md)
- [Reference review and named cases](../skills/flutter-lens/references/review-recipes.md)
- Element bounds, optional text, text scale, RTL and synthetic safe area — see [skill instructions](../skills/flutter-lens/SKILL.md)
- [Product task status](PRODUCT-TASKS.md)

## Troubleshooting

| Problem | What to do |
| --- | --- |
| Skill not discovered | Reload the host; select its explicit installer agent ID. |
| Flutter not found | Ensure Flutter SDK is installed and on the agent shell PATH. |
| Dependencies missing | In the trusted Flutter package, confirm `flutter_test` is declared under `dev_dependencies` with `sdk: flutter`, then run `flutter pub get` and `flutter-lens doctor`. |
| Widget needs providers or state | Create an explicit isolated buildPreview fixture. |
| No GoRouter found in context | Use a fixture with MaterialApp.router, the screen route and only the synthetic routes the scenario needs. |
| Image not visible to agent | Open the returned PNG with an image-reading tool. If unavailable, state that visual review is incomplete. |
| Native plugin missing | Use a supported test double or a real device for native integration. |

## Security and fidelity

Rendering runs trusted code with local permissions. Temporary harnesses are cleaned up; screenshots stay available. Do not share private screenshots or credentials. Fonts, native plugins and platform behavior may differ from a physical device. See [security](../SECURITY.md) and [verification evidence](VERIFICATION-EVIDENCE.md).
