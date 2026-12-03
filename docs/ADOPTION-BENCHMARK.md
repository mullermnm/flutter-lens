# Live-agent adoption benchmark

This protocol tests whether Flutter Lens improves real agent workflows. CI installation and rendering evidence is not a substitute for these results. No live-agent results are claimed yet.

## Experiment

Use two fresh worktrees of the same public Flutter fixture at the same commit, with identical Flutter, Node, agent/model versions, permissions, time budget and task prompt. Randomize run order; use a new agent conversation for each trial. Baseline: agent's ordinary tools and workflow (including any available emulator or preview tools). Treatment: same tools plus the pinned Flutter Lens skill. Do not force the agent to call Lens in the primary trial; separately run an explicitly prompted trial to diagnose discovery failures.

Run at least three paired trials per task and agent, initially Codex and Claude Code. Repeat with Cursor and Antigravity when available. Record all failures and interruptions; do not select only successful screenshots.

| Task | Fixture | Independent acceptance criterion |
| --- | --- | --- |
| Responsive repair | Dashboard demo with deliberate text truncation | Required label fully visible at two declared compact widths; no new overflow |
| State preview | Four-state loading/empty/error/populated example | Correct visible state and expected content for each fixture |
| Accessibility repair | Text scale, RTL and tap-target sample | Required controls remain legible and usable; stated layout criteria pass |
| Reference implementation | Public design reference with matching viewport | Required elements and layout constraints met; report pixel differences only at matching dimensions |

Use the released artifact, not a moving branch. See [demo](DEMO.md), [usage](USAGE.md) and [publishing](PUBLISHING.md). Install the documented pinned skill from the README. Keep application dependencies synthetic and avoid production credentials.

## What to measure

- Primary: independent pass/fail of task acceptance criteria, reviewed without knowing the experimental arm when practical.
- Secondary: elapsed wall time, tool calls, model turns, render attempts, time to first screenshot, agent-selected versus explicitly prompted Lens invocation, and source changes.
- Record host OS, exact versions, fixture commit, agent settings and timeouts. Report unavailable token/cost values as null, not zero.
- Preserve reproducible nonprivate screenshots and command outputs; redact secrets and paths before publishing.
- Distinguish widget rendering from native/device correctness. Do not infer user satisfaction, aesthetic quality or general compatibility from pixel metrics.

Suggested JSON record:

```json
{
  "task": "responsive-repair",
  "trial": 1,
  "arm": "lens",
  "agent": "codex",
  "agentVersion": null,
  "model": null,
  "fixtureCommit": null,
  "lensVersion": "0.1.0-alpha.8",
  "flutterVersion": null,
  "nodeVersion": null,
  "os": null,
  "passed": null,
  "elapsedSeconds": null,
  "toolCalls": null,
  "modelTurns": null,
  "renderAttempts": null,
  "firstScreenshotSeconds": null,
  "lensInvokedWithoutPrompt": null,
  "failure": null,
  "evidence": []
}
```

Publish paired counts, medians and ranges with sample sizes; report negative results. No speed, token-saving or automatic invocation claim until measured. This protocol addresses the adoption benchmark in [product tasks](PRODUCT-TASKS.md).

## External feedback

Use the [agent feedback issue template](https://github.com/mullermnm/flutter-lens/issues/new?template=agent-feedback.yml). Ask testers to describe the host, supported or unsupported screen, whether the agent selected Lens, and the observed failure or improvement. A GitHub star is not evidence of a successful render.
