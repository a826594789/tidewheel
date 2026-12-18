// TIDEWHEEL — the 48-card set. 4 suits x 12 ranks, every card unique.
// Works in the browser (window.TW_CARDS) and in Node (module.exports).
(function (root) {
  'use strict';
  var SUITS = [
    { id: 'ember', name: 'EMBER', glyph: '▲', color: '#ff7a3c', deep: '#7a2408', pale: '#ffd9b0', word: 'flame' },
    { id: 'tide',  name: 'TIDE',  glyph: '≈', color: '#2fd4c4', deep: '#063f4a', pale: '#b8f2ec', word: 'wave' },
    { id: 'thorn', name: 'THORN', glyph: '❧', color: '#7ee06a', deep: '#1d4a12', pale: '#dcf7c8', word: 'leaf' },
    { id: 'star',  name: 'STAR',  glyph: '★', color: '#c99aff', deep: '#3a1c66', pale: '#f3e2ff', word: 'star' }
  ];
  var SUIT_BY_ID = {};
  SUITS.forEach(function (s) { SUIT_BY_ID[s.id] = s; });

  // Ability glossary — every word below is implemented in engine.js.
  var ABILITIES = {
    burn:     { name: 'BURN',     text: 'Burn 2: rival takes 2 extra at reckoning.' },
    mend:     { name: 'MEND',     text: 'Mend 2: restore 2 lanterns at reckoning.' },
    draw:     { name: 'DRAW',     text: 'Draw: take +1 card next round.' },
    shield:   { name: 'SHIELD',   text: 'Shield 3: blocks 3 damage in this lane.' },
    anchor:   { name: 'ANCHOR',   text: 'Anchor: stays in its lane next round.' },
    gust:     { name: 'GUST',     text: 'Gust: +3 power if its lane is losing.' },
    forecast: { name: 'FORECAST', text: 'Forecast: +4 power if its suit is the NEXT tide.' },
    surge:    { name: 'SURGE',    text: 'Surge: +2 extra power while its suit is the tide.' }
  };
  var ABILITY_CYCLE = ['surge', 'burn', 'forecast', 'shield', 'gust', 'mend', 'anchor', 'draw'];

  var NAMES = {
    ember: ['Cinder Spark', 'Lantern Wick', 'Kiln Cat', 'Ember Dancer', 'Forge Bellows', 'Paper Phoenix',
            'Coal Merchant', 'Festival Pyre', 'Magma Ferryman', 'Sunforge Knight', 'Volcano Herald', 'Heart of the Kiln'],
    tide:  ['Puddle Sprite', 'Harbour Cat', 'Net Mender', 'Tidepool Oracle', 'Ferry Bell', 'Coral Gardener',
            'Storm Lantern', 'Deep Current', 'Whale Singer', 'Moonlit Regatta', 'Abyssal Cartographer', 'Mother of Tides'],
    thorn: ['Seedling Guard', 'Bramble Imp', 'Hedge Witch', 'Thorn Archer', 'Orchard Keeper', 'Rose Duelist',
            'Root Network', 'Briar Maze', 'Ancient Treant', 'Pollen Storm', 'Green Cathedral', 'World-Tree Sapling'],
    star:  ['Dust Mote', 'Comet Pupil', 'Astrolabe', 'Night Cartographer', 'Meteor Archer', 'Observatory Cat',
            'Eclipse Dancer', 'Nebula Weaver', 'Falling Star', 'Celestial Ferryman', 'Void Astronomer', 'First Constellation']
  };
  var POWER_BY_RANK = [2, 3, 3, 4, 5, 5, 6, 7, 7, 8, 9, 11];
  var FLAVOUR = {
    ember: 'It burns brightest the round the tide turns red.',
    tide: 'Read the water. The water reads you back.',
    thorn: 'Patience, rooted. Then all at once, thorns.',
    star: 'The wheel was written in the sky first.'
  };

  var CARDS = [];
  var CARD_BY_ID = {};
  SUITS.forEach(function (suit, si) {
    for (var rank = 1; rank <= 12; rank++) {
      var ability = ABILITY_CYCLE[(rank - 1 + si * 3) % ABILITY_CYCLE.length];
      var power = POWER_BY_RANK[rank - 1];
      if (ability === 'burn' || ability === 'mend') power = Math.max(1, power - 1);
      if (ability === 'anchor') power = Math.max(1, power - 1);
      var card = {
        id: suit.id + '-' + rank,
        suit: suit.id,
        rank: rank,
        name: NAMES[suit.id][rank - 1],
        cost: Math.ceil(rank / 3),
        power: power,
        ability: ability,
        abilityText: ABILITIES[ability].text,
        flavour: FLAVOUR[suit.id]
      };
      CARDS.push(card);
      CARD_BY_ID[card.id] = card;
    }
  });

  var api = { SUITS: SUITS, SUIT_BY_ID: SUIT_BY_ID, ABILITIES: ABILITIES, CARDS: CARDS, CARD_BY_ID: CARD_BY_ID };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.TW_CARDS = api;
})(typeof window !== 'undefined' ? window : globalThis);
