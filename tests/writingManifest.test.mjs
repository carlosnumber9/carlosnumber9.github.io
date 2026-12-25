import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { mkdtemp, mkdir, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { createServer } from 'vite';
import { writingManifestPlugin } from '../build/writingManifestPlugin.ts';

const postSource = (body = 'Article body.', fields = {}) => {
  const frontmatter = {
    title: 'Example article',
    summary: 'An example summary',
    date: '2026-12-25',
    language: 'en',
    ...fields,
  };
  return `---\n${Object.entries(frontmatter)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join('\n')}\n---\n${body}`;
};

const createFixture = async (t) => {
  const root = await realpath(
    await mkdtemp(path.join(tmpdir(), 'portfolio-writing-')),
  );
  t.after(() => rm(root, { recursive: true, force: true }));
  const contentDirectory = path.join(root, 'src/content/blog');
  await mkdir(contentDirectory, { recursive: true });
  const plugin = writingManifestPlugin();
  plugin.configResolved({ root });
  const watchedFiles = [];
  const context = {
    addWatchFile: (file) => watchedFiles.push(file),
  };
  const resolvedId = plugin.resolveId('virtual:writing-posts');
  const readPosts = async () => {
    const result = await plugin.load.call(context, resolvedId);
    const code = typeof result === 'string' ? result : result.code;
    return JSON.parse(code.slice('export const posts = '.length, -1));
  };
  const writePost = (name, source = postSource()) =>
    writeFile(path.join(contentDirectory, name), source);
  return {
    plugin,
    contentDirectory,
    watchedFiles,
    readPosts,
    writePost,
  };
};

test('the virtual module ignores unrelated IDs and supports an empty directory', async (t) => {
  const { plugin, readPosts } = await createFixture(t);
  assert.equal(plugin.resolveId('unrelated-module'), undefined);
  assert.equal(await plugin.load('unrelated-module'), undefined);
  assert.deepEqual(await readPosts(), []);
});

test('posts are sorted by descending date and slug and their source files are watched', async (t) => {
  const { readPosts, writePost, watchedFiles, contentDirectory } =
    await createFixture(t);
  await writePost('older.md', postSource('Old.', { date: '2025-01-01' }));
  await writePost('z-last.md');
  await writePost('a-first.md');
  await writePost('ignored.txt', 'Not an article');
  await mkdir(path.join(contentDirectory, 'nested'));
  const posts = await readPosts();
  assert.deepEqual(
    posts.map(({ slug }) => slug),
    ['a-first', 'z-last', 'older'],
  );
  assert.equal(posts[0].title, 'Example article');
  assert.equal(posts[0].readingMinutes, 1);
  assert.deepEqual(watchedFiles.map((file) => path.basename(file)).sort(), [
    'a-first.md',
    'older.md',
    'z-last.md',
  ]);
});

test('Markdown supports GFM, highlighted code and safe external links', async (t) => {
  const { readPosts, writePost } = await createFixture(t);
  await writePost(
    'formatting.md',
    postSource(
      [
        '| Name | Value |',
        '| --- | --- |',
        '| Example | 1 |',
        '',
        '- [x] Complete',
        '',
        '~~Removed~~',
        '',
        '[External](https://example.com)',
        '',
        '```js',
        'const value = 42;',
        '```',
      ].join('\n'),
    ),
  );
  const [{ html }] = await readPosts();
  assert.match(html, /<table>/);
  assert.match(html, /class="task-list-item"/);
  assert.match(html, /type="checkbox"/);
  assert.match(html, /<del>Removed<\/del>/);
  assert.match(
    html,
    /<a href="https:\/\/example.com" rel="noopener noreferrer" target="_blank">External<\/a>/,
  );
  assert.match(html, /<code class="language-js">/);
  assert.match(html, /class="hljs-keyword"/);
});

test('article HTML drops scripts, raw HTML, images and unsafe link protocols', async (t) => {
  const { readPosts, writePost } = await createFixture(t);
  await writePost(
    'safe.md',
    postSource(
      [
        '<script>alert("unsafe")</script>',
        '',
        '<img src=x onerror=alert(1)>',
        '',
        '<div onclick="alert(1)">Raw HTML</div>',
        '',
        '![Image](https://example.com/image.png)',
        '',
        '[Unsafe](javascript:alert%281%29)',
      ].join('\n'),
    ),
  );
  const [{ html }] = await readPosts();
  assert.doesNotMatch(html, /<script|<img|<div|onclick|onerror|javascript:/i);
  assert.match(html, />Unsafe<\/a>/);
});

test('reading time rounds up and reloading reads changed content', async (t) => {
  const { readPosts, writePost } = await createFixture(t);
  await writePost('reading.md', postSource('word '.repeat(401)));
  assert.equal((await readPosts())[0].readingMinutes, 3);
  await writePost('reading.md', postSource('Updated content.'));
  assert.match((await readPosts())[0].html, /Updated content/);
});

const invalidArticles = [
  ['missing frontmatter', 'No frontmatter', /missing frontmatter/],
  ['empty body', postSource(''), /body must not be empty/],
  ['empty title', postSource('Body', { title: '' }), /"title"/],
  ['non-string summary', postSource('Body', { summary: 7 }), /"summary"/],
  ['invalid language', postSource('Body', { language: 'fr' }), /"language"/],
  [
    'invalid date format',
    postSource('Body', { date: '25-12-2026' }),
    /YYYY-MM-DD/,
  ],
  [
    'invalid date',
    postSource('Body', { date: '2026-02-29' }),
    /not a valid date/,
  ],
  [
    'unknown field',
    postSource('Body', { draft: true }),
    /unsupported frontmatter/,
  ],
  [
    'missing title',
    '---\nsummary: Summary\ndate: "2026-12-25"\nlanguage: en\n---\nBody',
    /"title"/,
  ],
  [
    'duplicate YAML key',
    '---\ntitle: First\ntitle: Second\n---\nBody',
    /invalid frontmatter/,
  ],
  ['non-object YAML', '---\n- entry\n---\nBody', /must be a YAML object/],
];

for (const [name, source, error] of invalidArticles) {
  test(`invalid articles fail with a filename: ${name}`, async (t) => {
    const { readPosts, writePost } = await createFixture(t);
    await writePost('invalid.md', source);
    await assert.rejects(readPosts, (failure) => {
      assert.match(failure.message, /invalid\.md/);
      assert.match(failure.message, error);
      return true;
    });
  });
}

test('invalid article filenames are rejected', async (t) => {
  const { readPosts, writePost } = await createFixture(t);
  await writePost('Invalid Slug.md');
  await assert.rejects(readPosts, /lowercase kebab-case slug/);
});

test('valid leap days are accepted', async (t) => {
  const { readPosts, writePost } = await createFixture(t);
  await writePost('leap-day.md', postSource('Body', { date: '2024-02-29' }));
  assert.equal((await readPosts())[0].date, '2024-02-29');
});

test('adding, changing and deleting Markdown invalidates the virtual module and reloads the page', async (t) => {
  const { plugin, contentDirectory } = await createFixture(t);
  const watcher = new EventEmitter();
  const watchedDirectories = [];
  watcher.add = (directory) => watchedDirectories.push(directory);
  const invalidatedModules = [];
  const messages = [];
  const module = { id: '\0virtual:writing-posts' };
  plugin.configureServer({
    watcher,
    environments: {
      client: {
        moduleGraph: {
          getModuleById: (id) => {
            assert.equal(id, module.id);
            return module;
          },
          invalidateModule: (value) => invalidatedModules.push(value),
        },
        hot: { send: (message) => messages.push(message) },
      },
    },
  });
  assert.deepEqual(watchedDirectories, [contentDirectory]);
  for (const event of ['add', 'change', 'unlink']) {
    watcher.emit(event, path.join(contentDirectory, 'article.md'));
  }
  watcher.emit('change', path.join(contentDirectory, 'ignored.txt'));
  watcher.emit('change', path.join(contentDirectory, 'nested', 'article.md'));
  assert.deepEqual(invalidatedModules, [module, module, module]);
  assert.deepEqual(
    messages,
    Array.from({ length: 3 }, () => ({ type: 'full-reload', path: '*' })),
  );
});

test('Vite serves and refreshes the generated module in its real client environment', async (t) => {
  const { writePost, contentDirectory } = await createFixture(t);
  const root = path.resolve(contentDirectory, '../../..');
  await writePost('integration.md', postSource('Original content.'));
  const server = await createServer({
    root,
    configFile: false,
    plugins: [writingManifestPlugin()],
    logLevel: 'silent',
    server: { middlewareMode: true, ws: false, watch: null },
  });
  try {
    assert.equal(server.config.root, root);
    const url = 'virtual:writing-posts';
    const initial = await server.transformRequest(url);
    assert.match(initial.code, /Original content/);
    await writePost('integration.md', postSource('Changed content.'));
    server.watcher.emit(
      'change',
      path.join(contentDirectory, 'integration.md'),
    );
    assert.equal(
      server.environments.client.moduleGraph.getModuleById(
        '\0virtual:writing-posts',
      ).transformResult,
      null,
    );
    const updated = await server.transformRequest(url);
    assert.match(updated.code, /Changed content/);
    assert.doesNotMatch(updated.code, /Original content/);
  } finally {
    await server.close();
  }
});
