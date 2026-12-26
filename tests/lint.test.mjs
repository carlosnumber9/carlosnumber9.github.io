import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const config = new URL('../.oxlintrc.json', import.meta.url);
const cli = fileURLToPath(
  new URL('../node_modules/oxlint/bin/oxlint', import.meta.url),
);

const lint = async (t, files) => {
  const root = await mkdtemp(path.join(tmpdir(), 'portfolio-lint-'));
  t.after(() => rm(root, { force: true, recursive: true }));
  await copyFile(config, path.join(root, '.oxlintrc.json'));
  for (const [file, contents] of Object.entries(files)) {
    const destination = path.join(root, file);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, contents);
  }
  const result = spawnSync(
    process.execPath,
    [cli, '--deny-warnings', '--threads=1', '--format=json', '.'],
    { cwd: root, encoding: 'utf8' },
  );
  assert.ifError(result.error);
  assert.equal(result.signal, null, result.stderr);
  assert.ok(result.stdout, result.stderr);
  const { diagnostics } = JSON.parse(result.stdout);
  return { status: result.status, diagnostics };
};

const assertRules = ({ status, diagnostics }, expected) => {
  assert.equal(status, expected.length ? 1 : 0, JSON.stringify(diagnostics));
  assert.deepEqual(
    diagnostics.map(({ code }) => code).sort(),
    [...expected].sort(),
    JSON.stringify(diagnostics),
  );
};

test('lint accepts a typed component and Node tooling and ignores generated output', async (t) => {
  const result = await lint(t, {
    'src/Card.tsx': 'export const Card = () => <p>{window.location.host}</p>;',
    'tools/check.mjs': 'export const check = () => Array(process.pid, 1);',
    'dist/broken.js': 'export const = ;',
    'node_modules/example/broken.js': 'export const = ;',
  });
  assertRules(result, []);
});

test('lint reports TypeScript restrictions without running a compiler check', async (t) => {
  const result = await lint(t, {
    'src/check.ts': `
      const _unused = 1;
      export const value: any = Array(1, 2);
      null as unknown;
      export const outsideLint = needsTypeChecking;
    `,
  });
  assertRules(result, [
    'eslint(no-array-constructor)',
    'eslint(no-unused-expressions)',
    'eslint(no-unused-vars)',
    'typescript(no-explicit-any)',
  ]);
});

test('lint reports conditional Hooks, incomplete dependencies, and missing keys', async (t) => {
  const result = await lint(t, {
    'src/components/Conditional.tsx': `
      import { useEffect } from 'react';
      export function Conditional({ show }: { show: boolean }) {
        if (show) useEffect(() => {}, []);
        return null;
      }
    `,
    'src/components/Items.tsx': `
      import { useEffect } from 'react';
      export function Items({ items }: { items: string[] }) {
        useEffect(() => { console.log(items); }, []);
        return <ul>{items.map((item) => <li>{item}</li>)}</ul>;
      }
    `,
  });
  assertRules(result, [
    'react-hooks(rules-of-hooks)',
    'react-hooks(exhaustive-deps)',
    'react(jsx-key)',
  ]);
});

test('lint checks key placement but does not enable duplicate-key checks', async (t) => {
  const result = await lint(t, {
    'src/Keys.tsx': `
      export const Unordered = ({ props }: { props: { title: string } }) =>
        <p {...props} key="item" />;
      export const Repeated = () => [<p key="same" />, <p key="same" />];
    `,
  });
  assertRules(result, ['react(jsx-key)']);
});

test('lint rejects a dangerous HTML warning except in the exact Writing source file', async (t) => {
  const html =
    'export const Post = () => <p dangerouslySetInnerHTML={{ __html: "text" }} />;';
  const result = await lint(t, {
    'src/sections/Writing/Other.tsx': html,
    'src/sections/Writing/Writing.tsx': html,
    'tests/Outside.tsx': html,
  });
  assertRules(result, ['react(no-danger)']);
  const [diagnostic] = result.diagnostics;
  assert.equal(diagnostic.severity, 'warning');
  assert.equal(diagnostic.filename, 'src/sections/Writing/Other.tsx');
});

test('the Writing exception does not allow injected HTML alongside children', async (t) => {
  const result = await lint(t, {
    'src/sections/Writing/Writing.tsx': `
      export const Post = () =>
        <p dangerouslySetInnerHTML={{ __html: "text" }}>Child</p>;
    `,
  });
  assertRules(result, ['react(no-danger-with-children)']);
});

test('lint rejects unsafe iframe sandbox settings and legacy lifecycles', async (t) => {
  const result = await lint(t, {
    'src/Frame.tsx': `
      export const Frame = () => <iframe sandbox="allow-scripts allow-same-origin" />;
    `,
    'src/Legacy.tsx': `
      import React from 'react';
      export class Legacy extends React.Component {
        componentWillMount() {}
        UNSAFE_componentWillUpdate() {}
        render() { return null; }
      }
    `,
  });
  assertRules(result, [
    'react(iframe-missing-sandbox)',
    'react(no-unsafe)',
    'react(no-unsafe)',
  ]);
});

