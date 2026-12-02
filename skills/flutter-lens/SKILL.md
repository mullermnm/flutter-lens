---
name: flutter-lens
description: Render actual Flutter widget screenshots for visual review without a browser or emulator. Use when creating, changing or reviewing Flutter UI.
---
# Flutter Lens

Use discover_screens, list_devices and render_screen or the documented CLI. Render only trusted projects.

1. Discover and inspect the relevant screen and constructor.
2. Use file and widget for a public zero-argument class, or a fixture exporting Widget buildPreview() for providers, mock data and themes.
3. Inspect the actual returned PNG. If MCP images are unavailable, save a PNG via CLI and open it with an image-reading tool.
4. Check spacing, hierarchy, typography, contrast, clipping and responsive behavior. Fix and re-render.
5. Report the real evidence and limitations. Never claim visual verification without seeing the image. Never replace actual rendering with generated art.

Do not alter production logic to make a preview compile. Widget tests cannot guarantee native-device fidelity.