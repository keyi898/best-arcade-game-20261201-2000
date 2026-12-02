'use strict';
/* Neon Aegis — enemy drones, hunters and carriers. One job: spawn and steer the swarm. */
var Enemies = (function () {
  var list = [];

  function spawnPoint() {
    var edge = Math.floor(Math.random() * 4);
    var m = 40;
    if (edge === 0) return { x: Math.random() * CONFIG.WIDTH, y: -m };
    if (edge === 1) return { x: CONFIG.WIDTH + m, y: Math.random() * CONFIG.HEIGHT };
    if (edge === 2) return { x: Math.random() * CONFIG.WIDTH, y: CONFIG.HEIGHT + m };
    return { x: -m, y: Math.random() * CONFIG.HEIGHT };
  }

  function makeDrone(wave) {
    var p = spawnPoint();
    var speed = CONFIG.DRONE_SPEED_MIN + Math.random() * (CONFIG.DRONE_SPEED_MAX - CONFIG.DRONE_SPEED_MIN) + wave * 4;
    return {
      kind: 'drone', x: p.x, y: p.y, vx: 0, vy: 0,
      r: CONFIG.DRONE_R, hp: 1, maxHp: 1, speed: speed,
      angle: 0, spin: (Math.random() - 0.5) * 3, wobble: Math.random() * Math.PI * 2,
      score: CONFIG.SCORE_DRONE, flash: 0
    };
  }

  function makeHunter(wave) {
    var p = spawnPoint();
    return {
      kind: 'hunter', x: p.x, y: p.y, vx: 0, vy: 0,
      r: CONFIG.HUNTER_R, hp: 3, maxHp: 3, speed: 120 + wave * 5,
      angle: 0, spin: 0, wobble: Math.random() * Math.PI * 2,
      score: CONFIG.SCORE_HUNTER, flash: 0, dashTimer: 1.5 + Math.random()
    };
  }

  function makeCarrier(wave) {
    var p = spawnPoint();
    return {
      kind: 'carrier', x: p.x, y: p.y, vx: 0, vy: 0,
      r: CONFIG.CARRIER_R, hp: 8 + wave, maxHp: 8 + wave, speed: 42,
      angle: 0, spin: 0.4, wobble: 0,
      score: CONFIG.SCORE_CARRIER, flash: 0, spawnTimer: 2.5
    };
  }

  function spawnForWave(wave, index) {
    var e;
    if (wave >= 3 && index % 7 === 6) e = makeCarrier(wave);
    else if (wave >= 2 && index % 4 === 3) e = makeHunter(wave);
    else e = makeDrone(wave);
    list.push(e);
    return e;
  }

  function update(dt, station, player) {
    var i;
    for (i = list.length - 1; i >= 0; i--) {
      var e = list[i];
      e.flash = Math.max(0, e.flash - dt * 6);
      e.wobble += dt * 3;
      var tx = station.x, ty = station.y;
      if (e.kind === 'hunter') {
        var dp = Math.hypot(player.x - e.x, player.y - e.y);
        var ds = Math.hypot(station.x - e.x, station.y - e.y);
        if (dp < ds + 160) { tx = player.x; ty = player.y; }
        e.dashTimer -= dt;
      }
      var dx = tx - e.x, dy = ty - e.y;
      var dist = Math.hypot(dx, dy) || 1;
      var sp = e.speed;
      if (e.kind === 'hunter' && e.dashTimer <= 0) {
        sp = e.speed * 2.6;
        if (e.dashTimer < -0.45) e.dashTimer = 1.6 + Math.random();
      }
      var wob = e.kind === 'drone' ? Math.sin(e.wobble) * 26 : 0;
      var px = -dy / dist, py = dx / dist;
      e.vx = (dx / dist) * sp + px * wob;
      e.vy = (dy / dist) * sp + py * wob;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.angle += e.spin * dt;
      if (e.kind === 'carrier') {
        e.spawnTimer -= dt;
        if (e.spawnTimer <= 0) {
          e.spawnTimer = 3;
          var baby = makeDrone(1);
          baby.x = e.x + (Math.random() - 0.5) * 30;
          baby.y = e.y + (Math.random() - 0.5) * 30;
          list.push(baby);
        }
      }
    }
  }

  function damage(e, amount) {
    e.hp -= amount;
    e.flash = 1;
    return e.hp <= 0;
  }

  function remove(e) {
    var i = list.indexOf(e);
    if (i >= 0) list.splice(i, 1);
  }

  function drawOne(ctx, e) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(e.angle);
    var body = e.flash > 0.3 ? '#ffffff' : null;
    if (e.kind === 'drone') {
      ctx.fillStyle = body || '#ff4d6d';
      ctx.beginPath();
      ctx.moveTo(e.r, 0);
      ctx.lineTo(-e.r * 0.7, e.r * 0.8);
      ctx.lineTo(-e.r * 0.35, 0);
      ctx.lineTo(-e.r * 0.7, -e.r * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'hunter') {
      ctx.fillStyle = body || '#ff8c42';
      ctx.beginPath();
      ctx.moveTo(e.r, 0);
      ctx.lineTo(0, e.r);
      ctx.lineTo(-e.r, 0);
      ctx.lineTo(0, -e.r);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffe66d';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#1b1b2f';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = body || '#b5179e';
      ctx.beginPath();
      ctx.arc(0, 0, e.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f72585';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(0, 0, e.r * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (e.maxHp > 1 && e.hp < e.maxHp) {
      var w = e.r * 2;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(e.x - w / 2, e.y - e.r - 10, w, 5);
      ctx.fillStyle = '#7bf1a8';
      ctx.fillRect(e.x - w / 2, e.y - e.r - 10, w * (e.hp / e.maxHp), 5);
    }
  }

  function draw(ctx) {
    for (var i = 0; i < list.length; i++) drawOne(ctx, list[i]);
  }

  return {
    list: function () { return list; },
    count: function () { return list.length; },
    spawnForWave: spawnForWave,
    update: update,
    damage: damage,
    remove: remove,
    draw: draw,
    clear: function () { list = []; }
  };
})();
