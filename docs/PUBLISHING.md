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


## Account-authorized CI publication

The Publish verified prerelease workflow is manual-only. It downloads the exact npm artifact produced by a completed Verify run on the current main commit, checks the required Flutter jobs, checks the package version and namespace, validates server.json with a version-and-checksum-pinned official publisher, and authenticates to the MCP Registry using GitHub OIDC. Experimental backend jobs are tracked separately and do not certify support. The maintainer must confirm visual and live-agent review before dispatch.

For the first npm package version, publish the verified tarball manually from your authenticated terminal using the instructions above. Then open https://github.com/mullermnm/flutter-lens/actions/workflows/publish.yml and dispatch main in registry-only mode with the verified run ID. This avoids sharing any token. For subsequent releases, in npm package settings configure Trusted Publishing for GitHub user mullermnm, repository flutter-lens, workflow publish.yml, environment public-release, and allow npm publish. Configure the GitHub public-release environment to restrict deployments to main and require maintainer review where supported. Use npm-and-registry mode only after configuring this trust relationship. The workflow is prepared but its live publication has not been tested. Official npm instructions: https://docs.npmjs.com/trusted-publishers/ . Registry OIDC instructions: https://modelcontextprotocol.io/registry/github-actions .

If an npm version is already published, use registry-only to avoid attempting to overwrite an immutable release. Do not authorize publication if the package name belongs to another publisher. If the registry publication fails, inspect the logs and retry registry-only for the same verified version.
