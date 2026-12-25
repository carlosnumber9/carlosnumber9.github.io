import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import {
  animateLanguageTextSwap,
  MICRO_SCALE_FADE,
} from '../src/i18n/textMotion.ts';

const originalWindow = globalThis.window;
globalThis.window = globalThis;
after(() => {
  if (originalWindow === undefined) delete globalThis.window;
  else globalThis.window = originalWindow;
});

test('micro-scale-fade exits, replaces once, then enters without overlap', async () => {
  const calls = [];
  let changed = false;
  const element = {
    animate(frames, options) {
      const phase = changed ? 'enter' : 'exit';
      calls.push({ phase, frames, options });
      return {
        finished: Promise.resolve(),
        cancel: () => calls.push({ phase: `cancel-${phase}` }),
      };
    },
  };
  await animateLanguageTextSwap(
    () => [element],
    () => {
      changed = true;
      calls.push({ phase: 'replace' });
    },
    new AbortController().signal,
  );
  assert.deepEqual(
    calls.map(({ phase }) => phase),
    ['exit', 'replace', 'cancel-exit', 'enter', 'cancel-enter'],
  );
  const exit = calls[0];
  const enter = calls[3];
  assert.equal(exit.options.duration, 288);
  assert.equal(enter.options.duration, 432);
  assert.equal(exit.options.easing, MICRO_SCALE_FADE.exitEasing);
  assert.equal(enter.options.easing, MICRO_SCALE_FADE.enterEasing);
  assert.deepEqual(exit.frames, [
    { opacity: 1, transform: 'scale(1)' },
    { opacity: 0, transform: 'scale(0.96)' },
  ]);
  assert.deepEqual(enter.frames, [...exit.frames].reverse());
  assert.equal(MICRO_SCALE_FADE.delay, 20);
});

test('an aborted transition never changes the language', async () => {
  const controller = new AbortController();
  controller.abort();
  await animateLanguageTextSwap(
    () => {
      throw new Error('Must not read elements');
    },
    () => {
      throw new Error('Must not change language');
    },
    controller.signal,
  );
});

test('aborting an active exit cancels animations and keeps the old language', async () => {
  const controller = new AbortController();
  let cancelled = false;
  let changed = false;
  let rejectAnimation;
  const finished = new Promise((_, reject) => {
    rejectAnimation = reject;
  });
  const result = animateLanguageTextSwap(
    () => [
      {
        animate: () => ({
          finished,
          cancel: () => {
            cancelled = true;
            rejectAnimation(new Error('Cancelled'));
          },
        }),
      },
    ],
    () => {
      changed = true;
    },
    controller.signal,
  );
  controller.abort();
  await result;
  assert.equal(cancelled, true);
  assert.equal(changed, false);
});

test('a failed animation still changes the language exactly once', async () => {
  let changes = 0;
  await animateLanguageTextSwap(
    () => [
      {
        animate: () => {
          throw new Error('Unsupported animation');
        },
      },
    ],
    () => {
      changes += 1;
    },
    new AbortController().signal,
  );
  assert.equal(changes, 1);
});
