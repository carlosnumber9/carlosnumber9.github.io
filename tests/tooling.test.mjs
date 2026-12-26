import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'yaml';

const read = (file) =>
  readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

test('CI uses the declared runtime and checks changes before publishing', () => {
  const manifest = JSON.parse(read('package.json'));
  const nodeVersion = read('.nvmrc').trim();
  assert.equal(manifest.engines.node, `>=${nodeVersion} <25`);
  assert.equal(manifest.devDependencies['@types/node'].split('.')[0], '^24');
  assert.equal(manifest.scripts.lint, 'oxlint --deny-warnings .');
  assert.equal(manifest.scripts.typecheck, 'tsc --noEmit');
  assert.equal(manifest.scripts['format:check'], 'prettier . --check');
  const workflow = parse(read('.github/workflows/deploy.yml'));
  assert.ok(!Object.hasOwn(workflow, 'concurrency'));
  for (const trigger of ['push', 'pull_request', 'workflow_dispatch']) {
    assert.ok(Object.hasOwn(workflow.on, trigger));
  }
  const steps = workflow.jobs.build.steps;
  assert.ok(
    steps.some((step) => step.with?.['node-version-file'] === '.nvmrc'),
  );
  assert.ok(
    steps.some(
      (step) =>
        step.run ===
        `npm install --global ${manifest.packageManager} --ignore-scripts`,
    ),
  );
  const buildIndex = steps.findIndex((step) => step.run === 'npm run build');
  for (const command of [
    'npm ci --ignore-scripts',
    'npm audit --audit-level=low',
    'npm run format:check',
    'npm run lint',
    'npm test',
  ]) {
    const index = steps.findIndex((step) => step.run === command);
    assert.ok(index >= 0 && index < buildIndex, command);
  }
  const deployCondition =
    "github.ref == 'refs/heads/master' && github.event_name != 'pull_request'";
  assert.equal(workflow.jobs.deploy.if, deployCondition);
  assert.equal(workflow.jobs.deploy.needs, 'build');
  assert.deepEqual(workflow.jobs.deploy.concurrency, {
    group: 'pages',
    'cancel-in-progress': false,
  });
  for (const step of steps.filter(
    (step) => step.uses?.includes('pages') || step.name === 'Create CNAME',
  )) {
    assert.equal(step.if, deployCondition);
  }
  for (const job of Object.values(workflow.jobs)) {
    for (const step of job.steps) {
      if (step.uses) assert.match(step.uses, /^actions\/[\w-]+@[a-f0-9]{40}$/);
    }
  }
  assert.deepEqual(workflow.permissions, { contents: 'read' });
  assert.equal(workflow.env?.FORCE_JAVASCRIPT_ACTIONS_TO_NODE24, undefined);
});

test('Dependabot updates both ecosystems without silently upgrading TypeScript or Node type majors', () => {
  const config = parse(read('.github/dependabot.yml'));
  assert.equal(config.version, 2);
  assert.deepEqual(
    config.updates.map((update) => update['package-ecosystem']),
    ['npm', 'github-actions'],
  );
  const npm = config.updates[0];
  assert.ok(
    npm.ignore.some(
      (entry) =>
        entry['dependency-name'] === 'typescript' &&
        entry.versions.includes('>=6.1.0'),
    ),
  );
  assert.ok(
    npm.ignore.some(
      (entry) =>
        entry['dependency-name'] === '@types/node' &&
        entry['update-types'].includes('version-update:semver-major'),
    ),
  );
  assert.deepEqual(npm.groups.vite.patterns, ['vite', '@vitejs/plugin-react']);
  assert.deepEqual(npm.groups.lint.patterns, ['oxlint']);
});
