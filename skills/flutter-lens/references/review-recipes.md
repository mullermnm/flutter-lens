# Reusable UI review recipes

Use real project code with explicit trust, synthetic fixtures and local artifacts. These commands are portable across skill hosts.

## Compare against a design reference

Place a matching-size PNG in the project (for example an exported Figma reference). Render the same logical viewport and pixel ratio:

```sh
flutter-lens review --trusted --file lib/dashboard.dart --widget DashboardPage --pixel-ratio 1 --reference reference.png --out-dir review-1
```

Outputs current.png, diff.png when comparable, review.json, actual layout diagnostics and measured comparison. The reference is never modified. If dimensions or PNG formats differ, the actual render is retained and comparison failure is explicit. MCP review_screen offers the same workflow and bounded image responses. Pixel differences are not aesthetic or semantic design-quality scores.

## Reusable state and animation-time cases

Create a project-relative JSON manifest. Each case has a unique lowercase name, a fixture or file/widget and optional viewport, steps and environment. For example:

```json
[
  {"name":"initial","file":"lib/interaction.dart","widget":"InteractionPage","pixelRatio":1},
  {"name":"expanded","file":"lib/interaction.dart","widget":"InteractionPage","pixelRatio":1,"steps":[{"action":"tap","key":"show-details"}]},
  {"name":"large-text","file":"lib/interaction.dart","widget":"InteractionPage","pixelRatio":1,"textScale":1.5}
]
```

```sh
flutter-lens cases --trusted --cases test/previews.json --out-dir ui-review
```

For loading/empty/error/populated states, provide distinct explicit fixture files or interaction steps. The renderer does not invent application data or mock dependencies automatically. Capture animation-time samples by using separately named cases with different pump durations or settleMs; each case reruns the fixture, so this is not continuous frame recording. Deterministic fixtures are necessary for meaningful comparisons. At most 8 cases, 12 actions per case; output includes per-case success/failure and elapsed times. Inspect each actual image; do not infer quality from metadata alone.

## Localized previews

Use explicit fixtures rather than treating RTL direction as translation. Flutter resolves translated resources using the app's localization delegates and supported locales. Keep those in the fixture. For example, in a project that already generates AppLocalizations and supports English and German, create a shared fixture helper under lib/previews/ (adapt the imports, theme, provider wrappers and screen to your project):

```dart
// lib/previews/localized.dart
import 'package:flutter/material.dart';
import '../l10n/app_localizations.dart';
import '../screens/home.dart';

Widget localizedPreview(Locale locale) => MaterialApp(
  debugShowCheckedModeBanner: false,
  locale: locale,
  localizationsDelegates: AppLocalizations.localizationsDelegates,
  supportedLocales: AppLocalizations.supportedLocales,
  home: const HomePage(),
);
```

```dart
// lib/previews/english.dart
import 'package:flutter/material.dart';
import 'localized.dart';
Widget buildPreview() => localizedPreview(const Locale('en'));
```

```dart
// lib/previews/german.dart
import 'package:flutter/material.dart';
import 'localized.dart';
Widget buildPreview() => localizedPreview(const Locale('de'));
```

Save the following as test/locales.json in the Flutter package:

```json
[
  {"name":"english","fixture":"lib/previews/english.dart","device":"compact","pixelRatio":1},
  {"name":"german","fixture":"lib/previews/german.dart","device":"compact","pixelRatio":1}
]
```

```sh
flutter-lens cases --trusted --cases test/locales.json --out-dir localized-review
```

Use locales supported by the real app; do not invent translations. Inspect each PNG for wrapping, truncation, font fallback and alignment, and check manifest.json for per-case failures. Use the app's real bundled fonts where possible. Fixture code controls the theme, direction and text scaling; do not pass direction/textScale to fixture cases. The fixture is illustrative and needs adaptation to your app, not an automatically generated locale switcher. It produces synthetic widget-test previews, not App Store-ready native screenshots. Use actual device/integration tests for system UI or platform-dependent layout. For visual regressions, compare against a baseline captured under matching locale, viewport, host, SDK and font conditions. See [Flutter internationalization](https://docs.flutter.dev/ui/internationalization).

## Flutter packages inside a Dart Pub workspace

If the repository root is a Dart Pub workspace rather than a Flutter package, select the actual member containing the screen. Resolve dependencies in the trusted workspace first; the member can use the shared package configuration. The CLI `--root` accepts the member directory:

```sh
flutter-lens doctor --root packages/ui_components
flutter-lens discover --root packages/ui_components
flutter-lens render --root packages/ui_components --trusted --file lib/dashboard.dart --widget DashboardPage --pixel-ratio 1 --out member-preview.png
```

Adapt the member, Dart file and widget names to the real project. For MCP, register the workspace root, then pass the workspace-relative member in each tool call. For example, `discover_screens` arguments are:

```json
{"project":"packages/ui_components"}
```

After explicitly trusting the workspace, a corresponding `render_screen` call on Alpha 13 or newer can use:

```json
{"project":"packages/ui_components","file":"lib/dashboard.dart","widget":"DashboardPage","pixelRatio":1,"imageMode":"file","outputFile":"member-preview.png"}
```

The file and outputFile arguments are relative to the selected member, while the returned workspacePath is relative to the configured workspace root. Open that actual PNG. Do not pass a workspace-wide trust flag for repositories you do not trust. This is a widget-test capture, not a replacement for Flutter's browser-based Widget Previewer or integration tests. An [upstream workspace resolution report](https://github.com/flutter/flutter/issues/190692) illustrates why selecting the actual member matters; it is not a Flutter Lens user report. The repository's integration suite already checks real rendering using the shared Pub workspace package configuration; the root-level MCP workflow has its own regression in the updated test suite.
