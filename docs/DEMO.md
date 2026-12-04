# Reproducible README demonstration

## Get a first screenshot

With Node.js 20+ and Flutter on PATH, run the pinned GitHub release from a writable directory:

```sh
npx --yes --package=https://github.com/mullermnm/flutter-lens/releases/download/v0.1.0-alpha.11/flutter-lens-dev-0.1.0-alpha.11.tgz flutter-lens demo --out preview.png
```

If the CLI is on PATH, run `flutter-lens demo --out preview.png`. From a source checkout, use `node bin/lens.mjs demo --out preview.png`. The command renders a bundled savings screen in a temporary Flutter package, prints the path to the PNG and cleans up the temporary package. The first run may download dependencies.

## README before-and-after demo

The demo is an editorial walkthrough of real Flutter widget renders, not a recording of an autonomous agent. This distinction matters: live agent behavior requires separate acceptance testing.

The script copies the example project into a temporary directory, renders an intentionally truncated savings goal label, asserts the real render engine reports truncation, replaces the fixed-width container with Expanded, re-renders, asserts that the text-truncated finding is gone, and compares the actual PNGs. The original project is never edited. The GIF adds explanatory captions to those screenshots without inventing terminal output, rendering times or quality scores.

## Regenerate

Run with the Flutter SDK, Node 22, Python 3.12, Pillow 11.3.0 and DejaVu fonts:

    node scripts/demo/render-demo.mjs /absolute/path/to/released/package/bin/lens.mjs /tmp/lens-demo
    python scripts/demo/compose-demo.py /tmp/lens-demo

Use a new output directory. CI downloads and checksum-verifies the immutable Alpha 7 tarball before invoking the renderer. The resulting evidence.json records screenshot hashes, actual truncation counts and changed pixels. The workflow stages the assets on a separate branch for review, never directly on main. Check all four frames visually before embedding the GIF.

Research: [VHS](https://github.com/charmbracelet/vhs) demonstrates reproducible scripted terminal demos, [asciinema](https://docs.asciinema.org/getting-started/) recommends GIFs for image-only embedding, and [Playwright's agent documentation](https://playwright.dev/mcp/introduction) demonstrates concrete tasks and capabilities rather than abstract feature claims. Flutter Lens uses real screenshot evidence and a small self-contained walkthrough instead of a synthetic recording or a terminal-only demo.

## Verified result

[Generation run 47179856623](https://github.com/mullermnm/flutter-lens/actions/runs/47179856623) succeeded. All four GIF frames were visually inspected. The actual test detected one text-truncated finding before the source edit and zero afterward; comparison at threshold 8 identified 545 changed pixels. This is one intentionally constrained example, not a comprehensive accessibility or agent performance benchmark.

- [Before](assets/demo/before.png) / [After](assets/demo/after.png) / [Diff](assets/demo/diff.png)
- [Machine-readable evidence](assets/demo/evidence.json)
- [Animated walkthrough](assets/demo/demo.gif)
