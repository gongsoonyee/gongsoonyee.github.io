(function () {
  'use strict';
  var root = document.getElementById('planet-merge');
  if (!root) return;
  var E = window.PlanetMergeEngine;
  var el = function (id) { return document.getElementById(id + '-merge'); };
  if (!E) { el('error').hidden = false; return; }
  el('play').hidden = false;

  var canvas = el('canvas'), ctx = canvas.getContext('2d');
  var bestKey = 'gongsoonyee:planet-merge:v1:best';
  var best = 0;
  try { var saved = Number(localStorage.getItem(bestKey)); if (Number.isSafeInteger(saved) && saved > 0) best = saved; } catch (error) { /* storage unavailable */ }
  var state, aimX = E.WIDTH / 2, lastTime = 0, frame = 0, statusTimer = 0;
  // Pixel-art planets (WebGL2 port of Deep-Fold's PixelPlanets); falls back to gradient circles when unavailable.
  var sprites = null;
  try { sprites = window.PixelPlanets ? window.PixelPlanets.create() : null; } catch (error) { sprites = null; }

  el('levels').textContent = '행성 순서: ' + E.LEVELS.map(function (level) { return level.name; }).join(' → ');

  function resize() {
    var ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(E.WIDTH * ratio);
    canvas.height = Math.round(E.HEIGHT * ratio);
    ctx.setTransform(canvas.width / E.WIDTH, 0, 0, canvas.height / E.HEIGHT, 0, 0);
  }

  function announce(text) {
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () { el('status').textContent = text; }, 150);
  }

  function updateScores() {
    el('score').textContent = String(state.score);
    if (state.score > best) {
      best = state.score;
      try { localStorage.setItem(bestKey, String(best)); } catch (error) { /* not saved */ }
    }
    el('best').textContent = String(best);
    el('next').textContent = E.LEVELS[state.next].name;
  }

  function newGame() {
    state = E.createGame((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) | 0);
    el('over').hidden = true;
    updateScores();
    announce('새 게임을 시작했어요. 지금 떨어뜨릴 행성은 ' + copula(E.LEVELS[state.current].name) + '.');
  }

  function drawPlanet(level, x, y, alpha) {
    var info = E.LEVELS[level], r = info.radius;
    ctx.globalAlpha = alpha;
    if (sprites) {
      sprites.draw(ctx, level, x, y, r);
      ctx.globalAlpha = 1;
      return;
    }
    if (info.ring) {
      ctx.strokeStyle = '#f1dfb8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.35, r * 0.38, -0.3, 0, Math.PI * 2); ctx.stroke();
    }
    var gradient = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.25, info.color);
    gradient.addColorStop(1, shade(info.color));
    ctx.fillStyle = gradient;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    if (r >= 20) {
      ctx.fillStyle = level === 1 || level === 7 || level === 10 ? '#1d2440' : '#ffffff';
      ctx.font = '600 ' + Math.max(10, Math.min(18, r * 0.42)) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(info.name, x, y);
    }
    ctx.globalAlpha = 1;
  }

  // Korean object/copula particles depend on whether the name ends in a final consonant.
  function hasFinal(word) { var code = word.charCodeAt(word.length - 1) - 0xAC00; return code >= 0 && code <= 11171 && code % 28 !== 0; }
  function obj(word) { return word + (hasFinal(word) ? '을' : '를'); }
  function copula(word) { return word + (hasFinal(word) ? '이에요' : '예요'); }

  function shade(hex) {
    var n = parseInt(hex.slice(1), 16);
    var c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.round(v * 0.55); });
    return 'rgb(' + c.join(',') + ')';
  }

  function draw(time) {
    if (sprites) sprites.render(time / 1000);
    ctx.fillStyle = '#0f1630';
    ctx.fillRect(0, 0, E.WIDTH, E.HEIGHT);
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (var i = 0; i < 40; i++) ctx.fillRect((i * 97) % E.WIDTH, (i * 61) % E.HEIGHT, 1.2, 1.2);
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = state.overTimer > 0 ? '#ff6b6b' : 'rgba(255,255,255,.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, E.DANGER_Y); ctx.lineTo(E.WIDTH, E.DANGER_Y); ctx.stroke();
    ctx.setLineDash([]);
    if (!state.over) {
      var r = E.LEVELS[state.current].radius;
      var x = Math.min(E.WIDTH - r, Math.max(r, aimX));
      ctx.strokeStyle = 'rgba(255,255,255,.18)';
      ctx.beginPath(); ctx.moveTo(x, E.SPAWN_Y); ctx.lineTo(x, E.HEIGHT); ctx.stroke();
      drawPlanet(state.current, x, E.SPAWN_Y, state.cooldown > 0 ? 0.35 : 0.9);
    }
    state.balls.forEach(function (ball) { drawPlanet(ball.level, ball.x, ball.y, 1); });
  }

  function loop(time) {
    var dt = lastTime ? Math.min(1 / 30, (time - lastTime) / 1000) : 1 / 60;
    lastTime = time;
    var wasOver = state.over;
    var events = E.step(state, dt);
    if (events.length) {
      updateScores();
      var top = events[events.length - 1];
      announce(top.type === 'vanish' ? '태양 두 개가 사라졌어요! +' + top.points : E.LEVELS[top.level].name + ' 완성! +' + top.points);
    }
    if (state.over && !wasOver) {
      el('final').textContent = '점수 ' + state.score + ' · 최고 기록 ' + best;
      el('over').hidden = false;
      announce('게임이 끝났어요. 점수 ' + state.score + '점.');
    }
    draw(time);
    frame = window.requestAnimationFrame(loop);
  }

  function toWorldX(clientX) {
    var rect = canvas.getBoundingClientRect();
    return (clientX - rect.left) / rect.width * E.WIDTH;
  }
  function tryDrop() {
    var level = state.current;
    if (E.drop(state, aimX)) {
      el('next').textContent = E.LEVELS[state.next].name;
      announce(obj(E.LEVELS[level].name) + ' 떨어뜨렸어요.');
    }
  }

  canvas.addEventListener('pointermove', function (event) { aimX = toWorldX(event.clientX); });
  canvas.addEventListener('pointerdown', function (event) { aimX = toWorldX(event.clientX); canvas.focus({ preventScroll: true }); });
  canvas.addEventListener('pointerup', function (event) { aimX = toWorldX(event.clientX); tryDrop(); });
  canvas.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft') aimX = Math.max(0, aimX - 12);
    else if (event.key === 'ArrowRight') aimX = Math.min(E.WIDTH, aimX + 12);
    else if (event.key === ' ' || event.key === 'Enter') tryDrop();
    else return;
    event.preventDefault();
  });
  el('new').addEventListener('click', newGame);
  el('restart').addEventListener('click', function () { newGame(); canvas.focus({ preventScroll: true }); });
  window.addEventListener('resize', resize);

  resize();
  newGame();
  frame = window.requestAnimationFrame(loop);
})();
