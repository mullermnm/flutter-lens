# Interaction scenarios

Render a widget after interacting with it using Flutter's widget-test engine. This is useful for menus, dialogs, selected tabs, expanded cards, form states, and scrollable content. It is not an end-to-end native-device test. Actions execute trusted project code and can trigger callbacks. Use isolated fixtures and synthetic values; never exercise real payments, accounts or external side effects.

Create a small JSON array in the project, for example `test/lens-steps.json`:

```json
[
  {"action":"tap","key":"show-details"},
  {"action":"expectPresent","text":"Balance: 2400 ETB"}
]
```

```sh
flutter-lens render --trusted --file lib/interaction.dart --widget InteractionPage --scenario test/lens-steps.json --out expanded.png
```

MCP `render_screen` accepts the same array as `steps`. Both return a final-state PNG and the number of completed steps. Inspect that actual PNG. To compare before and after, render once without steps and once with steps, using the same viewport. Use a fixture to supply providers, mocked repositories and app state.

Supported actions: tap (one visible hit-testable key or text match), enterText (one key or text match to an editable widget, value), drag (one hit-testable selector, dx/dy logical pixels), expectPresent (one matching widget in the test tree, not a visibility assertion), pump (ms). Use string ValueKey selectors for stable matching. Ambiguous or missing selectors fail. Up to 12 steps, 500 characters per synthetic input, 2 seconds per explicit pump. Tap, enterText and drag still advance the test clock by 200 ms. expectPresent now observes the current tree without advancing time. If a scenario relied on the previous implicit wait after an assertion, add an explicit 200 ms pump. No arbitrary code field. Results capture the final state, not every intermediate frame; animations and native plugins remain subject to widget-test limitations.
