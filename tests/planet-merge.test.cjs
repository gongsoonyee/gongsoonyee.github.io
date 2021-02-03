const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('../assets/js/planet-merge-engine.js');

const run = (state, seconds) => { const events = []; for (let t = 0; t < seconds; t += 1 / 60) events.push(...E.step(state, 1 / 60)); return events; };
const overlapping = state => state.balls.some((a, i) => state.balls.slice(i + 1).some(b =>
  Math.hypot(a.x - b.x, a.y - b.y) < E.LEVELS[a.level].radius + E.LEVELS[b.level].radius - 1));

test('same seed gives the same drop sequence, only small planets are dropped', () => {
  const a = E.createGame(42), b = E.createGame(42);
  const seq = s => Array.from({ length: 30 }, () => { const level = s.current; E.drop(s, 100); s.cooldown = 0; return level; });
  const sa = seq(a);
  assert.deepEqual(sa, seq(b));
  assert.ok(sa.every(level => level >= 0 && level <= E.MAX_DROP_LEVEL));
});

test('drop clamps to the jar walls and respects the cooldown', () => {
  const s = E.createGame(1);
  const level = s.current;
  assert.equal(E.drop(s, -500), true);
  assert.equal(s.balls[0].x, E.LEVELS[level].radius);
  assert.equal(E.drop(s, 100), false, 'second drop during cooldown is ignored');
  run(s, 0.5);
  assert.equal(E.drop(s, 9999), true);
  assert.equal(s.balls.at(-1).x, E.WIDTH - E.LEVELS[s.balls.at(-1).level].radius);
});

test('two touching planets of the same size merge into the next size and score', () => {
  const s = E.createGame(1);
  E.addBall(s, 2, 150, 300); E.addBall(s, 2, 180, 300);
  const events = E.step(s, 1 / 120);
  assert.equal(s.balls.length, 1);
  assert.equal(s.balls[0].level, 3);
  assert.equal(s.score, E.SCORES[3]);
  assert.deepEqual(events, [{ type: 'merge', level: 3, points: E.SCORES[3] }]);
});

test('different planets push apart instead of merging and settle inside the jar', () => {
  const s = E.createGame(1);
  E.addBall(s, 1, 150, 300); E.addBall(s, 4, 160, 305); E.addBall(s, 0, 170, 290);
  run(s, 4);
  assert.equal(s.balls.length, 3);
  assert.equal(s.score, 0);
  assert.ok(!overlapping(s));
  for (const b of s.balls) {
    const r = E.LEVELS[b.level].radius;
    assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y));
    assert.ok(b.x >= r - 1e-9 && b.x <= E.WIDTH - r + 1e-9 && b.y <= E.HEIGHT - r + 1e-9);
  }
});

test('two suns vanish with a bonus', () => {
  const s = E.createGame(1);
  E.addBall(s, E.MAX_LEVEL, 100, 400); E.addBall(s, E.MAX_LEVEL, 200, 400);
  E.step(s, 1 / 120);
  assert.equal(s.balls.length, 0);
  assert.equal(s.score, E.SUN_BONUS);
});

test('game ends only when settled planets stay above the danger line', () => {
  const s = E.createGame(1);
  // a freshly dropped planet passing the spawn area is not an overflow
  E.drop(s, 180);
  run(s, 1.5);
  assert.equal(s.over, false);
  // a centred column sun / jupiter / sun (512px tall) cannot merge and reaches above the line
  const fresh = E.createGame(2);
  [10, 9, 10].forEach((level, i) => E.addBall(fresh, level, E.WIDTH / 2, E.HEIGHT - 90 - i * 170));
  run(fresh, 6);
  assert.equal(fresh.over, true);
  assert.equal(E.drop(fresh, 100), false);
  assert.deepEqual(E.step(fresh, 1), []);
});

test('a long random game stays numerically stable', () => {
  const s = E.createGame(7);
  for (let i = 0; i < 400 && !s.over; i++) {
    E.drop(s, 30 + ((i * 97) % 300));
    run(s, 0.5);
  }
  assert.ok(s.balls.every(b => Number.isFinite(b.x) && Number.isFinite(b.y) && Number.isFinite(b.vx) && Number.isFinite(b.vy)));
  assert.ok(s.score > 0);
});
