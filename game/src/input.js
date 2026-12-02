'use strict';
/* Neon Aegis — keyboard and mouse state. One job: track what the player is pressing. */
var Input = (function () {
  var keys = {};
  var mouseX = CONFIG.WIDTH / 2;
  var mouseY = CONFIG.HEIGHT / 2;
  var mouseDown = false;
  var pressedOnce = {};
  var canvas = null;

  function canvasPos(ev) {
    var rect = canvas.getBoundingClientRect();
    var sx = CONFIG.WIDTH / rect.width;
    var sy = CONFIG.HEIGHT / rect.height;
    mouseX = (ev.clientX - rect.left) * sx;
    mouseY = (ev.clientY - rect.top) * sy;
  }

  function attach(el) {
    canvas = el;
    window.addEventListener('keydown', function (ev) {
      var k = ev.key.toLowerCase();
      if (!keys[k]) pressedOnce[k] = true;
      keys[k] = true;
      if (k === ' ' || k.indexOf('arrow') === 0) ev.preventDefault();
    });
    window.addEventListener('keyup', function (ev) {
      keys[ev.key.toLowerCase()] = false;
    });
    canvas.addEventListener('mousemove', canvasPos);
    canvas.addEventListener('mousedown', function (ev) {
      canvasPos(ev);
      mouseDown = true;
      AudioFX.unlock();
    });
    window.addEventListener('mouseup', function () { mouseDown = false; });
    canvas.addEventListener('touchstart', function (ev) {
      if (ev.touches.length) canvasPos(ev.touches[0]);
      mouseDown = true;
      ev.preventDefault();
    }, { passive: false });
    canvas.addEventListener('touchmove', function (ev) {
      if (ev.touches.length) canvasPos(ev.touches[0]);
      ev.preventDefault();
    }, { passive: false });
    canvas.addEventListener('touchend', function (ev) {
      mouseDown = false;
      ev.preventDefault();
    }, { passive: false });
  }

  return {
    attach: attach,
    down: function (k) { return !!keys[k]; },
    justPressed: function (k) {
      if (pressedOnce[k]) { pressedOnce[k] = false; return true; }
      return false;
    },
    clearPressed: function () { pressedOnce = {}; },
    mouse: function () { return { x: mouseX, y: mouseY }; },
    firing: function () { return mouseDown || !!keys[' ']; },
    moveVector: function () {
      var x = 0, y = 0;
      if (keys['a'] || keys['arrowleft']) x -= 1;
      if (keys['d'] || keys['arrowright']) x += 1;
      if (keys['w'] || keys['arrowup']) y -= 1;
      if (keys['s'] || keys['arrowdown']) y += 1;
      if (x !== 0 && y !== 0) { x *= 0.7071; y *= 0.7071; }
      return { x: x, y: y };
    }
  };
})();
