/* Saving a running show. No drawing, runs in Node too. Loaded after sim.js, used by game.js.
   pack(S)          the show as plain data (JSON). Taken between two steps, meant for the moment a wave starts
   Sim.start({from: data})   the same show again
   wage(...)        what a show has earned and has not been paid yet
   Lists below: every field the rules know. The drawing adds its own fields to the same objects (hit flashes, trails), those stay out. */
(root => {
  const list = s => s.trim().split(/\s+/);
  const FIELDS = {
    // the show itself
    S: list(`map t phase wave first goal won endless next full voices hype earned over cleared slow slowBy encore kills dealt id beat gift acts fans seal gcd
      group prop touch saved shoved mob`),
    crew: list(`uid id kind form path train aim x y paid t big lvl n hits combo tk reach wait mute face act orb orbT orbN orbR ot om wide star rush birds pops dealt top
      gone fresh tossed bt dt`),
    foe: list(`lane id kind w d x y hp max v off stun flash face boss size z shield weak timer turn heal born since due burn burnP burnBy ice iceCd cold shock chill curse curseP
      curseBy tick tire shove hush volt toss back mark markT dizzy dizzyCd dance nap haste sp up block bounty fly hide seen guard under dig pop cast ally allyT bumps
      bump fly2 vine loot held from mob pile`),
    // what is in the air or on the ground
    shot: list(
      `kind c A x y vx vy go hit left w d a f fx u T reach max to v t late i e lane dd k pt tick look x0 y0 x1 y1 thorn mini big pays hang ht twice r face from`
    ),
    pool: list(`thorn x y r t T hits d f c A hit tick lane dd k go kind pt look x1`),
    rope: list(`lane c d x y t T tick n`),
    vine: list(`t T c list k`),
    // a demon who is gone, but something in the air was still thrown at them. iceCd: by that ref() knows a demon, also in a show that is saved for the second time
    dead: list(`dead id kind x y d lane v hp max iceCd`)
  };
  function pack(S) {
    const crew = [],
      foes = [],
      dead = [],
      vines = [],
      at = new Map(),
      alive = new Set(S.foes);
    // every fighter, demon and vine is written once, everything else points to it
    const ref = (L, mark, o, how) => {
      if (!at.has(o)) {
        at.set(o, {[mark]: L.length});
        const i = L.length;
        L.push(0);
        L[i] = some(o, how);
      }
      return at.get(o);
    };
    const enc = v => {
      if (v === null || typeof v !== 'object') return typeof v === 'function' || v !== v ? undefined : v;
      if (Array.isArray(v)) return v.map(enc);
      if (v instanceof Set) return {$s: [...v].map(enc)};
      if (v instanceof Map) return {$m: [...v].map(([k, x]) => [enc(k), enc(x)])};
      if (v.uid && Array.isArray(v.t)) return ref(crew, '$c', v, FIELDS.crew);
      if ('iceCd' in v && 'hp' in v) return alive.has(v) && !v.dead ? ref(foes, '$f', v, FIELDS.foe) : ref(dead, '$d', v, FIELDS.dead);
      if (Array.isArray(v.list) && 'k' in v) return ref(vines, '$v', v, FIELDS.vine);
      const o = {};
      for (const k in v) {
        const x = enc(v[k]);
        if (x !== undefined) o[k] = x;
      }
      return o;
    };
    const some = (o, keys) => {
      const r = {};
      for (const k of keys) {
        let v = o[k];
        if (v === undefined) continue;
        // who the ring of a Mira move touched: demons who are gone do not matter
        if (k === 'om') v = new Map([...v].filter(([e]) => alive.has(e) && !e.dead));
        // the numbers of an attack are worked out again from the upgrades, unless the fighter has changed since
        r[k] = k === 'A' && o.c?.A && v === o.c.A ? 1 : enc(v);
      }
      return r;
    };
    for (const c of S.crew) enc(c);
    const n = S.crew.length;
    for (const e of S.foes) enc(e);
    const d = {
      S: some(S, FIELDS.S),
      rng: S.rng(),
      n,
      foes,
      dead,
      vines,
      crew,
      // the ones still on the map, in their order. The others were sold while something of theirs was in the air
      line: S.foes.filter(e => !e.dead).map(e => at.get(e).$f),
      queue: S.queue.map(q => ({...q})),
      born: S.born.map(q => ({...q})),
      shots: S.shots.map(q => some(q, FIELDS.shot)),
      pools: S.pools.map(q => some(q, FIELDS.pool)),
      ropes: S.ropes.map(q => some(q, FIELDS.rope)),
      veins: S.vines.map(v => enc(v).$v),
      moves: Object.fromEntries(Object.entries(S.moves).map(([k, m]) => [k, {...m}])),
      worth: {...S.worth},
      met: {...S.met},
      roster: S.roster.map(r => ({...r})),
      perks: [...S.perks],
      boost: {...S.boost},
      lost: S.later.length // moves that were still going on. They cannot be written down
    };
    return d;
  }
  // Is everybody in the data somebody the rules know? If not, rebuild() takes what is left of it
  const whole = (d, B) => {
    const all = (L, ok) => Array.isArray(L) && L.every(q => q && ok(q));
    return (
      Number.isFinite(d.S?.hype) &&
      Number.isFinite(d.S.voices) &&
      all(d.crew, c => B.price[c.id] && B.attacks[c.kind] && Array.isArray(c.t)) &&
      all(d.foes, e => B.kinds[e.kind]) &&
      all(d.queue, q => B.kinds[q.k]) &&
      all(d.born, q => B.kinds[q.k])
    );
  };
  // puts the data into a show that Sim.start has just made. rules: what only sim.js can do
  function unpack(S, d, rules) {
    const crew = d.crew.map(() => ({})),
      foes = d.foes.map(() => ({})),
      dead = d.dead.map(() => ({})),
      vines = d.vines.map(() => ({}));
    const dec = v => {
      if (v === null || typeof v !== 'object') return v;
      if (Array.isArray(v)) return v.map(dec);
      if ('$c' in v) return crew[v.$c];
      if ('$f' in v) return foes[v.$f];
      if ('$d' in v) return dead[v.$d];
      if ('$v' in v) return vines[v.$v];
      if (v.$s) return new Set(v.$s.map(dec));
      if (v.$m) return new Map(v.$m.map(([a, b]) => [dec(a), dec(b)]));
      const o = {};
      for (const k in v) o[k] = dec(v[k]);
      return o;
    };
    const fill = (o, q) => {
        for (const k in q) o[k] = dec(q[k]);
        return o;
      },
      thing = q => {
        const o = fill({}, q);
        if (q.A === 1) o.A = o.c.A;
        return o;
      };
    crew.forEach((c, i) => {
      fill(c, d.crew[i]);
      rules.tune(c);
    });
    foes.forEach((e, i) => fill(e, d.foes[i]));
    dead.forEach((e, i) => fill(e, d.dead[i]));
    vines.forEach((e, i) => fill(e, d.vines[i]));
    fill(S, d.S);
    Object.assign(S, {
      crew: crew.slice(0, d.n),
      foes: d.line.map(i => foes[i]),
      queue: d.queue.map(q => ({...q})),
      born: d.born.map(q => ({...q})),
      shots: d.shots.map(thing),
      pools: d.pools.map(thing),
      ropes: d.ropes.map(thing),
      vines: d.veins.map(i => vines[i]),
      moves: Object.fromEntries(Object.entries(d.moves).map(([k, m]) => [k, {...m}])),
      worth: {...d.worth},
      met: {...d.met}
    });
    S.boss = S.foes.find(e => e.boss) || null;
    rules.settle(d.rng, Math.max(0, ...crew.map(c => c.uid)));
    // an empty road: the wave waits for the green button. With demons on it the show simply goes on
    if (S.phase === 'wave' && !S.foes.length && !S.queue.length && !S.born.length && !(S.won && !S.endless)) {
      S.phase = 'build';
      S.next = 0;
    }
    return S;
  }
  // The rules have changed since the show was saved: the crew, the money and the wave come along, everything else starts fresh. Somebody who may not stand there any more is paid back in full
  function rebuild(S, d, Sim, rules) {
    const B = Sim.B,
      num = (v, lo, hi, or = lo) => (Number.isFinite(+v) && v !== null ? Math.min(hi, Math.max(lo, +v)) : or),
      s = d.S || {};
    S.cleared = Math.floor(num(s.cleared, 0, 1e4));
    S.wave = S.cleared;
    S.hype = num(s.hype, 0, 1e9);
    S.earned = num(s.earned, 0, 1e9);
    S.voices = Math.floor(num(s.voices, 1, S.full, S.full));
    S.t = num(s.t, 0, 1e6);
    S.gift = num(s.gift, 0, 1e6);
    S.beat = Math.floor(num(s.beat, 0, 1e4));
    S.kills = num(s.kills, 0, 1e9);
    S.dealt = num(s.dealt, 0, 1e15);
    S.fans = num(s.fans, 0, 3);
    S.gcd = num(s.gcd, 0, S.groupCd, S.gcd);
    S.prop = num(s.prop, 0, S.propCd, S.prop);
    S.saved = s.saved ? 1 : undefined;
    S.won = S.cleared >= S.goal;
    S.endless = S.won && !!s.endless;
    for (const k in S.moves) S.moves[k].cd = num(d.moves?.[k]?.cd, 0, B.moves[k].cd, S.moves[k].cd);
    for (const k in d.met || {}) if (B.kinds[k]) S.met[k] = 1;
    let back = 0;
    for (const q of (d.crew || []).slice(0, d.n)) {
      const r = S.roster.find(r => r.id === q.id),
        paid = num(q.paid, 0, 1e9),
        same = S.crew.filter(c => c.id === q.id);
      if (!r || same.length >= B.copies.length || S.crew.length >= B.full || Sim.canPlace(S.map, S.crew, q.x, q.y, r.kind)) {
        back += paid;
        continue;
      }
      const c = rules.make(r, q.x, q.y, paid);
      c.t = [0, 1, 2].map(i => Math.floor(num(q.t?.[i], 0, 5)));
      if (q.form > 3 && r.path && B.finals[r.kind][r.path] && !same.some(o => o.form > 3)) {
        c.form = 4;
        c.path = r.path;
      }
      if (['first', 'last', 'strong', 'close'].includes(q.aim)) c.aim = q.aim;
      c.pops = num(q.pops, 0, 1e9);
      c.big = num(q.big, 0, 99, 8);
      rules.tune(c);
      S.crew.push(c);
    }
    S.hype += back;
    S.back = back; // for the line that tells the player
    rules.settle(d.rng >>> 0, 0);
    return S;
  }
  const hash = s => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return (h >>> 0).toString(36);
  };
  // What a show has earned since it was last paid. Changes nothing.
  // h: the entry of the save, {c: waves cleared, b: last Gwi-Ma beaten, tier, deal: what it has paid}. boss: save.boss, the Gwi-Mas that any show has beaten before.
  // They are compared at every payment and not when the show began, so two waiting shows are never both paid for the same first win.
  // sales: the echo boost, prize: LINK.prize or nothing. Never negative: a wave that is played again after a crash and lost takes nothing away
  function wage(B, map, h, {boss = 0, sales = 1, prize} = {}) {
    const d = h.deal || {},
      n = h.b ? map + h.b / 10 : 0,
      first = (d.first || 0) + Math.max(0, n - boss),
      picks = B.picks(h.c || 0),
      all = !h.c
        ? {}
        : {
            e: Math.round(B.echoes(h.c, map) * B.tiers[h.tier].pay * sales),
            gems: 3 * first + B.gems(n, 10 * map, n),
            packs: first ? 2 * first : prize ? prize(n, n, 10 * map) : 0,
            due: picks + (first ? 1 + first : 0) + (d.scout && picks ? 1 : 0)
          },
      out = {first, boss: n};
    for (const k of ['e', 'gems', 'packs', 'due']) out[k] = Math.max(0, (all[k] || 0) - (d[k] || 0));
    return out;
  }
  const api = {pack, whole, unpack, rebuild, wage, hash, FIELDS};
  if (typeof module !== 'undefined') module.exports = api;
  root.SaveShow = api;
})(typeof window !== 'undefined' ? window : globalThis);
