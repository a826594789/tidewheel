// TIDEWHEEL engine — pure logic, no DOM. Node-testable.
// Open-information lane duel: both hands face up, trump (tide) rotates.
(function (root) {
  'use strict';
  var C = (typeof module !== 'undefined' && module.exports)
    ? require('./cards.js') : root.TW_CARDS;
  var CARD_BY_ID = C.CARD_BY_ID, CARDS = C.CARDS, SUITS = C.SUITS;

  var LANE_DEFS = [
    { name: 'LANTERN ROW', favour: 'ember', note: 'EMBER favoured +2' },
    { name: 'HARBOUR',     favour: 'tide',  note: 'TIDE favoured +2' },
    { name: 'SHRINE',      favour: 'star',  note: 'STAR favoured +2' }
  ];
  var START_LIFE = 30, HAND_START = 6, DRAW_PER_ROUND = 2, HAND_CAP = 9;
  var MAX_ROUNDS = 10, LANE_CAP = 3, DAMAGE_CAP = 9, TIDE_BONUS = 3, FAVOUR_BONUS = 2;
  var CHAIN_BONUS = 3; // suit chain: each extra same-suit card in a lane

  // Campaign ladder: five keepers, each harder than the last. `handicap`
  // is how many opening rounds the keeper plays one energy short;
  // `skill` is how little the AI discounts a card's cost when it values
  // a play — later keepers spend energy far more efficiently.
  var RIVALS = [
    { name: 'PIP THE LANTERN BOY', short: 'Pip', life: 24, handicap: 2, skill: 0.55,
      note: 'learns the wheel with you — 24 lanterns, one energy short in rounds 1–2' },
    { name: 'SISTER BRINE', short: 'Sister Brine', life: 27, handicap: 1, skill: 0.45,
      note: 'reads the TIDE forecast first — 27 lanterns, short in round 1' },
    { name: 'THE THORN GARDENER', short: 'the Thorn Gardener', life: 30, handicap: 1, skill: 0.35,
      note: 'banks THORN for its tide — 30 lanterns, short in round 1' },
    { name: 'MADAME STARLING', short: 'Madame Starling', life: 34, handicap: 0, skill: 0.22,
      note: 'full energy from round 1 — 34 lanterns, no handicap' },
    { name: 'THE HARBOURMASTER', short: 'the Harbourmaster', life: 38, handicap: 0, skill: 0.12,
      note: 'the final keeper — 38 lanterns, full energy, no mercy' }
  ];
  // Draft boons: after each keeper falls, pick one of three. They stack.
  var BOONS = [
    { id: 'lanterns', name: 'FOUR MORE LANTERNS', glyph: '🏮',
      text: '+4 lanterns at the start of every remaining duel' },
    { id: 'hand', name: 'WIDER OPENING HAND', glyph: '🃏',
      text: 'start every remaining duel with one extra card face up' },
    { id: 'energy', name: 'EARLIER TIDE', glyph: '⚡',
      text: '+1 energy every round of every remaining duel' }
  ];
  function boonCount(boons, id) {
    return (boons || []).filter(function (b) { return b === id; }).length;
  }

  function rand(state) { // mulberry32, state carried in the game state
    state.rng = (state.rng + 0x6D2B79F5) >>> 0;
    var t = state.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function shuffle(state, arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rand(state) * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }
  function energyForRound(round) { return Math.min(6, 3 + Math.floor((round - 1) / 2)); }

  function newSide(state, life, handSize) {
    var deck = shuffle(state, CARDS.map(function (c) { return c.id; }));
    var side = { life: life, maxLife: life, hand: [], deck: deck, discard: [], energy: 0, maxEnergy: 0 };
    drawCards(state, side, handSize);
    return side;
  }
  function drawCards(state, side, n) {
    var drawn = [];
    for (var i = 0; i < n && side.hand.length < HAND_CAP; i++) {
      if (!side.deck.length) {
        if (!side.discard.length) break;
        side.deck = shuffle(state, side.discard.splice(0));
      }
      var id = side.deck.pop();
      side.hand.push(id); drawn.push(id);
    }
    return drawn;
  }

  function newGame(seed, rivalIdx, boons) {
    var idx = Math.max(0, Math.min(RIVALS.length - 1, rivalIdx || 0));
    var rivalDef = RIVALS[idx];
    var state = {
      seed: seed >>> 0, rng: (seed >>> 0) || 1,
      rivalIdx: idx, rivalDef: rivalDef, boons: (boons || []).slice(),
      round: 1, phase: 'play', winner: null,
      tideSeq: [], tideIndex: 0,
      lanes: LANE_DEFS.map(function (d) {
        return { name: d.name, favour: d.favour, note: d.note, player: [], rival: [] };
      }),
      player: null, rival: null, log: [], lastReckoning: null,
      ledger: { dealt: 0, taken: 0, lanesWon: 0, lanesLost: 0, bestMargin: 0, cardsPlayed: 0 }
    };
    // Tide sequence: shuffled suit order, repeated — always fully forecastable.
    var order = shuffle(state, SUITS.map(function (s) { return s.id; }));
    for (var r = 0; r < MAX_ROUNDS + 3; r++) state.tideSeq.push(order[r % 4]);
    state.player = newSide(state,
      START_LIFE + 4 * boonCount(state.boons, 'lanterns'),
      Math.min(HAND_CAP, HAND_START + boonCount(state.boons, 'hand')));
    state.rival = newSide(state, rivalDef.life, HAND_START);
    state.player.maxEnergy = state.player.energy =
      energyForRound(1) + boonCount(state.boons, 'energy');
    // Opening handicap: early keepers start one energy short, so a new
    // player can establish a lane before their full hand comes online.
    // Madame Starling and the Harbourmaster play at full strength.
    state.rival.maxEnergy = state.rival.energy =
      energyForRound(1) - (rivalDef.handicap >= 1 ? 1 : 0);
    log(state, 'Keeper ' + (idx + 1) + ' of ' + RIVALS.length + ': ' + rivalDef.name +
      ' (' + rivalDef.life + ' lanterns). Round 1 — tide is ' +
      tideNow(state).toUpperCase() + ' (+' + TIDE_BONUS + '). Both hands face up.');
    return state;
  }
  function log(state, msg) { state.log.push(msg); if (state.log.length > 40) state.log.shift(); }
  function tideNow(state) { return state.tideSeq[state.tideIndex % state.tideSeq.length]; }
  function tideNext(state) { return state.tideSeq[(state.tideIndex + 1) % state.tideSeq.length]; }
  function tideThen(state) { return state.tideSeq[(state.tideIndex + 2) % state.tideSeq.length]; }

  // Effective power of one card in a lane, before Gust.
  function cardPower(state, cardId, laneIdx) {
    var card = CARD_BY_ID[cardId], lane = state.lanes[laneIdx];
    var parts = { base: card.power, tide: 0, favour: 0, ability: 0 };
    if (card.suit === tideNow(state)) parts.tide = TIDE_BONUS;
    if (card.suit === lane.favour) parts.favour = FAVOUR_BONUS;
    if (card.ability === 'forecast' && card.suit === tideNext(state)) parts.ability = 4;
    if (card.ability === 'surge' && card.suit === tideNow(state)) parts.ability = 2;
    parts.total = parts.base + parts.tide + parts.favour + parts.ability;
    return parts;
  }
  // Suit chain combo: two or more cards of one suit in the same lane
  // chain together — every card past the first of that suit adds
  // CHAIN_BONUS. A pair is +3, a full three-of-a-suit lane is +6, and
  // the FORECAST rail shows it before you commit the second card.
  function chainBonus(ids) {
    var counts = {};
    ids.forEach(function (id) {
      var suit = CARD_BY_ID[id].suit;
      counts[suit] = (counts[suit] || 0) + 1;
    });
    var bonus = 0;
    Object.keys(counts).forEach(function (suit) {
      if (counts[suit] > 1) bonus += (counts[suit] - 1) * CHAIN_BONUS;
    });
    return bonus;
  }
  function laneTotals(state, laneIdx) {
    var lane = state.lanes[laneIdx];
    function sum(ids) {
      return ids.reduce(function (a, id) { return a + cardPower(state, id, laneIdx).total; }, 0);
    }
    var chainP = chainBonus(lane.player), chainR = chainBonus(lane.rival);
    var p = sum(lane.player) + chainP, r = sum(lane.rival) + chainR;
    // Gust: +3 for each Gust card on the currently-losing side.
    var gustP = 0, gustR = 0;
    if (p < r) gustP = lane.player.filter(function (id) { return CARD_BY_ID[id].ability === 'gust'; }).length * 3;
    if (r < p) gustR = lane.rival.filter(function (id) { return CARD_BY_ID[id].ability === 'gust'; }).length * 3;
    return { player: p + gustP, rival: r + gustR, gustPlayer: gustP, gustRival: gustR,
             chainPlayer: chainP, chainRival: chainR };
  }

  // The one reckoning function: FORECAST preview and real resolution share it.
  function computeReckoning(state) {
    var lanes = state.lanes.map(function (lane, i) {
      var t = laneTotals(state, i);
      var margin = t.player - t.rival;
      var shieldP = lane.player.filter(function (id) { return CARD_BY_ID[id].ability === 'shield'; }).length * 3;
      var shieldR = lane.rival.filter(function (id) { return CARD_BY_ID[id].ability === 'shield'; }).length * 3;
      var deal = margin > 0 ? Math.max(0, Math.min(DAMAGE_CAP, margin) - shieldR) : 0;
      var take = margin < 0 ? Math.max(0, Math.min(DAMAGE_CAP, -margin) - shieldP) : 0;
      return { name: lane.name, player: t.player, rival: t.rival, margin: margin,
               deal: deal, take: take, shieldPlayer: shieldP, shieldRival: shieldR,
               gustPlayer: t.gustPlayer, gustRival: t.gustRival,
               chainPlayer: t.chainPlayer, chainRival: t.chainRival };
    });
    function countAbility(sideKey, ability) {
      var n = 0;
      state.lanes.forEach(function (lane) {
        lane[sideKey].forEach(function (id) { if (CARD_BY_ID[id].ability === ability) n++; });
      });
      return n;
    }
    var burnP = countAbility('player', 'burn') * 2, burnR = countAbility('rival', 'burn') * 2;
    var mendP = countAbility('player', 'mend') * 2, mendR = countAbility('rival', 'mend') * 2;
    var deal = lanes.reduce(function (a, l) { return a + l.deal; }, 0) + burnP;
    var take = lanes.reduce(function (a, l) { return a + l.take; }, 0) + burnR;
    return {
      lanes: lanes, deal: deal, take: take, burnPlayer: burnP, burnRival: burnR,
      mendPlayer: mendP, mendRival: mendR,
      playerLifeAfter: Math.max(0, Math.min(state.player.maxLife, state.player.life - take + mendP)),
      rivalLifeAfter: Math.max(0, Math.min(state.rival.maxLife, state.rival.life - deal + mendR)),
      drawPlayer: countAbility('player', 'draw'), drawRival: countAbility('rival', 'draw')
    };
  }
  function forecast(state) { return computeReckoning(state); }

  function canPlay(state, sideKey, cardId, laneIdx) {
    var side = state[sideKey], card = CARD_BY_ID[cardId];
    if (!card || state.phase !== 'play') return 'not in play';
    if (side.hand.indexOf(cardId) < 0) return 'card not in hand';
    if (card.cost > side.energy) return 'not enough energy';
    if (laneIdx < 0 || laneIdx > 2) return 'no such lane';
    if (state.lanes[laneIdx][sideKey].length >= LANE_CAP) return 'lane full';
    return null;
  }
  function playCard(state, sideKey, cardId, laneIdx) {
    var err = canPlay(state, sideKey, cardId, laneIdx);
    if (err) return { ok: false, error: err };
    var side = state[sideKey], card = CARD_BY_ID[cardId];
    side.hand.splice(side.hand.indexOf(cardId), 1);
    side.energy -= card.cost;
    state.lanes[laneIdx][sideKey].push(cardId);
    if (sideKey === 'player') state.ledger.cardsPlayed++;
    var chained = state.lanes[laneIdx][sideKey].filter(function (id) {
      return CARD_BY_ID[id].suit === card.suit;
    }).length > 1;
    log(state, (sideKey === 'player' ? 'You play ' : state.rivalDef.short + ' plays ') +
      card.name + ' → ' + state.lanes[laneIdx].name + ' (' +
      cardPower(state, cardId, laneIdx).total +
      (chained ? ' + CHAIN +' + CHAIN_BONUS : '') + ').');
    return { ok: true, chained: chained };
  }

  // Hint search: try every legal play against the same reckoning the
  // FORECAST rail prints, keep the one with the best deal/take swing
  // for its energy. Returns null when holding beats every play, so the
  // hint can honestly say "bank it for the next tide".
  function bestHint(state) {
    if (state.phase !== 'play') return null;
    var base = computeReckoning(state);
    var baseScore = (base.deal - base.take) +
      (base.playerLifeAfter - base.rivalLifeAfter) * 0.1;
    var best = null;
    state.player.hand.slice().forEach(function (cardId) {
      var card = CARD_BY_ID[cardId];
      if (card.cost > state.player.energy) return;
      for (var laneIdx = 0; laneIdx < 3; laneIdx++) {
        if (state.lanes[laneIdx].player.length >= LANE_CAP) continue;
        var chainBefore = chainBonus(state.lanes[laneIdx].player);
        state.lanes[laneIdx].player.push(cardId);
        var after = computeReckoning(state);
        var chainGain = chainBonus(state.lanes[laneIdx].player) - chainBefore;
        state.lanes[laneIdx].player.pop();
        var score = (after.deal - after.take) +
          (after.playerLifeAfter - after.rivalLifeAfter) * 0.1;
        var swing = score - baseScore;
        var value = swing - card.cost * 0.35;
        if (!best || value > best.value) {
          best = { cardId: cardId, laneIdx: laneIdx, value: value, swing: swing,
                   deal: after.deal, take: after.take, chainGain: chainGain,
                   cardName: card.name, laneName: state.lanes[laneIdx].name };
        }
      }
    });
    if (!best || best.swing <= 0.5) return null;
    best.text = 'Hint: ' + best.cardName + ' → ' + best.laneName +
      (best.chainGain ? ' (CHAIN +' + best.chainGain + ')' : '') +
      ' — forecast deal ' + best.deal + ' · take ' + best.take + '.';
    return best;
  }

  // Rival AI: greedy over its face-up hand. Scores the reckoning swing each
  // candidate play would cause; prefers efficient plays, banks a 4-cost card
  // in the opening rounds unless it swings hard.
  function aiTakeTurn(state) {
    var played = [];
    for (var guard = 0; guard < 8; guard++) {
      var base = computeReckoning(state);
      var baseScore = (base.take - base.deal) + (base.rivalLifeAfter - base.playerLifeAfter) * 0.1;
      var best = null;
      state.rival.hand.slice().forEach(function (cardId) {
        var card = CARD_BY_ID[cardId];
        if (card.cost > state.rival.energy) return;
        for (var laneIdx = 0; laneIdx < 3; laneIdx++) {
          if (state.lanes[laneIdx].rival.length >= LANE_CAP) continue;
          state.lanes[laneIdx].rival.push(cardId);
          var after = computeReckoning(state);
          state.lanes[laneIdx].rival.pop();
          var score = (after.take - after.deal) + (after.rivalLifeAfter - after.playerLifeAfter) * 0.1;
          var gain = score - baseScore;
          var value = gain - card.cost * state.rivalDef.skill;
          if (state.round <= 2 && card.cost >= 4 && gain < 7) value -= 3; // save the big one
          if (!best || value > best.value) best = { cardId: cardId, laneIdx: laneIdx, value: value, gain: gain };
        }
      });
      if (!best || best.gain <= 0.5) break;
      var res = playCard(state, 'rival', best.cardId, best.laneIdx);
      if (!res.ok) break;
      played.push(best.cardId);
    }
    if (!played.length) log(state, state.rivalDef.short + ' holds — saving energy for the next tide.');
    return played;
  }

  function endTurn(state) {
    if (state.phase !== 'play') return { ok: false, error: 'game over' };
    var aiPlayed = aiTakeTurn(state);
    var rec = computeReckoning(state);
    state.lastReckoning = rec;
    state.player.life = rec.playerLifeAfter;
    state.rival.life = rec.rivalLifeAfter;
    state.ledger.dealt += rec.deal;
    state.ledger.taken += rec.take;
    rec.lanes.forEach(function (l) {
      if (l.margin > 0) state.ledger.lanesWon++;
      if (l.margin < 0) state.ledger.lanesLost++;
      if (l.margin > state.ledger.bestMargin) state.ledger.bestMargin = l.margin;
    });
    log(state, 'Reckoning round ' + state.round + ': you deal ' + rec.deal +
      ', take ' + rec.take + '. Lanterns ' + state.player.life + ' — ' + state.rival.life + '.');
    // Discard lane cards except Anchors, which hold their lane.
    ['player', 'rival'].forEach(function (sideKey) {
      state.lanes.forEach(function (lane) {
        lane[sideKey] = lane[sideKey].filter(function (id) {
          if (CARD_BY_ID[id].ability === 'anchor') return true;
          state[sideKey].discard.push(id);
          return false;
        });
      });
    });
    if (state.rival.life <= 0 || state.player.life <= 0 || state.round >= MAX_ROUNDS) {
      state.phase = 'over';
      state.winner = state.player.life === state.rival.life ? 'draw'
        : (state.player.life > state.rival.life ? 'player' : 'rival');
      log(state, state.winner === 'player'
          ? state.rivalDef.name + '\'s lanterns go dark. Keeper ' + (state.rivalIdx + 1) + ' falls.'
          : state.winner === 'rival' ? 'Your lanterns go dark. ' + state.rivalDef.name + ' wins.'
          : 'Both harbours still lit. A draw.');
      return { ok: true, aiPlayed: aiPlayed, reckoning: rec, over: true };
    }
    state.round++;
    state.tideIndex++;
    var e = energyForRound(state.round);
    state.player.maxEnergy = state.player.energy = e + boonCount(state.boons, 'energy');
    // Early keepers stay one energy short for their handicap rounds;
    // after that they play at full strength and the duel is even.
    var rivalE = state.round <= state.rivalDef.handicap ? e - 1 : e;
    state.rival.maxEnergy = state.rival.energy = rivalE;
    // Lantern mercy: a keeper trailing by six or more lanterns draws one
    // extra card, so a bad opening tide cannot snowball into a dead game.
    // The rule is symmetric and printed in the log when it triggers.
    var mercyPlayer = state.rival.life - state.player.life >= 6 ? 1 : 0;
    var mercyRival = state.player.life - state.rival.life >= 6 ? 1 : 0;
    drawCards(state, state.player, DRAW_PER_ROUND + rec.drawPlayer + mercyPlayer);
    drawCards(state, state.rival, DRAW_PER_ROUND + rec.drawRival + mercyRival);
    if (mercyPlayer) log(state, 'Lantern mercy — trailing by ' +
      (state.rival.life - state.player.life) + ', you draw an extra card.');
    if (mercyRival) log(state, 'Lantern mercy — ' + state.rivalDef.short + ' trails by ' +
      (state.player.life - state.rival.life) + ' and draws an extra card.');
    log(state, 'Round ' + state.round + ' — tide turns to ' + tideNow(state).toUpperCase() +
      ' (+' + TIDE_BONUS + '), next ' + tideNext(state).toUpperCase() + '. Energy ' + e + '.');
    return { ok: true, aiPlayed: aiPlayed, reckoning: rec, over: false };
  }

  var api = {
    LANE_DEFS: LANE_DEFS, RIVALS: RIVALS, BOONS: BOONS, boonCount: boonCount,
    START_LIFE: START_LIFE, MAX_ROUNDS: MAX_ROUNDS,
    LANE_CAP: LANE_CAP, DAMAGE_CAP: DAMAGE_CAP, TIDE_BONUS: TIDE_BONUS,
    FAVOUR_BONUS: FAVOUR_BONUS, HAND_CAP: HAND_CAP, CHAIN_BONUS: CHAIN_BONUS,
    newGame: newGame, tideNow: tideNow, tideNext: tideNext, tideThen: tideThen,
    cardPower: cardPower, laneTotals: laneTotals, computeReckoning: computeReckoning,
    forecast: forecast, canPlay: canPlay, playCard: playCard, aiTakeTurn: aiTakeTurn,
    chainBonus: chainBonus, bestHint: bestHint,
    endTurn: endTurn, energyForRound: energyForRound, drawCards: drawCards
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.TW_ENGINE = api;
})(typeof window !== 'undefined' ? window : globalThis);
