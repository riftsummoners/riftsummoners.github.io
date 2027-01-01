// The referee for a match against a friend. Pure rules: no drawing, no network. Runs in Node, in the browser and in a Cloudflare Durable Object (server/room.js).
// Only the referee knows the whole match. It checks every move and answer before engine.js sees it, and tells each player only what they may know.
// On their own screen every player is player 0, so everything for the second player is turned around first. How it all fits together: docs/ONLINE-MATCH.md.
const Referee = (() => {
  const ENG =
      typeof module !== 'undefined'
        ? require('./engine.js')
        : {
            CARDS,
            DECKS,
            MASKED,
            LIMITS,
            RARITY,
            newGame,
            startTurn,
            endTurn,
            fade,
            apply,
            attack,
            boost,
            actions,
            work,
            find,
            clone,
            canAttack,
            canBoost,
            legalTarget,
            deckReady,
            cardWaits,
            listOf,
            TAG
          },
    {CARDS: C, DECKS: D, MASKED: GUESTS} = ENG;
  const RULES = 'y9kzxs', // made from everything in engine.js and in this file: npm run rules. npm run check says when it doesn't fit any more
    SHAPE = 2, // goes up when the messages between the page and the room change
    SIZE = 40,
    COPIES = 3,
    RIFTS = 6,
    HAND = 7;

  /* ---- time: every number about it stands here. What is short is a kindness to the one who waits, what is long to the one who learns ----
     Each player has one bank of time for the whole match, not a fresh clock for every move. It only runs while that player can decide something,
     never while cards are moving or the friend is choosing. How long people need: node tools/balance-time.cjs */
  const SEC = 1000,
    MIN = 60 * SEC,
    TIMES = {
      bank: 180 * SEC, // at the start, and never more than this
      mine: 90 * SEC, // added when your own turn begins
      yours: 30 * SEC, // added when your friend's turn begins
      twice: 30 * SEC, // after so long without any action the bank runs twice as fast
      thrice: 60 * SEC, // and after this three times
      last: 15 * SEC, // the bank is empty: so much for each decision until the next turn brings more
      coin: 3 * SEC, // the coin flip before the first turn
      away: 2 * MIN, // this long away in one go, and the other player may take the win
      awayAll: 6 * MIN, // or this long in all. After that the clock doesn't wait for somebody who is away any more
      silent: 75 * SEC, // no sign of life for this long: the connection is dead even if nobody said so
      lost: 15 * MIN, // away this long: the match ends by itself
      wait: 30 * MIN, // a room nobody has joined, after the one who opened it has left the page
      ended: 10 * MIN // a room after a match
    };
  // What t milliseconds without any action take out of the bank, and how long a bank lasts
  const takes = t => t + Math.max(0, t - TIMES.twice) + Math.max(0, t - TIMES.thrice),
    lasting = b => {
      const {twice, thrice} = TIMES;
      return b <= twice ? b : b <= takes(thrice) ? twice + (b - twice) / 2 : thrice + (b - takes(thrice)) / 3;
    };
  /* c = {bank: what both have left, up: who has to decide, at: since when their time runs (it may begin a little later), or null,
          idle: how long they haven't done anything, last: what is left of the last seconds for this decision, t: the turn}
     Only data, so the room can store it. */
  const clock = {
    fresh: M => ({bank: [TIMES.bank, TIMES.bank], up: -1, at: null, idle: 0, last: 0, t: M.s.t}),
    // Until now the time of whoever is up was running. This takes it out of their bank.
    pay(c, now) {
      const ms = c.at == null ? 0 : now - c.at;
      if (ms <= 0) return;
      c.bank[c.up] = Math.max(0, c.bank[c.up] - (takes(c.idle + ms) - takes(c.idle)));
      c.last = Math.max(0, c.last - ms);
      c.idle += ms;
      c.at = now;
    },
    /* Something has been played. Only a new turn fills a bank. open: both have seen something of it, so what comes now is a new decision.
       A card that is opened and taken back is not, and brings no new last seconds. */
    step(c, M, open) {
      const p = waitsFor(M);
      c.at = null;
      c.idle = 0;
      if (M.s.t !== c.t && M.s.win < 0) {
        c.t = M.s.t;
        for (const i of [0, 1]) c.bank[i] = Math.min(TIMES.bank, c.bank[i] + (i === M.s.cur ? TIMES.mine : TIMES.yours));
      }
      if (open || p !== c.up) c.last = TIMES.last;
      c.up = p;
    },
    // how long until the time is up, if nothing is done
    left: c => Math.max(lasting(takes(c.idle) + c.bank[c.up]) - c.idle, c.last)
  };

  /* ---- who plays: a stage name from this list, never a typed one. Each comes with a picture. New ones go at the end, because the number is what is sent ---- */
  const WHO = [
    ['Golden Voice', 'SORI_k'],
    ['Silver Hoop', 'PIKE_k'],
    ['Thunder Beat', 'COUR_k'],
    ['Neon Tiger', 'READ_k'],
    ['Magpie Mail', 'SCOUT_k'],
    ['Velvet Rose', 'NEED_n'],
    ['Broken Mirror', 'GLASS_n'],
    ['Backstage Boss', 'GATE_g'],
    ['Jade Echo', 'ARIA_g'],
    ['Loudest Fan', 'CAPT_f'],
    ['Pillow General', 'GATE_b'],
    ['Sugar Storm', 'ZOOM_b'],
    ['Midnight Chef', 'CHEF_h'],
    ['Neon Skater', 'SKATE_h'],
    ['Moonlit Mask', 'HOST_m'],
    ['Paper Crane', 'BROOD_p'],
    ['Sunrise Sword', 'RISE_r'],
    ['Bubble Spin', 'HURL_i'],
    ['Summer Comet', 'AIM_z'],
    ['Ink Dragon', 'DRAG_p']
  ];
  // Ready-made cheers instead of a chat. Only the number is sent.
  const CHEERS = ['Hi!', 'Good luck!', 'Nice move!', 'Wow!', 'So close!', 'Let me think.', 'Good game!', 'Thank you!'];
  // The words of a cheer, or '' for anything that isn't the number of one. Both sides ask here
  const cheer = n => (Number.isInteger(n) && n >= 0 && n < CHEERS.length ? CHEERS[n] : '');

  /* ---- decks ---- */
  // A deck is the key of a crew's ready deck, or {list, rifts} for one a player built. Says what is wrong with it, or ''.
  const ready = k => typeof k === 'string' && Object.hasOwn(D, k) && !!ENG.TAG[k] && ENG.deckReady(k);
  function wrong(d) {
    if (typeof d === 'string') return ready(d) ? '' : 'unknown';
    if (!d || !Array.isArray(d.list) || !Array.isArray(d.rifts)) return 'unknown';
    const {list, rifts} = d,
      real = i => typeof i === 'string' && Object.hasOwn(C, i) && i !== 'MASK' && C[i].c !== 'TK';
    if (list.length > 2000 || rifts.length > 50) return 'unknown';
    if (![...list, ...rifts].every(real)) return 'unknown';
    if ([...list, ...rifts].some(ENG.cardWaits)) return 'waits';
    if (list.some(i => C[i].c === 'CE') || rifts.some(i => C[i].c !== 'CE')) return 'unknown';
    if (list.length < SIZE) return 'small';
    const n = {};
    for (const i of list) if ((n[i] = (n[i] || 0) + 1) > COPIES) return 'copies';
    if (rifts.length > RIFTS || new Set(rifts).size !== rifts.length) return 'rifts';
    return '';
  }
  // Whose stage stands behind a player. A deck they built stays a secret, so then it is the crew of their picture.
  const homeOf = (d, who) => (typeof d === 'string' ? ENG.TAG[d] : WHO[who][1].slice(-1));

  // Both sides must have the same cards. A number made from everything printed on them, so nobody has to remember to count it up.
  let print = 0;
  function version() {
    if (!print) {
      let h = 2166136261;
      const t = JSON.stringify([
        Object.keys(C).map(i => [i, C[i].c, C[i].r, C[i].a, C[i].h, C[i].cost, C[i].x, C[i].t, C[i].kind, ENG.cardWaits(i)]),
        Object.keys(ENG.TAG).map(k => [k, ENG.listOf(k), D[k].rifts]),
        ENG.LIMITS,
        WHO,
        CHEERS
      ]);
      for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0;
      print = h;
    }
    return [SHAPE, print.toString(36), RULES].join('.');
  }

  /* ---- a match ----
     M = {s: the state of engine.js, ph: 'main1' | 'battle' | 'main2', run: the move that is being played, todo: what comes after it by itself,
          n: running number, goes up with everything that happens, miss: turns in a row that a player let run out, why: how it ended}
     run = {m: the move, ans: the answers so far, sent: how many of its events the players have seen, held: a question is open that nobody has seen anything of}
     A move with questions is worked out again from its start after every answer, always with the same luck. So nothing but plain data has to be kept. */
  const bare = s => JSON.parse(JSON.stringify(s, (q, v) => (q === 'k' ? undefined : v)));
  const fnOf = m => z => {
    if (m[0] === 'act') ENG.apply(z, m[1]);
    else if (m[0] === 'hit') ENG.attack(z, m[1], m[2]);
    else if (m[0] === 'gift') ENG.boost(z, m[1], m[2]);
    else if (m[0] === 'fade') ENG.fade(z);
    else if (m[0] === 'over') ENG.endTurn(z);
    else if (m[0] === 'start') ENG.startTurn(z);
  };
  // who: two numbers from WHO, decks: two decks, luck(): a random whole number from 1 to 2147483646 that nobody can guess
  function start(who, decks, luck) {
    const keys = decks.map((d, p) => {
      if (typeof d === 'string') return d;
      const k = 'own:' + p;
      D[k] = {n: k, list: d.list.slice(), rifts: d.rifts.slice()};
      return k;
    });
    let s;
    try {
      s = ENG.newGame(keys[0], keys[1], luck() % 2, luck());
    } finally {
      for (const k of keys) if (k.startsWith('own:')) delete D[k];
    }
    s.p.forEach((q, p) => {
      // The cards are shuffled here and not with the one start number of engine.js: somebody who tries out all start numbers could find the one that fits their own hand, and would know both decks.
      const all = [...q.deck, ...q.hand].sort();
      for (let i = all.length - 1; i > 0; i--) {
        const j = luck() % (i + 1);
        [all[i], all[j]] = [all[j], all[i]];
      }
      q.hand = all.splice(-5);
      q.deck = all;
      q.d = 'net' + p;
      q.n = WHO[who[p]][0] + (p && who[0] === who[1] ? ' 2' : '');
      q.face = WHO[who[p]][1];
    });
    return {s: bare(s), ph: 'main1', run: null, todo: [['start']], n: 0, miss: [0, 0], why: ''};
  }

  /* ---- what a player may see ---- */
  // Player p's own view: the other hand, both decks' order, hidden cards, masks, the other Rift deck and the luck are blank.
  function view(s, p) {
    const z = JSON.parse(JSON.stringify(s, (q, v) => (q === 'k' ? undefined : v))),
      o = z.p[1 - p],
      blank = a => a.map(() => 'MASK');
    z.seed = 1;
    z.p[p].deck.sort();
    o.hand = blank(o.hand);
    o.deck = blank(o.deck);
    o.rifts = blank(o.rifts);
    for (const k in o.used) if (k[0] === 'h' && GUESTS.has(k.slice(1))) delete o.used[k]; // who walked in behind a mask as an extra summon
    for (const q of z.p)
      for (const u of [...q.f, ...q.m])
        if (u.p !== p && u.fd && !(u.kn && q.f.includes(u))) {
          // what goes along with the face when masks are shuffled would tell who it is
          Object.assign(u, {id: 'MASK', own: u.p, sav: false, hits: null});
          delete u.hm;
        }
    return p ? turned(z) : z;
  }
  const other = x => (x === 0 || x === 1 ? 1 - x : x);
  function turned(z) {
    z.p.reverse();
    for (const q of z.p)
      for (const u of [...q.f, ...q.m]) {
        u.p = other(u.p);
        u.own = other(u.own);
        if (u.eqo != null) u.eqo = other(u.eqo);
        if (u.bk) u.bk = 3 - u.bk;
      }
    z.cur = other(z.cur);
    z.first = other(z.first);
    z.win = other(z.win);
    return z;
  }
  // Everything an event may carry. Something new in engine.js has to be looked at first: tools/check-referee.cjs says so when a field is missing here.
  const FIELDS = 'k p uid id fd ct mask pt from st n to own why soft at link broke both left t b say uids stage top first past wall mats'.split(' '),
    SIDES = new Set(['p', 'own', 'stage']); // these name a player
  // The events of one move for player p. at: the state before the move. srcs: one entry for each cause, because the page asks whether two events have the same one.
  function told(ev, at, p, sent) {
    const lie = new Set(), // hidden Umbrals of the other side
      side = x => (p ? other(x) : x),
      srcs = [],
      seen = new Map(),
      out = [];
    for (const u of at.p[1 - p].m) if (u.fd) lie.add(u.uid);
    ev.forEach((e, i) => {
      const theirs = e.p !== p,
        r = {};
      for (const f of FIELDS) if (e[f] !== undefined) r[f] = SIDES.has(f) ? side(e[f]) : e[f];
      if (!theirs && e.sec) r.sec = e.sec;
      if (e.k === 'enter' && theirs && e.fd && !e.mask) lie.add(e.uid);
      if (['flip', 'trap', 'die', 'spent'].includes(e.k)) lie.delete(e.uid);
      if (r.id && ((theirs && e.k === 'draw') || lie.has(e.uid))) r.id = 'MASK';
      if (i < sent) return;
      if (e.src) {
        if (!seen.has(e.src)) {
          const c = {};
          for (const f of ['uid', 'id', 'p', 'at']) if (e.src[f] !== undefined) c[f] = f === 'p' ? side(e.src.p) : e.src[f];
          seen.set(e.src, srcs.push(c) - 1);
        }
        r.s = seen.get(e.src);
      }
      out.push(r);
    });
    return {ev: out, srcs};
  }
  // On the page: the same events, with their causes back in place.
  const untold = ({ev, srcs}) => (ev || []).map(({s, ...e}) => (s == null ? e : {...e, src: srcs[s]}));

  // What the other player is doing, for the line in the middle of their table.
  function doing(m) {
    if (m[0] === 'hit' || m[0] === 'gift') return m;
    if (m[0] !== 'act') return null;
    const {k, id, uid} = m[1],
      a = {k};
    if (id && k !== 'set') a.id = GUESTS.has(id) && ['summon', 'hss'].includes(k) ? 'MASK' : id;
    if (uid) a.uid = uid;
    return ['act', a];
  }

  /* ---- playing ---- */
  const AIM = new Set(['foe', 'give', 'buff', 'turn', 'equip', 'slam', 'show', 'painting']), // the same list as in game.js: a target for your own card is picked before anything is shown
    answersTo = a => a.kind === 'trap' || a.kind === 'cover';
  const fresh = () => ({to: [{parts: []}, {parts: []}]});
  // Plays on until a question is open, the match is over or it is the player's move. Fills out.to[p].parts.
  function go(M, luck, out) {
    for (;;) {
      if (!M.run) {
        if (M.s.win >= 0) M.todo = [];
        const m = M.todo.shift();
        if (!m) return;
        M.run = {m, ans: [], sent: 0, told: false, held: false};
        M.s = {...M.s, seed: luck()}; // new luck for every move
      }
      const R = M.run,
        r = ENG.work(M.s, fnOf(R.m), R.ans),
        a = r.ask;
      if (a) {
        const own = a.p === M.s.cur && !answersTo(a),
          first = !R.sent && !R.ans.length;
        R.held = first && own && r.ev.length > 0 && AIM.has(a.kind) && r.ev.every(e => e.p === a.p && ['rite', 'use', 'banish'].includes(e.k));
        if (r.ev.length > R.sent && !R.held) part(M, r, out);
        R.free = own && !R.ans.length && !R.sent; // nobody has seen anything yet, so it can be taken back
        return;
      }
      part(M, r, out);
      if (R.m[0] === 'over') M.ph = 'main1';
      M.s = bare(r.z);
      M.run = null;
    }
  }
  function part(M, r, out) {
    const R = M.run,
      quiet = R.m[0] === 'over', // units going back to their usual position are simply drawn that way
      ev = quiet ? [] : r.ev;
    if (R.m[0] === 'fade' && !ev.length) return;
    for (const p of [0, 1]) {
      const x = {k: R.m[0], v: view(r.z, p), ...told(ev, M.s, p, R.sent)},
        d = !R.told && p !== M.s.cur && doing(R.m);
      if (d) x.m = d;
      out.to[p].parts.push(x);
    }
    R.sent = ev.length;
    R.told = true;
  }
  // The open question, worked out again: {p, kind, opts, ...} or null
  function open(M) {
    if (!M.run) return null;
    const r = ENG.work(M.s, fnOf(M.run.m), M.run.ans);
    return r.ask ? {...r, a: r.ask} : null;
  }
  // The question for player p. Cards are sorted, or their order would show the order of the deck. The other player only hears that somebody is choosing,
  // and nothing at all while it can still be taken back: then they see what they see while their friend thinks about the next card.
  const INFO = 'x y u chain n m id nap open steal kill sil atk'.split(' ');
  function question(M, p) {
    const o = open(M);
    if (!o) return null;
    const {a} = o;
    if (a.p !== p) return M.run.free ? null : {me: 0};
    const info = {};
    for (const f of INFO) if (a.info?.[f] !== undefined) info[f] = a.info[f];
    const opts = a.opts.every(i => typeof i === 'string' && C[i]) ? a.opts.slice().sort((x, y) => (x < y ? -1 : 1)) : a.opts;
    return {me: 1, kind: a.kind, opts, text: a.text, opt: !!a.opt, free: !!M.run.free, info};
  }
  // Whose turn it is to do something: the one who was asked, or the player whose turn it is. -1 when it is over.
  const waitsFor = M => (M.s.win >= 0 ? -1 : (open(M)?.a.p ?? M.s.cur));

  // One of the moves engine.js offers right now that is the same as x, or null. Only the engine's own copy is played, never what was sent.
  function offered(M, x) {
    if (!x || typeof x !== 'object') return null;
    const mats = a => (Array.isArray(a) ? a.slice().sort((x, y) => x - y) + '' : '');
    return (
      ENG.actions(ENG.clone(M.s), M.ph === 'main1').find(
        a =>
          a.k === x.k &&
          (a.uid === undefined ? a.id === x.id : a.uid === x.uid) &&
          (a.trib ?? null) === (x.trib ?? null) &&
          (a.k !== 'rift' || (a.st === x.st && mats(a.mats) === mats(x.mats)))
      ) || null
    );
  }
  // What player p sends: ['act', action], ['hit', attacker, target or null], ['gift', from, to], ['end', cards to discard], ['ans', answer] or ['back'].
  // Returns {to: [for player 0, for player 1]} with what happened, or {no: why}. A refused message changes nothing.
  // slow: it isn't the player who plays this, their time was up
  function play(M, p, m, luck, slow) {
    const was = {...M, miss: M.miss.slice()};
    try {
      const no = why => ({no: why});
      if (M.s.win >= 0) return no('over');
      if (!Array.isArray(m)) return no('move');
      const s = M.s,
        out = fresh();
      if (m[0] === 'ans' || m[0] === 'back') {
        const a = open(M)?.a;
        if (!a || a.p !== p) return no('turn');
        if (m[0] === 'back') {
          if (!M.run.free) return no('move');
          M.run = null;
        } else {
          const v = m[1] ?? null;
          if (v === null ? !a.opt : !a.opts.includes(v)) return no('move');
          M.run = {...M.run, ans: [...M.run.ans, v], free: false};
        }
      } else {
        if (s.cur !== p || M.run) return no('turn');
        if (m[0] === 'act') {
          const a = offered(M, m[1]);
          if (!a) return no('move');
          M.todo = [['act', a]];
          if (M.ph === 'battle') M.ph = 'main2'; // cards again, so the battle is over
        } else if (m[0] === 'hit' || m[0] === 'gift') {
          const own = i => s.p[p].f.find(u => u.uid === i),
            x = own(m[1]),
            z = ENG.clone(s);
          if (M.ph === 'main2' || !x) return no('move');
          if (m[0] === 'hit') {
            const t = m[2] == null ? null : s.p[1 - p].f.find(u => u.uid === m[2]);
            if (t === undefined || !ENG.canAttack(z, x) || !ENG.legalTarget(z, t, x)) return no('move');
            M.todo = [['hit', x.uid, t ? t.uid : null]];
          } else {
            const t = own(m[2]);
            if (!t || t === x || !ENG.canBoost(z, x) || !ENG.canAttack(z, t)) return no('move');
            M.todo = [['gift', x.uid, t.uid]];
          }
          M.ph = 'battle';
        } else if (m[0] === 'end') {
          const drop = m[1] || [];
          if (!Array.isArray(drop) || !letGo(M, p, drop, out)) return no('move');
          M.todo = [['fade'], ['over'], ['start']];
        } else return no('move');
      }
      go(M, luck, out);
      if (s.cur === p && !slow && out.to[1 - p].parts.length) M.miss[p] = 0; // really played, so their friend has seen something of it
      M.n++;
      return out;
    } catch (e) {
      Object.assign(M, was);
      return {no: 'broken', error: String(e?.stack || e).slice(0, 400)};
    }
  }
  // The hand limit at the end of a turn: exactly as many cards as there are too many. The other player sees which.
  function letGo(M, p, drop, out) {
    const s = ENG.clone(M.s),
      q = s.p[p];
    if (drop.length !== Math.max(0, q.hand.length - HAND)) return false;
    for (const id of drop) {
      const i = q.hand.indexOf(id);
      if (i < 0) return false;
      q.hand.splice(i, 1);
      q.grave.push(id);
    }
    if (!drop.length) return true;
    M.s = bare(s);
    for (const w of [0, 1]) out.to[w].parts.push({k: 'drop', v: view(s, w), ev: w === p ? [] : drop.map(id => ({k: 'discard', p: 1, id})), srcs: []});
    return true;
  }
  // The time is up for whoever has to do something. A question gets "no", or the first choice if there has to be one. A turn simply ends, and the second one in a row that ends like this loses the match.
  // A card whose target wasn't picked yet goes back to the hand, and the turn ends.
  function late(M, luck) {
    if (M.s.win >= 0) return {no: 'over'};
    if (M.run?.free) M.run = null;
    const o = open(M);
    if (o) {
      const {a} = o;
      return play(M, a.p, ['ans', a.opt ? null : a.opts[0]], luck, true);
    }
    const p = M.s.cur,
      miss = M.miss[p] + 1;
    if (miss > 1) return stop(M, 1 - p, 'time');
    const r = play(M, p, ['end', M.s.p[p].hand.slice(HAND)], luck, true);
    M.miss[p] = miss;
    return r;
  }
  // The match ends without a last hit: somebody gives up, stays away or runs out of time. win -1: nobody loses.
  function stop(M, win, why) {
    if (M.s.win >= 0 || M.why) return {no: 'over'};
    M.s = {...M.s, win: win < 0 ? 2 : win};
    M.run = null;
    M.todo = [];
    M.why = why;
    M.n++;
    const out = fresh();
    for (const p of [0, 1]) out.to[p].parts.push({k: 'stop', v: view(M.s, p), ev: [], srcs: []});
    return out;
  }
  // How it stands for player p: who has to do something, what they are asked, and how it ended
  function stand(M, p) {
    const s = M.s,
      done = s.win >= 0;
    return {
      i: M.n,
      ph: M.ph,
      ask: done ? null : question(M, p),
      ...(done && {over: {win: s.win > 1 ? -1 : s.win === p ? 1 : 0, why: M.why || (s.p[1 - s.win]?.hp > 0 ? 'deck' : 'hp')}})
    };
  }
  // Everything for a page that comes back: how the table looks for this player now
  function whole(M, p) {
    const o = open(M);
    return {k: 'whole', v: view(o && M.run.sent ? o.z : M.s, p), ev: [], srcs: []};
  }

  // About how long a page needs to show all this, in milliseconds. The clock of the player who has to act next starts after it.
  const TIME = {
    rite: 2000,
    trap: 2300,
    rift: 3000,
    open: 2300,
    enter: 900,
    flip: 1100,
    clash: 750,
    hit: 350,
    hp: 900,
    search: 1600,
    discard: 1300,
    mill: 1200,
    draw: 350,
    silence: 1100,
    sleep: 850,
    doom: 900,
    die: 400,
    guess: 1300,
    mix: 1500,
    mask: 900,
    bounce: 950,
    steal: 1200,
    trade: 1300
  };
  const lasts = to => to.parts.reduce((n, x) => n + (x.k === 'start' ? 1300 : x.m ? 700 : 0) + x.ev.reduce((k, e) => k + (TIME[e.k] || 350), 0), 0);

  return {
    SHAPE,
    TIMES,
    clock,
    SIZE,
    COPIES,
    RIFTS,
    HAND,
    WHO,
    CHEERS,
    cheer,
    FIELDS,
    INFO,
    ready,
    wrong,
    homeOf,
    version,
    start,
    go,
    fresh,
    play,
    late,
    stop,
    view,
    told,
    untold,
    open,
    stand,
    whole,
    waitsFor,
    lasts
  };
})();
if (typeof module !== 'undefined') module.exports = Referee;
