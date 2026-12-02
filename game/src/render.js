'use strict';
/* Neon Aegis — background, station and pickups. One job: draw the world behind the fight. */
var Render = (function () {
  var stars = [];

  function initStars() {
    stars = [];
    for (var i = 0; i < CONFIG.STAR_COUNT; i++) {
      stars.push({
        x: Math.random() * CONFIG.WIDTH,
        y: Math.random() * CONFIG.HEIGHT,
        s: Math.random() * 1.8 + 0.4,
        tw: Math.random() * Math.PI * 2
      });
    }
  }

  function drawBackground(ctx, time) {
    var grad = ctx.createRadialGradient(
      CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2, 80,
      CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2, 780
    );
    grad.addColorStop(0, '#101735');
    grad.addColorStop(0.55, '#0a0f2b');
    grad.addColorStop(1, '#05060f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    for (var i = 0; i < stars.length; i++) {
      var st = stars[i];
      var a = 0.45 + 0.4 * Math.sin(time * 1.6 + st.tw);
      ctx.globalAlpha = Math.max(0.12, a);
      ctx.fillStyle = '#bde0fe';
      ctx.fillRect(st.x, st.y, st.s, st.s);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(76,201,240,0.07)';
    ctx.lineWidth = 1;
    var gx, gy;
    for (gx = 0; gx <= CONFIG.WIDTH; gx += 80) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, CONFIG.HEIGHT); ctx.stroke();
    }
    for (gy = 0; gy <= CONFIG.HEIGHT; gy += 80) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(CONFIG.WIDTH, gy); ctx.stroke();
    }
  }

  function drawStation(ctx, station, time) {
    ctx.save();
    ctx.translate(station.x, station.y);
    ctx.strokeStyle = 'rgba(76,201,240,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, CONFIG.STATION_R + 16 + Math.sin(time * 2) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(time * 0.25);
    ctx.fillStyle = '#1d3557';
    ctx.beginPath();
    ctx.arc(0, 0, CONFIG.STATION_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4cc9f0';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#457b9d';
    for (var i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 6);
      ctx.fillRect(CONFIG.STATION_R - 4, -6, 22, 12);
      ctx.restore();
    }
    ctx.restore();
    ctx.save();
    ctx.translate(station.x, station.y);
    ctx.fillStyle = station.hp <= 30 ? '#ff4d6d' : '#ffe66d';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPickup(ctx, p, time) {
    ctx.save();
    ctx.translate(p.x, p.y + Math.sin(time * 3 + p.seed) * 3);
    var blink = p.life < 2 ? (Math.floor(p.life * 8) % 2 === 0 ? 0.3 : 1) : 1;
    ctx.globalAlpha = blink;
    ctx.fillStyle = p.kind === 'repair' ? '#7bf1a8' : '#ffe66d';
    ctx.beginPath();
    ctx.arc(0, 0, CONFIG.PICKUP_R, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#14213d';
    ctx.font = 'bold 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.kind === 'repair' ? '+' : 'S', 0, 1);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawCrosshair(ctx, m) {
    ctx.strokeStyle = '#ffe66d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(m.x - 15, m.y); ctx.lineTo(m.x - 5, m.y);
    ctx.moveTo(m.x + 5, m.y); ctx.lineTo(m.x + 15, m.y);
    ctx.moveTo(m.x, m.y - 15); ctx.lineTo(m.x, m.y - 5);
    ctx.moveTo(m.x, m.y + 5); ctx.lineTo(m.x, m.y + 15);
    ctx.stroke();
  }

  return {
    initStars: initStars,
    drawBackground: drawBackground,
    drawStation: drawStation,
    drawPickup: drawPickup,
    drawCrosshair: drawCrosshair
  };
})();
