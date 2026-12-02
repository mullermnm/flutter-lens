# Security

Flutter Lens executes arbitrary Dart project code using the invoking user's permissions. It is not a sandbox. Only authorize trusted workspaces; never point it at an entire home directory. Do not run elevated. No external service or telemetry is included. Path validation, timeouts and temporary harness cleanup are defense in depth, not isolation.

Report vulnerabilities using GitHub's private vulnerability reporting if enabled, or contact the maintainer privately. Do not post exploit details or credentials in public issues. The alpha has no security-support SLA.