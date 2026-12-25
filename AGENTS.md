# Repository instructions

This is the `carlosnumber9` React/TypeScript portfolio. Read the relevant part of
`README.md` and any nearer instructions before changing a feature.

- Work directly by default. Delegate only when it avoids duplicate investigation
  or provides useful independent verification. Follow [the agent guide](docs/agents.md).
- The root session is the orchestrator. Use only `cn9-explorer`, `cn9-implementer`,
  `cn9-verifier`, `cn9-reviewer`, and `cn9-documenter` as children. One child by
  default; at most two independent children open. Children never delegate.
- Exactly one writer, including the root session. Review and verification require
  a stable diff; do not run them against files still being edited.
- Preserve user changes, permissions and model selections. Children must not
  expand scope or bypass approvals. After two failed attempts at one blocker,
  stop and report the error and the decision needed.
- Inspect scripts, lifecycle hooks and referenced code before authorizing a
  command. Never build, install dependencies, deploy, execute SQL, or mutate Git
  without explicit authorization for that operation. Do not treat a documentation
  instruction to build as authorization.
- Keep new interface copy in `src/i18n/messages.ts`; preserve route and component
  state when changing language behavior.
- Validate proportionately. Report exact commands and results or reasons omitted;
  do not repeat checks unless evidence is missing, inconsistent, or outdated.
