// Keeps every save safe: the last good copy, the copy you can carry away, and the one careful way two saves become one.
// No drawing, and no talking to the internet. Runs in Node too, for the tests. The card game and Kpop Defenders both load it.
//
// What counts as "a save" here, called a pack in this file: {v, game, at, bag, decks, stage, rec, tips}
//   game   how much the game that wrote it knows (GAME below)
//   bag    cards, tickets, packs, story        decks  your own decks
//   stage  Kpop Defenders, without the shows that are running
//   rec    matches won and lost                tips   the tips you have seen
// Matches and shows in the middle stay on their device: on two devices they could be won twice.
const SaveBox = (() => {
  const RULES = typeof StoryRules !== 'undefined' ? StoryRules : typeof module !== 'undefined' ? require('./story.js') : null,
    ENG = typeof CARDS !== 'undefined' ? {CARDS, FULLART} : typeof module !== 'undefined' ? require('./engine.js') : null;
  /* How old a game is: it grows by itself with every new card, picture and stop. A page that has been open since before an update knows less, and
     must not write over a save with things it has never heard of. If something is ever taken out again, raise AGE by at least as much (check-saves.cjs looks) */
  const AGE = 1, // 1: the Encore
    GAME = ENG && RULES ? AGE + Object.keys(ENG.CARDS).length + ENG.FULLART.length + RULES.STOPS.length + Object.keys(RULES.HEROES).length : 0;
  const V = 1, // the shape of a pack. Raise it only if an older game could no longer read it
    KEY = {
      bag: 'stolen-chorus-bag',
      decks: 'stolen-chorus-decks',
      stage: 'hold-the-stage',
      rec: 'stolen-chorus-rec',
      tips: 'stolen-chorus-tips'
    },
    PASS = 'rift-pass', // what online.js remembers
    isBox = x => !!x && typeof x === 'object' && !Array.isArray(x),
    box = x => (isBox(x) ? x : {}),
    num = x => (Number.isFinite(+x) && !Array.isArray(x) ? Math.max(0, +x) : 0),
    parse = t => {
      try {
        return JSON.parse(t);
      } catch {
        return undefined;
      }
    },
    copy = x => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));

  /* ---- the storage of the browser, with a spare copy of the three big saves ---- */
  // KEY-spare is the last text that was good, KEY-hurt a damaged one that was set aside
  const GOOD = {
    [KEY.bag]: isBox,
    [KEY.decks]: x => !!x && typeof x === 'object',
    [KEY.stage]: isBox
  };
  let place; // where things are kept. undefined: not looked yet, null: the browser gives us nothing
  const here = () => {
      if (place === undefined)
        try {
          place = globalThis.localStorage || null;
        } catch {
          place = null;
        }
      return place;
    },
    get = k => {
      try {
        return here()?.getItem(k) ?? null;
      } catch {
        return null;
      }
    },
    set = (k, t) => {
      try {
        if (!here()) return false;
        here().setItem(k, t);
        return true;
      } catch {
        return false;
      }
    },
    drop = k => {
      try {
        here()?.removeItem(k);
      } catch {}
    };
  /* What online.js remembers is only right as long as the save here is the one it knows. If a part can't be read any more, or is simply gone,
     that part is forgotten (look: which ones). Then the next round looks at the online save first and joins, and never sends the empty place over it */
  const pass = () => {
    const s = parse(get(PASS) ?? 'null');
    return isBox(s) && s.pass ? s : null;
  };
  // a mark (see below) that knows nothing about these parts
  const without = (m, l) => {
    m = copy(m);
    for (const k of (m && l) || []) {
      delete m.parts?.[k];
      if (k === 'bag') delete m.packs;
      if (k === 'decks') delete m.decks;
    }
    return m;
  };
  function forget(key, gone) {
    const s = pass(),
      k = Object.keys(KEY).find(k => KEY[k] === key);
    if (!s || (gone && (s.swap || !s.base?.parts?.[k]))) return;
    s.look = [...new Set([...(s.look || []), k])];
    s.base = without(s.base, [k]);
    s.sent = (s.sent || []).map(x => ({...x, mark: without(x.mark, [k])}));
    set(PASS, JSON.stringify(s));
  }
  // The player wants exactly the save that is written now: a copy that takes the place of everything, or one step back. What is gone then is gone on purpose
  function onPurpose() {
    const s = pass();
    if (s) set(PASS, JSON.stringify({...s, swap: 1}));
  }
  const news = []; // what happened to a save at the start: {key, back: the last good copy was loaded}
  // The text of a save. A damaged one is set aside, and the last good copy takes its place
  function text(k) {
    const t = get(k),
      good = GOOD[k];
    if (!good) return t;
    const fine = x => x != null && good(parse(x)),
      spare = get(k + '-spare');
    if (fine(t)) {
      if (spare !== t) set(k + '-spare', t);
      return t;
    }
    if (t == null && spare == null) {
      forget(k, true);
      return null;
    }
    forget(k); // the spare copy may be older than what is online, too
    if (t) set(k + '-hurt', t);
    const back = fine(spare);
    if (back) set(k, spare);
    else (drop(k), drop(k + '-spare')); // it is set aside, and looking at it again would find the same thing
    news.push({key: k, back});
    return back ? spare : null;
  }
  let watch = null; // somebody who wants to know when a save has changed
  // what the browser didn't take. As long as the page is open, a copy to carry away still has it
  const held = new Map();
  // Writes a save and its spare copy. False if the browser didn't take it
  function put(k, t) {
    const ok = write(k, t);
    ok ? held.delete(k) : held.set(k, t);
    if (GOOD[k]) box_.full = !ok; // the browser didn't take the last one
    if (ok) watch?.(k);
    return ok;
  }
  function write(k, t) {
    let ok = set(k, t);
    if (!ok && here()) {
      // no room: the save itself matters more than the spare copies
      for (const g in GOOD) {
        drop(g + '-hurt');
        if (g !== k) drop(g + '-spare');
      }
      ok = set(k, t);
      if (!ok) {
        const s = get(k + '-spare');
        drop(k + '-spare');
        ok = set(k, t);
        if (!ok && s != null) set(k + '-spare', s);
        return ok;
      }
    }
    if (ok && GOOD[k]) set(k + '-spare', t);
    return ok;
  }
  // Does this browser keep anything at all?
  function works() {
    const k = 'rift-try';
    if (!set(k, '1') || get(k) !== '1') return false;
    drop(k);
    return true;
  }

  /* ---- comparing ---- */
  // the same text for the same content, whatever the order of its parts
  const flat = x =>
    Array.isArray(x)
      ? '[' + x.map(flat).join() + ']'
      : isBox(x)
        ? '{' +
          Object.keys(x)
            .filter(k => x[k] !== undefined)
            .sort()
            .map(k => JSON.stringify(k) + ':' + flat(x[k]))
            .join() +
          '}'
        : (JSON.stringify(x) ?? 'null');
  function hash(s) {
    let a = 0xdeadbeef,
      b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      a = Math.imul(a ^ c, 2654435761);
      b = Math.imul(b ^ c, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  }
  const same = (a, b) => flat(a) === flat(b);

  /* ---- joining ----
     Every rule below keeps three promises, and tools/check-saves.cjs tests them with thousands of pairs:
     it doesn't matter which save comes first, joining the result with either of them again changes nothing, and nothing anybody won is lost. */
  const cmp = (x, y) => (x === y ? 0 : x > y ? 1 : -1),
    // One thing that can't be put together, like a name: the later save's. c > 0: a is the later one. Equally late: the same one, whichever way round
    later = (a, b, c) => copy(c > 0 ? a : c < 0 ? b : flat(a) >= flat(b) ? a : b),
    // the same, but something always beats nothing
    filled = (a, b, c) => (a && b ? later(a, b, c) : copy(a || b || null)),
    either = (a, b, c) => (a == null || b == null ? copy(a ?? b ?? null) : later(a, b, c)),
    isDeck = x => isBox(x) && Array.isArray(x.list),
    all = (l, f) => l.every(f),
    once = l => all(l, x => typeof x === 'string') && new Set(l).size === l.length;
  /* Anything the two saves know that isn't named further down. Numbers take the higher one, tables and lists everything from both,
     the rest comes from the later save. So a field somebody adds later is never lost, even if nobody thinks of this file. */
  function both(a, b, c) {
    if (a === undefined || a === null || b === undefined || b === null) return copy(a ?? b ?? null);
    if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
    if (typeof a === 'boolean' && typeof b === 'boolean') return a || b;
    if (Array.isArray(a) && Array.isArray(b)) {
      if (same(a, b)) return copy(a);
      const l = [...a, ...b],
        rows = f => Array.from({length: Math.max(a.length, b.length)}, (_, i) => f(a[i], b[i]));
      if (all(l, x => typeof x === 'number')) return rows((x, y) => Math.max(x ?? 0, y ?? 0));
      if (all(l, x => isBox(x) && typeof x.id === 'string')) {
        const t = {};
        for (const x of [a, b]) for (const d of x) t[d.id] = t[d.id] && x === b ? both(t[d.id], d, c) : copy(d);
        return Object.keys(t)
          .sort()
          .map(k => t[k]);
      }
      if (all(l, isBox)) return rows((x, y) => both(x, y, c));
      return once(a) && once(b) ? [...new Set(l)].sort() : later(a, b, c);
    }
    if (isBox(a) && isBox(b) && !isDeck(a) && !isDeck(b)) {
      const o = {};
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = both(a[k], b[k], c);
      return o;
    }
    return later(a, b, c);
  }
  const most = (a, b) => {
    const o = {...box(a)};
    for (const k in box(b)) o[k] = Math.max(num(o[k]), num(b[k]));
    return o;
  };
  // the later one first. The same two always come out in the same order, whichever way round they are given
  const order = (a, b, f) => (f(a) !== f(b) ? (f(a) > f(b) ? [a, b] : [b, a]) : flat(a) >= flat(b) ? [a, b] : [b, a]);
  /* Every save gets a name of its own the first time it is seen (kin), and copies of it keep that name. Two saves with a name in common are
     the same player a while apart: starting over on one counts for both. Two strangers just put everything together. */
  const name = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4),
    kinOf = x => (Array.isArray(x?.kin) ? x.kin.filter(k => typeof k === 'string') : []),
    related = (a, b) => kinOf(a).some(k => kinOf(b).includes(k)),
    kinTo = (o, a, b) => {
      o.kin = [...new Set([...kinOf(a), ...kinOf(b)])].sort().slice(0, 40);
      if (!o.kin.length) delete o.kin;
    };
  // gives a save its name
  const born = x => {
    if (x && !kinOf(x).length) x.kin = [name()];
    return x;
  };

  /* ---- cards and story ---- */
  const stops = b => Object.keys(box(b.road)).filter(k => b.road[k] > 0).length,
    named = b => !!(b.hero || b.fav || b.deck),
    // what belongs to one story and can't be mixed: whose it is, its deck and set lists, losses in a row, open questions, the night market
    STORY = ['fav', 'hero', 'lost', 'ask', 'deck', 'sets', 'at', 'stall', 'dry'],
    ROAD = ['road', 'far', 'tale', 'mine', 'run', 'due'];
  // the cards a story from before the heroes was played with: all you own
  function allOf(b) {
    const o = {};
    for (const key in b.own) {
      const i = RULES.cardOf(key);
      if (isCard(i)) o[i] = Math.min(RULES.need(i), RULES.copies(b, i));
    }
    return o;
  }
  /* Whose story goes on: > 0 a's, < 0 b's, 0 the same one and equally old. Somebody who hasn't begun gives way, then an old story without
     a hero, a crew or a deck. Two heroes, or a hero and an old story: whoever is further along. The same hero: the later save. */
  const whose = (a, b, c) =>
    cmp(!RULES.choosing(a), !RULES.choosing(b)) ||
    cmp(named(a), named(b)) ||
    (a.hero === b.hero ? c : cmp(stops(a), stops(b)) || cmp(!!a.hero, !!b.hero) || c || cmp(a.hero, b.hero));
  // The three set lists with their cards in them. The one on the road keeps its cards in deck
  const openSets = x => x.sets.map((s, i) => (i === x.at && x.deck ? {...s, deck: x.deck} : s)),
    cardsIn = d => [d.list, d.rifts, d.wait || []].map(l => l.slice().sort()),
    setSum = s => hash(flat([s.n || '', s.hand ? 1 : 0, s.deck ? cardsIn(s.deck) : 0])),
    // marks the player sets and takes off again, and "New" on a card until somebody has looked
    MARKS = ['fave', 'wish', 'news'],
    // cards you can have several of: in the collection, in this story, and the extras nobody has sold yet
    COUNTS = ['own', 'mine', 'spare'];
  // What is remembered of the cards and the story from the last time two devices were the same, to see later which of them has changed what
  function bagMark(x) {
    const b = x ? RULES.mend(copy(x)) : {};
    return {
      pk: num(b.pk),
      opened: num(b.opened),
      echo: num(b.echo),
      ...Object.fromEntries(COUNTS.map(k => [k, {...box(b[k])}])),
      ...(Array.isArray(b.sets) && {at: b.at, sets: openSets(b).map(setSum)}),
      ...Object.fromEntries(MARKS.map(k => [k, Object.keys(box(b[k])).sort().join(' ')]))
    };
  }
  // base: bagMark() from the last time the two were the same, if anybody knows
  function joinBag(a, b, base) {
    a = RULES.mend(copy(a));
    b = RULES.mend(copy(b));
    const c = cmp(a.n, b.n),
      kin = related(a, b),
      again = kin ? cmp(a.run, b.run) : 0, // started over on one of them: that story goes on, as it is
      w = again || whose(a, b, c),
      o = both(a, b, c);
    kinTo(o, a, b);
    joinBag.lost = [];
    // taken off on one side since then: it stays off
    for (const k of MARKS)
      for (const key of typeof base?.[k] === 'string' ? base[k].split(' ') : []) if (!a[k]?.[key] || !b[k]?.[key]) delete o[k]?.[key];
    for (const k of ['half', 's5', 's6', 'crew']) o[k] = later(a[k], b[k], c);
    for (const k of STORY) if (k in a || k in b) o[k] = later(a[k], b[k], w);
    if (a.stall && b.stall && a.stall.day === b.stall.day) o.stall.sold = both(a.stall.sold, b.stall.sold, c);
    if (again) for (const k of ROAD) o[k] = later(a[k], b[k], again);
    else {
      if (a.hero === b.hero) {
        o.fav = filled(a.fav, b.fav, w) || '';
        o.deck = filled(a.deck, b.deck, w);
        if (Array.isArray(a.sets) && Array.isArray(b.sets)) {
          if (base?.sets && a.at !== b.at) o.at = a.at === base.at ? b.at : b.at === base.at ? a.at : o.at;
          joinSets(o, a, b, w, base?.sets, base?.sets || !kin);
        }
      }
      // The cards of an old story were all you own. If a hero's story goes on, they go along
      else if (o.hero) for (const x of [a, b]) if (!x.hero && !RULES.choosing(x)) o.mine = most(o.mine, allOf(x));
      o.far = (RULES.AT[b.far] ?? -1) > (RULES.AT[a.far] ?? -1) ? b.far : a.far;
      // Three cards still waiting on the older one count only from a win the newer one never saw. Otherwise they have been picked already
      const waits = (x, y, c) => x.due && (!kin || c >= 0 || num(x.road[x.due.stop]) > num(y.road[x.due.stop])) && x.due;
      o.due = filled(waits(a, b, c) || null, waits(b, a, -c) || null, c);
    }
    // Packs. What is counted is how many you ever got and how many you opened, so an opened one can't come back
    const got = x => x.pk + x.opened,
      ok = base && [a, b].every(x => x.opened >= base.opened && got(x) >= base.pk + base.opened);
    if (ok) {
      o.opened = a.opened + b.opened - base.opened;
      o.pk = Math.max(0, got(a) + got(b) - base.pk - base.opened - o.opened);
      // Tickets and copies the same way: what came and went on both sides since then. So what both earned adds up, and what was spent or sold stays away
      if (base.echo !== undefined) o.echo = Math.max(0, num(a.echo) + num(b.echo) - base.echo);
      for (const k of COUNTS)
        if (base[k] && !(again && k === 'mine'))
          for (const key in o[k]) o[k][key] = Math.max(k === 'spare' ? 0 : 1, num(a[k]?.[key]) + num(b[k]?.[key]) - num(base[k][key]));
    } else o.pk = kin ? Math.max(got(a), got(b)) - o.opened : Math.max(a.pk, b.pk);
    return RULES.mend(o);
  }
  // The three set lists of one hero. was: their sums from the last time the two were the same. A list that changed on one side only is taken from there,
  // also when it was emptied. Changed on both: an empty place is filled from the other side, otherwise the later save's stays, and the other one
  // is not thrown away if the player made it: it goes to the own decks (spare, see lostLists)
  function joinSets(o, a, b, w, was, spare) {
    const A = openSets(a),
      B = openSets(b);
    o.sets = Array.from({length: Math.max(A.length, B.length)}, (_, i) => {
      const x = A[i],
        y = B[i];
      if (!x || !y) return copy(x || y);
      const p = setSum(x),
        q = setSum(y);
      if (p !== q && was?.[i] === p) return copy(y);
      if (p !== q && was?.[i] === q) return copy(x);
      if (!x.deck !== !y.deck) return copy(x.deck ? x : y);
      const win = later(x, y, w),
        other = flat(win) === flat(x) ? [y, b] : [x, a];
      if (spare && x.deck && flat(cardsIn(x.deck)) !== flat(cardsIn(y.deck)) && (other[0].hand || i !== other[1].at) && other[0].deck.list.length)
        joinBag.lost.push({
          n: (other[0].n || `Story list ${i + 1}`).slice(0, 22),
          list: other[0].deck.list.slice(),
          rifts: other[0].deck.rifts.slice()
        });
      return win;
    });
    const on = o.sets[o.at];
    if (on?.deck) {
      o.deck = on.deck;
      on.deck = null;
    }
  }

  /* The cards of this window. Another window may have written them since, so nothing is written over what is there without a look.
     openBag() reads them, keepBag() writes them, otherBag() is for the moment another window has written. The last two give back the bag to go on with */
  let bagText = null; // what this window last read or wrote
  const openBag = () => parse((bagText = text(KEY.bag)) ?? 'null') ?? null;
  function otherBag(bag) {
    const t = get(KEY.bag),
      there = t != null && t !== bagText ? parse(t) : null,
      was = parse(bagText ?? 'null');
    if (!isBox(there)) return bag;
    bagText = t;
    return RULES.mend(meet({bag}, {bag: there}, was ? mark({bag: was}) : undefined).pack.bag);
  }
  function keepBag(bag) {
    bag = otherBag(bag);
    const t = JSON.stringify(bag);
    keepBag.failed = !put(KEY.bag, t);
    if (!keepBag.failed) bagText = t;
    return bag;
  }

  /* ---- your own decks ---- */
  // [{id, n: name, list, rifts, t: when it was last changed}], and {id, gone: when} for one that was deleted
  const decksOf = l => [l || []].flat().filter(d => d && typeof d.id === 'string' && Array.isArray(d.list) && Array.isArray(d.rifts)),
    gravesOf = l => [l || []].flat().filter(d => d && typeof d.id === 'string' && d.gone > 0),
    // what counts as a change of a deck: everything but its number and its date. The order of the cards doesn't
    inside = ({id, t, from, ...d}) => flat({...d, list: d.list.slice().sort(), rifts: d.rifts.slice().sort(), wait: (d.wait || []).slice().sort()}),
    tableOf = l => new Map(l.map(d => [d.id, d]));
  // base: {id: hash} of the decks the last time the two were the same
  function joinDecks(a, b, base) {
    const A = tableOf(decksOf(a)),
      B = tableOf(decksOf(b)),
      dead = {},
      out = [],
      more = [];
    for (const g of [...gravesOf(a), ...gravesOf(b)]) dead[g.id] = Math.max(dead[g.id] || 0, g.gone);
    for (const id of new Set([...A.keys(), ...B.keys()])) {
      const x = A.get(id),
        y = B.get(id),
        [hi, lo] = x && y ? order(x, y, d => num(d.t)) : [x || y];
      if (dead[id] && dead[id] >= num(hi.t)) continue;
      delete dead[id];
      out.push(copy(hi));
      if (!lo || inside(hi) === inside(lo)) continue;
      // both were changed. If nobody knows which came later, or both came after the last meeting, both stay
      const was = base?.[id],
        h = d => hash(inside(d)),
        clash = base ? was !== h(hi) && was !== h(lo) : num(hi.t) === num(lo.t);
      if (clash) more.push({...copy(lo), id: 'u' + h(lo) + id.slice(-4), from: id});
    }
    // the second version of a deck gets a name of its own
    const names = new Set(out.map(d => d.n));
    for (const d of more) {
      if (out.some(x => x.id === d.id) || (dead[d.id] || 0) >= Math.max(1, num(d.t))) continue;
      const n = String(d.n).slice(0, 18);
      let k = 2;
      while (names.has(`${n} ${k}`)) k++;
      names.add((d.n = `${n} ${k}`));
      out.push(d);
    }
    const old = Object.entries(dead)
      .map(([id, gone]) => ({id, gone}))
      .sort((x, y) => y.gone - x.gone || (x.id < y.id ? -1 : 1))
      .slice(0, 60);
    return [...out.sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0)), ...old];
  }
  /* The decks of this window. Another window may have changed the list since: only what was changed here is written into it.
     mine: the decks as they are here. Gives back all of them, the same objects where nothing new came in. quiet: tidied up, not changed by the player */
  let knew = null; // id -> what this window last saw in the storage
  function keepDecks(mine, quiet, now = Date.now()) {
    const all = parse(text(KEY.decks) ?? 'null'),
      there = decksOf(all),
      saved = tableOf(there),
      dead = Object.fromEntries(gravesOf(all).map(g => [g.id, g.gone])),
      list = [];
    knew ||= new Map(mine.map(d => [d.id, inside(d)])); // the first time they come straight out of the storage
    for (const id of knew.keys())
      if (!mine.some(d => d.id === id) && saved.has(id)) {
        // deleted here
        saved.delete(id);
        dead[id] = now;
      }
    for (const d of mine) {
      const s = saved.get(d.id),
        was = knew?.get(d.id),
        is = inside(d);
      saved.delete(d.id);
      if (quiet || is !== was) {
        // changed or made here
        if (!quiet) d.t = Math.max(now, num(s?.t) + 1, num(d.t) + 1);
        delete dead[d.id];
      } else if (!s) {
        // deleted in the other window. If there is no list at all, the browser keeps nothing or somebody cleared it, and the deck stays
        if (Array.isArray(all)) continue;
      } else if (inside(s) !== is) Object.assign(d, copy(s)); // changed in the other window
      list.push(d);
    }
    for (const s of saved.values()) list.push(copy(s)); // made in the other window
    const next = [
        ...list,
        ...Object.entries(dead)
          .map(([id, gone]) => ({id, gone}))
          .sort((x, y) => y.gone - x.gone)
          .slice(0, 60)
      ],
      alike = l => flat(l.filter(isBox).sort((x, y) => (x.id < y.id ? -1 : 1)));
    // nothing new: writing it again would only wake the other window, and that one this one, for ever
    keepDecks.failed = (!Array.isArray(all) || alike(all) !== alike(next)) && !put(KEY.decks, JSON.stringify(next));
    // if it wasn't taken, the old list is still there, and what is different here counts as changed here the next time, too
    knew = new Map((keepDecks.failed ? there : list).map(d => [d.id, inside(d)]));
    return list;
  }

  /* ---- Kpop Defenders ---- */
  const SIX = [0, 1, 2, 3, 4, 5];
  // The same first steps stage/game.js takes with an old save. Maps and light sticks that are only implied there are written down, or a join would miss them
  function mendStage(d) {
    const o = {...box(d)},
      best = num(o.best),
      boss = num(o.boss);
    if (o.gem === undefined) o.gem = 3 * Math.min(6, boss);
    const six = L => SIX.map(i => Math.max(0, L?.[i] | 0));
    if (o.open === undefined) {
      o.open = Math.min(6, 1 + Math.floor(Math.max(boss, best / 10, num(o.from) / 10)));
      o.mapBest = SIX.map(i => Math.max(0, Math.min(i > 4 ? 30 : 10, best - 10 * i)));
      o.map = Math.floor(num(o.from) / 10);
    }
    o.mapBest = six(o.mapBest);
    o.mapWins = six(o.mapWins);
    o.lit = Array.isArray(o.lit) ? six(o.lit).map(n => Math.min(3, n)) : o.mapWins.map(n => (n > 0 ? 2 : 0));
    for (const k of ['forms', 'train', 'moves', 'paths', 'on', 'boost', 'met']) o[k] = {...box(o[k])};
    for (const k of ['pk', 'wear']) o[k] = Array.isArray(o[k]) ? o[k].slice() : [];
    for (const k of ['echo', 'gem', 'runs', 'picks', 'due', 'best', 'boss']) o[k] = num(o[k]);
    return o;
  }
  // what belongs to the device and not to the player: running shows, the three rewards on the table, sound and speed
  const KNOBS = ['sfx', 'music', 'vol', 'speed', 'wait', 'auto', 'map'],
    DEVICE = ['shows', 'opts', ...KNOBS];
  // Field by field
  function joinStage(a, b) {
    a = mendStage(a);
    b = mendStage(b);
    const c = cmp(num(a.t), num(b.t)),
      over = related(a, b) ? cmp(num(a.over), num(b.over)) : 0; // "Erase everything" on one of them counts for both
    let o;
    if (over) o = copy(over > 0 ? a : b);
    else {
      o = both(a, b, c);
      for (const k of [...KNOBS, 'rolls']) if (k in a || k in b) o[k] = either(a[k], b[k], c);
      // what you wear of the upgrades: four at most, the later save's first
      const [x, y] = c > 0 ? [a.wear, b.wear] : c < 0 ? [b.wear, a.wear] : order(a.wear, b.wear, l => l.length);
      o.wear = x.concat(y.filter(k => !x.includes(k))).slice(0, Math.max(4, x.length));
      // Picks: how many you ever earned, and how many you took. So one that was taken can't be taken again
      o.due = Math.max(0, Math.max(a.picks + a.due, b.picks + b.due) - o.picks);
    }
    kinTo(o, a, b);
    delete o.shows;
    delete o.opts;
    return o;
  }

  /* ---- a whole save ---- */
  const joinRec = (a, b) => ({...box(a), ...box(b), w: Math.max(num(a?.w), num(b?.w)), l: Math.max(num(a?.l), num(b?.l))});
  const PARTS = {
    bag: joinBag,
    decks: joinDecks,
    stage: joinStage,
    rec: joinRec,
    tips: (a, b) => both(box(a), box(b))
  };
  // the parts of these saves, also those a newer game may have added
  const partsOf = (...l) =>
      [...new Set([...Object.keys(PARTS), ...l.flatMap(p => Object.keys(p || {}))])].filter(k => !['v', 'at', 'game'].includes(k)),
    travels = (k, x) => {
      if (k === 'stage') for (const f of ['shows', 'opts']) delete x[f];
      return x;
    };
  // Set lists that lost against another one become own decks. Their id comes from their cards, so joining twice doesn't make two of them, and a deleted one stays away
  function lostLists(o, lost) {
    const there = new Set([o.decks || []].flat().map(d => d?.id)),
      add = (lost || []).map(d => ({id: 'u' + hash(flat([d.n, cardsIn(d)])), ...d, t: o.at})).filter(d => !there.has(d.id));
    if (add.length) o.decks = joinDecks(o.decks || [], add);
  }
  // Two devices that know nothing about each other. base: what mark() said the last time they were the same
  function join(a, b, base) {
    const o = {v: V, game: GAME, at: Math.max(num(a?.at), num(b?.at))},
      c = cmp(num(a?.at), num(b?.at));
    for (const k of partsOf(a, b)) {
      const x = a?.[k],
        y = b?.[k];
      if (x == null && y == null) continue;
      o[k] = travels(k, x == null || y == null ? copy(x ?? y) : PARTS[k] ? PARTS[k](x, y, k === 'bag' ? base?.packs : base?.decks) : both(x, y, c));
      if (k === 'bag') join.lost = x == null || y == null ? [] : joinBag.lost;
    }
    lostLists(o, o.bag ? join.lost : []);
    return o;
  }
  // What of a part counts as a change. Looking at Kpop Defenders or turning its sound off is none
  const LOOSE = new Set([...DEVICE, 'last', 't']),
    core = (k, x) =>
      k === 'stage'
        ? Object.fromEntries(Object.entries(mendStage(x)).filter(([f]) => !LOOSE.has(f)))
        : k === 'bag'
          ? (({n, ...r}) => r)(RULES.mend(copy(x)))
          : k === 'decks'
            ? [
                decksOf(x).map(inside).sort(),
                gravesOf(x)
                  .map(g => g.id)
                  .sort()
              ]
            : x,
    partHash = (k, x) => (x == null ? '' : hash(flat(core(k, x))));
  // A few words about a save that both devices have now, small enough to remember until they meet again
  const mark = p => ({
    parts: Object.fromEntries(partsOf(p).map(k => [k, partHash(k, p?.[k])])),
    packs: bagMark(p?.bag),
    decks: Object.fromEntries(decksOf(p?.decks).map(d => [d.id, hash(inside(d))]))
  });
  /* Two devices that have met before. A part that changed on one side only is taken from there as it is: that way tickets you spent stay spent.
     Only what changed on both sides has to be joined. Two saves that have nothing in common, not even the name they were born with, are always joined:
     then one of them began anew, because the old one couldn't be read. (A copy the player took on purpose gets the names of what it replaces.)
     Gives back {pack, here: this device has something to learn, there: the other one has} */
  function meet(mine, theirs, base) {
    const all = join(mine, theirs, base),
      lost = all.bag ? join.lost : [],
      apart = (k, x, y) => (k === 'bag' || k === 'stage') && kinOf(x).length > 0 && kinOf(y).length > 0 && !related(x, y),
      o = {v: V, game: GAME, at: all.at};
    for (const k of partsOf(all)) {
      if (all[k] === undefined) continue;
      const x = mine?.[k],
        y = theirs?.[k],
        m = partHash(k, x),
        t = partHash(k, y),
        was = base?.parts?.[k];
      // both did the same, or it is the very same change that has already been handed over: it counts once
      if (m === t) o[k] = join({[k]: x}, {[k]: y})[k];
      else o[k] = !was || x == null || y == null || apart(k, x, y) ? all[k] : travels(k, m === was ? copy(y) : t === was ? copy(x) : all[k]);
    }
    if (o.bag === all.bag) lostLists(o, lost);
    const other = x => partsOf(o).some(k => partHash(k, o[k]) !== partHash(k, x?.[k]));
    return {pack: o, here: other(mine), there: other(theirs)};
  }

  /* ---- a save from outside ---- */
  // A code somebody pasted or a save from the internet may hold anything. What comes out here is only what the game itself would write
  const bare = s =>
    String(s)
      .replace(/'/g, '’')
      .replace(/[<>&"`\\]/g, '');
  function plain(x, deep = 0) {
    if (typeof x === 'number') return Number.isFinite(x) ? x : 0;
    if (typeof x === 'boolean' || x === null) return x;
    if (typeof x === 'string') return bare(x).slice(0, 200);
    if (deep > 6) return null;
    if (Array.isArray(x)) return x.slice(0, 2000).map(v => plain(v, deep + 1));
    if (!isBox(x)) return null;
    const o = {};
    for (const k of Object.keys(x).slice(0, 3000)) if (/^[\w:.-]{1,60}$/.test(k) && !(k in {}) && k !== 'prototype') o[k] = plain(x[k], deep + 1);
    return o;
  }
  // names every object has, like "constructor", are no cards. Cards that came out after this game are: they stay, see fromNewer in story.js
  const isCard = i => typeof i === 'string' && !(i in {}) && !!ENG?.CARDS[i],
    likely = i => isCard(i) || !!RULES?.fromNewer(i);
  function tidy(p) {
    p = box(p);
    const o = {v: V, game: GAME, at: num(p.at)};
    if (isBox(p.bag)) {
      const b = plain(p.bag),
        names = [p.bag.sets].flat().map(s => (typeof s?.n === 'string' ? s.n.slice(0, 22) : '')), // as they were typed. The page makes them safe when it shows them
        real = k => likely(k) || (!(k in {}) && !!RULES.PICS[k]);
      for (const k of ['own', 'foil', 'mine']) if (b[k]) for (const i in b[k]) if (!real(i)) delete b[k][i];
      for (const i in box(b.use)) if (!likely(i) || !real(b.use[i])) delete b.use[i];
      o.bag = RULES.mend(b);
      o.bag.sets?.forEach((s, i) => (s.n = names[i] || ''));
    }
    if (p.decks)
      o.decks = [
        ...decksOf(p.decks)
          .slice(0, 300)
          .map(d => ({
            ...plain(d),
            id: /^u[\w-]{1,60}$/.test(d.id) ? d.id : 'u' + hash(flat(d.id)),
            n: String(d.n ?? '').slice(0, 22) || 'My deck',
            list: d.list.filter(likely).slice(0, 400),
            rifts: d.rifts.filter(likely).slice(0, 20),
            ...(d.t !== undefined && {t: num(d.t)}),
            ...(Array.isArray(d.wait) && {wait: d.wait.filter(likely).slice(0, 400)})
          })),
        ...gravesOf(p.decks)
          .filter(g => /^u[\w-]{1,60}$/.test(g.id))
          .slice(0, 60)
          .map(g => ({id: g.id, gone: num(g.gone)}))
      ];
    if (isBox(p.stage)) {
      const s = plain(p.stage),
        word = x => typeof x === 'string' && /^[\w-]{1,24}$/.test(x) && !(x in {});
      for (const k of ['forms', 'train', 'moves', 'boost', 'met']) if (s[k] !== undefined) s[k] = most(s[k]);
      for (const k in s.paths && box(s.paths))
        s.paths[k] = Array.isArray(s.paths[k]) ? s.paths[k].filter(x => ['demon', 'robot', 'god'].includes(x)) : [];
      for (const k in s.on && box(s.on)) if (!['demon', 'robot', 'god'].includes(s.on[k])) delete s.on[k];
      for (const k of ['pk', 'wear']) if (s[k]) s[k] = [s[k]].flat().filter(word);
      for (const k of ['echo', 'gem', 'runs', 'picks', 'due', 'best', 'boss', 'open', 'map', 't', 'last', 'rolls', 'over', 'from'])
        if (s[k] !== undefined) s[k] = num(s[k]);
      o.stage = travels('stage', s);
    }
    if (isBox(p.rec)) o.rec = {w: Math.floor(num(p.rec.w)), l: Math.floor(num(p.rec.l))};
    if (isBox(p.tips)) o.tips = most(plain(p.tips));
    for (const k of partsOf(p)) if (!PARTS[k] && p[k] != null && /^[\w-]{1,24}$/.test(k)) o[k] = plain(p[k]); // from a newer game: passed on as it is
    return o;
  }

  /* ---- taking a save out of this browser and putting one in ---- */
  function take() {
    const p = {v: V, game: GAME, at: Date.now()};
    for (const k in KEY) {
      const x = parse(held.get(KEY[k]) ?? text(KEY[k]) ?? 'null');
      if (!x) continue;
      if ((k === 'bag' || k === 'stage') && !kinOf(x).length) {
        const t = JSON.stringify(born(x));
        if (!held.has(KEY[k]) && set(KEY[k], t) && k === 'bag' && bagText !== null) bagText = t;
      }
      p[k] = x;
    }
    if (p.stage) travels('stage', p.stage);
    return p;
  }
  // Everything as it is now, and everything as it was
  const snap = () => Object.fromEntries(ALL.map(k => [k, held.get(k) ?? get(k)]).filter(e => e[1] != null)),
    lay = t => {
      for (const k of ALL) if (t[k] == null) clear(k);
      let ok = true;
      for (const k in t) if (ALL.includes(k)) ok = put(k, t[k]) && ok;
      knew = bagText = null;
      return ok;
    },
    clear = k => (drop(k), drop(k + '-spare'), held.delete(k)),
    // A big change goes through whole or not at all
    sure = f => {
      const was = snap();
      if (f()) return true;
      lay(was);
      return false;
    };
  // Writes a whole save. What belongs to this device stays: the shows that wait here, sound and speed. False if it didn't fit, then nothing has changed
  const give = p => sure(() => pour(p));
  function pour(p) {
    let ok = true;
    for (const k in KEY) {
      let x = p[k];
      if (x == null) continue;
      if (k === 'stage') {
        const was = box(parse(get(KEY.stage) ?? 'null'));
        x = {...x, last: Math.max(num(x.last), num(was.last))};
        for (const f of DEVICE) if (was[f] !== undefined) x[f] = was[f];
        if (!num(x.due)) x.opts = null;
      }
      ok = put(KEY[k], JSON.stringify(x)) && ok;
    }
    knew = bagText = null;
    return ok;
  }
  const BEFORE = 'rift-save-before',
    LONG = 7 * 864e5, // so long one step back is possible
    ALL = [...Object.values(KEY), 'stolen-chorus-save', ...SIX.map(i => KEY.stage + '-show-' + i)];
  const aside = t => set(BEFORE, JSON.stringify({at: Date.now(), t}));
  // Everything as it is now is kept, for one step back. False if there is no room for it
  const setAside = () => aside(snap()) || empty(take());
  function big(f) {
    if (!setAside()) return false;
    const ok = sure(f);
    if (!ok) drop(BEFORE);
    return ok;
  }
  // "Put both together": the copy and what is here
  const add = p => big(() => pour(join(take(), p)));
  // "Take only the copy": it takes the place of everything here
  const replace = p => {
    const now = take();
    p = copy(p);
    for (const k of ['bag', 'stage']) if (p[k] && now[k]) kinTo(p[k], p[k], now[k]); // so every device with this pass sees that it is the same player
    return big(() => (onPurpose(), swapIn(p)));
  };
  function swapIn(p) {
    for (const k of ALL) if (![KEY.bag, KEY.decks, KEY.stage].includes(k)) clear(k);
    if (p.stage) p = {...p, stage: {...p.stage, last: Date.now()}}; // no echoes for the time the copy lay in a drawer
    let ok = true;
    for (const k of ['bag', 'decks', 'stage', 'rec', 'tips']) {
      const x = p[k] ?? {bag: RULES.mend(null), decks: [], stage: null}[k];
      if (x != null) ok = put(KEY[k], JSON.stringify(x)) && ok;
      else clear(KEY[k]);
    }
    knew = bagText = null;
    return ok;
  }
  const before = () => {
      const b = parse(get(BEFORE) ?? 'null');
      if (!isBox(b?.t)) return null;
      if (Date.now() - num(b.at) < LONG) return b;
      drop(BEFORE); // after a week it would only throw away what was won since, and it takes room
      return null;
    },
    // One step back: the save from before two saves met. What is here now takes its place, so the step can be taken back, too
    undo = () => {
      const b = before(),
        now = snap();
      if (!b || !aside(now)) return false;
      onPurpose();
      if (lay(b.t)) return true;
      lay(now);
      set(BEFORE, JSON.stringify(b));
      return false;
    },
    beforePack = () => {
      const b = before();
      if (!b) return null;
      const p = {v: V, game: GAME, at: b.at};
      for (const k in KEY) if (b.t[KEY[k]]) p[k] = parse(b.t[KEY[k]]);
      return p;
    };

  /* ---- a save as text: RIFT1.letters.check. The check finds a code that was cut off ---- */
  const B64 = {
    to: u => {
      let s = '';
      for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
      return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    },
    from: t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
  };
  const squeeze = async (u, Way, most_ = Infinity) => {
    const r = new Blob([u]).stream().pipeThrough(new Way('deflate-raw')).getReader(),
      parts = [];
    let n = 0;
    for (;;) {
      const {done, value} = await r.read();
      if (done) break;
      if ((n += value.length) > most_) throw Error('too big');
      parts.push(value);
    }
    const o = new Uint8Array(n);
    n = 0;
    for (const p of parts) (o.set(p, n), (n += p.length));
    return o;
  };
  async function encode(p) {
    const u = new TextEncoder().encode(JSON.stringify(p));
    let head = 'RIFT0',
      body = u;
    if (typeof CompressionStream !== 'undefined')
      try {
        body = await squeeze(u, CompressionStream);
        head = 'RIFT1';
      } catch {}
    const t = B64.to(body);
    return `${head}.${t}.${hash(t).slice(-6)}`;
  }
  // {pack} or {why}: none (no code in there), cut (part of it is missing), newer (made by a newer game), old (this browser can't open it)
  async function decode(t) {
    const m = /(RIFT\d+)\.([\w-]+)(?:\.([a-z0-9]{1,6}))?/.exec(String(t).slice(0, 4e6).replace(/\s+/g, ''));
    if (!m) return {why: 'none'};
    if (!['RIFT0', 'RIFT1'].includes(m[1])) return {why: 'newer'};
    if (hash(m[2]).slice(-6) !== m[3]) return {why: 'cut'};
    if (m[1] === 'RIFT1' && typeof DecompressionStream === 'undefined') return {why: 'old'};
    try {
      let u = B64.from(m[2]);
      if (m[1] === 'RIFT1') u = await squeeze(u, DecompressionStream, 4e6);
      const p = JSON.parse(new TextDecoder().decode(u));
      if (!isBox(p) || !(isBox(p.bag) || isBox(p.stage))) return {why: 'cut'};
      if (p.v > V || num(p.game) > GAME) return {why: 'newer'};
      return {pack: tidy(p)};
    } catch {
      return {why: 'cut'};
    }
  }

  // What is inside, in numbers, for the screen that shows it before anything is replaced
  function about(p) {
    const b = RULES.mend(copy(p?.bag) ?? null),
      s = mendStage(p?.stage);
    return {
      at: num(p?.at),
      stop: RULES.STOPS.filter(x => b.road[x.id]).length,
      stops: RULES.STOPS.length,
      hero: RULES.HEROES[b.hero]?.w || '',
      cards: Object.keys(b.own).filter(isCard).length,
      tickets: b.echo,
      packs: b.pk,
      decks: decksOf(p?.decks).length,
      wave: Math.max(s.best, ...s.mapBest),
      sticks: s.lit.reduce((x, y) => x + y, 0),
      maps: s.mapWins.filter(Boolean).length,
      w: num(p?.rec?.w),
      l: num(p?.rec?.l)
    };
  }
  // Is there anything in this save that would be missed?
  const empty = p => {
    const a = about(p);
    return !a.stop && !a.w && !a.l && !a.decks && !a.wave && !a.tickets && !p?.bag?.opened;
  };

  const box_ = {
    full: false,
    V,
    GAME,
    KEY,
    PASS,
    news,
    text,
    put,
    get,
    set,
    drop,
    works,
    // f(key) is called after every save that was written
    watch(f) {
      watch = f;
    },
    // for the tests: a storage of their own
    use(s) {
      place = s;
      knew = bagText = null;
      news.length = 0;
      held.clear();
    },
    flat,
    hash,
    same,
    born,
    related,
    joinBag,
    joinDecks,
    joinStage,
    join,
    mark,
    without,
    meet,
    tidy,
    openBag,
    otherBag,
    keepBag,
    keepDecks,
    decksOf,
    take,
    give,
    setAside,
    add,
    replace,
    before,
    beforePack,
    undo,
    encode,
    decode,
    about,
    empty
  };
  return box_;
})();
if (typeof module !== 'undefined') module.exports = SaveBox;
