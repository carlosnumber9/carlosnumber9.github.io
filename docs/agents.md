# Lightweight portfolio agent team

Versioned profiles, not a generator or service. No new dependencies.
[Always-on rules](../AGENTS.md) apply in both clients.

## Roles

| Role | Use and deliverable |
| --- | --- |
| `cn9-orchestrator` | Root session: scope, acceptance criteria, approvals, direct work, complete diff review and final answer. OpenCode primary; in Codex this is the root session, not a sixth child. |
| `cn9-explorer` | Read-only multi-module tracing: entry points, paths, symbols, flow, evidence and unknowns. No shell/scripts. |
| `cn9-implementer` | Bounded implementation as sole writer: changed files, behavior covered, exact checks/results and pending work. |
| `cn9-verifier` | Independent execution/interpretation of exact authorized checks on a stable diff. No source/config edits. Report omissions and reasons. |
| `cn9-reviewer` | Read-only second look at a stable supplied diff: severity, path:line, impact, evidence; explicitly report no findings. No shell/scripts. |
| `cn9-documenter` | Substantial separate documentation as sole writer. Only assigned Markdown within `README.md` and `docs/*.md`; substantiate claims and check links. |

## Delegation, not a pipeline

1. Work directly for questions, small changes, short docs and routine checks.
   Before delegating, state what duplicated work it avoids or independent control
   it adds. No concrete benefit means no child.
2. One child by default; at most two open children, only for independent work.
   Close completed Codex threads before opening more. Exactly one writer,
   including the root; children never delegate. Do not review or verify a diff
   while another agent changes it.
3. Give each child a bounded handoff:

   ```text
   Goal and acceptance criteria:
   Allowed paths and operations (explicit write ownership, if any):
   Verified findings, source references or necessary excerpts:
   Applicable local instructions:
   Exact authorized commands (or none):
   Output: brief paths/symbols or changes/findings, evidence, checks/results,
           omitted checks and reasons, blockers.
   ```

   Pass references, not the full history. Children read only relevant rules and
   sources. The reviewer receives the actual stable diff/excerpts because shell
   is disabled. The root gathers that diff; it does not redo the review first.
4. The root inspects the complete diff and reconciles reports. Avoid log dumps
   and repeated checks unless evidence is missing, discrepant or stale.
5. Missing profile or unresolved model: work directly or report the blocker.
   Never invent model availability or silently replace a role. After two failed
   attempts on the same blocker, escalate with the error and required decision.
   Children cannot bypass approvals or authorize their own expanded scope.

## Models and client differences

| Roles | OpenCode V2 | Codex local |
| --- | --- | --- |
| Explorer, verifier, documenter | `openai/gpt-6-luna#high` | `gpt-6-luna`, `high` |
| Implementer, reviewer | `openai/gpt-6.2-sol#medium` | `gpt-6.2-sol`, `medium` |
| Root | Inherit existing selection; Sol/medium preferred for new selections | Preserve existing root model and effort |

At installation, the OpenCode model tool confirmed both IDs and variants.
Codex's local `models_cache.json` listed both IDs and supported efforts; no Codex
CLI was available to confirm a live request. A cached listing is not a guarantee
of current account access. No prices, quotas or savings are assumed.

Keep an existing model selection. Sol/high is an explicit exception for complex
tasks or high-risk review, not the default. If a client cannot resolve a listed
model, omit `model` (and Codex `model_reasoning_effort`) in that profile to inherit,
or work in the root session and report the limitation.

OpenCode profiles use native V2 ordered `permissions` rules. Children deny all
actions except their narrow tool set, including delegation and unlisted
integration tools. Explorer/reviewer have neither edit nor shell. Verifier shell
requires approval, with no edit permission; implementer edits/shell also require
approval. Documenter edits require approval and are limited to the agreed
documentation envelope; the handoff must narrow it to specific files.
Environment-file reads still require approval.

