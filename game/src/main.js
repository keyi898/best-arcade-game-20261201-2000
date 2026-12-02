'use strict';
/* Neon Aegis — game state, waves, collisions and the main loop. One job: run the match. */
(function () {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');

  var state = {
    mode: 'title',
    score: 0,
    best: 0,
    lives: CONFIG.PLAYER_START_LIVES,
    wave: 1,
    station: { x: CONFIG.WIDTH / 2, y: CONFIG.HEIGHT / 2, hp: CONFIG.STATION_MAX_HP },
    toSpawn: 0,
    spawned: 0,
    spawnTimer: 0,
    banner: 0,
    shake: 0,
    flash: 0,
    spreadTimer: 0,
    reason: '',
    time: 0
  };
  var pickups = [];

  try {
    state.best = parseInt(window.localStorage.getItem('neonAegisBest') || '0', 10) || 0;
  } catch (e) { state.best = 0; }

  function saveBest() {
    if (state.score > state.best) {
      state.best = state.score;
      try { window.localStorage.setItem('neonAegisBest', String(state.best)); } catch (e) { /* private mode */ }
    }
  }

  function startGame() {
    state.mode = 'playing';
    state.score = 0;
    state.lives = CONFIG.PLAYER_START_LIVES;
    state.wave = 0;
    state.station.hp = CONFIG.STATION_MAX_HP;
    state.shake = 0;
    state.flash = 0;
    state.spreadTimer = 0;
    pickups = [];
    Enemies.clear();
    Particles.clear();
    Player.reset();
    nextWave();
  }

  function nextWave() {
    state.wave += 1;
    state.toSpawn = CONFIG.WAVE_BASE_COUNT + (state.wave - 1) * CONFIG.WAVE_GROWTH;
    state.spawned = 0;
    state.spawnTimer = 0.4;
    state.banner = 2.2;
    AudioFX.wave();
  }

  function gameOver(reason) {
    state.mode = 'over';
    state.reason = reason;
    saveBest();
    AudioFX.gameOver();
    Particles.burst(state.station.x, state.station.y, '#ff4d6d', 70, 320, 1.1, 5);
    Particles.burst(state.station.x, state.station.y, '#ffe66d', 40, 220, 0.9, 4);
    state.shake = 14;
  }

  function dropPickup(x, y) {
    var roll = Math.random();
    if (roll < 0.16) {
      pickups.push({ x: x, y: y, kind: 'spread', life: CONFIG.PICKUP_LIFE, seed: Math.random() * 6 });
    } else if (roll < 0.3) {
      pickups.push({ x: x, y: y, kind: 'repair', life: CONFIG.PICKUP_LIFE, seed: Math.random() * 6 });
    }
  }

  function killEnemy(e) {
    var color = e.kind === 'carrier' ? '#f72585' : (e.kind === 'hunter' ? '#ff8c42' : '#ff4d6d');
    Particles.burst(e.x, e.y, color, e.kind === 'carrier' ? 42 : 18, 240, 0.7, 4);
    Particles.burst(e.x, e.y, '#ffe66d', 8, 160, 0.5, 3);
    Particles.scoreText(e.x, e.y - 14, '+' + e.score);
    state.score += e.score;
    state.shake = Math.max(state.shake, e.kind === 'carrier' ? 9 : 3);
    if (e.kind === 'carrier') AudioFX.bigBoom(); else AudioFX.boom();
    dropPickup(e.x, e.y);
    Enemies.remove(e);
  }

  function hurtPlayer() {
    var ship = Player.ship();
    if (ship.invuln > 0 || !ship.alive) return;
    state.lives -= 1;
    Particles.burst(ship.x, ship.y, '#4cc9f0', 30, 280, 0.8, 4);
    state.shake = Math.max(state.shake, 10);
    state.flash = 0.35;
    AudioFX.hit();
    if (state.lives <= 0) {
      ship.alive = false;
      gameOver('Your ship was destroyed.');
    } else {
      ship.invuln = 2;
      ship.x = CONFIG.WIDTH / 2;
      ship.y = CONFIG.HEIGHT / 2 + 150;
    }
  }

  function hurtStation(amount) {
    state.station.hp -= amount;
    state.shake = Math.max(state.shake, 7);
    state.flash = 0.3;
    AudioFX.hit();
    if (state.station.hp <= 0) {
      state.station.hp = 0;
      gameOver('The station core was breached.');
    }
  }

  function update(dt) {
    state.time += dt;
    state.shake = Math.max(0, state.shake - CONFIG.SHAKE_DECAY * dt * 3);
    state.flash = Math.max(0, state.flash - dt);
    Particles.update(dt);

    if (Input.justPressed('m')) AudioFX.toggleMute();

    if (state.mode === 'title') {
      if (Input.justPressed('enter') || Input.firing()) startGame();
      Input.clearPressed();
      return;
    }
    if (state.mode === 'over') {
      if (Input.justPressed('enter') || Input.justPressed('r')) startGame();
      Input.clearPressed();
      return;
    }
    if (state.mode === 'paused') {
      if (Input.justPressed('p') || Input.justPressed('escape')) state.mode = 'playing';
      if (Input.justPressed('r')) startGame();
      Input.clearPressed();
      return;
    }

    if (Input.justPressed('p') || Input.justPressed('escape')) {
      state.mode = 'paused';
      Input.clearPressed();
      return;
    }
    Input.clearPressed();

    state.banner = Math.max(0, state.banner - dt);
    state.spreadTimer = Math.max(0, state.spreadTimer - dt);

    if (state.spawned < state.toSpawn) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        state.spawnTimer = CONFIG.SPAWN_INTERVAL;
        Enemies.spawnForWave(state.wave, state.spawned);
        state.spawned += 1;
      }
    } else if (Enemies.count() === 0) {
      nextWave();
    }

    Player.update(dt);
    var ship = Player.ship();
    Enemies.update(dt, state.station, ship);

    var bullets = Player.bullets();
    var foes = Enemies.list();
    var i, j;
    for (i = bullets.length - 1; i >= 0; i--) {
      var b = bullets[i];
      for (j = foes.length - 1; j >= 0; j--) {
        var e = foes[j];
        var dx = b.x - e.x, dy = b.y - e.y;
        if (dx * dx + dy * dy < (b.r + e.r) * (b.r + e.r)) {
          Player.removeBullet(b);
          if (Enemies.damage(e, 1)) killEnemy(e);
          else Particles.burst(b.x, b.y, '#ffd166', 4, 120, 0.3, 2.5);
          break;
        }
      }
    }

    for (i = foes.length - 1; i >= 0; i--) {
      var foe = foes[i];
      var dsx = foe.x - state.station.x, dsy = foe.y - state.station.y;
      var stationDist = Math.hypot(dsx, dsy);
      if (stationDist < foe.r + CONFIG.STATION_R) {
        Particles.burst(foe.x, foe.y, '#ff4d6d', 20, 220, 0.6, 4);
        Enemies.remove(foe);
        hurtStation(foe.kind === 'carrier' ? 22 : 9);
        if (state.mode !== 'playing') return;
        continue;
      }
      if (ship.alive) {
        var dpx = foe.x - ship.x, dpy = foe.y - ship.y;
        if (dpx * dpx + dpy * dpy < (foe.r + ship.r) * (foe.r + ship.r)) {
          Particles.burst(foe.x, foe.y, '#ff8c42', 18, 220, 0.6, 4);
          Enemies.remove(foe);
          hurtPlayer();
          if (state.mode !== 'playing') return;
        }
      }
    }

    for (i = pickups.length - 1; i >= 0; i--) {
      var pk = pickups[i];
      pk.life -= dt;
      if (pk.life <= 0) { pickups.splice(i, 1); continue; }
      if (ship.alive) {
        var pdx = pk.x - ship.x, pdy = pk.y - ship.y;
        if (pdx * pdx + pdy * pdy < (CONFIG.PICKUP_R + ship.r + 4) * (CONFIG.PICKUP_R + ship.r + 4)) {
          if (pk.kind === 'spread') {
            state.spreadTimer = 12;
            Particles.scoreText(pk.x, pk.y - 16, 'SPREAD FIRE!', '#ffe66d');
          } else {
            state.station.hp = Math.min(CONFIG.STATION_MAX_HP, state.station.hp + 18);
            Particles.scoreText(pk.x, pk.y - 16, 'HULL +18', '#7bf1a8');
          }
          state.score += CONFIG.SCORE_PICKUP;
          AudioFX.pickup();
          pickups.splice(i, 1);
        }
      }
    }

    if (state.spreadTimer > 0 && ship.alive && Input.firing() && ship.cooldown > CONFIG.FIRE_COOLDOWN - 0.02) {
      var side = [-0.16, 0.16];
      for (var s = 0; s < side.length; s++) {
        var a = ship.angle + side[s];
        bullets.push({
          x: ship.x + Math.cos(a) * 16,
          y: ship.y + Math.sin(a) * 16,
          vx: Math.cos(a) * CONFIG.BULLET_SPEED,
          vy: Math.sin(a) * CONFIG.BULLET_SPEED,
          r: CONFIG.BULLET_R,
          life: 1.1
        });
      }
    }
  }

  function draw() {
    ctx.save();
    if (state.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }
    Render.drawBackground(ctx, state.time);
    Render.drawStation(ctx, state.station, state.time);
    var i;
    for (i = 0; i < pickups.length; i++) Render.drawPickup(ctx, pickups[i], state.time);
    Enemies.draw(ctx);
    Player.draw(ctx);
    Particles.draw(ctx);
    ctx.restore();

    if (state.flash > 0) {
      ctx.fillStyle = 'rgba(255,40,80,' + (state.flash * 0.45) + ')';
      ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    }

    Hud.drawTopBar(ctx, state);
    if (state.mode === 'playing' && state.banner > 0) {
      Hud.drawWaveBanner(ctx, state.wave, Math.min(1, state.banner));
    }
    if (state.mode === 'playing') {
      Render.drawCrosshair(ctx, Input.mouse());
      if (state.spreadTimer > 0) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe66d';
        ctx.font = 'bold 15px "Segoe UI", sans-serif';
        ctx.fillText('SPREAD FIRE ' + Math.ceil(state.spreadTimer) + 's', CONFIG.WIDTH / 2, 66);
      }
    }
    if (state.mode === 'title') Hud.drawTitle(ctx, state.best);
    if (state.mode === 'paused') Hud.drawPaused(ctx);
    if (state.mode === 'over') Hud.drawGameOver(ctx, state);
  }

  Input.attach(canvas);
  Render.initStars();
  Player.reset();

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.NeonAegis = { state: state, start: startGame, enemies: Enemies, player: Player };
})();
