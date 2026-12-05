# Issue-led product discovery

Reviewed December 3, 2026. Nine targeted Flutter issues and one community discussion are a qualitative sample, not representative market research. Closed issues are historical signals, not assertions that upstream bugs persist. Read-only observation; no promotional comments on external issues.

## Baseline

Our own repository snapshot: 1 star, 0 forks; 12 maintainer-authored non-PR issues in the returned history (11 open, one closed). No independently authored customer issue was found. Stars are not active users. See [source snapshot](research/issue-signals.json) for nine external issue references and reported reaction/comment counts.

## Who to build for

| Segment | Job to be done | Evidence | Next validation |
| --- | --- | --- | --- |
| Flutter developers using coding agents | Inspect existing and generated screens without full app launch | Flutter #115704, #159342; [mobile studio skill workflow](https://www.reddit.com/r/FlutterDev/comments/1t5xkja/these_are_the_skills_our_mobile_app_studio_uses/) | Actual agent selects tool, opens PNG, improves widget |
| Flutter teams doing visual review | Check fonts, compact layouts, state and regression | #95733, #75391, #174568, #184182, #59755 | Same fixture compared across environments with explicit provenance |
| Developers of complex Flutter apps | Resolve provider, plugin, image and initialization blockers | #178317; [official preview constraints](https://docs.flutter.dev/tools/widget-previewer) | Realistic provider/plugin examples, bounded failure recovery |
| Offscreen widget capture users | Render an isolated widget to PNG | #40064 | Distinguish dev previews from production in-app image export |

The fourth group is adjacent demand, not the core audience. Do not imply Lens solves production widget export. The native Flutter Widget Previewer already supports isolated previews, so the differentiator is agent-consumable PNGs, interaction evidence, and iterative review in a local headless process.

## Product priorities from the evidence

1. Real-project setup: actionable error categorization, font readiness report, explicit local fixture recipes, dependencies and provider detection. Do not silently stub network responses or replace data.
2. Reproducibility: record SDK and OS, relevant input fingerprints, and measured cold/repeated timings. Cache only after reliable invalidation design.
3. Real-agent usefulness: collect successful image inspection and repeat usage, not only installs or screenshots.
4. State and layout coverage: use explicit mocked loading/empty/error data, RTL/text scale/size tests. Preserve actual app theme where possible.

## Feedback loop

Use the repository's Real project feedback and Feature request forms. Each week the read-only collection workflow snapshots issue activity and publicly observable repository metadata. It does not post to third-party trackers, gather user profiles, or simulate engagement. Review issue bodies manually before prioritizing, deduplicate by problem, distinguish external reports from maintainer tasks, and attach evidence to acceptance criteria. Record the reasons for a decision in this document. Use Python for bounded research collection/reporting; retain zero-dependency JavaScript runtime and introduce TypeScript where typed interfaces materially improve maintainability, not a rewrite for its own sake.

## December 4, 2026 — screenshot timing and runtime boundaries

These are external signals. They do not represent Flutter Lens installs or usage.

