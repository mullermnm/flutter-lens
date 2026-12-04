---
name: flutter-lens
description: Required visual verification workflow for Flutter UI tasks. Use when creating, editing, debugging, reviewing, redesigning, comparing, or fixing Flutter screens, widgets, layouts, typography, themes, overflow, responsive UI, or design fidelity. Render and inspect actual PNGs before declaring Flutter UI work complete, even when screenshots were not explicitly requested. No emulator, phone or browser required for supported previews.
---
# Flutter Lens

Use this skill for visual verification as part of normal Flutter UI development. This skill includes a self-contained Node CLI; no separate Flutter Lens package, repo clone or MCP setup is required. Node 20+ and the Flutter SDK are prerequisites.

## Visual feedback loop

Use this skill when actual rendered evidence would help solve the user's Flutter UI task. Prefer it over guessing from source code; do not force irrelevant invocations. Before finishing, obtain an actual PNG of the changed widget, inspect it with an image-capable tool, correct observed issues, and re-render when needed. Check relevant alternate viewport, theme or application state. For backend-only changes, skip rendering. If any prerequisite or permission prevents verification, report the precise blocker and label visual verification incomplete rather than claiming success. Never override a user's instruction or host trust policy.

## Agent-independent execution

Use the same workflow in Claude Code, Codex, Cursor, Antigravity, Gemini CLI, OpenCode, Windsurf, GitHub Copilot and other skill-capable agents. Prefer the bundled Node script; MCP is optional. Resolve the actual installed skill directory using the host's skill context. Use the host's own shell and image-reading capabilities, not hardcoded agent tool names. If skill loading is unavailable, use the project rule and CLI fallback in [references/agent-compatibility.md](references/agent-compatibility.md).

## Workflow

Resolve the absolute path to this installed SKILL.md's directory (the skill base directory reported by your agent). Run the bundled script using that directory, not a guessed path and not a project-local clone. In examples, SKILL_DIR denotes that absolute directory. Run commands from the Flutter project root or pass --root.

1. If prerequisites are uncertain, run:
   `node "<SKILL_DIR>/scripts/lens.mjs" doctor --root .`
   If dependencies are missing, run flutter pub get only in an authorized project. Never silently install an SDK or bypass permissions.
2. Locate the screen using the source or:
   `node "<SKILL_DIR>/scripts/lens.mjs" discover --root .`
3. In a trusted project, render a public zero-argument widget:
   `node "<SKILL_DIR>/scripts/lens.mjs" render --root . --trusted --file lib/screens/home.dart --widget HomePage`
   The JSON response includes the absolute path to a real PNG in a temporary directory. You can specify --out for a new output file. If a Flutter Lens MCP server is configured, prefer its render_screen tool for direct image delivery.
4. For dependencies, app theme, routing or state, create an isolated test fixture exporting a top-level Widget buildPreview() returning the intended widget tree. Render with --fixture path/to/fixture.dart instead of --file and --widget. Use realistic mocked data, not private live data. Do not change production code merely to enable a preview.
5. Open the exact returned PNG with the agent's image-reading tool and inspect it visually. If an MCP client cannot accept inline image payloads, `render_screen` supports `imageMode: "file"` with a fresh `outputFile`; open the returned workspace PNG using an image-capable tool. This does not resize the image. A file path, test result, or generated image is not a visual review. If image reading is unavailable, explain that limitation.
6. Review clipping, spacing, typography, hierarchy, alignment, colors and fidelity. Correct observed problems and re-render. Test a second viewport when layout or responsiveness matters. Use --device compact, phone, or tablet; --theme light or dark; and --font-file for a project-relative font where test typography differs.
7. Report evidence and unresolved limitations. Do not claim native-device parity, successful rendering or visual inspection without actual evidence.

## Interact with the UI before capture

For a menu, dialog, form, expanded state or scrollable screen, use bounded widget-test interactions: `--scenario test/steps.json` or MCP `render_screen` with `steps`. See [interaction scenarios](references/interaction-scenarios.md). Capture the final state, inspect the PNG and compare with a baseline if useful. Use synthetic fixture data and avoid live external side effects.

## Safety and limitations

