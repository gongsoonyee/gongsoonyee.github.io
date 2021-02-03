// Planet Merge: drop planets into a jar; two of the same planet merge into the next size up.
// Deterministic fixed-step circle physics so games can be replayed and unit-tested.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PlanetMergeEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const WIDTH = 360, HEIGHT = 540, DANGER_Y = 84, SPAWN_Y = 38;
  const STEP = 1 / 120, GRAVITY = 1500, MAX_SUBSTEPS = 10;
  const DROP_COOLDOWN = 0.45, OVER_AFTER = 1.6, SETTLE_AGE = 1;
  const LEVELS = [
    { name: '소행성', radius: 12, color: '#9a8f86' },
    { name: '달', radius: 16, color: '#d9d4c7' },
    { name: '수성', radius: 21, color: '#b7a58f' },
    { name: '화성', radius: 27, color: '#d0643d' },
    { name: '금성', radius: 33, color: '#e8b65a' },
    { name: '지구', radius: 40, color: '#3f86c7' },
    { name: '해왕성', radius: 48, color: '#3d5fc4' },
    { name: '천왕성', radius: 56, color: '#7fd0d6' },
    { name: '토성', radius: 65, color: '#d8b679', ring: true },
    { name: '목성', radius: 76, color: '#c98f5f' },
    { name: '태양', radius: 90, color: '#f6b92b' }
  ];
  const MAX_LEVEL = LEVELS.length - 1;
  const MAX_DROP_LEVEL = 4;
  const SCORES = LEVELS.map((_, level) => (level + 1) * (level + 2) / 2);
  const SUN_BONUS = 100;

  function nextRandom(state) {
    // mulberry32
    let t = (state.seed = (state.seed + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const randomLevel = state => Math.floor(nextRandom(state) * (MAX_DROP_LEVEL + 1));

  function createGame(seed) {
    const state = { balls: [], score: 0, seed: seed | 0, nextId: 1, cooldown: 0, overTimer: 0, over: false, events: [], time: 0 };
    state.current = randomLevel(state);
    state.next = randomLevel(state);
    return state;
  }

  function addBall(state, level, x, y, vx = 0, vy = 0) {
    const ball = { id: state.nextId++, level, x, y, vx, vy, age: 0 };
    state.balls.push(ball);
    return ball;
  }

  const clampX = (level, x) => Math.min(WIDTH - LEVELS[level].radius, Math.max(LEVELS[level].radius, x));

  function drop(state, x) {
    if (state.over || state.cooldown > 0 || !Number.isFinite(x)) return false;
    addBall(state, state.current, clampX(state.current, x), SPAWN_Y);
    state.current = state.next;
    state.next = randomLevel(state);
    state.cooldown = DROP_COOLDOWN;
    return true;
  }

  function resolvePair(state, a, b, merged) {
    const ra = LEVELS[a.level].radius, rb = LEVELS[b.level].radius;
    let dx = b.x - a.x, dy = b.y - a.y;
    let dist = Math.sqrt(dx * dx + dy * dy);
    if (dist >= ra + rb) return;
    if (a.level === b.level && !merged.has(a.id) && !merged.has(b.id)) {
      merged.add(a.id); merged.add(b.id);
      if (a.level === MAX_LEVEL) {
        state.score += SUN_BONUS;
        state.events.push({ type: 'vanish', level: a.level, points: SUN_BONUS });
      } else {
        const level = a.level + 1;
        const nb = addBall(state, level, clampX(level, (a.x + b.x) / 2), Math.min(HEIGHT - LEVELS[level].radius, (a.y + b.y) / 2), (a.vx + b.vx) / 2, (a.vy + b.vy) / 2);
        nb.age = Math.max(a.age, b.age);
        state.score += SCORES[level];
        state.events.push({ type: 'merge', level, points: SCORES[level] });
      }
      return;
    }
    if (dist < 1e-6) { dx = 0.01; dy = -1; dist = Math.sqrt(dx * dx + dy * dy); }
    const nx = dx / dist, ny = dy / dist;
    const overlap = ra + rb - dist;
    const ma = ra * ra, mb = rb * rb, total = ma + mb;
    a.x -= nx * overlap * (mb / total); a.y -= ny * overlap * (mb / total);
    b.x += nx * overlap * (ma / total); b.y += ny * overlap * (ma / total);
    const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (rel < 0) {
      const impulse = -(1 + 0.15) * rel / (1 / ma + 1 / mb);
      a.vx -= impulse * nx / ma; a.vy -= impulse * ny / ma;
      b.vx += impulse * nx / mb; b.vy += impulse * ny / mb;
    }
  }

  function substep(state) {
    const h = STEP;
    state.time += h;
    state.cooldown = Math.max(0, state.cooldown - h);
    for (const ball of state.balls) {
      const r = LEVELS[ball.level].radius;
      ball.age += h;
      ball.vy += GRAVITY * h;
      ball.vx *= 0.998;
      ball.x += ball.vx * h;
      ball.y += ball.vy * h;
      if (ball.x < r) { ball.x = r; ball.vx = Math.abs(ball.vx) * 0.3; }
      if (ball.x > WIDTH - r) { ball.x = WIDTH - r; ball.vx = -Math.abs(ball.vx) * 0.3; }
      if (ball.y > HEIGHT - r) { ball.y = HEIGHT - r; ball.vy = -Math.abs(ball.vy) * 0.15; ball.vx *= 0.97; }
    }
    const merged = new Set();
    for (let pass = 0; pass < 3; pass++) {
      const balls = state.balls;
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          if (merged.has(balls[i].id) || merged.has(balls[j].id)) continue;
          resolvePair(state, balls[i], balls[j], merged);
        }
      }
      if (merged.size) state.balls = state.balls.filter(ball => !merged.has(ball.id));
      for (const ball of state.balls) {
        const r = LEVELS[ball.level].radius;
        ball.x = Math.min(WIDTH - r, Math.max(r, ball.x));
        ball.y = Math.min(HEIGHT - r, ball.y);
      }
    }
    const overflowing = state.balls.some(ball => ball.age > SETTLE_AGE && ball.y - LEVELS[ball.level].radius < DANGER_Y);
    state.overTimer = overflowing ? state.overTimer + h : 0;
    if (state.overTimer >= OVER_AFTER) state.over = true;
  }

  // Advances the simulation by dt seconds; returns merge events since the last call.
  function step(state, dt) {
    if (state.over) return [];
    const count = Math.min(MAX_SUBSTEPS, Math.max(1, Math.round(dt / STEP)));
    for (let i = 0; i < count && !state.over; i++) substep(state);
    const events = state.events;
    state.events = [];
    return events;
  }

  return { WIDTH, HEIGHT, DANGER_Y, SPAWN_Y, STEP, LEVELS, MAX_LEVEL, MAX_DROP_LEVEL, SCORES, SUN_BONUS, createGame, addBall, drop, step };
});
