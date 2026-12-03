# Product implementation backlog

Scope: useful visual feedback that agents choose voluntarily. Do not claim completion without actual evidence.

| Task | Acceptance | Current status |
|---|---|---|
| A7.1 Cross-agent packaging | Install and render from Claude Code, Codex, Cursor, Antigravity paths; test all four | Prior installation matrix passed; latest candidate retest |
| A7.2 Interaction previews | Tap, text input, drag, presence, bounded pump; real final-state PNG and errors | Tap/presence real Linux test passed on previous commit; latest retest |
| A7.3 Runtime element evidence | Widget type, string ValueKey, geometry; privacy-aware optional text; actual fixture | Implemented, integration pending |
| A7.4 Responsive accessibility conditions | Text scale, RTL, safe-area inputs; actual PNG and fixture constraints | Implemented, integration pending |
| A7.5 Reference verification | Same-size screenshot diff + actionable region metrics; no false design score | Integrated review command and MCP tool implemented; tests pending |
| A8.1 Real application state fixtures | Reusable user-authored loading/empty/error/populated mocks, provider/router guidance | Alpha 8: explicit primitive constructor arguments and real four-state fixture added; integration pending; complex providers/mocks open (#4) |
| A8.2 Animation inspection | Alpha 8 single-session bounded frame sampling implemented; actual render test pending; no native FPS/continuous video |
| A8.3 Reduce repeated render cost | Benchmark first; reliable dependency invalidation and opt-in cache | Open (#10) |
| A8.4 Adoption benchmark | Run representative UI tasks with and without Lens; measure real success/time/iterations | Open (#1) |
| A8.5 Full native renderers | Fabric/Yoga React Native, broader native parity | Open (#2/#3) |

Release only a verified immutable version. Skill installation is not proof of live agent behavior. No account credentials in source or logs.