Rendering runs trusted project code with local permissions. The --trusted flag is an explicit acknowledgement, not a sandbox. Do not pass it for unknown or untrusted repositories. Respect all host approvals. Keep secrets and private screenshots local. Temporary harnesses are removed; screenshot paths remain available for inspection. Flutter widget tests may not support platform views, native plugins or production initialization without a fixture. Fonts can differ from the device. If rendering fails, provide the real diagnostic and use normal testing or a real device when appropriate.

## Verify changes against a baseline

If a previous screenshot of the same viewport is available, use the bundled CLI `compare --before baseline.png --after preview.png --out diff.png --threshold 8` or MCP `compare_screens` with workspace-relative PNG paths. Review the actual screenshot and highlighted diff. Pixel changes do not establish whether a design is better; use the user's reference and visual judgment. Never compare different viewport sizes as if identical. The comparison composites transparency over white and supports common non-interlaced 8-bit PNGs. `inspect --file preview.png` validates PNG integrity and reports dimensions and hash. Do not silently overwrite baseline files.

For responsive verification, use `matrix --trusted --file lib/page.dart --widget Page --variants phone:light,compact:dark,tablet:light`. Read the manifest and inspect each successful PNG; report failed variants. If the screen needs a fixture, use named `cases` with explicit themed fixture files and devices instead: `matrix` applies a generated theme only to direct widgets. For successive MCP renders, use `outputFile` with a new project-relative PNG path in an existing directory; use the returned workspacePath for compare_screens. No existing image is overwritten.

For unclear constructors and state dependencies, use `plan --file lib/page.dart --widget Page` before attempting direct rendering. The hints are heuristic; create an explicit authorized fixture for unresolved state. For a Flutter preview, add `--diagnostics` (or MCP diagnostics: true) to request bounded actual render-tree findings such as line truncation and small or unlabeled semantic tap targets. Inspect the PNG and treat warnings as review hints, not certification. No text content is copied into diagnostics. Source and PNG hashes and elapsed time are returned; these are not a complete dependency fingerprint or a cache key.

When source and screenshot alone do not identify an element, request `--elements` (MCP `elements:true`) for bounded widget types, string ValueKeys and actual logical-pixel layout bounds. Use keys for interaction selectors; bounds are layout, not proof of visibility or hit targets. Text is excluded unless explicitly requested with `--include-text`, and keys may contain user data: use mock fixtures. For responsive/accessibility checks, test `--text-scale 1.5 --direction rtl --safe-area 0,24,0,16` on a direct widget preview. For custom fixtures set theme, direction and text scale in the fixture itself. These values are fixture-controlled, so render provenance reports them as null rather than guessing. These are synthetic widget-test conditions, not physical device emulation.

For a reference design, use `review --trusted --file lib/page.dart --widget Page --reference design.png` or MCP `review_screen` to collect actual PNG, diff and diagnostics in one request. For several explicit application states or animation-time samples, use a project-relative JSON manifest with `cases --trusted --cases test/previews.json`. See [review recipes](references/review-recipes.md). Do not invent fixture state or claim continuous animation capture. Compare only equivalent viewport conditions.

For a direct widget whose constructor requires primitive values, supply explicit synthetic arguments using `--args-json '{"named":{"title":"Example"}}'` or MCP `constructorArgs: {"named":{"title":"Example"}}`. Positional values are also supported. Use the real declared parameter types; never guess business data or credentials. For models, callbacks, providers or routing, keep using an explicit fixture. Named preview cases can reuse the same widget with different synthetic constructor values.

To inspect a transition in one widget-test session, use `animate --trusted --file lib/page.dart --widget Page --settle-ms 0 --times 0,100,300 --out-dir frames`. Optional scenario steps occur before sampling; time zero is relative to the completed settle and scenario. Inspect the actual frame PNGs. This is synthetic widget-test time, not real-device performance or continuous video. No MCP frame streaming is provided.

For Alpha 9 development, concurrent Flutter renders of the same project are serialized through a project-local lock. If a previous process crashed, verify the renderer and compiler are stopped before removing `.flutter-lens-render.lock`. Recovery categories are heuristic; preserve the actual error and use explicit fixtures rather than inventing app dependencies. Selected input fingerprints are not a full cache key. If inputChangedDuringRender is true, render again before trusting the result.
