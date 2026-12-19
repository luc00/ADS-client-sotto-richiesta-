import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OPENER_EXIT_MS,
  OPENER_SLIDES,
  getActiveSlideIndex,
  getOpenerProgress,
  getSlidesDurationMs,
  getTotalOpenerDurationMs,
  shouldSkipOpenerOnLoad,
} from './opener';

test('total opener duration falls cleanly between 2.5s and 3.5s', () => {
  const totalMs = getTotalOpenerDurationMs(OPENER_SLIDES, OPENER_EXIT_MS);
  assert.ok(totalMs >= 2500, `Expected >= 2500ms, got ${totalMs}ms`);
  assert.ok(totalMs <= 3500, `Expected <= 3500ms, got ${totalMs}ms`);
  assert.equal(getSlidesDurationMs(OPENER_SLIDES), 3000);
});

test('getActiveSlideIndex maps elapsed milliseconds to expected upbeat slides', () => {
  assert.equal(getActiveSlideIndex(-10), 0);
  assert.equal(getActiveSlideIndex(0), 0);
  assert.equal(getActiveSlideIndex(749), 0);
  assert.equal(getActiveSlideIndex(750), 1);
  assert.equal(getActiveSlideIndex(1449), 1);
  assert.equal(getActiveSlideIndex(1450), 2);
  assert.equal(getActiveSlideIndex(2199), 2);
  assert.equal(getActiveSlideIndex(2200), 3);
  assert.equal(getActiveSlideIndex(9999), 3);
});

test('getOpenerProgress clamps cleanly between 0 and 1', () => {
  assert.equal(getOpenerProgress(-100), 0);
  assert.equal(getOpenerProgress(0), 0);
  assert.equal(getOpenerProgress(1500), 0.5);
  assert.equal(getOpenerProgress(3000), 1);
  assert.equal(getOpenerProgress(5000), 1);
});

test('shouldSkipOpenerOnLoad respects prefers-reduced-motion and query overrides', () => {
  assert.equal(shouldSkipOpenerOnLoad({ prefersReducedMotion: true }), true);
  assert.equal(shouldSkipOpenerOnLoad({ prefersReducedMotion: false }), false);
  assert.equal(
    shouldSkipOpenerOnLoad({ prefersReducedMotion: false, search: '?autostart=1' }),
    true,
  );
  assert.equal(
    shouldSkipOpenerOnLoad({ prefersReducedMotion: false, search: '?skipIntro=1' }),
    true,
  );
  assert.equal(
    shouldSkipOpenerOnLoad({ prefersReducedMotion: false, search: '?plan=growth' }),
    false,
  );
});
