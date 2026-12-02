'use strict';
/* Neon Aegis — score bar, lives, wave banner and end screens. One job: tell the player the state. */
var Hud = (function () {
  function panel(ctx, x, y, w, h, fill) {
    ctx.fillStyle = fill || 'rgba(8,12,34,0.78)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(76,201,240,0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function drawTopBar(ctx, state) {
    ctx.fillStyle = 'rgba(5,8,24,0.88)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, 46);
    ctx.strokeStyle = 'rgba(76,201,240,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 46);
    ctx.lineTo(CONFIG.WIDTH, 46);
    ctx.stroke();

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8ecae6';
    ctx.font = 'bold 13px "Segoe UI", sans-serif';
    ctx.fillText('SCORE', CONFIG.WIDTH / 2 - 110, 15);
    ctx.fillText('WAVE', CONFIG.WIDTH / 2 + 110, 15);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Segoe UI", sans-serif';
    ctx.fillText(String(state.score), CONFIG.WIDTH / 2 - 110, 32);
    ctx.fillText(String(state.wave), CONFIG.WIDTH / 2 + 110, 32);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#8ecae6';
    ctx.font = 'bold 12px "Segoe UI", sans-serif';
    ctx.fillText('LIVES', 16, 14);
    for (var i = 0; i < state.lives; i++) {
      ctx.save();
      ctx.translate(28 + i * 26, 31);
      ctx.fillStyle = '#4cc9f0';
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(-6, 6);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-6, -6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    if (state.lives <= 0) {
      ctx.fillStyle = '#ff4d6d';
      ctx.font = 'bold 16px "Segoe UI", sans-serif';
      ctx.fillText('—', 22, 31);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = '#8ecae6';
    ctx.font = 'bold 12px "Segoe UI", sans-serif';
    ctx.fillText('STATION HULL', CONFIG.WIDTH - 16, 12);
    var bw = 180;
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(CONFIG.WIDTH - 16 - bw, 20, bw, 13);
    var frac = Math.max(0, state.station.hp / CONFIG.STATION_MAX_HP);
    ctx.fillStyle = frac > 0.35 ? '#7bf1a8' : '#ff4d6d';
    ctx.fillRect(CONFIG.WIDTH - 16 - bw, 20, bw * frac, 13);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.strokeRect(CONFIG.WIDTH - 16 - bw, 20, bw, 13);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#5f7fa6';
    ctx.font = '12px "Segoe UI", sans-serif';
    ctx.fillText('BEST ' + state.best, CONFIG.WIDTH - 16, 42);
  }

  function drawWaveBanner(ctx, wave, alpha) {
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 54px "Segoe UI", sans-serif';
    ctx.fillText('WAVE ' + wave, CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 - 120);
    ctx.fillStyle = '#caf0f8';
    ctx.font = '20px "Segoe UI", sans-serif';
    ctx.fillText('Defend the station!', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 - 78);
    ctx.globalAlpha = 1;
  }

  function drawTitle(ctx, best) {
    panel(ctx, CONFIG.WIDTH / 2 - 330, 120, 660, 430);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4cc9f0';
    ctx.font = 'bold 72px "Segoe UI", sans-serif';
    ctx.fillText('NEON AEGIS', CONFIG.WIDTH / 2, 215);
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 22px "Segoe UI", sans-serif';
    ctx.fillText('ORBITAL DEFENDER', CONFIG.WIDTH / 2, 252);
    ctx.fillStyle = '#d7f9ff';
    ctx.font = '18px "Segoe UI", sans-serif';
    ctx.fillText('Swarm drones are coming for the station core.', CONFIG.WIDTH / 2, 305);
    ctx.fillText('Fly with WASD or arrows. Aim with the mouse.', CONFIG.WIDTH / 2, 334);
    ctx.fillText('Click or hold Space to fire. Grab S for spread fire, + to repair.', CONFIG.WIDTH / 2, 363);
    ctx.fillText('Hunters chase your ship. Carriers launch drones.', CONFIG.WIDTH / 2, 392);
    ctx.fillStyle = '#7bf1a8';
    ctx.font = 'bold 26px "Segoe UI", sans-serif';
    ctx.fillText('Press ENTER or click to launch', CONFIG.WIDTH / 2, 460);
    if (best > 0) {
      ctx.fillStyle = '#8ecae6';
      ctx.font = '16px "Segoe UI", sans-serif';
      ctx.fillText('Best score: ' + best, CONFIG.WIDTH / 2, 498);
    }
  }

  function drawPaused(ctx) {
    ctx.fillStyle = 'rgba(3,5,16,0.62)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 52px "Segoe UI", sans-serif';
    ctx.fillText('PAUSED', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 - 10);
    ctx.fillStyle = '#caf0f8';
    ctx.font = '19px "Segoe UI", sans-serif';
    ctx.fillText('Press P to resume · R to restart', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 + 34);
  }

  function drawGameOver(ctx, state) {
    ctx.fillStyle = 'rgba(3,5,16,0.68)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    panel(ctx, CONFIG.WIDTH / 2 - 310, 150, 620, 400, 'rgba(24,6,20,0.88)');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff4d6d';
    ctx.font = 'bold 64px "Segoe UI", sans-serif';
    ctx.fillText('GAME OVER', CONFIG.WIDTH / 2, 238);
    ctx.fillStyle = '#d7f9ff';
    ctx.font = '19px "Segoe UI", sans-serif';
    ctx.fillText(state.reason, CONFIG.WIDTH / 2, 278);
    ctx.fillStyle = '#8ecae6';
    ctx.font = 'bold 15px "Segoe UI", sans-serif';
    ctx.fillText('FINAL SCORE', CONFIG.WIDTH / 2, 332);
    ctx.fillStyle = '#ffe66d';
    ctx.font = 'bold 58px "Segoe UI", sans-serif';
    ctx.fillText(String(state.score), CONFIG.WIDTH / 2, 380);
    ctx.fillStyle = '#caf0f8';
    ctx.font = '19px "Segoe UI", sans-serif';
    ctx.fillText('Wave reached: ' + state.wave + '   ·   Best: ' + state.best, CONFIG.WIDTH / 2, 432);
    ctx.fillStyle = '#7bf1a8';
    ctx.font = 'bold 24px "Segoe UI", sans-serif';
    ctx.fillText('Press ENTER or click to play again', CONFIG.WIDTH / 2, 492);
  }

  return {
    drawTopBar: drawTopBar,
    drawWaveBanner: drawWaveBanner,
    drawTitle: drawTitle,
    drawPaused: drawPaused,
    drawGameOver: drawGameOver
  };
})();
