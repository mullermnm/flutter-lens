# Issue-led product discovery

Reviewed December 3, 2026. Nine targeted Flutter issues and one community discussion are a qualitative sample, not representative market research. Closed issues are historical signals, not assertions that upstream bugs persist. Read-only observation; no promotional comments on external issues.

## Baseline

Our own repository snapshot: 1 star, 0 forks; 12 maintainer-authored non-PR issues in the returned history (11 open, one closed). No independently authored customer issue was found. Stars are not active users. See [source snapshot](research/issue-signals.json) for nine external issue references and reported reaction/comment counts.

## Who to build for

| Segment | Job to be done | Evidence | Next validation |
| --- | --- | --- | --- |
| Flutter developers using coding agents | Inspect existing and generated screens without full app launch | Flutter #115704, #159342; [mobile studio skill workflow](https://www.reddit.com/r/FlutterDev/comments/1t5xkja/these_are_the_skills_our_mobile_app_studio_uses/) | Actual agent selects tool, opens PNG, improves widget |
| Flutter teams doing visual review | Check fonts, compact layouts, state and regression | #95733, #75391, #174568, #184182, #59755 | Same fixture compared across environments with explicit provenance |
| Developers of complex Flutter apps | Resolve provider, plugin, image and initialization blockers | #178317; [official preview constraints](https://docs.flutter.dev/tools/widget-previewer) | Realistic provider/plugin examples, bounded failure recovery |
| Offscreen widget capture users | Render an isolated widget to PNG | #40064 | Distinguish dev previews from production in-app image export |

The fourth group is adjacent demand, not the core audience. Do not imply Lens solves production widget export. The native Flutter Widget Previewer already supports isolated previews, so the differentiator is agent-consumable PNGs, interaction evidence, and iterative review in a local headless process.

## Product priorities from the evidence

1. Real-project setup: actionable error categorization, font readiness report, explicit local fixture recipes, dependencies and provider detection. Do not silently stub network responses or replace data.
2. Reproducibility: record SDK and OS, relevant input fingerprints, and measured cold/repeated timings. Cache only after reliable invalidation design.
3. Real-agent usefulness: collect successful image inspection and repeat usage, not only installs or screenshots.
4. State and layout coverage: use explicit mocked loading/empty/error data, RTL/text scale/size tests. Preserve actual app theme where possible.

## Feedback loop

Use the repository's Real project feedback and Feature request forms. Each week the read-only collection workflow snapshots issue activity and publicly observable repository metadata. It does not post to third-party trackers, gather user profiles, or simulate engagement. Review issue bodies manually before prioritizing, deduplicate by problem, distinguish external reports from maintainer tasks, and attach evidence to acceptance criteria. Record the reasons for a decision in this document. Use Python for bounded research collection/reporting; retain zero-dependency JavaScript runtime and introduce TypeScript where typed interfaces materially improve maintainability, not a rewrite for its own sake.
