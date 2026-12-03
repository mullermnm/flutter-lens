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
