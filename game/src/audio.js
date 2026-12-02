'use strict';
/* Neon Aegis — tiny WebAudio synth. One job: all sound effects, no audio files. */
var AudioFX = (function () {
  var ctx = null;
  var muted = false;

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    var ac = ensure();
    if (!ac) return;
    var t = ac.currentTime;
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol || 0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur);
  }

  function noise(dur, vol) {
    if (muted) return;
    var ac = ensure();
    if (!ac) return;
    var t = ac.currentTime;
    var len = Math.floor(ac.sampleRate * dur);
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ac.createBufferSource();
    src.buffer = buf;
    var gain = ac.createGain();
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t);
  }

  return {
    unlock: function () { ensure(); },
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
    shoot: function () { tone(880, 0.07, 'square', 0.045, 320); },
    boom: function () { noise(0.28, 0.14); tone(140, 0.22, 'sawtooth', 0.07, 45); },
    bigBoom: function () { noise(0.5, 0.2); tone(90, 0.45, 'sawtooth', 0.1, 30); },
    hit: function () { tone(220, 0.12, 'triangle', 0.1, 110); },
    pickup: function () { tone(660, 0.09, 'sine', 0.09); tone(990, 0.12, 'sine', 0.07); },
    wave: function () { tone(440, 0.14, 'triangle', 0.09); tone(660, 0.18, 'triangle', 0.09); },
    gameOver: function () { tone(392, 0.25, 'triangle', 0.1); tone(311, 0.25, 'triangle', 0.1); tone(233, 0.5, 'triangle', 0.1); }
  };
})();
