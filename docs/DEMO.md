# Reproducible README demonstration

The demo is an editorial walkthrough of real Flutter widget renders, not a recording of an autonomous agent. This distinction matters: live agent behavior requires separate acceptance testing.

The script copies the example project into a temporary directory, renders an intentionally truncated savings goal label, asserts the real render engine reports truncation, replaces the fixed-width container with Expanded, re-renders, asserts that the text-truncated finding is gone, and compares the actual PNGs. The original project is never edited. The GIF adds explanatory captions to those screenshots without inventing terminal output, rendering times or quality scores.

## Regenerate

Run with the Flutter SDK, Node 22, Python 3.12, Pillow 11.3.0 and DejaVu fonts:

    node scripts/demo/render-demo.mjs /absolute/path/to/released/package/bin/lens.mjs /tmp/lens-demo
    python scripts/demo/compose-demo.py /tmp/lens-demo

Use a new output directory. CI downloads and checksum-verifies the immutable Alpha 7 tarball before invoking the renderer. The resulting evidence.json records screenshot hashes, actual truncation counts and changed pixels. The workflow stages the assets on a separate branch for review, never directly on main. Check all four frames visually before embedding the GIF.

Research: [VHS](https://github.com/charmbracelet/vhs) demonstrates reproducible scripted terminal demos, [asciinema](https://docs.asciinema.org/getting-started/) recommends GIFs for image-only embedding, and [Playwright's agent documentation](https://playwright.dev/mcp/introduction) demonstrates concrete tasks and capabilities rather than abstract feature claims. Flutter Lens uses real screenshot evidence and a small self-contained walkthrough instead of a synthetic recording or a terminal-only demo.