test('lint keeps the set-state-in-effect exception specific to Veil', async (t) => {
  const effect = `
    import { useEffect, useState } from 'react';
    export function Component() {
      const [count, setCount] = useState(0);
      useEffect(() => { setCount(1); }, []);
      return <p>{count}</p>;
    }
  `;
  const result = await lint(t, {
    'src/Other.tsx': effect,
    'src/Veil.tsx': `${effect}\nconst unused = 1;`,
  });
  assertRules(result, ['eslint(no-unused-vars)', 'react(set-state-in-effect)']);
  assert.deepEqual(
    Object.fromEntries(
      result.diagnostics.map(({ code, filename }) => [code, filename]),
    ),
    {
      'eslint(no-unused-vars)': 'src/Veil.tsx',
      'react(set-state-in-effect)': 'src/Other.tsx',
    },
  );
});

test('lint limits browser globals to application source and catches unknown JS names', async (t) => {
  const result = await lint(t, {
    'tools/check.mjs': 'console.log(process.pid, document, notDeclared);',
    'tools/probe.mts': 'document = null; export {};',
    'src/probe.ts': 'document = null; export {};',
  });
  assertRules(result, [
    'eslint(no-global-assign)',
    'eslint(no-undef)',
    'eslint(no-undef)',
  ]);
  assert.deepEqual(result.diagnostics.map(({ filename }) => filename).sort(), [
    'src/probe.ts',
    'tools/check.mjs',
    'tools/check.mjs',
  ]);
});

test('the parser rejects legacy octal and duplicate arguments in strict modules', async (t) => {
  const result = await lint(t, {
    'package.json': '{"type":"module"}',
    'octal.mjs': 'export const octal = 010;',
    'duplicate.mjs': 'export function duplicate(x, x) { return x; }',
    'octal.js': 'export const octal = 010;',
    'duplicate.js': 'export function duplicate(x, x) { return x; }',
  });
  assert.equal(result.status, 1);
  assert.deepEqual(result.diagnostics.map(({ filename }) => filename).sort(), [
    'duplicate.js',
    'duplicate.mjs',
    'octal.js',
    'octal.mjs',
  ]);
  assert.ok(result.diagnostics.every(({ severity }) => severity === 'error'));
});

test('the coverage snapshot accounts for every explicit native rule and severity', async () => {
  const snapshot = JSON.parse(
    await readFile(new URL('../docs/lint-rule-coverage.json', import.meta.url)),
  );
  const configured = JSON.parse(await readFile(config));
  const { overrides } = configured;
  assert.deepEqual(configured.categories, { correctness: 'off' });
  assert.deepEqual(configured.plugins, ['typescript', 'react']);
  assert.equal(configured.jsPlugins, undefined);
  assert.equal(configured.rules, undefined);
  const effectiveRules = (...files) =>
    Object.assign(
      {},
      ...overrides
        .filter((override) => files.includes(override.files[0]))
        .map(({ rules }) => rules),
    );
  const assertSeverities = (actual, expected) =>
    assert.deepEqual(
      Object.fromEntries(
        Object.entries(actual).map(([rule, setting]) => [
          rule,
          Array.isArray(setting) ? setting[0] : setting,
        ]),
      ),
      expected,
    );
  const shared = '**/*.{js,mjs,ts,tsx,mts}';
  const js = '**/*.{js,mjs}';
  const ts = '**/*.{ts,tsx,mts}';
  const react = 'src/**/*.{ts,tsx}';
  const errorRules = (rules) =>
    Object.fromEntries(rules.map((rule) => [rule, 'error']));
  const expectedJs = errorRules([
    ...snapshot.coreShared,
    ...snapshot.coreJavaScript,
  ]);
  const expectedTs = errorRules([
    ...snapshot.coreShared,
    ...snapshot.coreTypeScript,
    ...snapshot.typescriptNativeCore,
    ...snapshot.typescriptSameName.map((rule) => `typescript/${rule}`),
  ]);
  const nativeReact = (severity) =>
    Object.values(snapshot.react[severity]).flat().filter(Boolean);
  const expectedReact = {
    ...Object.fromEntries(nativeReact('warn').map((rule) => [rule, 'warn'])),
    ...errorRules(nativeReact('error')),
    'react/no-children-prop': 'warn',
  };
  assertSeverities(effectiveRules(shared, js), expectedJs);
  assertSeverities(effectiveRules(shared, ts), expectedTs);
  assertSeverities(effectiveRules(react), expectedReact);
  const catalogResult = spawnSync(process.execPath, [
    cli,
    '--rules',
    '--format=json',
  ]);
  assert.ifError(catalogResult.error);
  assert.equal(catalogResult.status, 0, String(catalogResult.stderr));
  const nativeCatalog = new Set(
    JSON.parse(catalogResult.stdout)
      .filter(({ type_aware }) => !type_aware)
      .map(({ scope, value }) =>
        scope === 'eslint' ? value : `${scope}/${value}`,
      ),
  );
  for (const rule of Object.keys({
    ...expectedJs,
    ...expectedTs,
    ...expectedReact,
  })) {
    assert.ok(
      nativeCatalog.has(rule),
      `${rule} must be native and non-type-aware`,
    );
  }
  assert.deepEqual(
    overrides.map(({ files }) => files),
    [
      [shared],
      [js],
      [ts],
      [react],
      ...Object.entries(snapshot.relocatedOverrides)
        .filter(([, rules]) => Object.values(rules).some(Boolean))
        .map(([file]) => [file]),
    ],
  );
  for (const [file, rules] of Object.entries(snapshot.relocatedOverrides)) {
    assertSeverities(
      effectiveRules(file),
      Object.fromEntries(
        Object.values(rules)
          .filter(Boolean)
          .map((rule) => [rule, 'off']),
      ),
    );
  }
});
