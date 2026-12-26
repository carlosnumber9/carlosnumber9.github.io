# ESLint to Oxlint coverage

The [coverage snapshot](lint-rule-coverage.json) records the active rules from
`ESLint.calculateConfigForFile` for `tests/tooling.test.mjs` (64 errors),
`vite.config.mts` (69 errors), and `src/App.tsx` (131 entries, including the two
duplicate Hooks checks). It also records the overrides for `Veil.tsx`,
`LanguageProvider.tsx`, and `Writing.tsx`. Native names and type-checking
requirements were checked against `oxlint --rules --format json` at Oxlint
1.99.0. This is a rule inventory, not a proof of identical diagnostics.
Of the 62 React entries, 43 map to 31 distinct native rules and 19 have no
replacement in this configuration.

## What stays in scope

- JavaScript (`.js`, `.mjs`) keeps the core recommended checks, including
  `no-undef`. TypeScript (`.ts`, `.tsx`, `.mts`) keeps the previous
  TypeScript-specific selection. The separate `tsc --noEmit` check catches
  unresolved names and type errors within the TypeScript project, whose
  `tsconfig.json` includes `src`, `build`, and `vite.config.mts`. TypeScript
  files elsewhere are not guaranteed to be type-checked. Prettier remains the
  formatter.
- The Node environment applies to the linted files, and browser globals are
  added only for `src/**/*.{ts,tsx}`, matching the old additive scopes. Oxlint's
  built-in environment tables replace the `globals` package, so the exact
  names and mutability metadata are not guaranteed identical.
- React rules are enabled only for `src/**/*.{ts,tsx}`. `dist` and
  `node_modules` are excluded. There are no broad category suites, JS plugins,
  or TypeScript type-aware rules. Warnings still fail `npm run lint`.
- `Veil.tsx` disables `react/set-state-in-effect`; `Writing.tsx` disables
  `react/no-danger` for sanitized Markdown output, but does not disable
  `react/no-danger-with-children`. The old timeout and `flushSync` exceptions
  have no corresponding native rule to suppress.

## Core and TypeScript mappings

The snapshot's `core*` lists map each old ESLint name to the same native core
name at error severity. The `typescriptSameName` list maps the same suffix
from `@typescript-eslint/` to Oxlint's native `typescript/` namespace, also at
error severity. Matching names keep the rule's intent and compatible options;
they do not guarantee that all cases or suggestions match.

- The three `typescriptNativeCore` entries (`no-array-constructor`,
  `no-unused-expressions`, `no-unused-vars`) map from `@typescript-eslint/`
  to TypeScript-aware native core implementations that do not need type
  information from a compiler. `no-unused-vars` explicitly checks catch
  bindings and does not inherit Oxlint's implicit underscore exemptions.
  The TS override also enables `reportVarsOnlyUsedAsTypes` to match the old
  rule's treatment of value declarations used only in type queries. Native
  `no-unused-vars` skips `.d.ts` files and does not support ESLint's script-mode
  `/* exported */` directive.
- `preserve-caught-error` keeps the effective built-in error selection and
  `requireCatchParameter: false`; Oxlint does not expose ESLint's optional
  `errorClassNames` setting, which was empty here.
- `no-octal` and `no-dupe-args` have no native rule. The parser rejects legacy
  octal literals and duplicate simple parameters in `.mjs` and `.js` files
  with explicit ESM syntax. A `.js` fixture with no `import` or `export` was
  not rejected for legacy octal even under `"type": "module"`. This is parser
  coverage for recognized strict modules, not a general replacement for
  the old rules.

## React mappings and differences

The snapshot maps each old entry, grouped by its previous severity, to its
native replacement or `null` if there is none. React replacements, including
same-name ones, are behavioral approximations:

- **Hooks:** `rules-of-hooks` and `exhaustive-deps` each collapse two checks
  into one native error. The native analysis and recognized Hook cases may
  differ. The CLI reports `react-hooks(...)` diagnostic codes even though the
  config uses `react/`.
- **Compiler diagnostics:** `error-boundaries`, `purity`, `set-state-in-effect`,
  `set-state-in-render`, `static-components`, `unsupported-syntax` and
  `use-memo` have same-name ports. The installed catalog lists them as opt-in
  and not TypeScript type-aware. They use Oxlint's bundled React Compiler
  analysis, not a project compiler dependency or an application transform.
  Their behavior can differ, for example native `purity` exempts async
  components. `void-use-memo` additionally covers returns and unused results
  from the old `use-memo` check.
- **Keys:** `jsx-key` replaces `no-missing-key` and `jsx-no-key-after-spread`.
  It checks shorthand fragments and uses `checkKeyMustBeforeSpread` to check
  key placement. Duplicate-key checking is disabled because it was not in
  the old selection.
- **Lifecycles and state:** `no-unsafe` with `checkAliases: true` bans both the
  deprecated unprefixed lifecycle names and their `UNSAFE_` variants. The
  latter move from warning to error because the rule has one severity.
  The three lifecycle-specific `setState` rules and `no-direct-mutation-state`
  retain their intent but class recognition and nested-call handling can
  differ. `hook-use-state` checks destructuring and symmetric names, but
  drops the old `use-state` check for expensive eager initializers.
- **Children:** `no-react-children` groups the five `React.Children` checks
  into a broader check; `no-clone-element` is separate. API/alias resolution
  can differ. `no-children-prop` covers both previous JSX children-prop checks
  and also checks `createElement` props. It uses warning severity instead of
  a separate error for conflicts with nested children; warnings still fail CI.
- **Nested components:** `no-unstable-nested-components` uses its own
  component/render-prop heuristics. It does not replace the dedicated nested
  `lazy` check.
- **JSX and HTML:** The native array-index-key, comment-textnode, namespace,
  unsafe HTML and void-element checks retain the intent but use native
  recognition of values, elements and props. `jsx-no-script-url` checks
  recognized JSX URL props. `iframe-missing-sandbox` catches the unsafe
  `allow-scripts allow-same-origin` combination and also warns on missing or
  invalid values, beyond the old unsafe-combination check.
- **Legacy DOM APIs:** `no-find-dom-node` and `no-render-return-value` replace
  the corresponding checks, but the latter does not ban every call to legacy
  `ReactDOM.render`.

### Coverage not carried forward

No selected native counterpart exists for the following checks. Generic API
or syntax bans would not reproduce them; they are not silently replaced with
broader rules.

- Class/component checks: `no-access-state-in-setstate`, `no-create-ref`,
  `no-forward-ref`, `no-nested-lazy-component-declarations`,
  `no-unnecessary-use-prefix`, `no-unused-class-component-members`.
- JSX and server component checks: `jsx-no-leaked-dollar`,
  `jsx-no-leaked-semicolon`, `rsc-function-definition`.
- React API checks: `dom-no-flush-sync`, `dom-no-hydrate`, `dom-no-render`,
  `dom-no-use-form-state`.
- All six `web-api-no-leaked-*` advisories: event listeners, fetch,
  IntersectionObserver, intervals, ResizeObserver, and timeouts.

The existing production event listeners have explicit cleanup, and
`ProjectCard` disconnects its IntersectionObserver. Active timeouts have
cleanup in `useScrollCue`, `MainLayout`, `textMotion`, and `useVeilTheme`.
`Veil` clears its timer collection on unmount and uses `latestLayerCount`
to ignore stale callbacks; it does not cancel each timer when its effect
reruns. `src` currently does not use fetch, `setInterval`, or `ResizeObserver`.
This inspection and the fixture tests are not substitutes for automatic leak
checks on future additions.
