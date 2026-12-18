// TIDEWHEEL sound — tiny WebAudio synth, no assets.
(function (root) {
  'use strict';
  var ctx = null, muted = false;
  function ensure() {
    if (!ctx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, delay, slideTo) {
    if (muted) return;
    var ac = ensure(); if (!ac) return;
    var t = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  var api = {
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
    select: function () { tone(660, 0.08, 'triangle', 0.08); },
    play: function () { tone(330, 0.14, 'triangle', 0.14, 0, 520); tone(990, 0.1, 'sine', 0.06, 0.05); },
    rival: function () { tone(220, 0.16, 'sawtooth', 0.05, 0, 180); },
    reckon: function () { tone(196, 0.3, 'triangle', 0.16); tone(294, 0.3, 'triangle', 0.12, 0.08); tone(392, 0.4, 'triangle', 0.12, 0.16); },
    hurt: function () { tone(160, 0.3, 'sawtooth', 0.1, 0, 90); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.35, 'triangle', 0.14, i * 0.13); }); },
    lose: function () { [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.4, 'triangle', 0.13, i * 0.16); }); }
  };
  root.TW_AUDIO = api;
})(typeof window !== 'undefined' ? window : globalThis);
