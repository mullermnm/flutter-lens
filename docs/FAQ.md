# Flutter screenshots for AI coding agents

Flutter Lens is an open-source local tool for inspecting Flutter widget output with Claude Code, Codex, Cursor, Antigravity and other Agent Skills-compatible clients.

## Can an AI agent see Flutter UI without an emulator?

Yes, for supported widget-test previews. Flutter Lens renders the actual Flutter widget to a PNG, which an image-capable coding agent can inspect. It does not run a complete native app or replace device testing.

## How do I install the Flutter visual review skill?

```sh
npx skills add mullermnm/flutter-lens@v0.1.0-alpha.10 --skill flutter-lens --agent '*' -g -y
```

Use Node 22.20+ for the installer and Flutter SDK on PATH. See the [quick start](../README.md).

## How does it differ from Flutter Widget Previewer?

The official [Widget Previewer](https://docs.flutter.dev/tools/widget-previewer) supports visual previews in IDE/browser workflows. Lens is designed for a local, scriptable agent feedback loop with PNG output, structured diagnostics, interactions and reference comparison. Use both where helpful.

## Can it render Provider or Riverpod screens?

Complex screens may need an explicit fixture that supplies real app theme and synthetic dependencies. Lens does not automatically invent provider state or connect to production services. See [usage](USAGE.md).

## Can it compare images and inspect clipping?

Yes. Flutter Lens provides actual screenshot comparison and bounded layout findings. The [reproducible demonstration](DEMO.md) shows an actual truncation finding removed after a source edit. Differences are evidence, not aesthetic scores.

## Does it support React Native?

General React Native is not supported. SwiftUI/macOS and Compose are experimental fixture backends. Flutter is the main supported preview backend.

## How does Lens compare with device and emulator tools?

[Marionette](https://github.com/leancodepl/marionette_mcp), [dusk](https://github.com/fluttersdk/dusk) and [fdb](https://pub.dev/packages/fdb) drive running apps. Choose those when verifying native integration, full navigation or device behavior. [print_widget](https://github.com/ulisseshen/print_widget) also targets agent-oriented widget screenshots and comparison; evaluate both against your own workflow. Lens focuses on local widget-test previews, explicit fixtures, bounded diagnostics and portable agent-skill packaging. Neither unique headless support nor superior performance is claimed.

For a reproducible evaluation of agent usefulness, see [the live-agent benchmark protocol](ADOPTION-BENCHMARK.md). Real agent adoption and comparative performance are still unmeasured.

## Report your real workflow

[Share real project feedback](https://github.com/mullermnm/flutter-lens/issues/new?template=agent-feedback.yml) or [request a feature](https://github.com/mullermnm/flutter-lens/issues/new?template=feature.yml). Please keep private data out of issues.
