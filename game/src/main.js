// TIDEWHEEL controller — input, screens, deterministic ?stage= states.
(function () {
  'use strict';
  var C = window.TW_CARDS, E = window.TW_ENGINE, R = window.TW_RENDER, A = window.TW_AUDIO;
  var params = new URLSearchParams(location.search);
  var stage = params.get('stage') || '';
  var state, ui = { screen: 'title', selected: null, overlay: null, muted: false, toast: '' };

  function $(id) { return document.getElementById(id); }
  function fit() {
    var s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    $('stage').style.transform = 'translate(-50%,-50%) scale(' + s + ')';
  }
  window.addEventListener('resize', fit);

  // ---- deterministic staged states (real engine states, seeded) ----
  function staged(kind) {
    var s = E.newGame(20261218);
    function setHands(p, r) {
      s.player.hand = p.slice(); s.rival.hand = r.slice();
      s.player.deck = s.player.deck.filter(function (id) { return p.indexOf(id) < 0; });
      s.rival.deck = s.rival.deck.filter(function (id) { return r.indexOf(id) < 0; });
    }
    if (kind === 'cover' || kind === 'atlas') {
      s.tideSeq = ['ember', 'tide', 'thorn', 'star', 'ember', 'tide', 'thorn', 'star', 'ember', 'tide', 'thorn', 'star', 'ember'];
      s.tideIndex = 0; s.round = 1;
      s.player.life = 30; s.rival.life = 30;
      s.player.maxEnergy = 3; s.player.energy = 2;
      s.rival.maxEnergy = 3; s.rival.energy = 3;
      setHands(['ember-8', 'tide-5', 'thorn-11', 'star-4', 'ember-3', 'tide-10'],
               ['tide-9', 'ember-6', 'star-12', 'thorn-4', 'tide-2', 'ember-10']);
      s.lanes[0].player = ['ember-4']; s.lanes[0].rival = ['thorn-5'];
      s.lanes[1].player = ['tide-3']; s.lanes[1].rival = ['tide-4'];
      s.lanes[2].player = ['star-2']; s.lanes[2].rival = [];
      s.log = ['Round 1 — tide is EMBER (+3), next TIDE. Both hands face up. You played Ember Dancer to LANTERN ROW.'];
    } else if (kind === 'duel') {
      s.tideSeq = ['ember', 'tide', 'thorn', 'star', 'ember', 'tide', 'thorn', 'star', 'ember', 'tide', 'thorn', 'star', 'ember'];
      s.tideIndex = 2; s.round = 5; // tide THORN, next STAR
      s.player.life = 19; s.rival.life = 16;
      s.player.maxEnergy = 5; s.player.energy = 2;
      s.rival.maxEnergy = 5; s.rival.energy = 5;
      setHands(['star-9', 'thorn-7', 'ember-11', 'tide-6', 'star-3'],
               ['star-10', 'ember-9', 'thorn-5', 'tide-11', 'ember-2']);
      s.lanes[0].player = ['ember-7', 'thorn-3']; s.lanes[0].rival = ['ember-5', 'star-6'];
      s.lanes[1].player = ['tide-9', 'star-5']; s.lanes[1].rival = ['tide-4'];
      s.lanes[2].player = ['star-8']; s.lanes[2].rival = ['star-11', 'thorn-9'];
      s.ledger = { dealt: 17, taken: 14, lanesWon: 6, lanesLost: 5, bestMargin: 8, cardsPlayed: 11 };
      s.log = ['Round 5 — tide is THORN (+3), next STAR. His Star cards are face up: bank yours or spend now?'];
    } else if (kind === 'victory' || kind === 'defeat') {
      var win = kind === 'victory';
      s.tideSeq = ['tide', 'thorn', 'star', 'ember', 'tide', 'thorn', 'star', 'ember', 'tide', 'thorn', 'star', 'ember', 'tide'];
      s.tideIndex = 7; s.round = 8; s.phase = 'over'; s.winner = win ? 'player' : 'rival';
      s.player.life = win ? 14 : 0; s.rival.life = win ? 0 : 11;
      s.player.maxEnergy = s.player.energy = 6; s.rival.maxEnergy = s.rival.energy = 6;
      setHands(['ember-12', 'tide-7', 'star-6'], ['thorn-10', 'ember-4', 'tide-3']);
      s.lanes[0].player = ['ember-9']; s.lanes[0].rival = ['thorn-7'];
      s.lanes[1].player = ['tide-12']; s.lanes[1].rival = ['tide-6'];
      s.lanes[2].player = ['star-10']; s.lanes[2].rival = ['star-4'];
      s.ledger = win
        ? { dealt: 34, taken: 19, lanesWon: 13, lanesLost: 8, bestMargin: 11, cardsPlayed: 19 }
        : { dealt: 21, taken: 33, lanesWon: 7, lanesLost: 14, bestMargin: 6, cardsPlayed: 18 };
      s.log = [win ? 'Reckoning round 8: you deal 9, take 2. Lanterns 14 — 0.'
                   : 'Reckoning round 8: you deal 2, take 9. Lanterns 0 — 11.'];
    }
    return s;
  }

  function newDuel(seed) {
    state = E.newGame(seed || (Date.now() % 2147483647));
    ui.selected = null; ui.overlay = null;
  }
  function render() {
    document.body.dataset.screen = ui.screen;
    $('rail').innerHTML = R.renderRail(state);
    $('cover').innerHTML = R.renderCover();
    $('topbar').innerHTML = R.renderTopbar(state, ui);
    $('rivalZone').className = 'zone';
    $('rivalZone').innerHTML = R.renderRival(state);
    $('lanes').innerHTML = R.renderLanes(state, ui);
    $('playerZone').className = 'zone';
    $('playerZone').innerHTML = R.renderPlayer(state, ui);
    $('bottombar').innerHTML = R.renderBottom(state, ui);
    var ov = $('overlay');
    if (ui.overlay === 'atlas') { ov.className = 'open'; ov.innerHTML = R.renderAtlas(state); }
    else if (ui.overlay === 'reckoning') { ov.className = 'open'; ov.innerHTML = R.renderReckoning(state); }
    else { ov.className = ''; ov.innerHTML = ''; }
    if (ui.toast) {
      var t = document.createElement('div');
      t.className = 'toast'; t.textContent = ui.toast;
      $('stage').appendChild(t);
      setTimeout(function () { t.remove(); }, 2200);
      ui.toast = '';
    }
  }
  function toast(msg) { ui.toast = msg; }

  function selectCard(cardId) {
    if (ui.screen !== 'play' || state.phase !== 'play') return;
    var card = C.CARD_BY_ID[cardId];
    if (card.cost > state.player.energy) { toast(card.name + ' costs ' + card.cost + ' — you have ' + state.player.energy + ' energy.'); render(); return; }
    ui.selected = ui.selected === cardId ? null : cardId;
    A.select(); render();
  }
  function playToLane(laneIdx) {
    if (!ui.selected || ui.screen !== 'play') return;
    var res = E.playCard(state, 'player', ui.selected, laneIdx);
    if (res.ok) { A.play(); ui.selected = null; }
    else toast('Cannot play there: ' + res.error + '.');
    render();
  }
  function endTurn() {
    if (ui.screen !== 'play' || state.phase !== 'play') return;
    ui.selected = null;
    var res = E.endTurn(state);
    if (res.aiPlayed.length) A.rival();
    A.reckon();
    if (res.reckoning.take > res.reckoning.deal) setTimeout(function () { A.hurt(); }, 250);
    if (res.over) {
      ui.overlay = 'reckoning';
      if (state.winner === 'player') A.win(); else if (state.winner === 'rival') A.lose();
    } else {
      toast('Round ' + state.round + ' — tide turns to ' + C.SUIT_BY_ID[E.tideNow(state)].name + ' +3 (next ' +
        C.SUIT_BY_ID[E.tideNext(state)].name + ')');
    }
    render();
  }
  function start() {
    if (stage === 'cover' || stage === 'atlas') { /* keep the dealt staged table */ }
    else if (ui.screen === 'title' && state.phase === 'play' && state.round === 1) { /* dealt table */ }
    ui.screen = 'play'; ui.overlay = null; A.select(); render();
  }
  function restart() {
    newDuel();
    ui.screen = 'play';
    toast('New duel dealt — both hands face up. Tide is ' + C.SUIT_BY_ID[E.tideNow(state)].name + ' +3.');
    render();
  }
  function toggleAtlas() {
    ui.overlay = ui.overlay === 'atlas' ? (state.phase === 'over' ? 'reckoning' : null) : 'atlas';
    render();
  }

  document.addEventListener('click', function (ev) {
    var cardBtn = ev.target.closest('[data-play-card]');
    if (cardBtn) { selectCard(cardBtn.dataset.playCard); return; }
    var lane = ev.target.closest('[data-lane]');
    if (lane && ui.selected) { playToLane(Number(lane.dataset.lane)); return; }
    var act = ev.target.closest('[data-action]');
    if (!act) return;
    var a = act.dataset.action;
    if (a === 'start') start();
    else if (a === 'end') endTurn();
    else if (a === 'restart') restart();
    else if (a === 'atlas') toggleAtlas();
    else if (a === 'close-overlay') { ui.overlay = state.phase === 'over' ? 'reckoning' : null; render(); }
    else if (a === 'mute') { ui.muted = A.toggleMute(); render(); }
  });
  document.addEventListener('keydown', function (ev) {
    var k = ev.key.toLowerCase();
    if (k === 'a') { toggleAtlas(); return; }
    if (k === 'escape') { ui.overlay = state.phase === 'over' ? 'reckoning' : null; ui.selected = null; render(); return; }
    if (k === 'm') { ui.muted = A.toggleMute(); render(); return; }
    if (k === 'r') { restart(); return; }
    if (ui.screen === 'title' && (k === 'enter' || k === ' ')) { ev.preventDefault(); start(); return; }
    if (ui.overlay) return;
    if (/^[1-9]$/.test(k)) {
      var id = state.player.hand[Number(k) - 1];
      if (id) selectCard(id);
    } else if (k === 'q' || k === 'w' || k === 'e') {
      playToLane('qwe'.indexOf(k));
    } else if (k === 'enter' || k === ' ') {
      ev.preventDefault(); endTurn();
    }
  });

  // ---- boot ----
  $('lanternStrings').innerHTML = R.lanternStrings();
  if (stage === 'cover') { state = staged('cover'); ui.screen = 'title'; }
  else if (stage === 'duel') { state = staged('duel'); ui.screen = 'play'; ui.selected = 'star-9'; }
  else if (stage === 'atlas') { state = staged('atlas'); ui.screen = 'play'; ui.overlay = 'atlas'; }
  else if (stage === 'victory') { state = staged('victory'); ui.screen = 'play'; ui.overlay = 'reckoning'; }
  else if (stage === 'defeat') { state = staged('defeat'); ui.screen = 'play'; ui.overlay = 'reckoning'; }
  else { newDuel(20261218); ui.screen = 'title'; }
  fit(); render();
  if (params.get('debug')) {
    var ids = ['rail', 'cover', 'topbar', 'rivalZone', 'lanes', 'playerZone', 'bottombar'];
    var pre = document.createElement('pre'); pre.id = 'debugHeights';
    pre.textContent = ids.map(function (id) {
      var el = $(id); return id + '=' + el.offsetHeight + ' scroll=' + el.scrollHeight;
    }).join(' ') + ' lane0=' + document.querySelector('.lane').offsetHeight +
      '/' + document.querySelector('.lane').scrollHeight;
    document.body.appendChild(pre);
  }
})();
