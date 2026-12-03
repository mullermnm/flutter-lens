# Product research: make the skill earn its use

## Findings (2026-12-03)

- [Flutter Widget Previewer](https://docs.flutter.dev/tools/widget-previewer) supports isolated previews; [official Flutter AI tools](https://docs.flutter.dev/ai/tools) already teach layout, state and widget testing. Complement them with executable evidence rather than more generic Flutter guidance.
- [Print Widget](https://pub.dev/packages/print_widget_flutter) already offers screenshot and design-match workflows. Headless PNG generation alone is not differentiation.
- [Marionette](https://pub.dev/packages/marionette_flutter) supplies runtime screenshots and interaction for a running app. The Lens advantage is an earlier, isolated, device-free widget feedback loop; use a running app for native integration coverage.
- [Playwright MCP snapshots](https://playwright.dev/mcp/snapshots) pair structured references with real visual evidence. [Flutter widget tests](https://docs.flutter.dev/cookbook/testing/widget/tap-drag) support interaction and pumping. A bounded scenario API can produce changed widget state without a persistent native app.
- [Flutter Screenshot Matrix](https://pub.dev/packages/flutter_screenshot_matrix) demonstrates multi-device, language, theme and text-size axes; [golden_test](https://pub.dev/packages/golden_test) documents deterministic network image stubbing and font/theme setup. Fixtures and fidelity matter more than forcing skill invocation.

## Priorities

1. Zero-friction previews: existing doctor/discover/plan and fixture workflow; improve constructor, provider, router and asset recovery for real apps.
2. Visual feedback loop: existing real PNG, diff, responsive matrix and layout findings. New bounded scenario actions enable final-state capture after interaction (implementation requires CI).
3. Structured snapshots: next, bounded widget identity/geometry and semantics references with explicit privacy controls; use actual runtime evidence rather than guessing from pixels.
4. Deterministic states: reusable mock-data fixtures, locales, text scale, safe areas, animation snapshots and network image alternatives, without changing production code or silently hiding failures.
5. Speed: measure actual cold and repeated render time; reuse build work only where reliable. No unverified speed claims.
6. Adoption: evaluate real agent tasks with and without Lens; report completion rate, actual image review, number of iterations, time, token use, setup errors and repeat usage. Installation is not adoption. Publish representative app evidence, including failures.

Success means agents choose the skill because it reduces uncertainty and rework. Project rules are optional, not a coercive installation requirement. No claim of full native parity or universal compatibility.
