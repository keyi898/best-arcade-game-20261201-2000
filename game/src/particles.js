'use strict';
/* Neon Aegis — particle bursts and floating score text. One job: juice. */
var Particles = (function () {
  var parts = [];
  var texts = [];

  function burst(x, y, color, count, speed, life, size) {
    for (var i = 0; i < count; i++) {
      var a = Math.random() * Math.PI * 2;
      var s = speed * (0.3 + Math.random() * 0.7);
      parts.push({
        x: x, y: y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: life * (0.5 + Math.random() * 0.5),
        maxLife: life,
        color: color,
        size: size * (0.6 + Math.random() * 0.7)
      });
    }
  }

  function trail(x, y, color) {
    parts.push({
      x: x, y: y,
      vx: (Math.random() - 0.5) * 30,
      vy: (Math.random() - 0.5) * 30,
      life: 0.35, maxLife: 0.35,
      color: color, size: 3
    });
  }

  function scoreText(x, y, label, color) {
    texts.push({ x: x, y: y, label: label, color: color || '#ffe66d', life: 0.9 });
  }

  function update(dt) {
    var i;
    for (i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.985;
      p.vy *= 0.985;
    }
    for (i = texts.length - 1; i >= 0; i--) {
      texts[i].life -= dt;
      texts[i].y -= 42 * dt;
      if (texts[i].life <= 0) texts.splice(i, 1);
    }
  }

  function draw(ctx) {
    var i;
    for (i = 0; i < parts.length; i++) {
      var p = parts[i];
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.font = 'bold 16px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    for (i = 0; i < texts.length; i++) {
      ctx.globalAlpha = Math.min(1, texts[i].life / 0.5);
      ctx.fillStyle = texts[i].color;
      ctx.fillText(texts[i].label, texts[i].x, texts[i].y);
    }
    ctx.globalAlpha = 1;
  }

  function clear() { parts = []; texts = []; }

  return { burst: burst, trail: trail, scoreText: scoreText, update: update, draw: draw, clear: clear };
})();
