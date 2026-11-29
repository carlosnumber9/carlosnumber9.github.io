import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createPortfolioUrl,
  readPortfolioRoute,
} from '../src/portfolioRoute.ts';

const sectionIds = [
  'experience',
  'academic-background',
  'skills',
  'projects',
  'writing',
];
const postSlugs = ['first-post', 'un-post-en-español'];
const readRoute = (query, sections = sectionIds) =>
  readPortfolioRoute(
    new URL(`https://example.com/${query}`),
    sections,
    postSlugs,
  );

test('the root URL keeps the presentation without a requested section', () => {
  assert.deepEqual(readRoute(''), { sectionId: null, postSlug: null });
});

test('every available section can be linked directly', () => {
  for (const sectionId of sectionIds) {
    assert.deepEqual(readRoute(`?section=${sectionId}`), {
      sectionId,
      postSlug: null,
    });
  }
});

test('a Writing post is resolved by its slug', () => {
  assert.deepEqual(readRoute('?section=writing&post=first-post'), {
    sectionId: 'writing',
    postSlug: 'first-post',
  });
});

test('unknown and unavailable sections fall back to the presentation', () => {
  for (const query of ['?section=missing', '?section=', '?section=WRITING']) {
    assert.deepEqual(readRoute(query), { sectionId: null, postSlug: null });
  }
  assert.deepEqual(readRoute('?section=writing', ['experience']), {
    sectionId: null,
    postSlug: null,
  });
});

test('an unknown post falls back to the Writing list', () => {
  assert.deepEqual(readRoute('?section=writing&post=missing'), {
    sectionId: 'writing',
    postSlug: null,
  });
});

test('posts are ignored outside Writing', () => {
  assert.deepEqual(readRoute('?post=first-post'), {
    sectionId: null,
    postSlug: null,
  });
  assert.deepEqual(readRoute('?section=skills&post=first-post'), {
    sectionId: 'skills',
    postSlug: null,
  });
});

test('changing tabs removes the post and preserves unrelated URL data', () => {
  const original = new URL(
    'https://example.com/portfolio/?utm_source=share&section=writing&post=first-post#footer',
  );
  const url = createPortfolioUrl(original, {
    sectionId: 'projects',
    postSlug: null,
  });
  assert.equal(
    url.href,
    'https://example.com/portfolio/?utm_source=share&section=projects#footer',
  );
  assert.equal(original.searchParams.get('post'), 'first-post');
});

test('closing a post retains Writing and removes the post parameter', () => {
  const url = createPortfolioUrl(
    new URL('https://example.com/?section=writing&post=first-post'),
    { sectionId: 'writing', postSlug: null },
  );
  assert.equal(url.search, '?section=writing');
});

test('post slugs round-trip through URL encoding', () => {
  const route = { sectionId: 'writing', postSlug: 'un-post-en-español' };
  const url = createPortfolioUrl(new URL('https://example.com/'), route);
  assert.deepEqual(readPortfolioRoute(url, sectionIds, postSlugs), route);
});

test('the root route removes only navigation parameters', () => {
  const url = createPortfolioUrl(
    new URL('https://example.com/?section=writing&post=first-post&ref=friend'),
    { sectionId: null, postSlug: null },
  );
  assert.equal(url.search, '?ref=friend');
});
