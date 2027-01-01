// Online saves: keeps the save of this device and the one on the server the same. No drawing (that is saveui.js). Runs in Node too, for the tests.
// How two saves become one is in save.js, the server is in server/, and how to switch it on in docs/ONLINE.md.

/* The one place that switches everything online on and off: the address of the server.
   Empty: the game never talks to a server, and nothing about it is shown. Switched on since Dec 31, 2026 */
const RIFT_SERVER = (() => {
  const server = 'https://game.riftsummoners.workers.dev';
  try {
    // on this computer, while building and testing: only the server from npm run server, never the real one
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return localStorage.getItem('rift-server') || '';
  } catch {}
  return server;
})();

if (typeof window !== 'undefined') {
  window.ONLINE = RIFT_SERVER; // "Play a friend" looks here, so one address switches on both
  // The server doesn't answer. Is it the player's internet? Not if the website itself can still be reached
  window.SITE_UP = async () => {
    if (!/^http/.test(location.protocol)) return false;
    try {
      return (await fetch(location.href.replace(/[?#].*/, ''), {method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(6000)})).ok;
    } catch {
      return false;
    }
  };
}

/* ---- the Backstage Pass: 22 random signs (110 bits) and two more that find typing mistakes ---- */
const BackstagePass = (() => {
  const SIGNS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', // no I, L, O and U, so nobody reads them wrong
    LONG = 24,
    // 1021 is a prime number: one wrong sign, or two that changed places, always give another sum
    sum = t => {
      const n = [...t].reduce((n, c) => (n * 33 + SIGNS.indexOf(c)) % 1021, 7);
      return SIGNS[n >> 5] + SIGNS[n & 31];
    };
  return {
    fresh() {
      const t = [...crypto.getRandomValues(new Uint8Array(LONG - 2))].map(b => SIGNS[b & 31]).join('');
      return t + sum(t);
    },
    show: p => p.replace(/(.{4})(?=.)/g, '$1-'),
    // What somebody typed: {pass}, or {why: 'empty' 'short' 'long' 'sign' (one that no pass has) 'typo', left: how many are missing}
    read(text) {
      const t = String(text || '')
        .toUpperCase()
        .replace(/[\s\-–—_.]/g, '')
        .replace(/O/g, '0')
        .replace(/[IL]/g, '1');
      if (!t) return {why: 'empty'};
      if ([...t].some(c => !SIGNS.includes(c))) return {why: 'sign'};
      if (t.length < LONG) return {why: 'short', left: LONG - t.length};
      if (t.length > LONG) return {why: 'long'};
      return sum(t.slice(0, -2)) === t.slice(-2) ? {pass: t} : {why: 'typo'};
    },
    // What the server gets instead of the pass. Nobody can work out the pass from it
    async key(p) {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('rift summoners backstage pass 1 ' + p));
      return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
    }
  };
})();

/* ---- keeping both the same ----
   S: SaveBox. o.server: the address. o.calm(): may something new come in right now? Not during a match. o.learned(): something new has come in.
   o.say(state): the state has changed. o.up(): can the website be reached?

   What the device remembers, under 'rift-pass' (SaveBox.PASS): {pass, since: when it came to this device, v: the version it knows, base: what SaveBox.mark says about that version, at: when both were the same,
   past: the last writes that are in that version, sent: writes nobody has answered, more: parts of the save this game doesn't know yet,
   look: parts that couldn't be read here any more, so the online save has to be looked at before anything is written, swap: the player took a copy or
   one step back on purpose (both from save.js)}.
   If the line is cut after the server has written something, the next version from there has that write in its past. Then the device knows
   that these changes are its own, and doesn't count them twice. */
function OnlineSave(S, o) {
  const KEY = S.PASS,
    AGE = 'rift-game', // the newest game this browser has seen. A page that was open before an update knows that it is the old one
    calm = o.calm || (() => true),
    fetch_ = o.fetch || ((...a) => fetch(...a)),
    SOON = o.soon ?? 8000, // so long after a change it is written
    GAP = o.gap ?? 40000, // and not more often than this
    PATIENCE = o.patience ?? 15000,
    FIRST = 20000; // letters the server takes from somebody it doesn't know yet (server/saves.js)
  const on = () => !!o.server && !!globalThis.crypto?.subtle,
    known = () => {
      try {
        const s = JSON.parse(S.get(KEY));
        return s?.pass ? s : null;
      } catch {
        return null;
      }
    },
    keep = s => S.set(KEY, JSON.stringify(s));
  /* off, busy, ok, or why it doesn't work: offline, away (the internet works, but the server doesn't answer), waits (something new comes in after the match), full (the free calls are used up for today),
     packed (the server's database is full), crowd (too many new passes today), queue (many new passes from one network right now), big (this save is), slow, broken,
     gone (the online save was deleted), newer (made by a newer game), old (this browser can't open it), cut (it can't be read), room (this browser has no room) */
  let state = known() ? 'busy' : 'off';
  const tell = s => {
    if (s === state) return s;
    state = s;
    o.say?.(s);
    return s;
  };

  // One question to the server. {ok, status, ...what it says}. Never throws
  async function call(what, body, hurry) {
    try {
      const r = await fetch_(`${o.server}/save/${what}`, {
          method: 'POST',
          body: JSON.stringify(body),
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          cache: 'no-store',
          keepalive: !!hurry,
          signal: AbortSignal.timeout(PATIENCE)
        }),
        a = await r.json();
      return {...a, ok: r.ok, status: r.status};
    } catch {
      return {why: !hurry && (await o.up?.()) ? 'away' : 'offline'};
    }
  }
  const trouble = a =>
    a.why === 'none' ? 'gone' : ['full', 'packed', 'crowd', 'queue', 'big', 'slow', 'broken', 'offline', 'away'].includes(a.why) ? a.why : 'broken';

  /* ---- packing and unpacking ---- */
  const KNOWN = new Set([...Object.keys(S.KEY), 'v', 'at', 'game', 'past']),
    rest = p => Object.fromEntries(Object.entries(p).filter(([k]) => !KNOWN.has(k))),
    // this device's save, in the same shape in which it comes back
    mine = s => ({...S.tidy(S.take()), ...s.more}),
    changed = (m, base) => {
      const a = S.mark(m).parts,
        b = base?.parts || {};
      return [...new Set([...Object.keys(a), ...Object.keys(b)])].some(k => (a[k] || '') !== (b[k] || ''));
    };
  async function unpack(a) {
    const {pack, why} = await S.decode(a.data);
    if (!pack) return {why: {newer: 'newer', old: 'old'}[why] || 'cut'};
    const {past, ...p} = pack;
    return {v: a.v, pack: p, past: Array.isArray(past) ? past.filter(x => typeof x === 'string') : []};
  }

  /* ---- one round: read what is new, join it, write what is new here ---- */
  // o_.look: ask the server even if nothing has changed here. o_.now: the player waits for it, so something new may come in
  async function round({look, now, hurry} = {}) {
    let s = known(),
      theirs = null,
      asked = false;
    if (!s) return tell('off');
    if (!on()) return tell('broken');
    if (S.get(AGE) > S.GAME) return tell('newer');
    if (!(S.get(AGE) >= S.GAME)) S.set(AGE, String(S.GAME));
    const key = await BackstagePass.key(s.pass);
    tell('busy');
    for (let turn = 0; turn < 8; turn++) {
      if (theirs) {
        // From here to give() nothing may wait, or the player could change something in between
        const m = mine(known() || s); // reads the saves. If one of them is damaged, what is remembered about it changes
        s = known();
        if (!s) return tell('off');
        const own = [...(s.sent || [])].reverse().find(x => theirs.past.includes(x.id)),
          r = S.meet(m, theirs.pack, own ? own.mark : s.base);
        if (r.here) {
          if (!now && !calm()) return tell('waits');
          if (!S.give(r.pack)) return tell('room');
        }
        s = {
          ...s,
          v: theirs.v,
          base: S.mark(theirs.pack),
          past: theirs.past,
          sent: [],
          more: rest(r.pack),
          look: undefined,
          swap: undefined,
          at: Date.now()
        };
        keep(s);
        if (r.here) o.learned?.();
        theirs = null;
        asked = true;
      }
      const m = mine(s);
      s = known();
      if (!s) return tell('off');
      const same = s.v && !s.look && !changed(m, s.base);
      if (same && (asked || !look)) return tell('ok');
      // Also after a write nobody has answered: first a look whether it got through. So there is never more than one of them to remember.
      // And if something here couldn't be read: then the online save is needed whole, not only the word that it is the same
      if (same || s.look || (s.sent?.length && !asked)) {
        const a = await call('read', {key, v: s.look ? 0 : s.v || 0}, hurry);
        if (a.why === 'none' && !s.v) {
          asked = true; // the first write never got through
          keep({...(known() || s), look: undefined});
          continue;
        }
        if (!a.ok) return tell(trouble(a));
        asked = true;
        if (a.same) {
          if (s.v) keep({...(known() || s), at: Date.now()});
          if (same) return tell('ok');
          continue;
        }
        theirs = await unpack(a);
        if (theirs.why) return tell(theirs.why);
        continue;
      }
      const id = S.hash(Math.random() + '' + Date.now()),
        past = [...(s.past || []), id].slice(-24);
      let out = m,
        data = await S.encode({...out, past});
      if (!s.v && data.length > FIRST && m.decks) {
        // a lot of own decks: the first time without them, and right after that with them
        out = {...m, decks: []};
        data = await S.encode({...out, past});
      }
      const mark = S.mark(out);
      // written down before it is sent: the line may be cut, or the page closed
      s = known(); // packing took a moment
      if (!s) return tell('off');
      if (s.look) continue;
      s = {...s, sent: [...(s.sent || []), {id, mark}].slice(-4)};
      if (!keep(s)) return tell('room');
      const a = await call('write', {key, v: s.v || 0, data}, hurry);
      const k = known();
      if (k?.pass !== s.pass) return tell('off'); // switched off in the meantime
      if (a.ok) {
        s = {...k, v: a.v, base: S.without(mark, k.look), past, sent: [], swap: s.swap ? undefined : k.swap, at: Date.now()};
        if (!keep(s)) return tell('room');
        asked = true;
        wrote = Date.now();
        continue; // the player may have gone on playing
      }
      if (a.status !== 409) return tell(trouble(a));
      theirs = await unpack(a);
      if (theirs.why) return tell(theirs.why);
    }
    return tell('slow'); // others are faster all the time. The next round tries again
  }

  /* ---- when ---- */
  let wrote = 0,
    going = null,
    timer = 0,
    due = 0,
    fails = 0;
  // Never two rounds at the same time, also not in two windows
  function sync(how = {}) {
    if (going) return going.then(() => sync(how));
    clearTimeout(timer);
    due = 0;
    const go = () => round(how).catch(() => tell('broken')),
      locks = globalThis.navigator?.locks;
    going = (locks && !o.alone ? locks.request('rift-online', go) : go()).then(x => {
      going = null;
      fails = ['offline', 'away', 'slow', 'full', 'packed', 'crowd', 'queue', 'big', 'broken', 'room'].includes(x) ? fails + 1 : 0;
      if (x === 'gone') S.set(KEY, '{"gone":1}'); // the player hears about it when there is time (saveui.js)
      if (fails) plan(Math.min(6e5, 15000 * 2 ** fails));
      else if (x === 'waits') plan(3000);
      return x;
    });
    return going;
  }
  function plan(ms) {
    const at = Date.now() + ms;
    if (o.alone || (due && due <= at)) return;
    clearTimeout(timer);
    due = at;
    timer = setTimeout(() => {
      due = 0;
      if (state === 'waits' && !calm()) return plan(3000);
      sync({look: state !== 'ok'});
    }, ms);
  }

  return {
    on,
    known,
    sync,
    get state() {
      return state;
    },
    // the online save was deleted by another device. True only once
    gone() {
      if (S.get(KEY) !== '{"gone":1}') return false;
      S.drop(KEY);
      state = 'off';
      return true;
    },
    // a save has changed: it is written in a moment
    touch(k) {
      if (!on() || !known() || !Object.values(S.KEY).includes(k)) return;
      if (!fails) plan(Math.max(SOON, wrote + GAP - Date.now()));
    },
    // the page goes to the back: what hasn't been written yet goes now
    leave() {
      if (on() && known() && due) sync({hurry: true});
    },
    // the page is in front again, or the internet is back
    back() {
      if (on() && known()) sync({look: true});
    },
    // A new pass, and the save of this device behind it. {pass} once the server really has it, or {why}
    async create() {
      const pass = BackstagePass.fresh();
      keep({pass, since: Date.now(), v: 0, base: null, past: [], sent: []});
      let x = await sync({now: true});
      if (x === 'offline' || x === 'away') x = await sync({now: true}); // it may only have been the answer that got lost
      // once it is there, the rest follows by itself, also if the line was cut right after
      const there = known()?.v;
      if (x === 'ok' || (there && x !== 'big')) return {pass};
      if (there) await call('delete', {key: await BackstagePass.key(pass)});
      S.drop(KEY);
      tell('off');
      return {why: x};
    },
    // What is behind a pass, before anything is changed: {pass, pack}, or {why: none, offline, ...}
    async peek(pass) {
      const a = await call('read', {key: await BackstagePass.key(pass), v: 0});
      if (!a.ok) return {why: a.why === 'none' ? 'none' : trouble(a)};
      const t = await unpack(a);
      return t.why ? t : {pass, pack: t.pack};
    },
    // This device goes on with that pass. Both saves become one
    async use(pass) {
      const was = known();
      keep({pass, since: Date.now(), v: 0, base: null, past: [], sent: []});
      const x = await sync({now: true});
      if (x === 'ok' || known()?.v) return x;
      was ? keep(was) : S.drop(KEY);
      tell(was ? x : 'off');
      return x;
    },
    // Only this device stops. The online save stays where it is
    stop() {
      S.drop(KEY);
      clearTimeout(timer);
      due = 0;
      tell('off');
    },
    // The online save is deleted, for every device. True, or why not
    async erase() {
      const s = known();
      if (!s) return true;
      await going;
      const a = await call('delete', {key: await BackstagePass.key(s.pass)});
      if (!a.ok) return trouble(a);
      this.stop();
      return true;
    }
  };
}
if (typeof module !== 'undefined') module.exports = {OnlineSave, BackstagePass};
