# Rendering performance and reproducibility

## Verified baseline

Alpha 8 integration run [47182188207](https://github.com/mullermnm/flutter-lens/actions/runs/47182188207), Linux actual-rendered-screens artifact 15762983053, contains four synthetic application-state timing records: 9080, 2637, 2638 and 2585 ms. The animation fixture's single session measured 9061 ms. All seven screenshots were inspected. These are actual CI measurements from one fixture, not a general speedup or cold-start guarantee.

## Repeat-input benchmark

Alpha 9 adds three consecutive renders of the same populated StatePage after dependency resolution. The integration test records elapsed time, OS, architecture, Node and Flutter versions, selected input fingerprints and actual image SHA-256, and requires identical PNG hashes within the same host/session. The CI output is repeat-render-benchmark.json. Measure before optimizing. Dependency resolution time is excluded, and the first render may benefit from existing SDK caches. Cross-host byte equality is not asserted.

## Cache policy

There is no screenshot cache yet. Selected inputs do not cover all transitive Dart imports, assets, SDK behavior, generated code or external state. A stale image is worse than a slow render. Any future opt-in cache must invalidate on all supported inputs and disable itself for unresolved or nondeterministic dependencies. The project lock serializes Lens renders only; it cannot coordinate external IDE builds or other unrelated tools. A crashed lock requires explicit owner verification before removal.

## Alpha 9 verified result

[Candidate verification 47197705097](https://github.com/mullermnm/flutter-lens/actions/runs/47197705097) passed all 12 jobs. Linux artifact 15769069558 contains three equal PNG SHA-256 hashes with elapsed times 9044, 2544 and 2596 ms, on Flutter 3.50.1 / Node 22.23.5 / Linux x64. These are same-host, same-input measurements only. No screenshot cache is implemented.