| Source and date | Signal and current workaround | Fit and acceptance |
| --- | --- | --- |
| [Flutter #167873](https://github.com/flutter/flutter/issues/167873), April 26, 2025 | Firsthand integration-test screenshots differed after taps or scrolls despite `pumpAndSettle`. The issue was closed as a duplicate. Flutter documents that a continuously animated widget never settles. | Adjacent evidence for explicit capture time. On the same host and fixture, inserting a read-only observation must preserve the image hash, and adding an explicit pump must advance the frame. |
| [Dart AI #356](https://github.com/dart-lang/ai/issues/356), February 21, 2026 | Firsthand agent workflow could not match browser pixels to the Dart widget tree. The author's partial workaround reused an IDE-driven debug session with a separate browser tab whose viewport could differ. The issue is closed. | Lens already returns PNG and optional widget geometry from the same headless render. Verify geometry and the PNG describe the same viewport. A runtime browser or native-device session remains a separate job. |
| [FlutterDev physical-device QA discussion](https://www.reddit.com/r/FlutterDev/comments/1r0big2/using_dart_mcp_flutter_driver_for_automated_qa_on/), February 2026 | Firsthand workflow used Dart tools, physical iOS hardware, stable widget keys, screenshots and hot restart. | Device reports corroborate the value of screenshots and stable selectors. Use live device tooling for native behavior and backend checks. |
| [Android emulator tooling discussion](https://www.reddit.com/r/androiddev/comments/1x6gspf/anyone_letting_agents_drive_their_app_on_the/), reviewed December 4, 2026 | Argent's creator sought feedback. Commenters described alternative device workflows using Android CLI and ADB. A tool introduction is not independent evidence that users need an emulator-free workflow. | Treat this as alternatives research. Leave Logcat, Perfetto, and device input to runtime tools. |

Two independent upstream reporters described visual verification problems in different test environments. Only one reported screenshot nondeterminism. The precise Lens bug was reproduced separately: the generated harness advanced the fake clock by 200 ms after `expectPresent`, so an assertion changed the capture time. The regression uses the existing animated widget and compares screenshots with no assertion, with the assertion, and after an explicit pump.

[Marionette](https://github.com/leancodepl/marionette_mcp) adds a debug binding to a running Flutter app and exposes screenshots and interactions over a VM service connection. [Flutter Widget Previewer](https://docs.flutter.dev/tools/widget-previewer) isolates annotated widgets in Flutter Web; native plugin APIs are outside its supported surface. Flutter Lens's widget-test PNG and geometry pair fits isolated screen review when native services can be replaced with a fixture. Use these runtime tools when the behavior depends on platform services.

## December 4, 2026 — font warnings in successful captures

The [April 9, 2026 Fluent UI report](https://github.com/bdlukaa/fluent_ui/discussions/1319) describes cross-platform golden tests failing with the author's application font. Their workaround explicitly loads a test font. [Flutter #174568](https://github.com/flutter/flutter/issues/174568), already in the baseline above, describes a separate font-availability problem during golden capture. These are two first-person reports about font fidelity broadly. Neither reports Flutter Lens usage. The [Flutter test font guide](https://github.com/flutter/flutter/wiki/Flutter-Test-Fonts) describes the test fallback and FontLoader.

Flutter Lens already attempts to load declared assets. A captured screenshot could still hide that a loader failed: the Flutter child printed a warning, while the returned PNG metadata suggested fonts were loaded. Acceptance: a failed font loader with an otherwise successful PNG returns actionable font guidance in the render result and excludes raw child paths. Preserve Flutter's test fallback and continue to use a live tool such as Marionette when native text fidelity needs device validation.

## December 4, 2026 — discover screens built with hooks

[Riverpod's Hooks guide](https://docs-v2.riverpod.dev/de/docs/essentials/first_request#flutter_hooks-considerations-combining-hookwidget-and-consumerwidget) documents its two provider-aware hook base classes. [Flutter Hooks' API](https://pub.dev/documentation/flutter_hooks/latest/flutter_hooks/) also documents plain and stateful hook widgets. In the [April 29, 2026 firsthand Riverpod report](https://github.com/rrousselGit/riverpod/issues/4751), the developer's app used two independent provider scopes and needed to preserve their behavior. Their workaround was changing the affected ConsumerWidget constructor call. That one issue illustrates provider context complexity; it does not report a Lens discovery failure or establish prevalence.

The Lens CLI was reproduced separately: discover omitted HookWidget and Riverpod Hooks screens that were present beside a recognized ConsumerWidget. The workaround was to identify the source file and widget manually, then use a fixture for provider state. Acceptance: discover lists all four documented hook base classes, including a prefixed Dart import, and the planner recognizes a hooks_riverpod import and recommends a fixture. A Flutter widget-test fixture retains explicit provider state, while Marionette or a device-based agent can exercise the running app's actual state and navigation.

## December 4, 2026 — styled labels in screenshot metadata

[Flutter #195755](https://github.com/flutter/flutter/issues/195755), opened November 1, 2026, gives a firsthand widget-test reproduction in which screen-reader semantics remain stale even as the configured label changes. Its open fix is upstream. [Flutter #170705](https://github.com/flutter/flutter/issues/170705), opened June 16, 2025, asks for a scalable check for clipped text. The DEV tutorial's existing comment independently suggests checking larger user text settings. These sources describe adjacent accessibility concerns. Only the DEV comment responds to our educational tutorial, and none reports using Flutter Lens.

A separate Lens reproduction inspected generated Dart: with visible labels enabled, the snapshot read only `Text.data`, omitting labels styled with `Text.rich`. Looking at the PNG was the workaround. Acceptance: the existing Flutter interaction fixture returns the visible styled label when opted in, omits the screen-reader-only replacement, and emits no text by default. Native assistive-technology behavior still requires a running app or device test. Use the official Widget Previewer for annotated Flutter Web previews and tools such as Marionette for running-app inspection.

## December 4, 2026 — router-dependent interaction previews

A [December 22, 2023 firsthand GoRouter widget-test report](https://stackoverflow.com/questions/77703670/unable-to-test-navigation-using-gorouter-in-my-flutter-app) reproduced a failed tap after a test replaced the app's normal router with a bare MaterialApp. The suggested workaround was to keep the actual router in scope. [GoRouter's own tests](https://github.com/flutter/packages/blob/main/packages/go_router/test/go_router_test.dart) exercise explicit route fixtures. This is one independent report of the exact exception, not direct Flutter Lens product feedback or evidence of prevalence.

A separate Lens reproduction fed that real exception text into the render failure path. Lens returned only generic fixture guidance. Acceptance: a failed preview preserves the Flutter error and identifies a missing router with a concrete MaterialApp.router fixture path. Keep only synthetic state and the routes the scenario uses. The headless path validates the fixture's navigation; runtime tools such as Marionette or a device agent cover the full app and native interactions.

## December 4, 2026 — project-aware Flutter SDK diagnosis

[FVM's project commands](https://fvm.app/documentation/guides/basic-commands) document project-pinned Flutter invocations. A [December 17, 2019 firsthand FVM report](https://github.com/leoafarias/fvm/issues/39) asked for a reusable project-level pin because the old absolute symlink could not be shared across checkouts. This is historical evidence of demand for per-project SDK identity, with no Flutter Lens usage implied.

Lens already launched renders in the selected Flutter package. A directory-sensitive test launcher showed that `doctor --root` instead checked the caller's directory and could report a different SDK. Acceptance: invoke doctor from outside the project with a simulated directory-aware Flutter launcher and verify it probes the selected canonical local package. This aligns Doctor with the render process while leaving SDK installation and version selection to the developer's configured launcher.

## December 4, 2026 — offstage elements in screenshot snapshots

The existing [Dart AI #356 report](https://github.com/dart-lang/ai/issues/356) describes a widget tree and screenshot from different viewports. It is adjacent evidence for keeping metadata tied to what the agent can inspect. It is one external report about tree-to-image alignment, with no reported use of Flutter Lens. [Flutter's onstage traversal](https://api.flutter.dev/flutter/widgets/Element/debugVisitOnstageChildren.html) excludes subtrees that the normal test finders skip. Offstage widgets can still have measured bounds even though they are not painted.

The generated Lens element snapshot walked all children, so a laid-out hidden branch could look like a visible element. Acceptance: the real interaction fixture keeps its visible styled text and button key but omits the deliberately offstage label and key. The snapshot still uses render bounds and does not infer occlusion or replace native accessibility testing.

## December 4, 2026 — shared dependency resolution during a preview

Two independent upstream threads report tools looking in the wrong place for Pub workspace dependencies. In [Dart Pub #4699](https://github.com/dart-lang/pub/issues/4699), opened October 30, 2025, running one of six workspace apps repeatedly resolved dependencies even after pub get. Another user in that thread reported script failures. Flutter corrected its package-config lookup in [flutter/flutter#186740](https://github.com/flutter/flutter/pull/186740). In [Flutter #190692](https://github.com/flutter/flutter/issues/190692), opened August 7, 2026, the Widget Previewer failed to resolve a workspace member from the root. The reporter could start it from the member or add redundant path dependencies. These are firsthand upstream reports about lookup, separate from the Lens reproduction.

Lens could already render a resolved member, but a fixture that rewrote the shared package configuration during capture returned `inputChangedDuringRender: false`. Acceptance: report the shared configuration fingerprint without an absolute path, flag its rewrite or removal, and keep an unchanged workspace render stable. Before this fix, avoid changing dependency resolution during capture and rerender if pub get ran concurrently. The check covers selected inputs. Marionette attaches to a running app and device-based agents exercise platform behavior when the preview depends on native services.

## December 4, 2026 — Fail before an avoidable screenshot run

An [October 24, 2026 firsthand Cursor report](https://forum.cursor.com/t/page-capturescreenshot-hangs-for-minutes-while-other-browser-tools-still-work/175979) describes retrying screenshots while other browser tools still worked. This is one report about feedback-loop delays in a different product. Its workaround was to use the other working inspection tools or abort the stalled capture. It is neither a Flutter Lens report nor the same defect.

A separate MCP reproduction requested an occupied output path and received a missing-widget error, proving that the renderer opened the project before rejecting the unusable destination. Pick a fresh path as the documented workaround. Acceptance: report the occupied path before widget lookup, preserve the original PNG, and keep exclusive creation to handle a concurrent writer. The goal is to remove an avoidable render attempt, with no speed claim for successful previews.

The same failure order was independently reproduced in the CLI: a second `demo --out preview.png` started Flutter with an occupied filename. The CLI regression checks the demo, standalone render, and reference-review entry points. Existing artifacts must remain intact, missing parent directories must be reported before rendering, and exclusive writes must still handle races.

## December 4, 2026 — skip unused diff images during file-only review

[Marionette #131](https://github.com/leancodepl/marionette_mcp/issues/131), opened October 7, 2026, describes switching between live Flutter apps and interrupting a session when connecting took minutes. The reporter used a client timeout and linked a workaround that reuses device sessions. The October 24 Cursor screenshot timeout above is a second independent report about interrupted visual iteration. These are firsthand reports in runtime tools, with different causes from the Lens regression here.

A Lens reference review requested in file mode still encoded a diff PNG that the server discarded. To reproduce without the Flutter SDK, supply a fixed current PNG with one changed pixel and compare against a baseline. Acceptance: the file-only path keeps the actual PNG, diagnostics and the same change metrics as inline mode, and does not create a diff PNG. The default inline and CLI review paths still produce a diff. This removes unnecessary processing without claiming a measured speedup.

## December 4, 2026 — file-only reference review for agent hosts

A [January 23, 2026 Playwright MCP report](https://github.com/microsoft/playwright-mcp/issues/1326) describes a VS Code Copilot session receiving inline screenshots despite its omit setting, eventually hitting an HTTP 413 response. It is one firsthand report of image-payload pressure in another tool and is closed. No Flutter Lens usage is implied. The existing Lens workaround is to save a render in file mode and run CLI review separately.

Lens advertised an output file for `review_screen` but rejected that option. Acceptance: file-mode review writes a new project-relative current PNG, returns its hash, path and comparison metadata, and emits no inline image. Default inline review stays available and CLI review can save the diff. This is isolated widget review; native interaction still needs a running app or runtime tool.

## December 4, 2026 — metrics-only comparison of existing screenshots

Two independent agent-host reports describe problems caused by inline screenshot payloads. [Codex #44126](https://github.com/openai/codex/issues/44126), September 9, reports incomplete PNG base64 in exported session records and mentions setting size limits for the screenshot tool. [Paperclip #3126](https://github.com/paperclipai/paperclip/issues/3126), April 8, reports stalled runs and lost session metadata after screenshot output filled the capture buffer. Its author proposed incremental stream parsing and a larger buffer. The earlier Playwright report above is adjacent evidence from a third host. These reports concern other tools.

Lens reproduced the remaining gap by calling `compare_screens` on two existing PNGs: the default emits an inline diff, and there was no way to request only metrics. CLI compare without `--out` is the existing workaround. Acceptance: `includeDiff: false` gives exactly the same metrics with no image, while the default still returns a diff and paths stay confined to the workspace. The metrics support CI or agent checks of already captured PNGs. Use the diff or source images for visual judgment and a running app for native behavior.

## December 4, 2026 — keep artifact paths scoped to a workspace member

Two independent firsthand reports describe agents losing the intended project directory. [VS Code #321727](https://github.com/microsoft/vscode/issues/321727), June 17, 2026, reports that starting an isolated worktree session from a package re-anchors it to the repository root. The reporter considered repository-root instructions and tasks too broad. A [Cursor report](https://forum.cursor.com/t/shell-tool-working-directory-parameter-silently-ignored-in-multi-root-workspaces-commands-run-in-first-workspace-root-instead/158937) from April 24, 2026 shows shell calls using the wrong repo despite an explicit directory. An explicit directory change worked as a fallback. The reports cover different agent hosts and do not report Flutter Lens usage.

Lens reproduced a separate path mismatch after a member preview: the PNG readers rejected the same project argument that rendering accepted. Passing a workspace-relative path was the workaround. Acceptance: a workspace PNG and a member PNG with the same basename resolve to different files according to the selected scope. A member-scoped comparison keeps existing metrics, and references outside the selected directory are rejected. The real Flutter fixture checks that a member render can be inspected with the same scope and image hash. Runtime tools remain useful when validating the running app on a device.

## December 4, 2026 — first-render recovery for localized widgets

A [firsthand report on Stack Overflow](https://stackoverflow.com/questions/69862833/flutter-how-to-test-localized-widgets) reproduces a Flutter widget test failing when pumped outside the application's localization context. The answer wraps the widget in MaterialApp with the app's locale configuration. One firsthand report was verified. A [September 8, 2026 tutorial](https://flutterlocalisation.com/blog/flutter-widget-test-applocalizations-null) describes the same fixture pattern and is educational vendor material. [Flutter's TextField migration note](https://docs.flutter.dev/release/breaking-changes/text-field-material-localizations) documents the explicit missing-ancestor error. These sources do not report Flutter Lens usage.

Feeding the documented Flutter error into the Lens preview runner reproduced generic recovery. Acceptance: preserve the original error and point to the app wrapper, delegates and locales only for an explicit localization diagnostic. Keep unrelated null assertions generic. The Flutter regression pairs a TextField outside its app wrapper with a successful wrapped capture. Run full locale and native input checks in the actual application when the widget fixture cannot represent them.

## December 4, 2026 — first-render recovery for bundled assets

[Flutter #111285](https://github.com/flutter/flutter/issues/111285), opened September 9, 2022, is a firsthand report about assets loading in an app while a widget test could not resolve them. Flutter closed that historical regression as fixed. [Flutter's asset guide](https://docs.flutter.dev/ui/assets/assets-and-images) documents declaring local and package assets through pubspec.yaml. The guide is technical documentation. This is one verified external report, with no Lens usage implied.

Lens reproduced the separate diagnostic gap by returning Flutter's missing asset error for a package PNG through its preview runner. Acceptance: retain the exact key and original error and identify the selected project's or owning package's asset declaration. Keep the existing font-specific recovery. A test fixture can substitute a declared synthetic asset, while a full running-app check covers native and runtime resource handling.

## December 5, 2026 — missing Flutter executable on the first MCP render

Two firsthand agent-host reports show that a terminal invocation can work while a host fails to spawn or resolve its tool. [Claude Code #58510](https://github.com/anthropics/claude-code/issues/58510), May 12, 2026, reports a Windows npx command-shim failure and discusses explicit shim resolution. A [Cursor report](https://forum.cursor.com/t/firebase-mcp-plugin-fails-to-start-on-macos-with-enoent-resources-lib/165144), July 8, 2026, reports an npm prefix failure and suggests configuring the absolute system npx path or an explicit prefix. These reports describe other tools and different causes.

With an empty PATH, Lens MCP discovered a widget using Node but the first render failed to start Flutter and returned generic fixture advice. Acceptance: preserve the original launch error and explain how to set PATH for the actual host process and verify its Flutter version. The fixture uses a real MCP process on Unix, plus a separate test for the English Windows command diagnostic. Other missing executables keep generic recovery. [Flutter PATH setup](https://docs.flutter.dev/install/add-to-path)
