'use strict';
/* Neon Aegis — the player's ship and its bullets. One job: fly, aim, shoot. */
var Player = (function () {
  var ship = null;
  var bullets = [];

  function reset() {
    ship = {
      x: CONFIG.WIDTH / 2,
      y: CONFIG.HEIGHT / 2 + 150,
      vx: 0, vy: 0,
      r: CONFIG.PLAYER_R,
      angle: -Math.PI / 2,
      cooldown: 0,
      invuln: 0,
      alive: true
    };
    bullets = [];
  }

  function update(dt) {
    if (!ship.alive) return;
    var mv = Input.moveVector();
    ship.vx = mv.x * CONFIG.PLAYER_SPEED;
    ship.vy = mv.y * CONFIG.PLAYER_SPEED;
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
    ship.x = Math.max(ship.r, Math.min(CONFIG.WIDTH - ship.r, ship.x));
    ship.y = Math.max(ship.r + 44, Math.min(CONFIG.HEIGHT - ship.r, ship.y));
    var m = Input.mouse();
    ship.angle = Math.atan2(m.y - ship.y, m.x - ship.x);
    ship.cooldown -= dt;
    ship.invuln = Math.max(0, ship.invuln - dt);
    if ((mv.x !== 0 || mv.y !== 0) && Math.random() < 0.55) {
      Particles.trail(ship.x - Math.cos(ship.angle) * 12, ship.y - Math.sin(ship.angle) * 12, '#4cc9f0');
    }
    if (Input.firing() && ship.cooldown <= 0) {
      ship.cooldown = CONFIG.FIRE_COOLDOWN;
      bullets.push({
        x: ship.x + Math.cos(ship.angle) * 16,
        y: ship.y + Math.sin(ship.angle) * 16,
        vx: Math.cos(ship.angle) * CONFIG.BULLET_SPEED,
        vy: Math.sin(ship.angle) * CONFIG.BULLET_SPEED,
        r: CONFIG.BULLET_R,
        life: 1.1
      });
      AudioFX.shoot();
    }
    for (var i = bullets.length - 1; i >= 0; i--) {
      var b = bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0 || b.x < -20 || b.x > CONFIG.WIDTH + 20 || b.y < -20 || b.y > CONFIG.HEIGHT + 20) {
        bullets.splice(i, 1);
      }
    }
  }

  function draw(ctx) {
    var i;
    ctx.fillStyle = '#ffe66d';
    for (i = 0; i < bullets.length; i++) {
      var b = bullets[i];
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,230,109,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x - b.vx * 0.018, b.y - b.vy * 0.018);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    if (!ship.alive) return;
    if (ship.invuln > 0 && Math.floor(ship.invuln * 12) % 2 === 0) ctx.globalAlpha = 0.35;
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);
    ctx.fillStyle = '#4cc9f0';
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-10, 11);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-10, -11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#caf0f8';
    ctx.beginPath();
    ctx.arc(3, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9e00';
    ctx.beginPath();
    ctx.moveTo(-10, 4);
    ctx.lineTo(-17 - Math.random() * 5, 0);
    ctx.lineTo(-10, -4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  return {
    reset: reset,
    update: update,
    draw: draw,
    ship: function () { return ship; },
    bullets: function () { return bullets; },
    removeBullet: function (b) {
      var i = bullets.indexOf(b);
      if (i >= 0) bullets.splice(i, 1);
    }
  };
})();