Codex uses five standalone `.codex/agents/*.toml` profiles and the root session
as orchestrator. `.codex/config.toml` caps open child threads at two without
changing sandbox, approval policy, root model or enabling disabled features.
Children inherit sandbox and approvals: read-only and Markdown-only instructions
are **not** separate security sandboxes. Shell is additionally disabled in the
explorer, reviewer and documenter profiles. No custom per-child sandbox is claimed.
OpenCode's concurrency/writer limits are workflow rules, not a configured
thread-count enforcement mechanism.

## Relevant verification commands

Inspect current `package.json`, lifecycle hooks and referenced code before
authorizing commands; these are available checks, not blanket permission:

- `npm run test:routing`: Node's tests in `tests/portfolioRoute.test.mjs`.
- `npm run test:i18n`: `tests/locale.test.mjs` and `tests/textMotion.test.mjs`.
- Both require Node.js 22.6+ and use `--experimental-strip-types`.
- `npm run typecheck` invokes `tsc --noEmit`; compilation/typechecking still
  requires explicit authorization. There is no `test` or `lint` npm script.
- `npm run build` chains typechecking and Vite build: do not run it to validate
  agent configuration. A build/dependency install/deploy needs separate consent,
  even though the Writing guide recommends building before publication.

Configuration-only validation needs YAML frontmatter, JSON and TOML parsing,
matching agent names, permission-order checks, relative links and full diff
inspection. Do not install a parser just to validate these files.

## Discovery and one bounded smoke test

Distinguish three levels: parsing/structural validation, client discovery, actual
execution. Report each honestly; none implies the next.

- OpenCode reloads local profiles on save; use `/reload` if needed. Confirm
  `cn9-orchestrator` in primary selection and the five `cn9-*` children in the
  subagent catalog. With an available V2 CLI, `opencode api get /api/agent` from
  this location can inspect discovered agents. The local `default_agent` applies
  to new/unselected sessions, not an already selected agent/model.
- In a trusted local Codex project, confirm the five exact `cn9-*` names in the
  client's agent listing before spawning. Project config may be ignored until
  trusted. Preserve any stricter inherited concurrency limit and do not reactivate
  expressly disabled delegation. Check models in that client's current picker;
  a TOML parse or cached model list does not prove discovery or execution.
- Run **one** `cn9-explorer` after discovery, with no shell or edits:
  “Read only `src/portfolioRoute.ts`, `src/usePortfolioNavigation.ts` and relevant
  rules. Identify route parsing and navigation entry points and their relation;
  cite paths/symbols and unknowns in at most eight bullets. Commands: none.”
  Stop on a missing profile/model instead of silently trying a built-in.

Installation checks: YAML/JSON/TOML parsing, name/model consistency, ordered
permission decisions and local links/source paths passed. One `cn9-explorer`
request using Luna/high completed with an eight-bullet route map; it identified
`readPortfolioRoute`, `createPortfolioUrl` and `usePortfolioNavigation` and
explicitly excluded callers outside its scope. This confirms that role resolved
and executed through the current harness, not that every new profile or permission
was loaded by both clients. Full OpenCode registry inspection and Codex
discovery/execution remain unverified; neither CLI was available on PATH.
No application tests or builds were needed for this configuration-only change.

## Examples in this repo

- **Direct:** clarify `README.md`'s shareable URL examples; inspect
  `src/portfolioRoute.ts`, edit the small paragraph and check affected links.
  No child adds useful independent work.
- **Useful delegation:** ask `cn9-explorer` to trace route restoration through
  `src/portfolioRoute.ts`, `src/usePortfolioNavigation.ts` and their React callers
  before a navigation change. Its short source map avoids sending a long trace
  to the root. The root then implements directly or makes a bounded assignment;
  verification/review are optional decisions based on the actual risk.

Format references: [OpenCode agents](https://opencode.ai/docs/agents),
[V2 permissions](https://opencode.ai/docs/permissions),
[Codex subagents](https://developers.openai.com/codex/agent-configuration/subagents).
