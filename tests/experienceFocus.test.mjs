import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { focusExperienceDetails } from '../src/sections/Experience/focusExperienceDetails.ts';

test('one experience activation focuses the first link once without scrolling', () => {
  const focus = mock.fn();
  const querySelector = mock.fn(() => ({ focus }));
  const details = { querySelector };
  const pendingFocus = { current: true };

  focusExperienceDetails(details, pendingFocus);
  focusExperienceDetails(details, pendingFocus);

  assert.equal(querySelector.mock.callCount(), 1);
  assert.deepEqual(querySelector.mock.calls[0].arguments, ['a[href]']);
  assert.equal(focus.mock.callCount(), 1);
  assert.deepEqual(focus.mock.calls[0].arguments, [{ preventScroll: true }]);
  assert.equal(pendingFocus.current, false);
});

test('experience details attached without activation do not move focus', () => {
  const focus = mock.fn();
  const details = { querySelector: () => ({ focus }) };

  focusExperienceDetails(details, { current: false });

  assert.equal(focus.mock.callCount(), 0);
});

test('detaching experience details does not consume pending focus', () => {
  const pendingFocus = { current: true };

  focusExperienceDetails(null, pendingFocus);

  assert.equal(pendingFocus.current, true);
});

test('experience details without links consume the request without throwing', () => {
  const details = { querySelector: () => null };
  const pendingFocus = { current: true };

  assert.doesNotThrow(() => focusExperienceDetails(details, pendingFocus));
  assert.equal(pendingFocus.current, false);
});
