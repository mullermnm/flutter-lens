# Maintainer release guide

Current candidate: flutter-lens-dev@0.1.0-alpha.4 (proposed registry identifier; confirm name availability and publisher ownership before publication).

## Gate

Pass all Flutter release checks (unit matrix, real Flutter render, skill installation, packed package smoke). Inspect real images and run the actual Codex/Claude client test. SwiftUI and Compose are experimental; do not market them as verified native support. Review the exact commit and npm tarball. Do not publish an unverified stable version.

## npm

On a maintainer machine, authenticate with npm login and confirm npm whoami. Enable account 2FA and complete any interactive prompts. Check npm view flutter-lens-dev name version (404 may mean not published, but does not reserve the name). If the name belongs to someone else, choose a scoped package you own and update package.json, its matching executable name, server.json and docs before publishing.

Download the npm-release-candidate artifact from the successful Verify workflow, extract it and inspect the tarball. Run npm publish ./flutter-lens-dev-0.1.0-alpha.4.tgz --access public --tag next only after verifying the release checklist. Alternatively use npm pack from the reviewed repository revision. Do not publish from an old artifact. Verify with npm view flutter-lens-dev@0.1.0-alpha.4 and test a fresh npx installation. Keep the prerelease on next, not latest. Never share npm credentials or tokens in issues, chats or source. Future releases can use npm trusted publishing via GitHub OIDC after configuring the exact authorized workflow and ownership.

## MCP Registry

Metadata lives at server.json. The npm package must be published first, with mcpName matching the server name io.github.mullermnm/flutter-lens. Install mcp-publisher from the official https://github.com/modelcontextprotocol/registry/releases page. Run mcp-publisher validate server.json, mcp-publisher login github, and mcp-publisher publish server.json from the verified release directory. Authenticate as the GitHub owner. If your installed publisher version differs, consult its --help. Do not publish until the npm package and exact version are live and the metadata matches. Official guide: https://modelcontextprotocol.io/registry/quickstart.

The registry config requests the workspace path and keeps execution trust disabled until explicitly opted in. MCP clients must support image content. Do not claim that the registry listing automatically installs the skill.
