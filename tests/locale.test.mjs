import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { resolveLocale } from '../src/i18n/locale.ts';
import { messages } from '../src/i18n/messages.ts';

test('a saved language overrides browser preferences', () => {
  assert.equal(resolveLocale('en', ['es-ES']), 'en');
  assert.equal(resolveLocale('es', ['en-GB']), 'es');
});

test('Spanish browser variants initialize the portfolio in Spanish', () => {
  for (const language of ['es', 'es-ES', 'es-MX', 'ES-ar']) {
    assert.equal(resolveLocale(null, [language]), 'es');
  }
});

test('the first browser preference wins and other languages use English', () => {
  assert.equal(resolveLocale(null, ['en-GB', 'es']), 'en');
  assert.equal(resolveLocale(null, ['fr-FR', 'es']), 'en');
  assert.equal(resolveLocale(null, []), 'en');
});

test('invalid saved preferences fall back to browser language', () => {
  assert.equal(resolveLocale('fr', ['es']), 'es');
  assert.equal(resolveLocale('', ['de']), 'en');
});

test('both dictionaries contain the same non-empty keys', () => {
  assert.deepEqual(Object.keys(messages.en), Object.keys(messages.es));
  for (const dictionary of Object.values(messages)) {
    for (const value of Object.values(dictionary)) {
      assert.equal(typeof value, 'string');
      assert.ok(value.trim());
    }
  }
});

test('all translatable static portfolio data has a Spanish translation', () => {
  const fieldsByFile = {
    '../src/sections/Experience/jobs.ts': ['title', 'dates'],
    '../src/sections/AcademicBackground/eras.ts': ['title', 'dates'],
    '../src/sections/Projects/projectsList.ts': ['description'],
    '../src/constants.ts': ['name'],
    '../src/fragments/PresentationCard/PresentationCard.tsx': ['label'],
  };
  for (const [file, fields] of Object.entries(fieldsByFile)) {
    const source = readFileSync(new URL(file, import.meta.url), 'utf8');
    for (const field of fields) {
      const pattern = new RegExp(`${field}: ['"]([^'"]+)['"]`, 'g');
      for (const [, text] of source.matchAll(pattern)) {
        assert.ok(Object.hasOwn(messages.es, text), `${file}: ${text}`);
      }
    }
  }
});
