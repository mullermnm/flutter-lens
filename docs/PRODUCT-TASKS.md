# Product implementation backlog

Scope: useful visual feedback that agents choose voluntarily. Do not claim completion without actual evidence.

| Task | Acceptance | Current status |
|---|---|---|
| A7.1 Cross-agent packaging | Install and render from Claude Code, Codex, Cursor, Antigravity paths; test all four | Alpha 7 and Alpha 8 all four installation jobs passed |
| A7.2 Interaction previews | Tap, text input, drag, presence, bounded pump; real final-state PNG and errors | Alpha 7 complete CI passed; Alpha 8 retest passed |
| A7.3 Runtime element evidence | Widget type, string ValueKey, geometry; privacy-aware optional text; actual fixture | Alpha 7 released; Alpha 8 retest passed |
| A7.4 Responsive accessibility conditions | Text scale, RTL, safe-area inputs; actual PNG and fixture constraints | Alpha 7 released; Alpha 8 retest passed |
| A7.5 Reference verification | Same-size screenshot diff + actionable region metrics; no false design score | Alpha 7 released; Alpha 8 retest passed |
| A8.1 Real application state fixtures | Reusable user-authored loading/empty/error/populated mocks, provider/router guidance | Alpha 8 actual four-state integration passed; complex providers/mocks open (#4) |
| A8.2 Animation inspection | Alpha 8 single-session actual render test passed; no native FPS/continuous video |
| A8.3 Reduce repeated render cost | Benchmark first; reliable dependency invalidation and opt-in cache | Alpha 8 baseline measured; Alpha 9 repeated-input benchmark added, CI pending; caching open (#10) |
| A8.4 Adoption benchmark | Run representative UI tasks with and without Lens; measure real success/time/iterations | Open (#1) |
| A8.5 Full native renderers | Fabric/Yoga React Native, broader native parity | Open (#2/#3) |

Release only a verified immutable version. Skill installation is not proof of live agent behavior. No account credentials in source or logs.

Alpha 9 development: cross-process Flutter lock, selected-input fingerprints and recovery categories implemented; CI pending. Cache invalidation, full dependency fingerprint and representative performance benchmark remain open.
