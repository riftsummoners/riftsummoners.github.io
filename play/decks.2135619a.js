// Decks: search, filters, sorting, the deck check in plain words, filling a deck up, and codes to share one. No drawing in here. Runs in Node too.
// Names are the original ones; names.js shows the fan names. Tests: npm run test:decks. How good filled decks are: tools/balance-fill.cjs
const DeckRules = (() => {
  const ENG =
      typeof module !== 'undefined' && typeof require === 'function'
        ? require('./engine.js')
        : {CARDS, DECKS, RARITY, CREW, TAG, LINEUP, MASKED, DRAWS, deckReady, cardWaits, listOf},
    {CARDS: C, DECKS: D, RARITY: RAR, CREW: CREWS, TAG: LETTER, LINEUP: LINES, MASKED: MASKS, listOf: list_} = ENG,
    SIZE = 40,
    RIFTS = 6,
    COPIES = 3,
    known = i => !!C[i] && C[i].c !== 'TK' && !ENG.cardWaits(i),
    ALL = Object.keys(C).filter(known),
    isR = i => C[i].c === 'CE',
    body = i => C[i].c !== 'RI' && C[i].c !== 'CE',
    count = (l, i) => l.filter(x => x === i).length,
    most = i => (isR(i) ? 1 : COPIES);
  const KIND = {
      ST: 'Striker',
      EN: 'Enchanter',
      GU: 'Guardian',
      UM: 'Umbral',
      CE: 'Rift card',
      rite: 'Normal Rite',
      cont: 'Continuous Rite',
      equip: 'Equip Rite',
      stage: 'Stage Rite'
    },
    kindOf = i => C[i].kind || C[i].c; // ST EN GU UM CE, or which Rite

  /* ---- search: every word has to begin a word in the name, the kind, the crews or the text ---- */
  const plain = t =>
    ` ${t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f'’]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .replace(/\brank (?=\d)/g, 'rank') // "Rank 2" is one word, or every card with a 2 on it would fit
      .trim()}`;
  // other ways to write a name on the page
  const ALSO = {'huntr x': 'huntrix'},
    // what the filter buttons call it, too: Strikers, Rites, Rift cards. The search begins at the front of a word, so one of them finds both
    called = i => `${KIND[kindOf(i)]}s ${isR(i) ? '' : C[i].c === 'RI' ? 'Rites' : C[i].r ? `Rank ${C[i].r}` : ''}`;
  const HAY = {};
  // fan: what turns the original names into the ones on the page. Only those are found, the others are nowhere to be seen
  function hay(i, fan = t => t) {
    if (HAY[i]?.fan === fan) return HAY[i];
    const c = C[i],
      n = plain(fan(c.n)) + plain(fan(c.w));
    return (HAY[i] = {fan, n, all: alias(n + plain(fan(`${called(i)} ${c.t.join(' . ')} . ${c.x} ${c.weak || ''}`)))});
  }
  const alias = t => Object.entries(ALSO).reduce((a, [k, v]) => (a.includes(' ' + k) ? `${a} ${v}` : a), t);
  // 0: not found, 1: somewhere on the card, 2: in its name
  function found(i, q, fan) {
    const w = plain(q || '')
        .split(' ')
        .filter(Boolean),
      h = hay(i, fan),
      // "gwima" and "sajaboys" find Gwi-Ma and Saja Boys. Only from five letters on, short words would fit nearly everywhere
      has = (t, x) => t.includes(' ' + x) || (x.length > 4 && new RegExp(' ' + [...x].join(' ?'), 'u').test(t));
    return w.every(x => has(h.n, x)) ? 2 : w.every(x => has(h.all, x)) ? 1 : 0;
  }

  /* ---- filters: crew and kind work together ---- */
  const KINDS = [
      ['ST', 'Strikers'],
      ['EN', 'Enchanters'],
      ['GU', 'Guardians'],
      ['UM', 'Umbrals'],
      ['2', 'Rank 2 units'],
      ['RI', 'All Rites'],
      ['rite', 'Normal Rites'],
      ['cont', 'Continuous Rites'],
      ['equip', 'Equip Rites'],
      ['stage', 'Stage Rites'],
      ['CE', 'Rift cards']
    ],
    // crews first, then the archetypes several crews share, then the cards that belong to nobody
    GROUPS = [...Object.keys(LINES).filter(a => ALL.some(i => C[i].t.includes(a))), '-'],
    inGroup = (i, a) => !a || (a === '-' ? !C[i].t.length : C[i].t.includes(a)),
    ofKind = (i, k) => !k || C[i].c === k || C[i].kind === k || (k === '2' && C[i].r === 2);

  /* ---- sorting. key: what to compare, and what stands in front of ties ---- */
  const SORTS = [
      ['crew', 'Crew'],
      ['atk', 'ATK'],
      ['hp', 'HP'],
      ['rare', 'Rarity'],
      ['new', 'Newest']
    ],
    KORD = ['CE', 'ST', 'EN', 'GU', 'UM', 'RI'],
    AT = Object.fromEntries(ALL.map((i, n) => [i, n])),
    first = i => {
      const n = GROUPS.indexOf(C[i].t[0] || '-');
      return n < 0 ? GROUPS.length - 2 : n;
    };
  // got: when you last found a card, higher is newer
  function sort(ids, by = 'crew', got = {}, rarity = i => RAR[i] || 1, id = i => i) {
    const key = {
      crew: x => -first(id(x)),
      atk: x => C[id(x)].a ?? -1,
      hp: x => C[id(x)].h ?? -1,
      rare: x => rarity(x),
      new: x => got[x] || 0
    }[by];
    return ids
      .map((x, n) => [x, key(x), n])
      .sort(
        (a, b) =>
          b[1] - a[1] ||
          (by === 'crew' ? KORD.indexOf(C[id(a[0])].c) - KORD.indexOf(C[id(b[0])].c) : first(id(a[0])) - first(id(b[0]))) ||
          AT[id(a[0])] - AT[id(b[0])] ||
          a[2] - b[2]
      )
      .map(x => x[0]);
  }

  /* ---- could this deck ever pay for that Rift card? '' if it can, otherwise what is missing. The signs of a cost are the ones in engine.js ---- */
  const ONE = {ST: 'a Striker', EN: 'an Enchanter', GU: 'a Guardian', UM: 'an Umbral'},
    MANY = {ST: 'Strikers', EN: 'Enchanters', GU: 'Guardians', UM: 'Umbrals'},
    MAKES = /^(COUR|BROOD|NEED)_f$|^BROOD_h$|^MEAL$|^TORCH$|^SHOW$|^TOWEL$|^LINE$|^STRAW$|^FRAME$/, // cards that make tokens
    HANGS = i => /Hang this/.test(C[i].x),
    an = w => (/^[AEIOU]/.test(typeof window !== 'undefined' && window.fanName ? window.fanName(w) : w) ? 'an ' : 'a ') + w; // by the name that stands on the page
  function lacks(id, l, R = []) {
    for (const k of new Set(C[id].cost)) {
      const n = C[id].cost.filter(x => x === k).length,
        w = k.slice(1),
        few = (test, one, many) => (l.filter(i => body(i) && test(i)).length < n ? (n > 1 ? `${n} ${many}` : one) : '');
      let m = '';
      if (k[0] === '^') m = R.some(i => i !== id && !C[i].weak && C[i].t.includes(w)) ? '' : `another ${w} Rift card`;
      else if (k[0] === '~') m = few(i => C[i].t.includes(w), an(w) + ' unit', w + ' units');
      else if (k[0] === '@') m = few(i => C[i].t.includes(CREWS[w]), an(CREWS[w]) + ' unit', CREWS[w] + ' units');
      else if (k === 'mask')
        m = l.filter(i => MASKS.has(i) || i === 'STRAW').length < n ? (n > 1 ? `${n} units that wear masks` : 'a unit that wears a mask') : '';
      else if (k === '#') m = few(HANGS, 'a unit that Hangs', 'units that Hang');
      else if (k === 'TK') m = l.some(i => MAKES.test(i)) ? '' : 'cards that make tokens';
      else if (MANY[k]) m = few(i => C[i].c === k, ONE[k], MANY[k]);
      if (m) return m;
    }
    return '';
  }

  // How often one of the first five cards is a unit you can summon right away, from 0 to 1
  const starter = i => ['ST', 'EN', 'GU'].includes(C[i].c) && C[i].r !== 2;
  function opens(l) {
    let none = 1;
    const no = l.filter(i => !starter(i)).length;
    for (let n = 0; n < 5; n++) none *= Math.max(0, no - n) / Math.max(1, l.length - n);
    return l.length < 5 ? 0 : 1 - none;
  }

  /* ---- the deck check, in plain words. bad: the deck can't be played like this ---- */
  const s_ = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
  function check({list: L, rifts: R}) {
    const kinds = Object.fromEntries(['ST', 'EN', 'GU', 'UM', 'RI'].map(k => [k, L.filter(i => C[i].c === k).length])),
      ranks = [1, 2].map(r => L.filter(i => C[i].r === r).length),
      units = kinds.ST + kinds.EN + kinds.GU,
      start = opens(L),
      dead = R.map(i => [i, lacks(i, L, R)]).filter(x => x[1]),
      burns = L.filter(i => /\bBurn \d/.test(C[i].x)).length,
      say = [],
      add = (t, bad) => say.push({t, bad: !!bad});
    if (L.length < SIZE)
      add(L.length ? `${s_(SIZE - L.length, 'more card')} to go. A deck needs ${SIZE}.` : `Pick at least ${SIZE} cards to start.`, true);
    if (dead.length)
      add(dead.length === 1 ? '1 Rift card can’t be summoned with this deck.' : `${dead.length} Rift cards can’t be summoned with this deck.`);
    if (L.length >= 20) {
      if (kinds.ST < 5 && burns < 8)
        add(kinds.ST ? `Few Strikers, only ${kinds.ST}. Only they and Rift cards attack.` : 'No Strikers. Only they and Rift cards can attack.');
      if (units < 10) add(units ? `Only ${s_(units, 'unit')} to summon. Some hands will have none.` : 'No units to summon.');
      if (ranks[1] > 6) add(`${ranks[1]} units are Rank 2. Each one costs you another unit.`);
      if (kinds.UM > 12) add(`${kinds.UM} Umbrals. They only answer your rival, so somebody still has to attack.`);
      if (kinds.RI > 25) add(`${kinds.RI} Rites. Most of them need a unit on your side.`);
      // cards that need their own crew on the table
      for (const k in CREWS) {
        const w = CREWS[k],
          ask = L.filter(i => new RegExp(`(another|a|an|more|your|of your) ${w} (unit|card|Rite)`, 'i').test(C[i].x)).length,
          have = L.filter(i => body(i) && C[i].c !== 'UM' && C[i].t.includes(w)).length;
        if (ask >= 3 && have < 5) add(`${ask} cards want ${w} units, and there ${have === 1 ? 'is' : 'are'} only ${have} in here.`);
      }
    }
    if (L.length > 50) add(`${L.length} cards. The more you have, the later your best ones come.`);
    if (!R.length && L.length >= SIZE) add('No Rift cards yet. You can take up to 6.');
    return {size: L.length, kinds, ranks, units, dead, say, start, ok: L.length >= SIZE};
  }

  /* ---- fill the rest: follows the one or two crews you started, with cards from their tested lists ---- */
  const LISTS = Object.keys(LETTER).filter(d => D[d] && ENG.deckReady(d)),
    letter = d => LETTER[d],
    // How much a card does on its own, from the matches of the computer players. 4 if it isn't here
    WORTH = {};
  for (const [n, l] of Object.entries({
    9: 'HOLL_g CIND_f',
    7: 'PIKE_k PIKE_f PIKE_n COUR_f TORCH AGAIN LANCE_n LANCE_f CAPT_f GATE_g LANCE_k PASS STORM AGENT',
    6: 'HOLL_n PIKE_g SCOUT_f BROOD_f ASH CROSS COUR_n SCOUT_n COUR_g CIND_k COUR_k SCOUT_k BROOD_k SMASH CONC HUSH'
  }))
    for (const i of l.split(' ')) WORTH[i] = +n;
  // How strongly each crew is in a deck: its own cards count, those several crews use count for nobody
  function crewsIn({list, rifts}) {
    const n = {};
    for (const i of [...list, ...rifts]) {
      const own = LISTS.filter(d => C[i].t.includes(CREWS[letter(d)]));
      if (own.length === 1) n[own[0]] = (n[own[0]] || 0) + 1;
    }
    return Object.entries(n).sort((a, b) => b[1] - a[1]);
  }
  // Which tested lists to follow: the strongest crew, and a second one if it is nearly as strong
  // Cards from all over have no strongest crew. Then one that plays well with strangers: ten random cards and these win 44 to 50%, with the others 28 to 38%
  const HOSTS = ['swarm', 'combo', 'pier', 'spin', 'dawn'];
  function follow(d) {
    const l = crewsIn(d);
    if (!l.length) return [];
    if (l[0][1] < 4 && d.list.length + d.rifts.length > l[0][1] * 2) {
      const n = Object.fromEntries(l);
      return [HOSTS.slice().sort((a, b) => (n[b] || 0) - (n[a] || 0))[0]];
    }
    return l[1] && l[1][1] >= 4 && l[1][1] >= l[0][1] * 0.6 ? [l[0][0], l[1][0]] : [l[0][0]];
  }
  const GLUE = ['HOLL_g', 'HOLL_g', 'CIND_f', 'STORM', 'AGENT', 'PASS', 'PASS'],
    GUESTS = 4, // more of them, and the two crews are in each other's way: with 8 one pair in five won under 40%
    CLOSE = ['umbral']; // the Saja Boys only help each other. If they lead, their own cards count more and nothing else is put in to hold the two together
  function fill(d, lists = follow(d)) {
    const L = d.list.slice(),
      R = d.rifts.slice();
    if (!lists.length) lists = ['combo'];
    const close = CLOSE.includes(lists[0]),
      plan = lists.map(list_),
      goal = k => plan.reduce((n, l) => n + l.filter(i => C[i].c === k).length, 0) / plan.length,
      tags = lists.map(k => CREWS[letter(k)]);
    // Two crews get in each other's way. So the first one leads, the second is a guest, and cards that need no crew hold them together.
    // The same for a deck that begins with cards from all over
    if ((plan.length > 1 && !close) || L.filter(i => !C[i].t.includes(tags[0]) && C[i].t.length).length > 4)
      for (const i of GLUE) if (L.length < SIZE && count(L, i) < COPIES && L.filter(x => C[x].c === 'UM').length < 9) L.push(i);
    for (let turn = 0; L.length < SIZE && turn < 200; turn++) {
      const at = plan.length > 1 && turn % 4 === 3 && L.filter(i => C[i].t.includes(tags[1])).length < GUESTS ? 1 : 0,
        p = plan[at],
        tag = tags[at],
        put = from =>
          from
            .filter(i => count(L, i) < COPIES && (C[i].r !== 2 || L.filter(x => C[x].r === 2).length < 5)) // Rank 2 costs a unit, and no crew has more
            .map(i => {
              const k = C[i].c,
                short = goal(k) - L.filter(x => C[x].c === k).length;
              return [i, (WORTH[i] || 4) + (C[i].t.includes(tag) ? (close ? 4 : 2) : 0) + Math.max(-4, Math.min(4, short)) + (count(L, i) ? 0.5 : 0)];
            })
            .sort((a, b) => b[1] - a[1])[0]?.[0];
      // first what the list still has open, then a further copy of something in it, then anything of the crew
      const i = put([...new Set(p)].filter(i => count(L, i) < count(p, i))) || put([...new Set(plan.flat())]) || put(ALL.filter(i => !isR(i)));
      if (!i) break;
      L.push(i);
    }
    // Rift cards: the lists' own first, then any other the deck can pay for
    const own = lists.flatMap(k => D[k].rifts),
      mix = lists.length > 1 ? own.map((_, n) => D[lists[n % 2]].rifts[n >> 1]).filter(Boolean) : own;
    for (const i of [...mix, ...ALL.filter(isR).filter(i => !C[i].weak && !C[i].t.some(a => Object.values(CREWS).includes(a)))])
      if (R.length < RIFTS && !R.includes(i) && !lacks(i, L, R)) R.push(i);
    return {list: L, rifts: R, lists};
  }

  /* ---- a deck as a short code. Two signs stand for a card and how many of it, two more at the end catch typing mistakes ----
     The number of a card is its place in this list. Never change the order: old codes would turn into other decks. New cards go at the end. */
  const ORDER = `PIKE_k COUR_k SCOUT_k BROOD_k LANCE_k READ_k CIND_k SORI_k PIKE_n COUR_n SCOUT_n LANCE_n ARCH_n CIND_n NEED_n HOLL_n PIKE_g COUR_g
    SENT_g ARCH_g KEEP_g GATE_g CIND_g HOLL_g PIKE_f COUR_f SCOUT_f BROOD_f CAPT_f LANCE_f CIND_f NEED_f PIKE_b COUR_b BROOD_b GATE_b
    CIND_b HOLL_b PIKE_h COUR_h BROOD_h NEED_h LANCE_h CIND_h HOLL_h PATT_k SWAP_k BACK_n MIC_n DRIL_g COPY_f SURF_f DRES_b BOO_b FOOD_h
    POT SUSS MIX MUTE UNDER AGENT PIKE_m COUR_m SCOUT_m BROOD_m LANCE_m ARCH_m SENT_m NEED_m GATE_m CIND_m HOLL_m PIKE_p SCOUT_p READ_p
    BROOD_p COUR_p SENT_p GATE_p LANCE_p CIND_p HOLL_p JOG_r LAMP_r WARM_r HUM_r ROOST_r SCARF_r PARRY_r CART_i COIN_i SLIDE_i LOST_i
    GRAN_i PRESS_i WRONG_i HOP_z NOTE_z TOSS_z PAGE_z TURT_z BULL_z PRIZE_z TORCH CRY CROSS ASH CONC PASS STITCH AGAIN SMASH CHECK STEAL
    ROOF HALL DOOR SHOW RESO WALLS CASES CHANT PIN SHARD NAP PLAY CRIB HANDS BOOST MEAL PEPPER DINER SAUCE HAT VEST TOWEL DEAL SLAM VOICE
    DARE BILL VOTE TRADE HONM LINE PHONES BALL CIRCLE STRAW MIDNT GUESS FRAME COAT GALL SPLAT OUT BLADE RAMP FEET POLE SUDS SHAKE BELT
    BOOTH RAIN CHIM_k MOON_k GREAT_k TRIO_k DIVS_k DIVH_k DIVB_k HARV_n GLASS_n THUN_n FIVE_n TITAN_g PUPP_g ARIA_g CREW_g SUN_f ROAR_f
    RIDE_f FULL_f ZOOM_b WAIL_b DREAM_b PILE_b CHEF_h SKATE_h STACK_h RUSH_h AIR BATH RAPS KNIV_k SUNL_g EYES_h FOLK HOST_m FACE_m DUET_m
    LION_m FIVE_p RIDE_p MOON_p DRAG_p RISE_r GLOW_r FLOOR_i HURL_i AIM_z BOOM_z STARE PLUG BREAK TONIC STORM HUSH`.split(/\s+/),
    SIGNS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', // no I, L, O and U, so nobody reads them wrong
    two = n => SIGNS[n >> 5] + SIGNS[n & 31],
    sum = t => [...t].reduce((n, c) => (n * 33 + SIGNS.indexOf(c)) % 1021, 7);
  function toCode({list, rifts}) {
    const l = [...list, ...rifts],
      t = [...new Set(l)]
        .map(i => [ORDER.indexOf(i), count(l, i)])
        .filter(x => x[0] >= 0)
        .sort((a, b) => a[0] - b[0])
        .map(([n, k]) => two(n * 3 + Math.min(COPIES, k) - 1))
        .join('');
    return 'RIFT-' + (t + two(sum(t))).replace(/(.{4})(?=.)/g, '$1-');
  }
  /* {list, rifts}, or {why} in plain words. A whole message can be pasted. A mail or a chat may have cut the code into lines or changed its dashes,
     and other words may follow it. So every place with RIFT is tried, and from there every place where the code could end */
  function fromCode(text) {
    const all = String(text || '')
      .toUpperCase()
      .replace(/[\u200B-\u200F\u2060\uFEFF\u00AD]/g, '') // signs nobody sees
      .replace(/[\p{Pd}\u2212]/gu, '-');
    let best = null; // the deck of the longest code that is right
    const whys = [];
    for (const m of all.matchAll(/RIFT/g)) {
      const ends = codesAt(all.slice(m.index + 4));
      if (!ends.length) continue;
      const one = readCode(ends[0]); // up to the next space
      if (one.why) whys.push(one);
      else if (!best || ends[0].length > best.n) best = {d: one, n: ends[0].length};
      for (const t of ends.slice(1)) {
        if (best && t.length <= best.n) continue;
        const d = readCode(t);
        if (!d.why) best = {d, n: t.length};
        else if (d.rules) whys.push(d);
      }
    }
    if (best) return best.d;
    // the most telling words: what is wrong with a complete code, then a typing mistake, then a part of one
    const say = whys.sort((a, b) => b.at - a.at)[0];
    return {why: say ? say.why : all.trim() ? 'A deck code starts with RIFT.' : 'Paste a deck code first.'};
  }
  // What a code could be from here on: up to the first space, up to the second and so on
  function codesAt(t) {
    const out = [];
    let c = '';
    for (const [, part, gap] of t.matchAll(/([A-Z0-9]*)([^A-Z0-9]*)/g)) {
      c += part.replace(/O/g, '0').replace(/[IL]/g, '1');
      if (c.includes('U')) break; // no code has a U
      if (part && gap !== '-') out.push(c);
      if (!/^[\s>*_|=:-]*$/.test(gap)) break; // only spaces, new lines and the signs of a quoted mail may stand inside a code
    }
    return out.length || c || t[0] !== '-' ? out : [''];
  }
  // One code without its dashes. at: how telling the words are, rules: its two check signs are right
  function readCode(t) {
    if (t.length < 4 || t.length % 2) return {why: 'Part of this code is missing.', at: 0};
    const cards = t.slice(0, -2),
      no = why => ({why, at: 2, rules: true});
    if (two(sum(cards)) !== t.slice(-2)) return {why: 'There is a typing mistake in this code.', at: 1};
    const list = [],
      rifts = [];
    let last = -1;
    for (let n = 0; n < cards.length; n += 2) {
      const v = SIGNS.indexOf(cards[n]) * 32 + SIGNS.indexOf(cards[n + 1]),
        at = Math.floor(v / 3),
        i = ORDER[at],
        k = (v % 3) + 1;
      if (at < last) return {why: 'There is a typing mistake in this code.', at: 1}; // the cards always stand in the order of the list
      last = at;
      if (!i || !known(i)) return no('This code has cards your game doesn’t know yet. Update the game first.');
      if (count([...list, ...rifts], i) || k > most(i)) return no('This code breaks the rules: too many copies of a card.');
      if (isR(i) && rifts.length >= RIFTS) return no(`This code breaks the rules: more than ${RIFTS} Rift cards.`);
      for (let m = 0; m < k; m++) (isR(i) ? rifts : list).push(i);
    }
    return {list, rifts};
  }

  /* ---- a test hand: five cards, then two each turn ---- */
  function deal(list, rnd = Math.random) {
    const l = list.slice();
    for (let n = l.length - 1; n > 0; n--) {
      const k = Math.floor(rnd() * (n + 1));
      [l[n], l[k]] = [l[k], l[n]];
    }
    return {hand: l.splice(0, 5), deck: l, turn: 1};
  }
  function drawTwo(h) {
    h.fresh = h.deck.splice(0, ENG.DRAWS);
    h.hand.push(...h.fresh);
    h.turn++;
    return h;
  }

  return {
    SIZE,
    RIFTS,
    COPIES,
    ALL,
    KINDS,
    KIND,
    GROUPS,
    SORTS,
    LISTS,
    ORDER,
    kindOf,
    found,
    inGroup,
    ofKind,
    sort,
    lacks,
    check,
    crewsIn,
    follow,
    fill,
    toCode,
    fromCode,
    deal,
    drawTwo,
    most,
    body,
    starter,
    isR,
    count
  };
})();
if (typeof module !== 'undefined') module.exports = DeckRules;
