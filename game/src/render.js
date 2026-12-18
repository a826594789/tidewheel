// TIDEWHEEL rendering — DOM strings + inline SVG card illustrations.
(function (root) {
  'use strict';
  var C = root.TW_CARDS, E = root.TW_ENGINE;
  var SUIT = C.SUIT_BY_ID, CARD = C.CARD_BY_ID;
  var RULE = 'Both hands face up. The trump suit rotates every round — forecast the next tide, win the lanes, sink the rival.';

  var SHORT_ABILITY = {
    burn: 'rival takes 2 extra.', mend: 'restore 2 lanterns.',
    draw: '+1 card next round.', shield: 'blocks 3 in this lane.',
    anchor: 'stays next round.', gust: '+3 if lane is losing.',
    forecast: '+4 if suit is NEXT tide.', surge: '+2 while suit is tide.'
  };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  // Deterministic pseudo-random from a seed int, for art variation.
  function rng(seed) { var t = seed >>> 0; return function () {
    t = (t + 0x6D2B79F5) >>> 0; var x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }

  function artSVG(card) {
    var r = rng(card.rank * 131 + card.suit.length * 977 + card.suit.charCodeAt(0) * 17);
    var n = card.rank, i, x, y, s = '';
    if (card.suit === 'ember') {
      s += '<rect width="120" height="72" fill="#3d1206"/>';
      s += '<circle cx="60" cy="38" r="' + (16 + n) + '" fill="#ff7a3c" opacity=".28"/>';
      // hanging lanterns, count grows with rank
      var lanterns = 2 + Math.ceil(n / 3);
      for (i = 0; i < lanterns; i++) {
        x = 14 + i * (92 / Math.max(1, lanterns - 1 || 1)) + (r() * 6 - 3);
        y = 16 + (i % 2) * 9 + r() * 4;
        s += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + (y - 8) + '" stroke="#ffb84d" stroke-width="1"/>' +
          '<ellipse cx="' + x + '" cy="' + y + '" rx="7" ry="9" fill="#ffb84d"/>' +
          '<ellipse cx="' + x + '" cy="' + y + '" rx="3.5" ry="5.5" fill="#fff3cf"/>';
      }
      // flames along the bottom, one per rank
      for (i = 0; i < n; i++) {
        x = 6 + i * (108 / Math.max(1, n - 1 || 1));
        var h = 12 + r() * 16;
        s += '<path d="M' + (x - 5) + ' 72 Q' + x + ' ' + (72 - h) + ' ' + (x + 5) + ' 72 Q' + x + ' ' + (66 - h * 0.4) + ' ' + (x - 5) + ' 72Z" fill="' +
          (i % 2 ? '#ff7a3c' : '#ffb84d') + '" opacity=".92"/>';
      }
      for (i = 0; i < n; i++) s += '<circle cx="' + (r() * 120) + '" cy="' + (r() * 40) + '" r="1.3" fill="#ffd68c"/>';
    } else if (card.suit === 'tide') {
      s += '<rect width="120" height="72" fill="#06303e"/>';
      s += '<circle cx="' + (88 - n * 2) + '" cy="15" r="9" fill="#fff3cf"/>';
      s += '<circle cx="' + (88 - n * 2) + '" cy="15" r="15" fill="#fff3cf" opacity=".18"/>';
      // boat
      var bx = 26 + n * 3;
      s += '<path d="M' + bx + ' 46 L' + (bx + 30) + ' 46 L' + (bx + 24) + ' 55 L' + (bx + 6) + ' 55Z" fill="#7a4a21"/>' +
        '<line x1="' + (bx + 15) + '" y1="46" x2="' + (bx + 15) + '" y2="24" stroke="#e8d8b0" stroke-width="2"/>' +
        '<path d="M' + (bx + 16) + ' 25 L' + (bx + 29) + ' 44 L' + (bx + 16) + ' 44Z" fill="#f4ecd8"/>' +
        '<circle cx="' + (bx + 15) + '" cy="21" r="3.2" fill="#ffb84d"/>';
      // wave rows
      for (var row = 0; row < 3; row++) {
        var wy = 52 + row * 8, path = 'M0 ' + wy;
        for (i = 0; i < 6; i++) path += ' q10 ' + (row % 2 ? 6 : -6) + ' 20 0';
        s += '<path d="' + path + '" fill="none" stroke="' + ['#2fd4c4', '#1fa8c9', '#7ee8dc'][row] +
          '" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>';
      }
      for (i = 0; i < n; i++) s += '<circle cx="' + (r() * 120) + '" cy="' + (34 + r() * 34) + '" r="1.4" fill="#b8f2ec" opacity=".8"/>';
    } else if (card.suit === 'thorn') {
      s += '<rect width="120" height="72" fill="#12330e"/>';
      s += '<circle cx="98" cy="14" r="8" fill="#fff3cf" opacity=".9"/>';
      s += '<path d="M0 56 Q30 42 60 52 T120 50 L120 72 L0 72Z" fill="#1d4a12"/>';
      // tree, canopy grows with rank
      s += '<path d="M57 58 Q59 40 55 30 M59 58 Q60 42 66 32" stroke="#5a3a1a" stroke-width="4" fill="none" stroke-linecap="round"/>';
      var blobs = 3 + Math.ceil(n / 2);
      for (i = 0; i < blobs; i++) {
        x = 60 + (r() * 44 - 22); y = 24 + (r() * 18 - 9);
        s += '<circle cx="' + x + '" cy="' + y + '" r="' + (8 + r() * 7) + '" fill="' +
          (i % 2 ? '#3f9e2e' : '#7ee06a') + '" opacity=".88"/>';
      }
      // roses / thorn spikes, one per rank
      for (i = 0; i < n; i++) {
        x = 6 + i * (108 / Math.max(1, n - 1 || 1));
        if (i % 2) s += '<circle cx="' + x + '" cy="' + (58 + r() * 8) + '" r="3.4" fill="#ff6a8a"/><circle cx="' + x + '" cy="' + (60 + r() * 6) + '" r="1.5" fill="#ffd2de"/>';
        else s += '<path d="M' + x + ' 70 L' + (x + 3) + ' ' + (56 - r() * 8) + ' L' + (x + 6) + ' 70Z" fill="#2e7a22"/>';
      }
      for (i = 0; i < n; i++) s += '<circle cx="' + (r() * 120) + '" cy="' + (r() * 30) + '" r="1.2" fill="#dcf7c8" opacity=".8"/>';
    } else { // star
      s += '<rect width="120" height="72" fill="#1c0f3d"/>';
      for (i = 0; i < 6 + n * 2; i++)
        s += '<circle cx="' + (r() * 120) + '" cy="' + (r() * 46) + '" r="' + (0.8 + r() * 1.4) + '" fill="#fff" opacity="' + (0.5 + r() * 0.5) + '"/>';
      // big star + comet tail, size by rank
      var sx = 34 + n * 3, sy = 20, rad = 5 + n * 0.8;
      s += '<path d="M' + sx + ' ' + (sy - rad) + ' L' + (sx + rad * 0.28) + ' ' + (sy - rad * 0.28) +
        ' L' + (sx + rad) + ' ' + sy + ' L' + (sx + rad * 0.28) + ' ' + (sy + rad * 0.28) +
        ' L' + sx + ' ' + (sy + rad) + ' L' + (sx - rad * 0.28) + ' ' + (sy + rad * 0.28) +
        ' L' + (sx - rad) + ' ' + sy + ' L' + (sx - rad * 0.28) + ' ' + (sy - rad * 0.28) + 'Z" fill="#ffd68c"/>';
      s += '<path d="M' + (sx - rad) + ' ' + sy + ' L' + (sx - rad - 26) + ' ' + (sy + 12) + '" stroke="#c99aff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>';
      // observatory dome
      s += '<path d="M78 72 L78 54 A16 16 0 0 1 110 54 L110 72Z" fill="#2c1a54"/>' +
        '<path d="M88 42 L104 30 L108 35 L94 46Z" fill="#c99aff"/>' +
        '<rect x="90" y="60" width="8" height="12" fill="#ffd68c"/>' +
        '<path d="M0 72 L34 58 L62 66 L78 72Z" fill="#24124a"/>';
    }
    return '<svg viewBox="0 0 120 72" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(card.name) + ' illustration">' + s + '</svg>';
  }

  function cardStyle(card) {
    var su = SUIT[card.suit];
    return 'background:linear-gradient(165deg,' + su.deep + ',' + su.deep + ' 55%,#0a1230);border-color:' + su.color;
  }
  function tagFor(state, card) {
    if (card.suit === E.tideNow(state)) return '<span class="ctag tide-tag">TIDE +3</span>';
    if (card.suit === E.tideNext(state)) return '<span class="ctag next-tag">NEXT TIDE</span>';
    return '<span class="ctag">' + C.ABILITIES[card.ability].name + '</span>';
  }
  function cardInner(state, card, mini) {
    var su = SUIT[card.suit];
    return '<div class="chead"><div class="cost">' + card.cost + '</div>' +
      '<div class="cname">' + esc(card.name) + '<div class="crank">' + su.glyph + ' ' + su.name + ' · RANK ' + card.rank + '</div></div></div>' +
      '<div class="art">' + artSVG(card) + '</div>' +
      '<div class="cstats"><span class="cpower">' + card.power + '</span>' +
      '<span class="csuit" style="color:' + su.pale + '">POWER</span>' + tagFor(state, card) + '</div>' +
      '<div class="cability"><b>' + C.ABILITIES[card.ability].name + '.</b> ' + SHORT_ABILITY[card.ability] + '</div>';
  }
  function handCard(state, cardId, idx, ui) {
    var card = CARD[cardId];
    var afford = card.cost <= state.player.energy;
    var cls = 'card' + (ui.selected === cardId ? ' selected' : '') + (afford ? '' : ' unaffordable');
    return '<button type="button" class="' + cls + '" style="' + cardStyle(card) + '" data-play-card="' + cardId +
      '" title="' + esc(card.name) + ' — ' + esc(card.abilityText) + '">' +
      '<span class="key-hint">' + (idx + 1) + '</span>' + cardInner(state, card, false) + '</button>';
  }
  function rivalCard(state, cardId) {
    var card = CARD[cardId];
    return '<div class="card mini" style="' + cardStyle(card) + '" title="' + esc(card.name) + ' — ' + esc(card.abilityText) + '">' +
      cardInner(state, card, true) + '</div>';
  }
  function pips(energy, max) {
    var s = '<span class="pips" title="Energy ' + energy + '/' + max + '">';
    for (var i = 0; i < max; i++) s += '<span class="pip' + (i < energy ? ' on' : '') + '"></span>';
    return s + '</span>';
  }
  function signed(n) { return (n > 0 ? '+' : '') + n; }

  function wheelSVG(state) {
    var order = C.SUITS.map(function (s) { return s.id; });
    var idx = order.indexOf(E.tideNow(state));
    var rot = -idx * 90;
    var segs = '';
    order.forEach(function (id, i) {
      var su = SUIT[id], a0 = (i * 90 - 45) * Math.PI / 180, a1 = (i * 90 + 45) * Math.PI / 180;
      var x0 = 50 + 46 * Math.sin(a0), y0 = 50 - 46 * Math.cos(a0);
      var x1 = 50 + 46 * Math.sin(a1), y1 = 50 - 46 * Math.cos(a1);
      var gx = 50 + 31 * Math.sin(i * 90 * Math.PI / 180), gy = 50 - 31 * Math.cos(i * 90 * Math.PI / 180);
      segs += '<path d="M50 50 L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A46 46 0 0 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
        'Z" fill="' + su.deep + '" stroke="' + su.color + '" stroke-width="2"/>' +
        '<text x="' + gx.toFixed(1) + '" y="' + (gy + 6).toFixed(1) + '" font-size="17" text-anchor="middle" fill="' + su.pale + '">' + su.glyph + '</text>';
    });
    return '<svg class="wheel" viewBox="0 0 100 100" style="transform:rotate(' + rot + 'deg)">' + segs +
      '<circle cx="50" cy="50" r="11" fill="#0a1230" stroke="#ffd68c" stroke-width="2"/>' +
      '<text x="50" y="55" font-size="12" text-anchor="middle" fill="#ffd68c">▲</text></svg>';
  }

  function renderRail(state) {
    var f = E.forecast(state);
    function step(when, suitId, bonus, cls) {
      var su = SUIT[suitId];
      return '<div class="tide-step ' + cls + '" style="border-color:' + su.color + '">' +
        '<span class="when">' + when + '</span><span class="glyph" style="color:' + su.color + '">' + su.glyph + '</span>' +
        '<span class="suit" style="color:' + su.pale + '">' + su.name + '</span>' +
        '<span class="bonus" style="color:' + su.color + '">' + bonus + '</span></div>';
    }
    var lanes = f.lanes.map(function (l) {
      var cls = l.margin > 0 ? 'pos' : l.margin < 0 ? 'neg' : 'zero';
      return '<div class="fc-lane"><span class="lname">' + l.name + '</span>' +
        '<span class="tot">' + l.player + '–' + l.rival + '</span>' +
        '<span class="margin ' + cls + '">' + signed(l.margin) + '</span></div>';
    }).join('');
    var L = state.ledger;
    return '<div class="rail-title">◉ FORECAST</div>' +
      '<div class="rail-sub">The trump tide rotates every round. The whole chain is face up — plan two rounds ahead.</div>' +
      '<div class="tide-chain">' +
        step('NOW', E.tideNow(state), '+3', 'now') + '<div class="tide-arrow">▼ rotates to</div>' +
        step('NEXT', E.tideNext(state), '+3', '') + '<div class="tide-arrow">▼ then</div>' +
        step('THEN', E.tideThen(state), '+3', '') +
      '</div>' +
      '<div class="wheel-wrap">' + wheelSVG(state) +
        '<div class="wheel-note">Tide wheel turns <b>one suit per round</b>. Tide <b>+3</b>, lane-favoured <b>+2</b>, same-suit <b>CHAIN +3</b> per extra card.</div></div>' +
      '<div class="fc-box"><div class="fc-title">IF YOU END YOUR TURN NOW</div>' + lanes +
        '<div class="fc-big"><div class="fc-cell deal"><div class="lab">YOU DEAL</div><div class="num">' + f.deal + '</div></div>' +
        '<div class="fc-cell take"><div class="lab">YOU TAKE</div><div class="num">' + f.take + '</div></div></div>' +
        '<div class="fc-lives">Lanterns after reckoning<br><b>' + f.playerLifeAfter + '</b> you &nbsp;·&nbsp; <b>' + f.rivalLifeAfter + '</b> ' + esc(state.rivalDef.short) + '</div>' +
        '<div class="rail-sub" style="text-align:center">Before ' + esc(state.rivalDef.short) + ' replies — that hand is face up above. Read it.</div></div>' +
      '<div class="ledger">LEDGER · dealt <b>' + L.dealt + '</b> · taken <b>' + L.taken + '</b><br>' +
        'lanes won <b>' + L.lanesWon + '</b> · lost <b>' + L.lanesLost + '</b> · best margin <b>' + signed(L.bestMargin) + '</b></div>' +
      '<div class="keys"><b>1–9</b> select · <b>Q W E</b> lane · <b>H</b> hint search<br><b>Enter</b> end turn · <b>A</b> atlas · <b>R</b> restart · <b>M</b> mute</div>';
  }

  function ladderHTML(state) {
    var beaten = state.rivalIdx + (state.phase === 'over' && state.winner === 'player' ? 1 : 0);
    return '<div class="ladder">' + E.RIVALS.map(function (r, i) {
      var cls = i < beaten ? 'done' : i === state.rivalIdx ? 'now' : '';
      var mark = i < beaten ? '✓ ' : (i + 1) + ' ';
      return '<span class="rung ' + cls + '" title="' + esc(r.name + ' — ' + r.note) + '">' + mark +
        esc(r.short.toUpperCase()) + ' ' + r.life + '🏮</span>';
    }).join('<span class="rung-arrow">▸</span>') + '</div>';
  }
  function renderCover(state) {
    return '<div class="cover-inner"><div class="cover-main">' +
      '<div class="cover-title">TIDEWHEEL</div>' +
      '<div class="cover-rule">Both hands face up. Trump rotates every round — read the forecast, win the lanes.</div>' +
      '<div class="cover-chips"><span class="chip">48 CARDS</span><span class="chip">EVERY LANE BADGED WIN / LOSE</span>' +
      '<span class="chip">BEAT 5 KEEPERS</span></div>' + ladderHTML(state) + '</div>' +
      '<div><button type="button" class="start-btn" data-action="start">START CAMPAIGN ▸</button>' +
      '<div class="start-note">keeper 1 of 5: ' + esc(E.RIVALS[0].name) + ' · A = card atlas</div></div></div>';
  }
  function renderTopbar(state, ui) {
    return '<div class="brand">TIDEWHEEL</div><div class="brand-rule">' + RULE + '</div><div class="spacer"></div>' +
      '<div class="top-stat"><div class="lab">KEEPER</div><div class="val">' + (state.rivalIdx + 1) + ' / ' + E.RIVALS.length + '</div></div>' +
      '<div class="top-stat"><div class="lab">ROUND</div><div class="val">' + state.round + ' / ' + E.MAX_ROUNDS + '</div></div>' +
      '<div class="top-stat"><div class="lab">TIDE NOW</div><div class="val" style="color:' + SUIT[E.tideNow(state)].color + '">' +
        SUIT[E.tideNow(state)].glyph + ' ' + SUIT[E.tideNow(state)].name + ' +3</div></div>' +
      '<button type="button" class="tool-btn hint-btn" data-action="hint">✦ HINT (H)</button>' +
      '<button type="button" class="tool-btn" data-action="atlas">▦ ATLAS (A)</button>' +
      '<button type="button" class="tool-btn" data-action="restart">↻ RESTART (R)</button>' +
      '<button type="button" class="tool-btn" data-action="mute">' + (ui.muted ? '🔇 MUTED' : '🔊 SOUND') + ' (M)</button>';
  }
  function renderRival(state) {
    return '<div class="zone-head"><span class="zone-name rival">⚓ ' + esc(state.rivalDef.name) + '</span>' +
      '<span class="zone-note">keeper ' + (state.rivalIdx + 1) + ' of ' + E.RIVALS.length + ' · ' +
      esc(state.rivalDef.note) + ' · hand face up</span><span class="spacer"></span>' +
      '<span class="zone-note">energy</span>' + pips(state.rival.energy, state.rival.maxEnergy) +
      '<span class="zone-note">deck ' + state.rival.deck.length + '</span>' +
      '<span class="life-pill">🏮 ' + state.rival.life + ' lanterns</span></div>' +
      '<div class="hand">' + state.rival.hand.map(function (id) { return rivalCard(state, id); }).join('') + '</div>';
  }
  function laneCard(state, cardId, laneIdx) {
    var card = CARD[cardId], su = SUIT[card.suit], p = E.cardPower(state, cardId, laneIdx);
    var bits = [p.base];
    if (p.tide) bits.push('+3 tide');
    if (p.favour) bits.push('+2 favour');
    if (p.ability) bits.push('+' + p.ability + ' ' + card.ability);
    return '<div class="lane-card" style="background:linear-gradient(90deg,' + su.deep + ',rgba(10,18,48,.85));border-color:' + su.color + '">' +
      '<span class="thumb">' + artSVG(card) + '</span>' +
      '<span class="lname2">' + su.glyph + ' ' + esc(card.name) + '</span>' +
      '<span class="ltag">' + C.ABILITIES[card.ability].name + '</span>' +
      '<span class="break">' + bits.join(' ') + ' =</span><span class="lpow">' + p.total + '</span></div>';
  }
  function renderLanes(state, ui) {
    var f = E.forecast(state);
    return state.lanes.map(function (lane, i) {
      var su = SUIT[lane.favour], fl = f.lanes[i];
      var playable = ui.selected && E.canPlay(state, 'player', ui.selected, i) === null;
      var mcls = fl.margin > 0 ? 'pos' : fl.margin < 0 ? 'neg' : 'zero';
      var chainNote = (fl.chainPlayer ? ' · your CHAIN +' + fl.chainPlayer : '') +
        (fl.chainRival ? ' · rival CHAIN +' + fl.chainRival : '');
      var verdict = fl.margin > 0 ? 'WIN +' + fl.deal : fl.margin < 0 ? 'LOSE −' + fl.take : 'TIED';
      var mtext = (fl.margin > 0 ? 'you lead ' + signed(fl.margin) + ' → deal ' + fl.deal
        : fl.margin < 0 ? 'rival leads ' + signed(fl.margin) + ' → take ' + fl.take : 'lane tied — no damage') + chainNote;
      function side(ids, empty) {
        return ids.length ? ids.map(function (id) { return laneCard(state, id, i); }).join('')
          : '<div class="lane-empty">' + esc(empty) + '</div>';
      }
      return '<div class="lane' + (playable ? ' playable' : '') + '" data-lane="' + i + '">' +
        '<div class="lane-head"><span class="lane-name">' + lane.name + '</span>' +
        '<span class="lane-favour" style="color:' + su.pale + ';border-color:' + su.color + '">' + su.glyph + ' ' + su.name + ' +2</span>' +
        '<span class="lane-totals"><span class="pos">' + fl.player + '</span><span class="vs">vs</span><span class="neg">' + fl.rival + '</span></span>' +
        '<span class="verdict ' + mcls + '">' + verdict + '</span></div>' +
        '<div class="lane-margin ' + mcls + '">' + mtext + (playable ? ' · click to play here [' + 'QWE'[i] + ']' : '') + '</div>' +
        '<div class="lane-side rival-side">' + side(lane.rival, state.rivalDef.short + ' has played nothing here yet') + '</div>' +
        '<div class="lane-divider">⚔ RECKONING LINE ⚔</div>' +
        '<div class="lane-side">' + side(lane.player, playable ? '▸ play the selected card here' : 'your side — empty') + '</div></div>';
    }).join('');
  }
  function renderPlayer(state, ui) {
    var f = E.forecast(state);
    var boonNote = state.boons.length
      ? 'boons drafted: ' + state.boons.map(function (id) {
          return E.BOONS.filter(function (b) { return b.id === id; })[0].glyph;
        }).join(' ') + ' (' + state.boons.length + ')'
      : 'click a card, then a lane (or 1–9 then Q/W/E)';
    return '<div class="zone-head"><span class="zone-name you">🏮 YOU — LANTERN KEEPER</span>' +
      '<span class="zone-note">' + boonNote + '</span><span class="spacer"></span>' +
      '<span class="zone-note">energy</span>' + pips(state.player.energy, state.player.maxEnergy) +
      '<span class="zone-note">deck ' + state.player.deck.length + ' · discard ' + state.player.discard.length + '</span>' +
      '<span class="life-pill">🏮 ' + state.player.life + ' lanterns</span></div>' +
      '<div class="hand">' +
      state.player.hand.map(function (id, i) { return handCard(state, id, i, ui); }).join('') +
      '<button type="button" class="end-btn" data-action="end" ' + (state.phase !== 'play' || ui.screen === 'title' ? 'disabled' : '') +
      '>END TURN ▸<small>forecast: deal ' + f.deal + ' · take ' + f.take + '<br>then ' +
      esc(state.rivalDef.short) + ' replies</small></button></div>';
  }
  function renderBottom(state, ui) {
    var last = state.log[state.log.length - 1] || '';
    var hint = state.phase === 'over' ? 'Duel over — draft a boon to face the next keeper, R restarts the campaign, A atlas'
      : ui.screen === 'title' ? 'Press START CAMPAIGN — keeper 1 is dealt, both hands face up'
      : ui.hint ? ui.hint
      : ui.selected ? 'Selected ' + CARD[ui.selected].name + ' — now click a glowing lane (Q/W/E)'
      : 'Round ' + state.round + ': tide ' + SUIT[E.tideNow(state)].name + ' +3 now, ' +
        SUIT[E.tideNext(state)].name + ' next. Spend energy or bank cards for the turn of the wheel.';
    return '<div id="logLine">📜 ' + esc(last) + '</div><div id="hintLine">' + esc(hint) + '</div>';
  }
  function renderAtlas(state) {
    var cards = C.CARDS.map(function (card) {
      var su = SUIT[card.suit];
      return '<div class="atlas-card" style="' + cardStyle(card) + '">' +
        '<div class="chead"><div class="cost">' + card.cost + '</div><div class="cname">' + esc(card.name) +
        '<div class="crank">' + su.glyph + ' ' + su.name + ' · RANK ' + card.rank + '</div></div></div>' +
        '<div class="art">' + artSVG(card) + '</div>' +
        '<div class="cstats"><span class="cpower">' + card.power + '</span><span class="csuit" style="color:' + su.pale + '">POWER</span>' +
        '<span class="ctag">' + C.ABILITIES[card.ability].name + '</span></div>' +
        '<div class="cability">' + esc(card.abilityText) + '</div></div>';
    }).join('');
    return '<div class="atlas"><div class="atlas-head"><div class="atlas-title">CARD ATLAS</div>' +
      '<div class="atlas-sub">All <b>48 cards</b> — 4 suits × 12 ranks, every name unique. Cost is the gold orb, power the big number. ' +
      'Tide suit +3, lane-favoured suit +2, same-suit CHAIN +3 per extra card in a lane, lane damage capped at 9. ' +
      'Press H for a hint search over every legal play. Both players draw from this same set; both hands stay face up. ' +
      'Campaign: five keepers (24→27→30→34→38 lanterns), early keepers start one energy short, draft one of three boons after each win ' +
      '(+4 lanterns / wider opening hand / +1 energy, stacking), and whoever trails by 6+ lanterns draws an extra card (lantern mercy).</div>' +
      '<button type="button" class="tool-btn" data-action="close-overlay">✕ CLOSE (A / Esc)</button></div>' +
      '<div class="atlas-grid">' + cards + '</div></div>';
  }
  function renderReckoning(state) {
    var win = state.winner === 'player', draw = state.winner === 'draw', L = state.ledger;
    var title = draw ? 'DRAW' : win ? 'VICTORY' : 'DEFEAT';
    var lastKeeper = state.rivalIdx >= E.RIVALS.length - 1;
    var sub = draw ? 'Both harbours still lit after ' + state.round + ' rounds — ' + state.player.life +
              ' lanterns each. ' + esc(state.rivalDef.name) + ' holds the harbour; duel again.'
      : win && lastKeeper ? 'THE HARBOURMASTER\'s lanterns go dark, ' + state.player.life + ' to ' + state.rival.life +
              '. All five keepers beaten — the tidewheel is yours.'
      : win ? esc(state.rivalDef.name) + '\'s lanterns go dark, ' + state.player.life + ' to ' + state.rival.life +
              '. Keeper ' + (state.rivalIdx + 1) + ' of ' + E.RIVALS.length + ' falls. Draft one boon, then face ' +
              esc(E.RIVALS[state.rivalIdx + 1].name) + ' (' + E.RIVALS[state.rivalIdx + 1].life + ' lanterns).'
      : 'Your lanterns go dark, ' + state.player.life + ' to ' + state.rival.life +
              '. The wheel turns again — forecast the next tide earlier. Your drafted boons stay with you.';
    function cell(lab, val) { return '<div class="reck-cell"><div class="lab">' + lab + '</div><div class="val">' + val + '</div></div>'; }
    return '<div class="reckoning' + (win || draw ? '' : ' defeat') + '">' +
      '<div class="reck-title">' + title + '</div><div class="reck-sub">' + sub + '</div>' +
      '<div class="reck-grid">' +
        cell('FINAL LANTERNS', state.player.life + '–' + state.rival.life) +
        cell('ROUNDS', state.round) + cell('CARDS PLAYED', L.cardsPlayed) +
        cell('DAMAGE DEALT', L.dealt) + cell('DAMAGE TAKEN', L.taken) +
        cell('LANES WON / LOST', L.lanesWon + ' / ' + L.lanesLost) +
        cell('BEST LANE MARGIN', signed(L.bestMargin)) +
        cell('FINAL TIDE', SUIT[E.tideNow(state)].name) +
        cell('NEXT TIDE (UNPLAYED)', SUIT[E.tideNext(state)].name) +
      '</div>' + ladderHTML(state) +
      (win && !lastKeeper
        ? '<div class="draft-title">DRAFT ONE BOON — IT STACKS FOR EVERY REMAINING KEEPER</div><div class="draft">' +
          E.BOONS.map(function (b) {
            var owned = E.boonCount(state.boons, b.id);
            return '<button type="button" class="boon" data-boon="' + b.id + '">' +
              '<span class="boon-glyph">' + b.glyph + '</span><span class="boon-name">' + b.name + '</span>' +
              '<span class="boon-text">' + b.text + (owned ? ' · already drafted ×' + owned : '') + '</span></button>';
          }).join('') + '</div>'
        : '<button type="button" class="again-btn" data-action="' + (win ? 'restart' : 'retry') + '">' +
          (win ? '↻ NEW CAMPAIGN (R)' : '↻ RETRY THIS KEEPER') + '</button>') +
      '<div class="start-note" style="color:#b9c8e8;margin-top:9px">Both hands face up. The trump suit rotates every round.</div></div>';
  }
  function lanternStrings() {
    var s = '', cols = ['#ffb84d', '#ff7a3c', '#2fd4c4', '#c99aff', '#7ee06a'];
    [[0, 26, 1280, 66], [0, 92, 900, 40]].forEach(function (seg, si) {
      var x0 = seg[0], y0 = seg[1], x1 = seg[2], y1 = seg[3];
      s += '<path d="M' + x0 + ' ' + y0 + ' Q' + ((x0 + x1) / 2) + ' ' + (Math.max(y0, y1) + 46) + ' ' + x1 + ' ' + y1 +
        '" fill="none" stroke="rgba(255,214,140,.4)" stroke-width="1.4"/>';
      for (var i = 1; i < 14; i++) {
        var t = i / 14, mx = (x0 + x1) / 2, my = Math.max(y0, y1) + 46;
        var x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1;
        var y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
        s += '<ellipse cx="' + x.toFixed(0) + '" cy="' + (y + 9).toFixed(0) + '" rx="5" ry="7" fill="' +
          cols[(i + si * 2) % cols.length] + '" opacity=".85"/>';
      }
    });
    return s;
  }

  root.TW_RENDER = {
    RULE: RULE, artSVG: artSVG, renderRail: renderRail, renderCover: renderCover,
    renderTopbar: renderTopbar, renderRival: renderRival, renderLanes: renderLanes,
    renderPlayer: renderPlayer, renderBottom: renderBottom, renderAtlas: renderAtlas,
    renderReckoning: renderReckoning, lanternStrings: lanternStrings
  };
})(typeof window !== 'undefined' ? window : globalThis);
