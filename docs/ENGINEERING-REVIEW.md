# Engineering review — beyond alpha.4

The verified alpha has a working core, but an open-source visual verification product needs more than proof of PNG generation.

| Priority | Gap found | Development work / acceptance |
| --- | --- | --- |
| P0 | Header-only PNG validation allowed invalid image payloads | Implement CRC and bounded scanline validation, real encoded fixtures and corruption tests (alpha.5). |
| P0 | No measurable visual regression loop | Implement same-viewport pixel comparison, diff image, bounds and thresholds via CLI/MCP (alpha.5). Validate actual images and separate design judgment from metrics. |
| P0 | No persistent MCP screenshot path for later comparison | Add workspace-confined opt-in output path, reject overwrite/traversal/symlink escapes (alpha.5). |
| P1 | Only Linux actual Flutter capture verified | Add Windows/macOS real capture CI, not only JS unit tests (alpha.5). |
| P1 | One screen state and viewport per invocation | Add bounded responsive matrix and per-variant diagnostics/timing/manifest (alpha.5). |
| P1 | Automatic setup for real apps is heuristic | Design versioned fixture contract and explicit dependency planning; test constructor arguments, providers, routing, mock platform channels and assets. See #4. |
| P1 | MCP implementation lacks mature cancellation and schema validation | Add SDK-backed conformance, request/response budgets, cancellation, output fallback and process cleanup. See #6. |
| P1 | Flutter layout fidelity not benchmarked | Add fixture corpus, fonts and images, safe areas, locale/RTL, dynamic text scaling, loading/error states and physical-device references. See #5. |
| P1 | React Native native layout fidelity | Research branch has demonstrated actual Android PNG from standard RN component tree, not Fabric. Test representative components and replace approximate layout with actual Yoga/native mount integration. See #2/#3. |
| P2 | No deterministic render provenance | Add versioned manifest with framework, SDK, fixture fingerprint, viewport and environment; opt-in caching must invalidate on code/dependency changes. |
| P2 | Slow or leaking renderer processes | Benchmark cold/warm renders on public fixtures, harden process-tree termination and concurrent per-project locking. |
| P2 | No accessibility analysis | Collect semantics/layout bounds from actual renderer, identify clipping and contrast risks, distinguish heuristics from accessibility certification. |
| P2 | Supply chain and reproducibility | Pin CI action versions by SHA, verify dependencies, add dependency review and reproducible release checks. Keep credential-dependent releases owner-authorized. |

Do not merge an unverified change into the reviewed alpha release. All implemented items require actual CI and appropriate visual inspection; this review is not a stable-release claim.
