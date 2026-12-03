# Publishing Flutter Lens

## Approved scope

Alpha 5 is an open-source developer preview, not a stable or certified native-device renderer. The maintainer has elected to gather live Codex and Claude Code results after publishing the alpha. Do not assert that those clients have been verified. Stable promotion remains gated on real client and representative application testing.

## Verified release candidate

Use [Verify run 47075650043](https://github.com/mullermnm/flutter-lens/actions/runs/47075650043), commit d7d82dfc0dacf9519ec76cab4e780fd4db91b7df. All nine jobs passed, including actual Flutter PNG rendering on Linux, macOS and Windows, responsive render batches, installed skill integration, Compose PNG capture, three OS unit jobs and release packaging. Download [npm-release-candidate](https://github.com/mullermnm/flutter-lens/actions/runs/47075650043/artifacts/15703013706) and extract it.

Tarball: flutter-lens-dev-0.1.0-alpha.5.tgz
SHA-256: ff0928397b58462f58d2e23fa968ed3cb29f7bfc741bbf79e1c6ea8998110235

The exact tarball was independently installed offline and CLI and MCP initialization passed. The exact package hash matches the independently reviewed branch artifact. The bundled example's dark-mode contrast needs improvement; the actual screenshots exposed that limitation. Alpha 6 work is separate from this approved candidate. Do not rebuild a newer revision under the same package version once this version is published.

## First npm release (owner authorization)

On the maintainer's machine, in the extracted release directory:

    npm login
    npm whoami
    npm view flutter-lens-dev name version --registry=https://registry.npmjs.org

If the name exists, confirm your account owns the package and the target version has never been published. If it is not found, attempt publication only after confirming the package identifier is intended; a 404 does not reserve a name. For permission errors or a name collision, stop. Do not publish to another owner's package. Enable 2FA and complete any interactive npm challenges yourself.

    npm publish ./flutter-lens-dev-0.1.0-alpha.5.tgz --access public --tag next
    npm view flutter-lens-dev@0.1.0-alpha.5 version dist.integrity mcpName
    npx --yes --package=flutter-lens-dev@0.1.0-alpha.5 flutter-lens devices

Do not send npm credentials or tokens to anyone. The prerelease is intentionally tagged next, not latest.

## Official MCP Registry

Once the public npm version is visible, open [Publish verified prerelease](https://github.com/mullermnm/flutter-lens/actions/workflows/publish.yml), choose main, enter Verify run ID 47075650043, choose registry-only, and check approve_alpha_release only after reviewing this release. The workflow verifies a completed main-branch run, checks all required jobs, checks the verified commit is an ancestor of main, checks out that exact commit, downloads its artifact, validates its metadata and confirms the registry npm tarball integrity matches the approved artifact. GitHub OIDC authenticates the MCP namespace io.github.mullermnm/flutter-lens.

Alternatively, use the official mcp-publisher binary from https://github.com/modelcontextprotocol/registry/releases, in the extracted release directory:

    mcp-publisher validate server.json
    mcp-publisher login github
    mcp-publisher publish server.json

Use an account authorized for the namespace. Never overwrite a published version. Verify the public registry listing before advertising it. The workflow and live registry publication have not yet been exercised end to end.

## Subsequent releases

Configure npm trusted publishing in the published package settings for GitHub owner mullermnm, repo flutter-lens, workflow publish.yml and environment public-release. Restrict that GitHub environment to main and require maintainer approval where supported. Then use npm-and-registry mode for a new, verified immutable alpha version. See https://docs.npmjs.com/trusted-publishers/ and https://modelcontextprotocol.io/registry/quickstart.

## Stable release

Live Codex and Claude Code automatic skill discovery, actual image inspection, real app fixtures and native-fidelity limitations must be reviewed before a stable release. General React Native remains unsupported. Both React Native research prototypes are merged into the source repository, but neither is shipped as a supported backend in this alpha.
