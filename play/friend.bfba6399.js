// Play a friend: the other player sits at another phone. The room (server/room.js) runs the match and sends this page only what this player may see.
// This file holds the screen where you meet, the connection, and how an online match runs on the normal table. How it all fits together: docs/ONLINE-MATCH.md.
// T is the table: game.js hands over its own functions and variables at the end of the file.
// The address of the rooms stands in one place, window.ONLINE. While it is empty, nothing of this is shown.
function friendPlay(T) {
  const {$, esc, store, sheet, opt, closeBtn, play, wait, icon, pic, write} = T,
    HOME = (() => {
      const o = window.ONLINE,
        u = typeof o === 'string' ? o : o?.rooms || o?.url || '';
      return u.replace(/^http/, 'ws').replace(/\/+$/, '');
    })(),
    {WHO, CHEERS, HAND, TIMES} = Referee,
    ABC = 'BCDFGHJKLMNPQRSTVWXZ', // no vowels, so a code never spells a word
    clean = t =>
      String(t || '')
        .toUpperCase()
        .replace(new RegExp(`[^${ABC}]`, 'g'), '')
        .slice(0, 6),
    pretty = c => c.slice(0, 3) + ' ' + c.slice(3),
    newCode = () => [...crypto.getRandomValues(new Uint32Array(6))].map(n => ABC[n % ABC.length]).join(''),
    nap = ms => new Promise(r => setTimeout(r, ms));

  /* ---- who you are, and the seat you have in a room ---- */
  const me = (p => ({who: WHO[p?.who] ? p.who : Math.floor(Math.random() * WHO.length), deck: p?.deck, hush: !!p?.hush}))(store.get('friend', null));
  const keepMe = () => store.set('friend', me);
  // The seat belongs to this window, so two windows on one computer can play each other. A copy is kept in case the phone closes the browser.
  const seat = {
    get: () => {
      try {
        return JSON.parse(sessionStorage.getItem('rift-seat'));
      } catch {
        return null;
      }
    },
    set(v) {
      try {
        v ? sessionStorage.setItem('rift-seat', JSON.stringify(v)) : sessionStorage.removeItem('rift-seat');
      } catch {}
      const o = store.get('seat', null);
      if (v || o?.key === key) store.set('seat', v);
    }
  };
  const remember = () => {
    if (!key) return;
    const {log, sum} = on ? T : seat.get() || {}; // after a reload the table isn't there yet
    seat.set({code, key, game: game || seat.get()?.game, at: Date.now(), log, sum});
  };

  /* ---- the connection. It comes back by itself, and says so when it can't ---- */
  let ws = null,
    code = '',
    key = '',
    first = null, // the first thing to say: make a room, join one, or just look who is in there
    tries = 0,
    heard = 0, // when the room was last heard
    lost = 0, // since when the connection is gone
    timer = 0,
    beat = 0,
    unsure = null, // the last move, until the room has shown that it arrived
    sentAt = 0, // when that was sent
    called = 0; // since when this page waits for a first word of the room
  function connect() {
    clearTimeout(timer);
    drop();
    called ||= Date.now();
    const w = (ws = new WebSocket(`${HOME}/room/${code}`));
    timer = setTimeout(() => w.readyState === 0 && w.close(), 9000);
    w.onopen = () => {
      if (w !== ws) return;
      heard = Date.now();
      const v = Referee.version();
      if (key) tell({t: 'hi', v, key, game, have});
      else tell({...first, v});
    };
    w.onmessage = e => {
      if (w !== ws) return;
      heard = Date.now();
      if (e.data === 'pong') return;
      let m;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      hear(m);
    };
    w.onclose = () => w === ws && gone();
  }
  function drop() {
    const w = ws;
    ws = null;
    if (w && w.readyState < 2) w.close();
  }
  const tell = m => ws?.readyState === 1 && (ws.send(JSON.stringify(m)), true);
  function gone() {
    ws = null;
    lost ||= Date.now();
    tries++;
    if (!key && tries > 2) return fail('net');
    signs();
    clearTimeout(timer);
    timer = setTimeout(connect, [400, 900, 1800, 3500][Math.min(tries - 1, 3)]);
  }
  // Every 15 seconds a sign of life. If nothing comes back the connection is dead, even if the browser hasn't noticed.
  function pulse() {
    // nobody waits longer than this without a word and a way out
    if (way === 'call' && shown() && called && Date.now() - called > 12e3) return fail('net');
    if (ws?.readyState !== 1) return;
    // the line works, but the last move got no answer: once more from the start. The room says what it knows, and the move goes out again
    if (on && !over && unsure && Date.now() - sentAt > 8e3) {
      sentAt = Date.now();
      if (++unsure.tries > 2) unsure = null;
      drop();
      return gone();
    }
    if (Date.now() - beat > 14e3) {
      beat = Date.now();
      ws.send('ping');
      const w = ws,
        t = heard;
      setTimeout(() => w === ws && heard === t && (drop(), gone()), 7000);
      if (key) remember();
    }
    // nothing from the friend for a while: ask whether they are still there
    if (on && !over && up !== 'me' && Date.now() - Math.max(asked, came) > 25e3) {
      asked = Date.now();
      tell({t: 'there'});
    }
  }
  const awake = () => {
    if (document.hidden || !code) return;
    here();
    if (ws?.readyState === 1) {
      beat = 0;
      pulse();
      if (on) tell({t: 'there'});
    } else if (key) {
      tries = 0;
      connect();
    }
  };
  // The match begins when both are looking at it. Whoever is in another app, sending the link, says so after coming back
  const here = () => {
    title();
    if (!document.hidden && room?.st === 'soon' && !room.me.ready) tell({t: 'ready'});
  };
  const TAB = document.title,
    title = () => (document.title = document.hidden && room?.st === 'soon' && !room.me.ready ? 'Your friend is here!' : TAB);
  document.addEventListener('visibilitychange', awake);
  addEventListener('online', awake);
  addEventListener('offline', () => key && ws && (drop(), gone()));
  // The seat is given up on this side: nothing comes back after this.
  function forget() {
    seat.set(null);
    clearTimeout(timer);
    code = key = '';
    first = room = unsure = null;
    lost = tries = called = 0;
    on = false;
    game = laid = 0;
    have = -1;
    queue.length = 0;
    asking = null;
    settle(false);
    drop();
    signs();
    title();
  }
  // Says goodbye to a room this window doesn't sit in, so nobody waits there
  function farewell({code, key}) {
    store.set('seat', null);
    const w = new WebSocket(`${HOME}/room/${code}`);
    w.onopen = () => {
      w.send(JSON.stringify({t: 'hi', v: Referee.version(), key}));
      w.send(JSON.stringify({t: 'bye'}));
      setTimeout(() => w.close(), 1500);
    };
  }

  // Is there a place in this room? Gives back '' or why not, and doesn't touch the room this window sits in.
  function peek(c) {
    return new Promise(ok => {
      const w = new WebSocket(`${HOME}/room/${c}`),
        end = why => {
          clearTimeout(t);
          w.onerror = w.onclose = w.onmessage = null;
          w.close();
          ok(why);
        },
        t = setTimeout(end, 6000, 'net');
      w.onopen = () => w.send(JSON.stringify({t: 'look', v: Referee.version()}));
      w.onmessage = e => {
        const m = JSON.parse(e.data);
        if (m.t === 'look') end('');
        if (m.t === 'no') end(m.why);
      };
      w.onerror = w.onclose = () => end('net');
    });
  }

  // The code leaves the address as soon as it has done its work.
  const linked = () => clean(/#room=([^&]*)/.exec(location.hash)?.[1]),
    relink = c => {
      try {
        history.replaceState(history.state, '', location.href.replace(/#.*/, '') + (c ? '#room=' + c : ''));
      } catch {} // a page that may not touch its address
    },
    unlink = () => /#room=/.test(location.hash) && relink('');

  /* ---- what the room says ---- */
  let room = null, // who is here (about() in server/room.js)
    on = false, // an online match lies on the table
    over = null, // how it ended
    game = 0,
    have = -1, // the running number of the last thing that arrived
    came = 0, // when that was
    asked = 0,
    up = '', // who has to do something: 'me' or 'you'
    bank = 0, // what was left of my time when that arrived
    clock_ = null, // and how it runs (now() in server/room.js), or null while it stands still
    soon = 0; // since when both seats are taken and the match is about to begin
  function hear(m) {
    called = 0;
    if (m.t === 'hello') {
      key = m.key;
      code = m.code;
      lost = tries = 0;
      typed = '';
      unlink();
      remember();
      signs();
    } else if (m.t === 'look') {
      guest = m.who;
      drop(); // until you join, nobody has to keep the line open
      draw();
    } else if (m.t === 'room') {
      const back = $('f-away') && !m.you?.away && !m.you?.left; // only if it said that they are away
      room = m;
      room.at = Date.now();
      if (m.st !== 'soon') soon = 0;
      else if (!soon) {
        soon = Date.now();
        setTimeout(draw, 1300);
      }
      here();
      if (way === 'again' && room.again) toast = m.st === 'soon' ? 'Waiting until you’re both here.' : `Waiting for ${who(room.you)} to say yes.`;
      if (m.st === 'soon' && !on && way !== 'again') {
        way = 'soon';
        if (!shown()) open();
        draw();
      }
      if (m.st === 'wait') {
        way = 'wait';
        if (!shown()) open();
        draw();
      }
      if (back && on) T.call('Your friend is back', '#7de8d2');
      signs();
      if (over) ending();
      else if (!on && way === 'again') draw();
    } else if (m.t === 'go') arrive(m);
    else if (m.t === 'cheer') !me.hush && bubble(1, m.c);
    else if (m.t === 'no') refused(m);
  }
  function refused(m) {
    if (m.why === 'late' || m.why === 'over') {
      if (unsure?.i === m.i) unsure = null; // it crossed with something else, which is on its way here
      return;
    }
    if (m.why === 'move') return void (unsure = null); // the table comes with the next message
    if (m.why === 'taken') return make(); // somebody has this code already
    fail(m.why);
  }
  function arrive(m) {
    if (m.game === game && m.i < have) return;
    const same = m.game === game && m.i === have && !m.parts.length;
    if (unsure && (m.game !== unsure.game || m.i > unsure.i)) unsure = null;
    game = m.game;
    have = m.i;
    came = Date.now();
    up = m.over ? '' : m.time ? 'me' : 'you';
    bank = m.bank || 0;
    clock_ = m.time || null;
    if (same) {
      // nothing new. A move that got lost on the way is sent once more
      if (unsure) say_();
      return;
    }
    if (asking && asking.i < m.i) closeQuestion(); // the time was up
    needs = m.ask?.me ? m.ask.kind : '';
    putAway();
    queue.push(m);
    pump();
  }
  // You are reading a card, and the friend's move needs your answer. The table stands still behind the card, so the card goes away after a moment.
  let needs = ''; // the kind of question that is on its way to the table
  function putAway() {
    const w = T.shut,
      kind = needs;
    if (!kind || !w || asking || $('sheet').querySelector('[data-must], .f-now')) return;
    const e = document.createElement('p');
    e.className = 'f-now';
    e.setAttribute('role', 'alert');
    e.textContent = kind === 'trap' || kind === 'cover' ? 'Your friend attacks!' : 'Your friend needs your answer!';
    $('sheet').prepend(e);
    $('sheet').scrollTop = 0;
    play('turn', 0.6);
    setTimeout(() => T.shut === w && !asking && w(null), 1100);
  }

  /* ---- the match on the table ---- */
  const queue = [];
  let laid = 0; // the number of the match that lies on the table
  let pumping = false,
    asking = null, // the question that is open right now
    waiting = null; // the player's own move that is being played: tells the table when it is done
  const settle = v => {
    const w = waiting;
    waiting = null;
    w?.(v);
  };
  async function pump() {
    if (pumping) return;
    pumping = true;
    try {
      while (queue.length) await take(queue.shift());
    } catch (e) {
      console.error(e);
      // Something went wrong while drawing. The room knows how the table looks.
      queue.length = 0;
      have = -1;
      if (key) connect();
    }
    pumping = false;
  }
  const name = p => T.G?.p[p].n || (room?.you && who(room.you)) || 'Your friend',
    who = s => WHO[s.who][0] + (s.two ? ' 2' : '');
  // Two decks without cards, so that the table knows whose picture and whose stage belong to a player.
  function sides() {
    for (const [k, s] of [
      ['net0', room.me],
      ['net1', room.you]
    ])
      DECKS[k] = {n: who(s), crew: s.home, face: WHO[s.who][1], list: [], rifts: []};
  }
  function lay(m) {
    const v = m.parts[0].v;
    sides();
    v.p.forEach((q, p) => (q.d = 'net' + p));
    const old = seat.get();
    closeAll();
    on = true;
    over = null;
    T.begin(v, m.ph, old?.game === m.game && old.log?.length ? old : null);
    remember();
    signs();
  }
  function closeAll() {
    if (T.shut) T.shut(null);
    if (T.pick) T.pick.done(null);
    $('f-cheers')?.remove();
  }
  function closeQuestion() {
    asking = null;
    closeAll();
  }
  async function take(m) {
    const fresh = m.game !== laid || !on;
    if (m.slow || m.over) closeAll();
    if (fresh) {
      if (m.parts[0]?.k !== 'whole') throw Error('a match without a beginning');
      laid = m.game;
      lay(m);
    }
    const r = T.run,
      gone_ = () => r !== T.run || !on;
    if (m.i === 1 && fresh) await coin();
    if (gone_()) return;
    if (m.slow) T.call(m.slow === 'me' ? 'Your time is up' : 'Their time is up', '#ffd25e');
    const quick = T.quick,
      jump = queue.length > 5; // far behind, because this window was in the background: just the table, without the show
    for (const x of m.parts) {
      x.v.p.forEach((q, p) => (q.d = 'net' + p));
      if (queue.length) T.quick = true; // a little behind: catch up
      try {
        await part(x, m, r, jump);
      } finally {
        T.quick = quick;
      }
      if (gone_()) return;
    }
    if (m.over) return finish(m);
    if (m.parts.some(x => x.k === 'whole')) T.ph = m.ph;
    remember();
    if (m.ask?.me) return void question(m); // the table stays open for whatever comes next
    if (m.ask) {
      T.busy = true;
      afterwards(T.G.cur ? 'Your friend is choosing' : 'Your friend is choosing an answer');
      T.render();
      return;
    }
    T.busy = T.G.cur === 1;
    afterwards('');
    T.render();
    settle(!taken);
    taken = false;
  }
  async function part(x, m, r, jump) {
    const ev = Referee.untold(x),
      last = x === m.parts.at(-1),
      set = () => {
        T.PG = T.G;
        T.G = x.v;
      };
    if (x.k === 'whole' || x.k === 'over' || x.k === 'stop') {
      if (x.k === 'over') {
        closeAll();
        T.sel = null;
        T.ph = 'main1';
        T.fought = false;
        T.note = '';
      }
      set();
      T.busy = true;
      return T.render();
    }
    if (x.k === 'start') {
      T.busy = true;
      T.note = '';
      if (!jump) await T.turnCard(T.G.cur ? 'Your friend’s turn' : 'Your turn', T.G.cur);
      if (r !== T.run) return;
    }
    if (x.m) await announce(x.m, jump);
    if (r !== T.run) return;
    set();
    T.tally(ev);
    if (!jump) {
      const wait_ = last && m.ask;
      try {
        await T.show(ev, r, wait_ ? 'ask' : '', !!wait_ && (!m.ask.me || m.ask.kind === 'trap'));
      } catch (e) {
        console.error(e);
        T.hold = false;
      }
    }
    if (r !== T.run) return;
    T.poker = null;
    if (x.k === 'drop') T.note = '';
    T.render();
  }
  // What the friend did stays readable for a moment, then the line says what you are waiting for
  let told = 0;
  function afterwards(then) {
    const n = T.note,
      left = told - Date.now(),
      r = T.run;
    if (!n || left <= 0 || !T.G.cur) return void (T.note = then);
    setTimeout(() => {
      if (!on || over || r !== T.run || T.note !== n) return;
      T.note = then;
      T.render();
    }, left);
  }
  // What the friend is about to do, before it happens
  async function announce([k, a, b], jump) {
    if (k === 'act') {
      T.note = T.tell({...a, ...(a.id === 'MASK' && {id: 'DUMMY_m'})}); // any guest: the table only says "a masked guest"
      T.say(T.note);
      if (jump) return;
      told = Date.now() + 2600;
      T.render();
      await wait(260);
      return;
    }
    const x = T.find(a),
      t = b == null ? null : T.find(b);
    if (!x) return;
    T.note =
      k === 'gift' ? `${CARDS[x.id].n} gives ${CARDS[t.id].n} ${giftOf(x, t)} ATK` : `${CARDS[x.id].n} attacks ${t ? CARDS[t.id].n : 'you directly'}`;
    T.say(T.note);
    if (jump || k === 'gift') return;
    T.render();
    T.els[a]?.classList.add('sel');
    (t ? T.els[b] : $('p0'))?.classList.add('target');
    await wait(620);
    T.poker = a;
  }
  // The coin decides who starts: both faces are on it.
  async function coin() {
    const mine = T.G.cur === 0,
      f = T.G.p.map(q => q.face);
    play('turn');
    await T.banner(
      `<div class="f-coin${mine ? '' : ' f-you'}"><i>${pic(f[0])}</i><i>${pic(f[1])}</i></div><h2>${esc(name(0))} vs ${esc(name(1))}</h2><p>${mine ? 'You go first. No attacks on turn 1.' : 'Your friend goes first.'}</p>`,
      2600
    );
  }

  /* ---- your own moves ---- */
  let taken = false;
  function send(m) {
    unsure = {t: 'do', game, i: have, m, tries: 0};
    say_(); // without a connection it goes out as soon as there is one again
  }
  const say_ = () => {
    const {tries, ...m} = unsure;
    sentAt = Date.now();
    tell(m);
  };
  // The table wants to play something. True: go on. False: it was taken back, or the match went another way.
  function move(m) {
    T.busy = true;
    taken = false;
    settle(false);
    const w = new Promise(ok => (waiting = ok));
    send(m);
    return w;
  }
  async function endTurn() {
    const r = T.run,
      hand = T.G.p[0].hand.slice(),
      drop_ = [],
      n = hand.length - HAND;
    T.busy = true;
    T.sel = null;
    while (hand.length > HAND) {
      const id = await T.chooseCard(hand, `Hand limit is ${HAND}. Discard ${n - drop_.length}.`, true);
      if (r !== T.run || !on || T.G.cur || !id) return;
      hand.splice(hand.indexOf(id), 1);
      drop_.push(id);
    }
    T.note = '';
    return move(['end', drop_]);
  }
  async function question(m) {
    needs = '';
    const q = (asking = {i: m.i}),
      r = T.run,
      a = m.ask;
    T.busy = true;
    T.render();
    const v = await T.answer(
      {...a, p: 0, info: a.info || {}, cards: a.opts.map(i => (typeof i === 'number' && a.kind !== 'stance' ? T.find(i) : null)).filter(Boolean)},
      a.free
    );
    if (asking !== q || r !== T.run || !on) return;
    asking = null;
    if (v === undefined) {
      taken = true;
      T.log.pop();
      return send(['back']);
    }
    T.note = '';
    send(['ans', v]);
  }

  /* ---- your time, and the notes about the connection ---- */
  // One bank for the whole match. It only runs while you can decide something, faster when nothing happens for long, and every turn brings more (TIMES in referee.js).
  // What is there right now: {bank, left: until the time is up if nothing is done, fast}
  function time() {
    if (!clock_) return {bank, left: 0};
    const {wait, twice, thrice, last} = clock_,
      ms = Date.now() - came - wait,
      on_ = Math.max(0, ms),
      b = bank <= twice ? bank : Math.min((bank + twice) / 2, thrice + (bank + twice - 2 * thrice) / 3);
    return {
      bank: Math.max(0, bank - on_ - Math.max(0, on_ - twice) - Math.max(0, on_ - thrice)),
      left: Math.max(0, Math.max(b, last) - ms),
      fast: on_ > twice
    };
  }
  const mmss = ms => `${Math.floor(ms / 6e4)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
  setInterval(() => {
    if (!HOME) return;
    pulse();
    clock();
    putAway(); // also a card that was opened while the question was on its way
    if (lost || room?.you?.away) signs();
  }, 1000);
  // A thin golden line: your time. Words only when it runs faster, and numbers for the last seconds. It stands above the buttons, and in the window with a question.
  function clock() {
    const t = time(),
      runs = on && !over && up === 'me' && !lost && clock_ && Date.now() - came >= clock_.wait,
      left = runs ? t.left : 0,
      box = $('sheet').hidden ? $('bar') : $('sheet').querySelector('h2')?.parentNode;
    if (left && left < 12e3 && !asking && T.shut && !$('sheet').querySelector('[data-must]')) {
      // reading a card is fine, but not until the time is up
      T.shut(null);
      T.call('Your friend is waiting for you', '#ffd25e');
    }
    let e = $('f-clock');
    if (!left || !box) return e?.remove();
    if (!e || e.parentNode !== box) {
      e?.remove();
      e = document.createElement('div');
      e.id = 'f-clock';
      e.setAttribute('role', 'timer');
      e.innerHTML = '<i></i><b></b>';
      box.id === 'bar' ? box.prepend(e) : box.querySelector('h2').after(e);
    }
    const s = Math.ceil(left / 1000);
    e.firstChild.style.scale = `${Math.min(1, t.bank / clock_.full)} 1`;
    e.lastChild.textContent = s <= 30 ? `${s} second${s > 1 ? 's' : ''} left` : t.fast ? 'Your time runs faster' : '';
  }
  // Over the friend's name while they are away, and over the buttons while you are.
  function signs() {
    if (way === 'wait') draw();
    const away = on && !over && !lost && room?.you?.away ? room.you.away + Date.now() - room.at : 0,
      put = (id, box, html) => {
        let e = $(id);
        if (!html) return e?.remove();
        if (!e) {
          e = document.createElement('div');
          e.id = id;
          e.className = 'f-sign';
          e.setAttribute('role', 'status');
          $(box).after(e);
        }
        write(e, html);
      };
    const can = away && Date.now() - room.at >= room.you.claim, // the room says how long to wait
      left = away ? Math.max(0, room.you.claim - (Date.now() - room.at)) : 0;
    // a reload takes a second or two: that is not worth a word
    put(
      'f-away',
      'p1',
      away > 4000 &&
        `<p><b>Your friend is away.</b> ${can ? 'You can wait, or take the win.' : `You can take the win in ${mmss(left + 999)}`}</p>${can ? '<button type="button" class="btn" data-f="claim">Take the win</button>' : ''}`
    );
    put(
      'f-lost',
      'bar',
      on &&
        !over &&
        lost &&
        Date.now() - lost > 1500 &&
        `<i class="f-spin"></i><p><b>No connection.</b> Coming back to your match.</p>${Date.now() - lost > 2e4 ? '<button type="button" class="btn" data-f="quit">Leave</button>' : ''}`
    );
  }
  $('game').addEventListener('click', e => {
    const f = e.target.closest('[data-f]')?.dataset.f;
    if (!f) return;
    play('tap');
    if (f === 'claim') tell({t: 'claim'});
    if (f === 'quit') leave();
    if (f === 'cheer') cheers();
  });

  /* ---- cheers: ready-made, with a light stick. They can be switched off ---- */
  const STICK =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(24 12 14)"><path d="M8 7.500a4 4 0 0 1 8 0v6H8z"/><path d="M9.300 14.800h5.400l-.5 7.200a1.600 1.600 0 0 1-1.600 1.500h-1.200a1.600 1.600 0 0 1-1.600-1.500z" opacity=".55"/></g><path d="M3.200 9.300l3 1.200-.7 1.700-3-1.200zM6.300 3.300l2.100 2.400-1.400 1.200L4.900 4.500zM20.600 12.200l2.400 1.700-1 1.500-2.500-1.700zM12.700.500l.6 2.600-1.800.4-.6-2.600z"/></svg>';
  function bar(b) {
    if (!T.G || T.G.win >= 0) return;
    const e = document.createElement('button');
    e.className = 'btn f-cheer';
    e.type = 'button';
    e.dataset.f = 'cheer';
    e.setAttribute('aria-label', 'Cheer');
    e.innerHTML = STICK;
    b.prepend(e);
    clock(); // the golden line went with the old buttons
  }
  function cheers() {
    if ($('f-cheers')) return $('f-cheers').remove();
    const e = document.createElement('div');
    e.id = 'f-cheers';
    e.setAttribute('role', 'group');
    e.setAttribute('aria-label', 'Cheers');
    e.innerHTML = CHEERS.map((t, i) => `<button type="button" data-c="${i}">${t}</button>`).join('');
    e.onclick = x => {
      const c = x.target.closest('[data-c]')?.dataset.c;
      if (c == null) return;
      e.remove();
      if (Date.now() - cheered < 2500) return; // the room lets one through every two seconds
      cheered = Date.now();
      tell({t: 'cheer', c: +c});
      bubble(0, +c);
    };
    $('bar').after(e);
  }
  let cheered = 0;
  document.addEventListener('pointerdown', e => $('f-cheers') && !e.target.closest('#f-cheers, .f-cheer') && $('f-cheers').remove());
  function bubble(p, c) {
    if (!on || !Referee.cheer(c)) return;
    $('f-say' + p)?.remove();
    const e = document.createElement('div'),
      r = $('p' + p).getBoundingClientRect();
    e.id = 'f-say' + p;
    e.className = 'f-say';
    e.setAttribute('role', 'status');
    e.innerHTML = STICK + `<span>${CHEERS[c]}</span>`;
    e.style.left = r.left + 14 + 'px';
    if (p) e.style.top = r.bottom - 6 + 'px';
    else e.style.bottom = innerHeight - r.top - 6 + 'px';
    document.body.append(e);
    play('tap', 0.6, 1.4);
    T.cheer(p, 0.4);
    setTimeout(() => e.remove(), 2800);
  }

  /* ---- the menu of an online match, and its end ---- */
  async function menu() {
    if (T.shut || !on || over) return;
    const r = T.run;
    for (;;) {
      const v = await sheet(
        `<h2>Menu</h2><p>Your friend isn’t stopped while this is open. You have <b>${mmss(time().bank)}</b> left, and every turn brings more.</p><div class="opts pause">${opt('', 'Keep playing', '', '', 'go')}${opt('rules', 'How to play')}${opt('log', 'What happened')}${opt('snd', 'Sound and speed')}${opt('hush', me.hush ? 'Show cheers again' : 'Hide cheers', me.hush ? 'You don’t see what your friend calls out.' : 'You won’t see what your friend calls out.')}${opt('give', 'Give up', 'Your friend wins')}</div>`
      );
      if (!v || r !== T.run || over) return;
      if (v === 'rules') await sheet(T.RULES().replace(/<div><h3>(Packs and your collection|Story)<\/h3>.*?<\/div>/gs, '') + closeBtn);
      if (v === 'log') await sheet(T.logView() + closeBtn, T.logEnd);
      if (v === 'snd') await T.settings();
      if (v === 'hush') {
        me.hush = !me.hush;
        keepMe();
      }
      if (
        v === 'give' &&
        (await sheet(
          `<h2>Give up this match?</h2><p>Your friend wins. You can play again right after.</p><div class="opts">${opt('yes', 'Yes, give up')}${opt('', 'Keep playing', '', '', 'go')}</div>`
        )) === 'yes' &&
        r === T.run
      ) {
        tell({t: 'give'});
        return;
      }
      if (r !== T.run || over) return;
    }
  }
  const reason = {
    gave: ['You left the stage early.', n => `${n} gave up.`],
    time: ['Your time ran out twice in a row.', n => `${n} ran out of time.`],
    away: ['You were away for too long.', n => `${n} didn’t come back.`]
  };
  async function finish(m) {
    const w = m.over.win,
      r = T.run;
    over = {w, why: m.over.why, r};
    asking = null;
    settle(false);
    T.busy = true;
    T.note = '';
    signs();
    T.render();
    if (w >= 0) {
      T.lights(w === 1);
      await T.curtain(w === 1);
    }
    if (r !== T.run || !over) return;
    over.open = true;
    ending();
  }
  // The last window. It follows what the friend does: wants to play again, changes their deck, or has left.
  let endAt = '';
  async function ending() {
    if (!over?.open) return;
    const {w, why, r} = over,
      n = room?.you ? who(room.you) : name(1),
      y = room?.you || {},
      left = y.left || y.away > 0,
      state = [room?.again, y.again, left, !!lost, room?.st].join();
    if (T.shut && endAt === state && $('sheet').querySelector('.f-end')) return;
    endAt = state;
    if (T.shut) {
      if (!$('sheet').querySelector('.f-end')) return; // something else is being read. This comes right after it
      T.shut('new');
    }
    const line = y.left
        ? `${n} has left.`
        : y.away > 0
          ? `${n} is away right now.`
          : room?.st === 'soon'
            ? `Waiting for ${n} to come back.`
            : room?.again
              ? `Waiting for ${n} to say yes.`
              : y.again
                ? `${n} wants to play again!`
                : '',
      why_ = reason[why] ? (w ? reason[why][1](n) : reason[why][0]) : false,
      html =
        w < 0
          ? `<h2>No winner this time</h2><p class="f-end">There is a new version of the game, so this match had to stop. Nobody loses.</p><div class="opts" data-must>${opt('load', 'Load the new version', '', '', 'go')}${opt('leave', 'Leave')}</div>`
          : `<h2>${T.TITLE(w)}</h2>${T.sumUp(w, why_)}<p class="f-score f-end"><b>${room.me.won}</b><span>You</span><i>to</i><span>${esc(n)}</span><b>${y.won || 0}</b></p><p class="f-line" role="status">${line}</p><div class="opts" data-must>${y.left ? '' : room?.again ? opt('no', 'Don’t wait') : opt('again', y.again ? 'Yes, play again' : 'Play again', 'Same decks', '', 'go')}${y.left ? '' : opt('deck', 'Change my deck')}${opt('log', 'What happened')}${opt('leave', 'Leave', '', '', y.left ? 'go' : 'sub')}</div>`;
    const v = await sheet(html, null, false);
    if (r !== T.run || !over || v === 'new' || !v) return;
    if (v === 'load') return reload();
    if (v === 'leave') return leave();
    if (v === 'log') {
      await sheet(T.logView() + closeBtn, T.logEnd);
      if (r === T.run && over) ending();
      return;
    }
    if (v === 'deck') {
      way = 'again';
      if (room.again) tell({t: 'again', no: 1});
      away();
      return open();
    }
    tell({t: 'again', no: v === 'no' ? 1 : 0});
    room.again = v !== 'no';
    ending();
  }
  // The table is cleared, but the seat stays.
  function away() {
    on = false;
    over = null;
    T.menu();
  }
  function leave() {
    tell({t: 'bye'});
    forget();
    over = null;
    way = 'pick';
    T.menu();
    T.openFree();
  }
  // New files past the browser's memory, then once more from the start. A link that was opened is still there afterwards
  async function reload() {
    seat.set(null);
    if (typed) relink(typed);
    await Promise.race([
      Promise.all(
        [location.href, ...[...document.querySelectorAll('script[src]')].map(s => s.src)].map(u => fetch(u, {cache: 'reload'}).catch(() => {}))
      ),
      nap(8000)
    ]);
    location.reload();
  }

  /* ---- the place where you meet: the free match screen with a friend on the other side ---- */
  let way = 'pick', // pick: name and deck   call: on the way to the room   wait: my room is open   soon: both seats are taken   again: another deck for a rematch   no: something is wrong
    tab = 'deck',
    guest = null, // who is waiting behind the code
    typed = '', // the code of a friend's room
    trouble = '',
    toast = '';
  const box = $('friend'),
    shown = () => !$('free').hidden && !box.hidden,
    // The crews, your own decks, and the one you take on the road (T.TALE). No deck is left out: what the deck rules allow may play
    decks = () => [...(T.withTale() ? [T.TALE] : []), ...T.deckKeys()],
    deckOk = k => decks().includes(k) && T.full(DECKS[k]),
    nameOf = k => (k === T.TALE ? 'Your story deck' : DECKS[k].n);
  // The deck you picked, as it is right now. One that was deleted or isn't finished any more gives way to the one of the free match
  function deck() {
    if (!deckOk(me.deck)) me.deck = deckOk(T.pref.d) ? T.pref.d : T.deckKeys().find(deckOk);
    const d = DECKS[me.deck];
    return d.own || me.deck === T.TALE ? {list: d.list.slice(), rifts: d.rifts.slice()} : me.deck;
  }
  // The story deck may be short of a few cards. The match fills it up, as in a free match, but never without a word
  const goes = async () => (deck(), me.deck !== T.TALE || T.topUp(open));
  function open() {
    toast = '';
    deck();
    T.screen('free');
    $('setup').hidden = true;
    box.hidden = false;
    draw(true);
  }
  // back to the match against the computer
  function home() {
    box.hidden = true;
    $('setup').hidden = false;
    $('h-friend').hidden = !HOME;
  }
  // The Back button and the browser's own. True: it was for this screen.
  function back() {
    if (!shown()) return false;
    unlink();
    if (way === 'pick') {
      typed = '';
      guest = null;
      forget();
      T.openFree();
    } else if (way === 'wait' || way === 'soon' || way === 'again') askLeave();
    else {
      forget();
      way = 'pick';
      draw(true);
    }
    return true;
  }
  async function askLeave() {
    const w = way === 'wait',
      v = await sheet(
        `<h2>${w ? 'Close your room?' : 'Leave your friend?'}</h2><p>${w ? 'The link stops working. You can open a new room at any time.' : way === 'soon' ? 'The match hasn’t begun yet, so nobody loses.' : 'You won’t play this rematch.'}</p><div class="opts">${opt('', w ? 'Keep waiting' : 'Stay', '', '', 'go')}${opt('yes', w ? 'Close the room' : 'Leave')}</div>`
      );
    if (v !== 'yes' || on) return;
    tell({t: 'bye'});
    forget();
    way = 'pick';
    draw(true);
  }
  function fail(why) {
    const mid = on && !over; // in the middle of a match. Clearing the table ends that
    if (on && why === 'elsewhere') {
      T.menu();
    } else if (on) T.menu();
    const k = key,
      c = code;
    // the seat is still there, only the way to it isn't
    if (why !== 'elsewhere' && !(why === 'net' && k)) forget();
    else {
      on = false;
      clearTimeout(timer);
      drop();
      called = 0;
      key = k;
      code = c;
    }
    over = null;
    trouble = why === 'rest' && mid ? 'stop' : why;
    way = 'no';
    open();
    // Is it really the internet?
    if (why === 'net')
      window.SITE_UP?.().then(up => {
        if (!up || way !== 'no' || trouble !== 'net') return;
        trouble = 'away';
        draw(true);
      });
  }
  const NO = {
    net: ['No connection', 'The room can’t be reached right now. Check your internet and try again.', 'Try again'],
    away: [
      'The rooms don’t answer',
      'Your internet works, but the rooms take a break right now. Try again in a few minutes. Everything else in the game goes on.',
      'Try again'
    ],
    rest: [
      'The rooms are closed for today',
      'So many matches were played that playing a friend takes a break until tomorrow. Everything else in the game goes on.',
      'Back'
    ],
    stop: [
      'Your match has to stop here',
      'So many matches were played today that playing a friend takes a break until tomorrow. Nobody loses this one.',
      'Back'
    ],
    gone: ['This room is closed', 'The code may have a typo, or the match is over. Ask your friend for a new one.', 'Back'],
    full: ['This room is full', 'Two players are already in there. Open a room of your own, or ask for a new code.', 'Back'],
    old: ['There is a new version', 'You and your friend need the same cards. Load the new version, then you can go in.', 'Load it'],
    deck: ['This deck can’t play', 'Pick another deck, or look at this one in the deck builder.', 'Back'],
    elsewhere: ['Open in another window', 'You opened this match somewhere else, so it stopped here.', 'Play it here']
  };
  const tall = (k, face) => {
    DECKS['net' + k] = {n: '', face, crew: face.slice(-1), list: [], rifts: []};
    return T.tall('net' + k);
  };
  const tile = (k, on_, img, t, part = '') =>
    `<button type="button" class="h-tile${part ? ' h-part' : ''}" data-k="${k}" aria-pressed="${on_}"><span>${img}</span>${part ? `<em>${part}</em>` : ''}<span>${esc(t)}</span></button>`;
  function draw(top) {
    if (!shown()) return;
    const you = way === 'again' || way === 'soon' ? room?.you : guest != null ? {who: guest} : null,
      picks = way === 'pick' || way === 'again',
      list = box.querySelector('#f-list'),
      y = list?.scrollTop || 0,
      half = (c, small, n, img) =>
        `<div class="h-half ${c}${c === 'h-me' || you ? ' h-sel' : ''}"><span class="h-pic">${img}</span><span class="h-nm"><small>${small}</small><b>${esc(n)}</b></span></div>`,
      door = typed && way === 'pick';
    const vs =
      half('h-me', 'You', WHO[me.who][0], tall(0, WHO[me.who][1])) +
      half(
        'h-opp',
        'Your friend',
        you ? who(you) : way === 'wait' ? 'On the way' : 'Who is it?',
        you
          ? tall(1, WHO[you.who][1])
          : `<span class="h-q" aria-hidden="true">${way === 'wait' || way === 'call' ? '<i class="f-sticks"><i></i><i></i><i></i></i>' : '?'}</span>`
      ) +
      '<i class="h-seam"></i>';
    if (picks) deck();
    const d = DECKS[me.deck],
      foot = (a, b) => `<div class="h-foot f-foot">${a}${b}</div>`,
      btn = (v, t, go) => `<button type="button" class="btn${go ? ' go' : ''}" data-v="${v}">${t}</button>`;
    let body;
    if (picks)
      body =
        `<div class="h-seg" role="group" aria-label="What to pick"><button type="button" data-tab="deck" aria-pressed="${tab === 'deck'}">Your deck</button><button type="button" data-tab="who" aria-pressed="${tab === 'who'}">Your stage name</button></div>` +
        `<div id="f-list">${
          tab === 'who'
            ? WHO.map(([n, f], i) => tile(i, i === me.who, pic(f), n)).join('')
            : decks()
                .map(k => tile(k, k === me.deck, pic(T.faceOf(k)), nameOf(k), T.full(DECKS[k]) ? '' : `${T.listLen(DECKS[k])} of ${T.SIZE}`))
                .join('')
        }</div>` +
        `<div class="f-plan"><p>${toast || (tab === 'who' ? 'Your friend sees this name and picture.' : me.deck === T.TALE ? 'The deck you take on the road. Nothing here counts for the story.' : d.own ? `Your own deck, ${T.listLen(d)} cards. Your friend doesn’t see what’s in it.` : d.plan)}</p></div>` +
        (way === 'again'
          ? foot(btn('leave', 'Leave'), btn('again', room?.you?.left ? 'Your friend left' : room?.again ? 'One moment' : 'Play again', true))
          : door
            ? foot(btn('code', 'Other code'), btn('join', 'Join', true))
            : foot(btn('code', 'I have a code'), btn('make', 'Open a room', true)));
    else if (way === 'wait')
      body = `<div class="f-room"><h3>Your room is open</h3><p>${link() ? 'Send your friend the link or tell them the code' : 'Tell your friend this code'}. You can leave this page for that and come back.</p><output class="f-code" aria-label="Room code">${pretty(code)}</output><p class="f-toast" role="status">${toast || (lost ? 'No connection. Trying again.' : 'The match starts when you’re both here.')}</p></div>${link() ? foot(btn('copy', 'Copy the code'), btn('share', 'Send the link', true)) : foot('', btn('copy', 'Copy the code', true))}`;
    else if (way === 'soon' && Date.now() - soon > 1200)
      body = `<div class="f-room"><i class="f-sticks"><i></i><i></i><i></i></i><h3>Your friend is on the way back</h3><p>The match starts as soon as you’re both here. Nobody’s time is running yet.</p><p class="f-toast" role="status">${lost ? 'No connection. Trying again.' : ''}</p></div>${foot(btn('leave', 'Leave'), '')}`;
    else if (way === 'call' || way === 'soon')
      body = `<div class="f-room"><i class="f-spin"></i><h3>${key ? 'Back to your match' : 'On the way to the stage'}</h3><p>One moment.</p></div>${foot(btn('stop', 'Cancel'), '')}`;
    else {
      const [t, p, b] = NO[trouble] || NO.net;
      body = `<div class="f-room"><h3>${t}</h3><p>${p}</p></div>${foot(['net', 'away', 'elsewhere', 'old'].includes(trouble) ? btn('stop', 'Back') : '', btn('fix', b, true))}`;
    }
    if (!box.firstChild)
      box.innerHTML = `<div class="h-mh"><button type="button" id="f-back" aria-label="Back">${icon('h-i-back')}</button><h2>Play a friend</h2></div><div class="h-vs"></div><div class="h-pick"></div>`;
    write(box.querySelector('.h-vs'), vs);
    write(box.querySelector('.h-pick'), body);
    const l = box.querySelector('#f-list');
    if (l) {
      l.onscroll = () => {
        l.classList.toggle('h-more', l.scrollTop + l.clientHeight < l.scrollHeight - 8);
        l.classList.toggle('h-less', l.scrollTop > 8);
      };
      if (top) l.querySelector('[aria-pressed=true]')?.scrollIntoView({block: 'nearest'});
      else l.scrollTop = y;
      l.onscroll();
    }
  }
  const link = () => (/^http/.test(location.protocol) ? location.href.replace(/[?#].*$/, '') + '#room=' + code : '');
  box.onclick = async e => {
    e.stopPropagation(); // the match against the computer listens too
    const b = e.target.closest('button');
    if (!b) return;
    play('tap');
    toast = '';
    if (b.id === 'f-back') return back();
    if (b.dataset.tab) {
      tab = b.dataset.tab;
      return draw(true);
    }
    const k = b.dataset.k;
    if (k != null) {
      if (tab === 'who') me.who = +k;
      else if (!T.full(DECKS[k]))
        return T.openBuild(k, () => {
          if (DECKS[k] && T.full(DECKS[k])) {
            me.deck = k; // that is what it was finished for
            keepMe();
          }
          open();
        });
      else me.deck = k;
      keepMe();
      draw();
      return box.querySelector(`[data-k="${k}"]`)?.focus({preventScroll: true});
    }
    const v = b.dataset.v;
    if (v === 'make' && (await goes())) make();
    if (v === 'join' && (await goes())) join();
    if (v === 'code') askCode();
    if (v === 'again') {
      if (room?.you?.left || !(await goes()) || way !== 'again') return;
      tell({t: 'again', who: me.who, deck: deck()});
      b.disabled = true;
      toast = `Waiting for ${who(room.you)} to say yes.`;
      box.querySelector('.f-plan p').textContent = toast;
    }
    if (v === 'leave') askLeave();
    if (v === 'stop') {
      forget();
      way = 'pick';
      draw(true);
    }
    if (v === 'copy' || v === 'share') share(v === 'share');
    if (v === 'fix') {
      const w = trouble;
      if (w === 'old') return reload();
      if (w === 'elsewhere' || (key && (w === 'net' || w === 'away'))) {
        way = 'call';
        have = -1;
        laid = 0;
        connect();
      } else if ((w === 'net' || w === 'away') && lastTry) return lastTry();
      else {
        unlink();
        way = 'pick';
        typed = '';
        guest = null;
      }
      draw(true);
    }
  };
  async function share(all) {
    const t = `Play Rift Summoners with me! My room is ${pretty(code)}.`;
    try {
      if (all && navigator.share && matchMedia('(pointer: coarse)').matches)
        return await navigator.share({title: 'Rift Summoners', text: t, url: link()});
      await navigator.clipboard.writeText(all ? link() : code);
      toast = all ? 'Link copied. Paste it into a message.' : 'Code copied.';
    } catch (e) {
      if (e?.name === 'AbortError') return;
      toast = 'Copying didn’t work here. Tell your friend the six letters.';
    }
    draw();
  }
  async function askCode() {
    let v = '';
    await sheet(
      `<h2>Your friend’s code</h2><p>Six letters. Your friend sees them on their screen.</p><input id="f-in" class="f-in" inputmode="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="9" placeholder="BKT RWX" aria-label="Room code"><p class="f-toast" role="status"></p><div class="opts"><button class="opt go" data-v="ok" disabled>Go in</button>${closeBtn}</div>`,
      () => {
        const i = $('f-in'),
          go = $('sheet').querySelector('[data-v=ok]');
        i.oninput = () => {
          v = clean(i.value);
          const odd = i.value.replace(/\s/g, '').length > v.length && v.length < 6;
          $('sheet').querySelector('.f-toast').textContent = odd ? 'Codes have no A, E, I, O, U or Y, and no numbers.' : '';
          go.disabled = v.length < 6;
        };
        // (nothing may come back from here: false would swallow the key)
        i.onkeydown = e => {
          if (e.key === 'Enter' && v.length === 6) go.click();
        };
        setTimeout(() => i.focus(), 60);
      }
    ).then(x => {
      if (x === 'ok') visit(v);
    });
  }
  // Who is in there? The picture on the other half changes, and then you pick your deck.
  function visit(c) {
    forget();
    typed = c;
    relink(c); // until you are in, a reload leads here again
    guest = null;
    way = 'pick';
    code = c;
    first = {t: 'look'};
    open();
    lastTry = () => visit(c);
    connect();
  }
  let lastTry = null;
  function make() {
    lastTry = make;
    forget();
    code = newCode();
    enter({t: 'hi', make: 1});
  }
  function join() {
    lastTry = join;
    const c = typed;
    forget();
    code = c;
    enter({t: 'hi'});
  }
  function enter(m) {
    first = {...m, who: me.who, deck: deck()};
    way = 'call';
    draw();
    connect();
  }
  // At the start of the page: a link from a friend, or a seat that is still warm.
  function wake() {
    if (!HOME) return;
    home();
    const c = linked(),
      s = seat.get(),
      o = store.get('seat', null),
      warm = x => !!x?.key && Date.now() - x.at < (x.game ? TIMES.lost : TIMES.wait),
      // The phone closed the browser. If another window has the seat, its sign is younger than 20 seconds
      free = warm(o) && Date.now() - o.at > 2e4,
      come = x => {
        ({code, key} = x);
        seat.set(x);
        way = 'call';
        open();
        connect();
      };
    if (warm(s) && (!c || c === s.code)) return come(s);
    const mine = c.length === 6 && warm(o) && c === o.code, // the link of your own room
      back = (h, p, yes, no, small) =>
        sheet(`<h2>${h}</h2><p>${p}</p><div class="opts">${opt('on', yes, '', '', 'go')}${opt('no', no, small)}</div>`).then(v => {
          if (v === 'on') come(o);
          else if (v !== 'no') return;
          else if (mine) visit(c);
          else farewell(o);
        });
    if (mine && !free)
      back('This is your own room', 'It is open in another window.', 'Move it to this window', 'Come in as your friend', 'To play from two windows');
    else if (mine) come(o);
    else if (c.length === 6) visit(c);
    else if (free && o.game) back('Your friend is waiting', 'Your match is still on.', 'Back to the match', 'Let it go', 'Your friend wins');
    else if (free)
      back('Your room is still open', 'Your friend can come in with the code.', 'Back to your room', 'Close the room', 'The link stops working');
  }
  /* A friend's link that is opened while the game runs in this window: the browser only changes the address. Takes the code out of it, so Back never
     leads to it again, and gives back whether there was a new one. */
  function link_() {
    const c = linked();
    if (!/#room=/.test(location.hash) || (c && c === typed && shown())) return false;
    unlink();
    if (HOME && c.length === 6) setTimeout(comes, 0, c);
    return true;
  }
  addEventListener('hashchange', link_);
  let coming = false;
  async function comes(c) {
    if (coming || (key && c === code)) return; // already there
    coming = true;
    try {
      if (on && !over) {
        const v = await T.onTop(
          `<h2>Leave this match?</h2><p>Your friend wins it, and you go to the other room.</p><div class="opts">${opt('', 'Keep playing', '', '', 'go')}${opt('y', 'Yes, leave')}</div>`
        );
        if (!v) return;
      }
      if (on) leave();
      else {
        const v = await T.makeWay();
        if (v === 'stay') return;
        if (v === 'load') {
          relink(c);
          return location.reload();
        }
        if (key) {
          // a room of your own is open. It closes only if there is another one to go to
          const why = await peek(c);
          if (why) {
            await sheet(
              `<h2>${why === 'full' ? 'That room is full' : 'That room is closed'}</h2><p>${why === 'net' ? 'Your friend’s room can’t be reached right now.' : 'Your friend may have closed it to come to you.'} Yours is still open.</p>${closeBtn}`
            );
            return;
          }
          tell({t: 'bye'});
        }
      }
    } finally {
      coming = false;
    }
    visit(c);
  }
  $('h-friend').onclick = e => {
    e.stopPropagation();
    play('tap');
    way = 'pick';
    open();
  };

  window.WITH_FRIEND = () => on; // names.js writes friend instead of rival
  return {
    get on() {
      return on;
    },
    // the last thing of the room that lies on the table, or -1 while something is still being played out (for the tests)
    get still() {
      return pumping || queue.length ? -1 : have;
    },
    says: () => 'Your friend’s turn',
    move,
    endTurn,
    menu,
    bar,
    link: link_,
    home,
    back,
    wake,
    draw, // your decks have changed in another window
    // the table was cleared by something else
    left() {
      if (on) on = false;
      signs();
    }
  };
}
