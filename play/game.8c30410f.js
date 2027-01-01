// Rift Summoners: screen, touch controls, animations and computer turns. The rules live in engine.js.
{
  const $ = i => document.getElementById(i),
    wait = ms => new Promise(r => setTimeout(r, fast ? ms * 0.5 : ms)).then(() => rest());
  let still = null; // while the match is paused: a promise that everything on the table waits for
  let held = null, // the same while a window is open or a card is being read (holdTable, freeTable)
    letGo = null;
  const rest = () => (still || held ? (still || held).then(rest) : null);
  let fast = false, // how the table moves right now
    quick = false; // the match speed the player chose. Heavy moments are slow even then (heavy)
  // Time to recognize a card. A fast match cuts it only a little.
  const read = ms => wait(fast ? Math.min(ms * 2, 1700) : ms);
  const anim = Element.prototype.animate;
  Element.prototype.animate = function (k, o) {
    const a = anim.call(this, k, o);
    if (fast) a.playbackRate = 2;
    return a;
  };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ANI = cardfx({calm, rate: () => (fast ? 2 : 1)}); // one animation for each kind of effect. FX is something else: what the cards do, in engine.js
  const KIND = {ST: 'Striker', GU: 'Guardian', EN: 'Enchanter', UM: 'Umbral', RI: 'Rite', CE: 'Rift card', TK: 'Token'},
    MK = {rite: 'Normal Rite', stage: 'Stage Rite', cont: 'Continuous Rite', equip: 'Equip Rite'},
    kindOf = c => (c.c === 'RI' ? MK[c.kind] : KIND[c.c]);
  // who can do something in battle: attack, or give ATK to somebody who can
  const canFight = u => canAttack(G, u) || (canBoost(G, u) && me().f.some(w => w !== u && canAttack(G, w)));
  const STN = ['Strike', 'Balance', 'Guard'],
    STX = ['Full power, but can’t block', 'Blocks direct attacks, but can’t attack', 'Can’t attack. Blocks, takes half damage and hits back'],
    HOME = {ST: 0, EN: 1, GU: 2};
  const RARE = ['', 'Demo Tape', 'First Spin', 'Double Track', 'Breakout Single', 'Midnight Encore', 'Lost Master'];
  const IMG = id => `art/s/${id}.webp`,
    BIG = id => `art/c/${id}.webp`,
    BACK = 'art/m/back.webp';
  const pic = id => `<img src="art/${id}.jpg" alt="" draggable="false">`,
    small = id => `<img class="sc" data-c="${id}" src="${IMG(id)}" alt="" draggable="false">`,
    ico = s => `<svg class="i" aria-hidden="true"><use href="#s${s}"/></svg>`,
    posIcon = s => `<i class="ps s${s}" aria-hidden="true"></i>`;
  const store = {
    get(k, d) {
      try {
        return JSON.parse(SaveBox.text('stolen-chorus-' + k)) ?? d; // with a spare copy of the big ones: save.js
      } catch {
        return d;
      }
    },
    set: (k, v) => SaveBox.put('stolen-chorus-' + k, JSON.stringify(v)) // false: the browser has no room left, or keeps nothing
  };
  quick = store.get('fast', false);
  const SAVE = 10;
  // A match saved when there were still three shields goes on with two. An open Rift stays open.
  const carry = s => {
    if (!s?.G?.p) return null;
    if (s.v === 8) {
      for (const q of s.G.p) q.nb = q.hp <= LIMITS[0] ? 0 : q.hp <= LIMITS[1] || q.nb < 3 ? 1 : 2;
      s = {...s, v: 9};
    }
    // Rift cards used to be allowed in Balance
    if (Array.isArray(s.G.p)) for (const q of s.G.p) for (const u of q?.f || []) if (u?.hm === 1 && CARDS[u.id]?.c === 'CE') u.hm = u.st = 0;
    return StoryRules.carryTale(s); // a chapter of the old story becomes a stop on the road
  };
  // The match that was left in the middle, or null. A damaged one is thrown away: it would stop the whole game at every start.
  const whole = s => {
      const ids = a => Array.isArray(a) && a.every(i => CARDS[i]),
        units = a => Array.isArray(a) && a.every(u => CARDS[u?.id]);
      return (
        s.G.t > 0 &&
        s.G.p.length === 2 &&
        (s.tale == null || !!StoryRules.stop(s.tale)) &&
        s.G.p.every(
          q => typeof q.n === 'string' && CARDS[q.face] && q.hp > 0 && [q.hand, q.deck, q.grave, q.rifts].every(ids) && [q.f, q.m].every(units)
        )
      );
    },
    waiting = () => {
      const raw = store.get('save', null);
      try {
        const s = carry(raw);
        if (s?.v === SAVE && whole(s)) return s;
        if (s && s.v !== SAVE) return null; // from another version of the game
      } catch {}
      if (raw) store.set('save', null);
      return null;
    };
  let G = null,
    PG = null,
    ph = 'main1',
    busy = false,
    sel = null,
    pick = null,
    lvl = 'easy',
    log = [],
    note = '',
    run = 0,
    net = null, // matches against a friend (friend.js)
    sound = store.get('sound', true);
  const me = () => G.p[0],
    foe = () => G.p[1],
    esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const find = id => {
    for (const q of G.p) for (const u of [...q.f, ...q.m]) if (u.uid === id) return u;
    return null;
  };
  const mine = () => !!G && G.cur === 0 && !busy && G.win < 0;
  /* Masks. What the player may not know never gets as far as the page: a card of the rival nobody has seen goes by the id MASK, in names, pictures,
     classes, labels and in the list of what happened. Ask nameOf() before writing a unit's name. */
  const isMask = u => u.fd && G.p[u.p].f.includes(u), // behind a mask in the unit zone. A hidden Umbral lies in the Rite zone
    secret = u => u.fd && u.p === 1 && !(u.kn && isMask(u)),
    nameOf = u => (secret(u) ? (isMask(u) ? 'a masked guest' : 'a hidden card') : C(u).n),
    offs = () => (mine() && ph !== 'battle' ? actions(G, ph === 'main1').filter(a => a.k === 'flip' && isMask(find(a.uid))) : []); // masks you can take off now

  /* ---- the board: every card is one element that moves, turns and flips ---- */
  // the Rift that tears open and the light sticks of an entrance (moments.js)
  const BM = bigMoments({
    calm,
    wait,
    flash,
    shake,
    bits: bitsFrom,
    skipper,
    play: (...a) => play(...a),
    // where your Rift button is
    door() {
      const e = $('rift');
      if (!e?.offsetWidth) return null;
      const r = e.getBoundingClientRect();
      return {e, x: r.x + r.width / 2, y: r.y + r.height / 2};
    }
  });
  const zone = $('zone'),
    E = {}; // E[uid] = card element
  let pos = [
      [null, null, null],
      [null, null, null]
    ],
    mag = [Array(5).fill(null), Array(5).fill(null)],
    stg = [null, null],
    hold = false; // which card sits in which space
  const L = {};
  function measure() {
    const W = zone.clientWidth,
      H = zone.clientHeight,
      g = H > 430 ? 8 : 5,
      mid = H > 430 ? 46 : 38,
      hm = Math.max(38, Math.min(88, H * 0.125)),
      chip = 18,
      B = (H - 2 * hm - mid - 4 * g) / 2;
    Object.assign(L, {W, H, g, hm, mid, chip, B, Sm: B - chip, y: [H - hm - g - B, hm + g], ym: [H - hm, 0]});
    $('mid').style.cssText = `top:${hm + 2 * g + B}px;height:${mid}px`;
  }
  function spot(p, i, back) {
    if (back) {
      const s = L.hm,
        w = Math.min(s / 1.4 + 14, (L.W - 20) / 7),
        k = p ? 6 - (i + 1) : i + 1;
      return {x: L.W / 2 + (k - 3) * w - s / 2, y: L.ym[p], s};
    }
    const n = pos[p].length,
      gap = L.W > 600 ? 14 : 9,
      cw = (L.W - 24 - (n - 1) * gap) / n,
      s = Math.min(L.Sm, cw),
      st = Math.min(cw, s * 1.3) + gap;
    return {x: L.W / 2 + (i - (n - 1) / 2) * st - s / 2, y: L.y[p] + (p ? 0 : 0) + (L.Sm - s) / 2, s};
  }
  const side = (p, k) => {
    const s = L.hm,
      w = Math.min(s / 1.4 + 14, (L.W - 20) / 7),
      c = k === 'stage' ? 0 : 6;
    return {x: L.W / 2 + ((p ? 6 - c : c) - 3) * w - s / 2, y: L.ym[p], s};
  };
  const put_ = (e, q) => {
    e.style.width = e.style.height = q.s + 'px';
    e.style.transform = `translate(${q.x}px,${q.y}px)`;
    e.style.transformOrigin = `${q.x + q.s / 2}px ${q.y + q.s / 2}px`;
    e.style.setProperty('--s', q.s + 'px');
  };
  function seat(p, uid) {
    const a = pos[p];
    if (a.includes(uid)) return;
    for (const i of [1, 0, 2, 3, 4])
      if (i < a.length && a[i] === null) {
        a[i] = uid;
        return;
      }
    a.push(uid);
  }
  function tidy(p) {
    const a = pos[p],
      n = a.filter(x => x !== null).length,
      wide = L.W > 620 && L.Sm * 5.4 < L.W;
    const want = wide ? 5 : Math.min(ZONES, Math.max(3, n + 1)); // always one free space more than units, so nobody thinks three is the limit
    if (a.length > want) {
      const l = a.filter(x => x !== null);
      while (l.length < want) l.length % 2 ? l.push(null) : l.unshift(null);
      pos[p] = l;
    } else while (a.length < want) a.length % 2 ? a.push(null) : a.unshift(null);
  }
  function layout() {
    measure();
    placeVenue();
    for (const p of [0, 1]) {
      tidy(p);
      pos[p].forEach((u, i) => u !== null && E[u] && put_(E[u], spot(p, i)));
      mag[p].forEach((u, i) => u !== null && E[u] && put_(E[u], spot(p, i, true)));
    }
    let h = '';
    for (const p of [0, 1]) {
      pos[p].forEach((u, i) => {
        const q = spot(p, i);
        h += slot(q, '');
      });
      mag[p].forEach((u, i) => (h += slot(spot(p, i, true), 'mz')));
    }
    $('slots').innerHTML = h;
    for (const p of [0, 1]) {
      put_($('stage' + p), side(p, 'stage'));
      put_($('pile' + p), side(p, 'pile'));
    }
  }
  const slot = (q, c) => `<i class="slot ${c}" style="width:${q.s}px;height:${q.s}px;transform:translate(${q.x}px,${q.y}px);--s:${q.s}px"></i>`;
  function make(d) {
    let e = E[d.uid];
    if (e) return e;
    e = E[d.uid] = document.createElement('button');
    e.className = 'u';
    e.innerHTML =
      '<span class="rot"><span class="flip"><img class="fc" alt="" draggable="false"><i class="bk"></i></span></span><span class="ah"></span><span class="mk"></span>';
    e.onclick = () => tapUnit(d.uid);
    zone.append(e);
    dress(e, d);
    return e;
  }
  // Name tags are narrow: one short word. Cards with two or more people on them have their own (names.js, SHORT).
  const tagName = id => SHORT[id] || SHORT[CARDS[id].who[0]] || CARDS[id].who[0] || CARDS[id].n;
  function dress(e, d) {
    Object.assign((e.d = e.d || {}), d);
    d = e.d;
    const im = e.querySelector('.fc'),
      bk = e.querySelector('.bk'),
      pk = d.fd && d.id !== 'MASK' ? d.id : '', // your own hidden cards, and masks both of you have seen through
      bi = (d.mk ? 'mask ' : '') + pk;
    if (bk.dataset.i !== bi) {
      bk.dataset.i = bi;
      bk.className = d.mk ? 'bk mb' : 'bk';
      bk.innerHTML = (pk ? pic(pk) : '') + (d.mk ? '<i class="msk"></i>' : '');
    }
    if (d.id === 'MASK') {
      if (im.dataset.i) {
        im.removeAttribute('src');
        delete im.dataset.i;
        e.querySelector('.fo')?.remove();
      }
    } else if (im.dataset.i !== d.id) {
      im.src = IMG(skin(d.id, d.p));
      im.dataset.i = d.id;
      e.querySelector('.fo')?.remove();
      if (shiny(d.id, d.p)) im.insertAdjacentHTML('afterend', '<i class="fo"></i>');
    }
    const eq = e.querySelector('.eqc');
    if (d.eq && !eq) {
      const x = document.createElement('img');
      x.className = 'eqc';
      x.src = IMG(d.eq);
      x.alt = '';
      e.querySelector('.rot').prepend(x);
    } else if (!d.eq && eq) eq.remove();
    const pf = e.querySelector('.pf');
    if (!d.pt) pf?.remove();
    else if (pf?.dataset.i !== d.id) {
      pf?.remove();
      e.querySelector('.rot').insertAdjacentHTML('beforeend', `<span class="pf" data-i="${d.id}">${pic(d.id)}</span>`);
    }
    const mk = d.fd || d.ct || d.pt ? '' : (d.neg ? '<i class="mute"></i>' : '') + (d.zz ? '<i class="zz">Z<b>z</b></i>' : '');
    const mq = e.querySelector('.mk');
    if (mq.dataset.k !== mk) {
      mq.dataset.k = mk;
      mq.innerHTML = mk;
    }
    e.querySelector('.ah').innerHTML = d.kn
      ? `<em class="nt${d.p ? '' : ' eye'}">${d.p ? tagName(d.id) : 'Seen'}</em>` // both of you know who this is
      : d.fd || d.ct || d.pt || d.a == null
        ? ''
        : `<b class="${d.a > d.a0 ? 'up' : d.a < d.a0 ? 'down' : ''}">${d.a}</b><b class="${d.h < d.h0 ? 'down' : d.h > d.h0 ? 'up' : ''}">${Math.max(0, d.h)}</b>`;
  }
  const asleep = u => !u.fd && u.st === 2 && (u.nap || 0) >= G.t;
  const facts = u => {
    const id = secret(u) ? 'MASK' : u.id,
      c = CARDS[id];
    return {
      uid: u.uid,
      id,
      p: u.p,
      mk: isMask(u),
      kn: isMask(u) && !!u.kn,
      pt: !!u.pt,
      st: u.st,
      fd: u.fd,
      ct: !!u.ct,
      eq: u.eq,
      a: c.a != null && !u.fd ? atkOf(G, u) : null,
      h: c.a != null && !u.fd ? hpOf(G, u) - u.dmg : null,
      a0: c.a,
      h0: c.h,
      neg: !!u.neg,
      zz: asleep(u)
    };
  };
  const state = (e, x = '') => {
    const d = e.d;
    e.className = `u ${d.mk ? 'mkd' : d.pt ? 'hung' : d.fd ? 'UM' : CARDS[d.id].c} ${(d.fd && !d.mk) || d.ct || d.pt ? 'back s0' : 's' + (d.up ? 0 : d.st)}${d.fd ? ' fd' : ''}${d.fd && !d.p ? ' own' : ''}${d.neg && !d.fd ? ' neg' : ''}${d.zz && !d.fd ? ' nap' : ''} ${x}`;
  };
  function drop(uid) {
    E[uid]?.remove();
    delete E[uid];
    for (const p of [0, 1]) {
      pos[p] = pos[p].map(x => (x === uid ? null : x));
      mag[p] = mag[p].map(x => (x === uid ? null : x));
    }
  }
  function clearBoard() {
    ANI.clear();
    for (const k in E) {
      E[k].remove();
      delete E[k];
    }
    pos = [
      [null, null, null],
      [null, null, null]
    ];
    mag = [Array(5).fill(null), Array(5).fill(null)];
    stg = []; // not null: that would mean "drawn, and empty", and the last match's Stages would stay
    $('fx').innerHTML = '';
  }
  function setStage(p, id) {
    stg[p] = id;
    const e = $('stage' + p);
    e.innerHTML = id ? `<img src="${IMG(skin(id, p))}" alt="" draggable="false">` : '<i>Stage</i>';
    e.setAttribute('aria-label', id ? `${p ? 'Rival’s' : 'Your'} Stage: ${CARDS[id].n}` : 'No Stage');
    const day = DAY[id];
    $('bg' + p).style.backgroundImage = id && day !== house[p] ? `url(art/${id}.jpg)` : 'none'; // at home these three are what the place looks like anyway
    $('bg' + p).classList.toggle('lit', !!day);
  }
  function drawPile(p) {
    const g = G.p[p].grave,
      e = $('pile' + p);
    e.innerHTML = g.length ? `<img src="${IMG(g[g.length - 1])}" alt="" draggable="false"><b>${g.length}</b>` : '<i>Discard</i>';
  }

  // Rite Counters on a card: a golden sign with their number
  function counters(e, k) {
    let y = e.querySelector(':scope > .rc');
    if (!k) return y?.remove();
    if (!y) {
      y = document.createElement('b');
      y.className = 'rc';
      e.append(y);
    }
    if (y.textContent !== '' + k) y.textContent = k;
    return y;
  }
  function who(p, hp, nb = G.p[p].nb) {
    const q = G.p[p];
    hp = hp ?? q.hp;
    const segs = [0, ...LIMITS]
      .map(
        (lo, i) =>
          `<i class="${i ? 'sh' : 'last'}${i > nb ? ' gone' : ''}"><b style="width:${Math.max(0, Math.min(100, ((hp - lo) / ((LIMITS[i] || 400) - lo)) * 100))}%"></b>${i === 2 ? cls('CE') : i ? ico('card') : ''}</i>`
      )
      .join('');
    return `<span class="av">${pic(q.face)}</span><div><div class="nm"><span>${esc(q.n)}</span><span>${p ? `${q.hand.length} in hand, ` : ''}<i class="dk${q.deck.length < 7 ? ' few' : ''}">${p ? '' : ico('card')}${q.deck.length}<b> in deck</b></i></span></div><div class="hp">${segs}</div></div><output aria-label="HP">${hp}</output>`;
  }
  function hintText() {
    if (pick) return pick.text;
    if (G.win >= 0) return '';
    if (G.cur === 1) return note || (net?.on ? net.says() : 'Your rival is thinking.');
    if (note && busy) return note;
    if (dawn) return 'Your turn begins.'; // the cards are still being drawn, so nobody knows yet what can be played
    if (ph === 'battle') {
      if (sel) {
        const x = find(sel);
        if (canBoost(G, x)) return `Choose who gets ${C(x).a} ATK from ${C(x).n}.`;
        return (
          (foe().bd
            ? 'Their HP is safe this turn. Pick a unit'
            : foe().f.some(wall)
              ? 'You can only attack the unit guarding them'
              : blocks(foe())
                ? `Choose what ${C(x).n} attacks`
                : 'Tap your rival’s HP to attack directly, or pick a unit') + '.'
        );
      }
      return me().f.some(u => canAttack(G, u)) ? 'Tap a lit unit to attack.' : 'No attacks left.';
    }
    const a = actions(G, ph === 'main1');
    if (!LES && a.some(x => x.k === 'rift')) return 'You can Rift Summon. Tap Rift.';
    if (a.some(x => ['summon', 'hss', 'set', 'rite'].includes(x.k))) return 'Tap a raised card to play it.';
    if (a.some(x => x.k === 'flip' && isMask(find(x.uid)))) return 'Tap a glowing mask to take it off.';
    if (a.some(x => x.k === 'ig')) return 'A glowing unit has an effect ready.';
    if (a.some(x => x.k === 'gy')) return 'Your discard pile has an effect ready.';
    if (ph === 'main2' && !me().hand.length) return 'Attacks done. End your turn.';
    return ph === 'main1' && G.t > 1 && me().f.some(canHit) ? 'Go to battle when you’re ready.' : 'Nothing left to play. End your turn.';
  }
  let callT = 0,
    callAt = 0,
    dawn = false; // your turn is being set up
  function hint() {
    clearTimeout(callT);
    callT = 0;
    if (G) $('hint').innerHTML = `${hintText()}<small>Turn ${G.t}, ${G.cur ? 'rival’s turn' : ph === 'battle' ? 'your battle' : 'your turn'}</small>`;
  }
  // Where the strip is low, two lines would run under the cards: one line there, in letters that fit.
  function fitCall(h, b) {
    if (b.textContent.length > 24) b.classList.add('ln');
    if (L.mid > 40 || !b.isConnected) return;
    b.classList.add('oneline');
    // In the middle if it fits there, further left if it's long: it stays inside the strip.
    const end = $('mid').clientWidth - 4;
    if (b.offsetWidth > end - 4)
      b.style.fontSize = Math.max(12, Math.floor((parseFloat(getComputedStyle(b).fontSize) * (end - 4)) / b.offsetWidth)) + 'px';
    const w = b.offsetWidth;
    b.style.left = Math.min(($('mid').clientWidth - w) / 2, end - w) - b.offsetLeft + 'px';
  }
  // Big words go in the strip between the two sides, where no card ever sits.
  function call(t, c) {
    const h = $('hint');
    clearTimeout(callT);
    callAt = performance.now();
    h.innerHTML = `<b class="cl" style="color:${c || '#fff'}">${t}</b>`;
    const b = h.firstChild;
    queueMicrotask(() => fitCall(h, b)); // by then names.js has put in the fan names, which are often longer
    if (!calm)
      h.firstChild.animate(
        [
          {opacity: 0, transform: 'scale(.7)'},
          {opacity: 1, transform: 'scale(1.1)', offset: 0.6},
          {opacity: 1, transform: 'none'}
        ],
        {duration: 260, easing: ease}
      );
    callT = setTimeout(hint, 1700);
  }
  function render() {
    if (!G) return;
    if (!$('p1').firstChild) {
      $('p1').innerHTML = who(1);
      $('p0').innerHTML = who(0);
      bar();
      $('hint').innerHTML = '&nbsp;';
    }
    measure();
    const x = sel && find(sel),
      keys = pick?.keys,
      acts = mine() && ph !== 'battle' ? actions(G, ph === 'main1') : [],
      igs = new Set(acts.filter(a => a.k === 'ig' || (a.k === 'flip' && isMask(find(a.uid)))).map(a => a.uid)),
      live_ = new Set();
    if (!hold) {
      for (const p of [0, 1]) {
        const q = G.p[p];
        for (const u of [...q.f, ...q.m]) live_.add(u.uid);
      }
      for (const k in E) if (!live_.has(+k)) drop(+k);
      for (const p of [0, 1]) {
        const q = G.p[p];
        pos[p] = pos[p].map(i => (q.f.some(u => u.uid === i) ? i : null));
        mag[p] = mag[p].map(i => (q.m.some(u => u.uid === i) ? i : null));
        for (const u of q.f) {
          const e = make(facts(u));
          dress(e, {...facts(u), up: false});
          seat(p, u.uid);
        }
        for (const u of q.m) {
          const e = make(facts(u));
          dress(e, {...facts(u), up: false});
          if (!mag[p].includes(u.uid)) {
            const i = [2, 1, 3, 0, 4].find(i => mag[p][i] === null);
            mag[p][i] = u.uid;
          }
        }
        if (stg[p] !== q.stage || !$('stage' + p).firstChild) setStage(p, q.stage);
        drawPile(p);
      }
    }
    layout();
    for (const p of [0, 1])
      for (const u of [...G.p[p].f, ...G.p[p].m]) {
        const e = E[u.uid];
        if (!e) continue;
        const own = p === 0,
          front = G.p[p].f.includes(u);
        const t = keys
            ? keys.has('u' + u.uid)
            : x && front && (own ? u !== x && canBoost(G, x) && canAttack(G, u) : canAttack(G, x) && legalTarget(G, u, x)),
          pv = t && x && !keys && !own ? preview(G, x.uid, u.uid) : null,
          gift = t && x && !keys && own ? giftOf(x, u) : 0,
          ready = own && front && !keys && G.cur === 0 && ph === 'battle' && !busy && canFight(u);
        state(
          e,
          `${u.atkd && G.cur === p && front ? 'spent ' : ''}${ready && !x ? 'ready ' : ''}${sel === u.uid ? 'sel ' : ''}${t ? 'target ' : (keys || x) && sel !== u.uid ? 'dim ' : ''}${igs.has(u.uid) ? 'fxr ' : ''}`
        );
        counters(e, front && !u.fd ? u.rc : 0);
        e.querySelector('.pv')?.remove();
        if (gift) {
          const s = document.createElement('span');
          s.className = 'pv gift';
          s.innerHTML = `<b>+${gift}</b>`;
          e.append(s);
        }
        if (pv) {
          const s = document.createElement('span');
          s.className = 'pv';
          s.innerHTML = pv.unknown
            ? '<b>?</b>'
            : `<b${pv.stop ? ' class="w"' : ''}>${pv.stop ? 'Stopped' : pv.kill ? 'KO' : '−' + pv.dmg}</b>${pv.hangs ? '<i class="hg">Will Hang</i>' : ''}${pv.wins ? '<i>You win</i>' : pv.foe ? `<i>−${pv.foe} HP</i>${pv.shield ? '<i>Breaks a shield</i>' : ''}` : ''}${pv.lost ? '<i>You lose it</i>' : pv.back ? `<i>Takes ${pv.back}</i>` : ''}`;
          e.append(s);
        }
        e.setAttribute(
          'aria-label',
          u.fd
            ? isMask(u)
              ? secret(u)
                ? 'Masked guest, in Guard'
                : `${own ? 'Your ' : ''}${C(u).n}, behind a mask${u.kn && own ? '. Your rival knows' : ''}`
              : own
                ? `Your hidden ${C(u).n}`
                : 'Hidden card'
            : `${C(u).n}, ${u.pt ? 'a painting' : u.ct ? 'Continuous' : `${atkOf(G, u)} attack, ${hpOf(G, u) - u.dmg} HP, ${STN[u.st]}${u.neg ? ', Silenced' : ''}${asleep(u) ? ', asleep' : ''}${u.rc ? `, ${u.rc} Rite Counters` : ''}`}`
        );
      }
    for (const p of [0, 1]) counters($('stage' + p), COLLECT.has(G.p[p].stage) ? G.p[p].sc : 0);
    $('p0').className = 'who';
    $('stage1').classList.toggle('target', !!keys?.has('stage1'));
    $('pile0').classList.toggle(
      'on',
      acts.some(a => a.k === 'gy')
    );
    const direct = sel && !pick && canAttack(G, find(sel)) && legalTarget(G, null, find(sel));
    $('p1').innerHTML = who(1);
    $('p1').className = 'who' + (direct ? ' target' : '');
    $('p1').setAttribute('aria-label', direct ? 'Attack your rival directly' : `Rival, ${foe().hp} HP`);
    const riftOn = acts.some(a => a.k === 'rift');
    $('p0').innerHTML =
      who(0) +
      `<button id="rift" class="${riftOn ? 'on' : riftOpen(G, 0) && me().rifts.length ? '' : 'used'}">Rift<b>${me().rifts.length}</b></button>`;
    $('rift').onclick = () => !pick && !busy && openRift();
    const can = new Set(acts.filter(a => ['summon', 'hss', 'set', 'rite'].includes(a.k)).map(a => a.id)),
      n = me().hand.length,
      H = $('hand'),
      rows = handRows(n, H),
      was = H._ids || [];
    H.innerHTML = me()
      .hand.map(
        (id, i) =>
          `<button class="hc${can.has(id) ? ' can' : ''}" data-h="${id}" aria-label="${CARDS[id].n}, ${kindOf(CARDS[id])}" style="${rows(i)}"><img src="${IMG(skin(id, 0))}" alt="" draggable="false">${shiny(id, 0) ? '<i class="fo"></i>' : ''}</button>`
      )
      .join('');
    const seen = was.slice();
    H.querySelectorAll('button').forEach(b => {
      b.onclick = () => !pick && openHand(b.dataset.h);
      const k = seen.indexOf(b.dataset.h);
      if (k >= 0) seen.splice(k, 1);
      else if (!calm && H._ids)
        b.animate(
          [
            {transform: 'translateY(70px)', opacity: 0},
            {transform: 'none', opacity: 1}
          ],
          {duration: 280, easing: 'cubic-bezier(.2,1.3,.5,1)'}
        );
    });
    H._ids = me().hand.slice();
    if (!callT || pick || (mine() && performance.now() - callAt > 700)) hint();
    bar();
  }
  function drawBar() {
    const b = $('bar'),
      B = (t, f, go, any) => {
        const e = document.createElement('button');
        e.className = 'btn' + (go ? ' go' : '');
        e.textContent = t;
        e.onclick = () => {
          if (shut || (busy && !pick && !any) || performance.now() - barAt < 400) return; // it only just came up: the tap was meant for the button before
          play('tap');
          f();
        };
        e.disabled = !f || (busy && !pick && !any);
        b.append(e);
      };
    b.innerHTML = '';
    if (pick) {
      if (pick.cancel) B(pick.no, () => pick.done(null));
      else B('Choose a lit card', null);
      return;
    }
    if (G.win >= 0) {
      B('Game over', null);
      return;
    }
    if (G.cur) {
      // against a friend it must not sound like hurrying them: it is only about the animations you see
      B(
        net?.on ? (quick ? 'Calm animations' : 'Fast animations') : quick ? 'Play at normal speed' : 'Play faster',
        () => setSpeed(!quick),
        false,
        true
      );
      return;
    }
    // While your cards are still moving the same buttons stay put, switched off.
    if (ph === 'main1') {
      B('End turn', endEarly, red === 'end');
      if (G.t > 1) B('Go to battle', me().f.some(canFight) ? toBattle : null, red === 'battle');
    } else if (ph === 'battle') {
      if (sel) {
        B('Cancel', () => {
          sel = null;
          render();
        });
        if (canAttack(G, find(sel)) && legalTarget(G, null, find(sel))) {
          const v = preview(G, sel, null);
          B(`Attack directly: ${v.wins ? 'you win' : v.foe + (v.shield ? ', breaks a shield' : '')}`, () => doAttack(find(sel), null), true);
        }
      } else B(fought ? 'Stop attacking' : 'Back to my cards', stopBattle, red === 'end');
    } else B('End turn', endEarly, red === 'end');
  }
  let rz;
  addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => G && !hold && render(), 120);
  });

  /* ---- effects ---- */
  const fx = $('fx'),
    rect = e => {
      const r = e.getBoundingClientRect();
      return {x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height};
    },
    inZone = q => {
      const r = zone.getBoundingClientRect();
      return {x: r.left + q.x + q.s / 2, y: r.top + q.y + q.s / 2, w: q.s / 1.4, h: q.s};
    };
  const mid = () => ({x: innerWidth / 2, y: innerHeight * 0.45, w: Math.min(innerWidth * 0.74, (innerHeight * 0.56) / 1.4, 400)}),
    ease = 'cubic-bezier(.2,.8,.3,1)';
  const done = a => a.finished.catch(() => {}).then(() => rest());
  let ghost = null; // the big card in the middle of the screen
  function spawn(id, from, back, p) {
    const g = document.createElement('div');
    g.className = 'gh';
    g.innerHTML = `<span class="flip${back ? ' down' : ''}"><img src="${id === 'MASK' ? BACK : BIG(skin(id, p))}" alt=""><i class="bk"></i></span>`;
    const w = mid().w;
    g.style.width = w + 'px';
    g.w = w;
    fx.append(g);
    g.at = at(g, from);
    g.style.transform = g.at;
    return g;
  }
  const at = (g, r, s = 1, rot = 0) => `translate(${r.x}px,${r.y}px) translate(-50%,-50%) scale(${((r.w / g.w) * s).toFixed(4)}) rotate(${rot}deg)`;
  async function fly(g, r, ms, s = 1, e = ease, rot = 0) {
    const to = at(g, r, s, rot);
    if (!calm) await done(g.animate([{transform: g.at}, {transform: to}], {duration: ms, easing: e}));
    g.style.transform = g.at = to;
  }
  function rings(r, c, n = 1, big = 1) {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i');
      d.className = 'ring';
      d.style.cssText = `left:${r.x}px;top:${r.y}px;border-color:${c}`;
      fx.append(d);
      d.animate(
        [
          {transform: 'translate(-50%,-50%) scale(.2)', opacity: 1},
          {transform: `translate(-50%,-50%) scale(${big})`, opacity: 0}
        ],
        {duration: 520, delay: i * 110, easing: 'ease-out', fill: 'both'}
      ).onfinish = () => d.remove();
    }
  }
  function sparks(r, c, n = 12, far = 90) {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'),
        a = Math.random() * 6.283,
        l = far * (0.4 + Math.random() * 0.8);
      d.className = 'sp';
      d.style.cssText = `left:${r.x}px;top:${r.y}px;background:${c}`;
      fx.append(d);
      d.animate(
        [
          {transform: `rotate(${a}rad) scaleX(1)`, opacity: 1},
          {transform: `rotate(${a}rad) translateX(${l}px) scaleX(.2)`, opacity: 0}
        ],
        {duration: 360 + Math.random() * 260, easing: 'cubic-bezier(.1,.7,.4,1)'}
      ).onfinish = () => d.remove();
    }
  }
  function shards(e, ms = 520) {
    if (!e) return;
    const r = e.getBoundingClientRect(),
      src = e.querySelector('.fc,img')?.src;
    if (calm || !src) return;
    const rot = e.d && !e.d.up && !e.d.fd ? [0, 45, 90][e.d.st] || 0 : 0,
      w = r.height ? Math.min(r.width, r.height) / 1.4 : 60,
      cx = r.left + r.width / 2,
      cy = r.top + r.height / 2;
    for (const [p, dx, dy, t] of [
      ['0 0,60% 0,45% 38%,0 52%', -46, -34, -38],
      ['60% 0,100% 0,100% 44%,45% 38%', 50, -40, 34],
      ['0 52%,45% 38%,52% 70%,30% 100%,0 100%', -52, 44, 28],
      ['45% 38%,100% 44%,100% 100%,30% 100%,52% 70%', 48, 52, -30]
    ]) {
      const d = document.createElement('img');
      d.className = 'shd';
      d.src = src;
      d.style.cssText = `left:${cx}px;top:${cy}px;width:${w}px;clip-path:polygon(${p})`;
      fx.append(d);
      d.animate(
        [
          {transform: `translate(-50%,-50%) rotate(${rot}deg)`, opacity: 1, filter: 'brightness(2.4)'},
          {transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) rotate(${rot + t}deg) scale(.8)`, opacity: 0, filter: 'brightness(.7)'}
        ],
        {duration: ms, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both'}
      ).onfinish = () => d.remove();
    }
  }
  function shake(e, n = 6) {
    if (e && !calm)
      e.animate([{translate: '0 0'}, {translate: `${-n}px 2px`}, {translate: `${n}px -2px`}, {translate: `${-n / 2}px 0`}, {translate: '0 0'}], {
        duration: 260
      });
  }
  function floatAt(e, t, c, size) {
    if (!/^\D{0,12}\d+$/.test(t)) return call(t, c);
    if (!e) return;
    const r = e.x != null && !e.getBoundingClientRect ? e : rect(e),
      f = document.createElement('div');
    f.className = 'fl' + (String(t).length > 5 ? ' tx' : '');
    f.textContent = t;
    if (c) f.style.color = c;
    if (size) {
      size *= Math.max(0.8, Math.min(1, Math.min(innerWidth, innerHeight) / 560)); // smaller cards, smaller numbers
      f.style.fontSize = size + 'px';
      f.style.webkitTextStrokeWidth = size * 0.18 + 'px';
    }
    f.style.left = r.x + 'px';
    f.style.top = (size ? Math.max(size / 2 + 30, r.y) : r.y) + 'px';
    document.body.append(f);
    const w = f.offsetWidth / 2 + 8;
    f.style.left = Math.max(w, Math.min(innerWidth - w, r.x)) + 'px';
    f.animate(
      [
        {opacity: size ? 1 : 0, transform: size ? 'scale(1.8)' : 'scale(.5)'},
        {opacity: 1, transform: size ? 'none' : 'scale(1.15)', offset: size ? 0.09 : 0.2},
        {opacity: 1, transform: 'translateY(-14px)', offset: 0.7},
        {opacity: 0, transform: 'translateY(-34px)'}
      ],
      {duration: 1000}
    ).onfinish = () => f.remove();
    return f;
  }
  /* How heavy an attack feels, by the damage it deals: 0 light, 1 strong, 2 crushing.
     back: how far it leans back, wind and run: ms before it lands, stop: ms everything holds still, kick: how far the struck card is thrown */
  const heft = n => (n >= 120 ? 2 : n >= 60 ? 1 : 0),
    HEFT = [
      {back: 0.12, up: 1.1, lean: 2, wind: 160, run: 120, stop: 40, kick: 0.08, push: 2, num: 32},
      {back: 0.2, up: 1.17, lean: 5, wind: 200, run: 110, stop: 70, kick: 0.17, push: 6, num: 44},
      {back: 0.3, up: 1.27, lean: 8, wind: 260, run: 100, stop: 110, kick: 0.28, push: 12, num: 62}
    ];
  // Heavier is deeper, never louder.
  const thud = (k, v = 1) => {
    if (k < 2) play('hit', (k ? 0.85 : 0.8) * v, k ? 0.8 : 1.05);
    else {
      play('big', 0.52 * v, 0.8);
      play('hit', 0.45 * v, 0.62);
    }
  };
  // The colour of a cut: the attacker's crew. Cards without a crew: their kind (Rift cards are nearly white, so theirs is a deeper violet).
  const inkOf = id => HOUSE[tagOf(id)]?.[0] || (CARDS[id].c === 'CE' ? '#b98aff' : HUE[CARDS[id].c]);
  // A blow from a to b: its direction, how far away b is, and the angle of the cut it leaves.
  const blowOf = (a, b) => {
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
      x = (b.x - a.x) / l,
      y = (b.y - a.y) / l;
    return {x, y, l, cut: Math.atan2(y, x) + 1.05};
  };
  const turned = d => blowOf({x: 0, y: 0}, {x: -d.x, y: -d.y});
  // The table (or a panel) is pushed the way the blow goes and swings back.
  function push(e, d, n) {
    if (e && !calm)
      e.animate(
        [
          {translate: '0 0', easing: 'ease-out'},
          {translate: `${d.x * n}px ${d.y * n}px`, offset: 0.2, easing: 'ease-in-out'},
          {translate: `${d.x * n * -0.35}px ${d.y * n * -0.35}px`, offset: 0.6, easing: 'ease-in-out'},
          {translate: '0 0'}
        ],
        {duration: 300}
      );
  }
  // The camera leans in on the blow.
  function lean(r, k, stop) {
    if (calm) return;
    const b = zone.getBoundingClientRect();
    zone.style.transformOrigin = `${r.x - b.x}px ${r.y - b.y}px`;
    zone.animate([{scale: 1, easing: 'ease-out'}, {scale: 1 + [0.014, 0.028, 0.055][k], offset: 0.25, easing: 'ease-in-out'}, {scale: 1}], {
      duration: 240 + stop + k * 60
    });
  }
  const spin = (d, k) => (d.x < -0.2 ? -1 : 1) * [2, 5, 9][k];
  // The struck card is thrown back and springs home. If it is about to break it stays where it was thrown.
  function knock(e, d, k, breaks) {
    if (calm) return;
    const n = e.offsetWidth * HEFT[k].kick,
      a = spin(d, k),
      far = {translate: `${d.x * n}px ${d.y * n}px`, rotate: a + 'deg'},
      home = {translate: '0 0', rotate: '0deg'};
    e.animate(
      breaks
        ? [{...home, easing: 'cubic-bezier(.1,.8,.3,1)'}, {...far, offset: 0.12}, {...far, offset: 0.95}, home]
        : [
            {...home, easing: 'cubic-bezier(.1,.8,.3,1)'},
            {...far, offset: 0.25, easing: 'ease-in-out'},
            {translate: `${d.x * n * -0.2}px ${d.y * n * -0.2}px`, rotate: a * -0.2 + 'deg', offset: 0.7, easing: 'ease-in-out'},
            home
          ],
      {duration: breaks ? 1500 : [220, 300, 380][k]}
    );
  }
  // The moment of contact: the cut, the sound, and everything holds still. Then the table feels it.
  // kind: the attacker's crew, last: it breaks by this blow, which is worth a longer look
  async function land(r, e, d, k, c, kind, last) {
    const stop = HEFT[k].stop + (last ? 30 + k * 40 : 0);
    ANI.strike(r, d, k, c, stop / 1000, kind);
    thud(k);
    lean(r, k, stop);
    if (e && !calm)
      e.querySelector('.flip').animate(
        [{filter: 'brightness(2.6) saturate(.3)'}, {filter: 'brightness(2) saturate(.6)', offset: 0.4}, {filter: 'none'}],
        {
          duration: stop + 160
        }
      );
    if (!calm) await wait(stop);
    push(zone, d, HEFT[k].push);
  }
  // A unit destroyed in battle falls apart along the cut.
  function cleave(e, {d, k}) {
    const src = e.querySelector('.fc')?.src;
    if (calm || !src) return;
    const r = rect(e),
      st = e.d.up || e.d.fd ? 0 : e.d.st,
      rot = ([0, 45, 90][st] || 0) + spin(d, k),
      h = e.offsetWidth * (st === 1 ? 0.88 : 1),
      w = h / 1.4,
      a = d.cut - (rot * Math.PI) / 180,
      side = p => p[1] * Math.cos(a) - p[0] * Math.sin(a),
      box = [
        [-w / 2, -h / 2],
        [w / 2, -h / 2],
        [w / 2, h / 2],
        [-w / 2, h / 2]
      ],
      far = h * [0.3, 0.42, 0.58][k];
    for (const m of [1, -1]) {
      const half = [];
      box.forEach((p, i) => {
        const q = box[(i + 1) % 4],
          u = side(p) * m,
          v = side(q) * m;
        if (u >= 0) half.push(p);
        if (u * v < 0) half.push([p[0] + ((q[0] - p[0]) * u) / (u - v), p[1] + ((q[1] - p[1]) * u) / (u - v)]);
      });
      const g = document.createElement('img'),
        go = n =>
          `translate(-50%,-50%) translate(${(Math.cos(d.cut) * m * 0.7 - Math.sin(d.cut) * m * 0.6 + d.x * 0.5) * n}px,${(Math.sin(d.cut) * m * 0.7 + Math.cos(d.cut) * m * 0.6 + d.y * 0.5) * n}px) rotate(${rot + (m * 26 * n) / h}deg)`;
      g.className = 'shd';
      g.src = src;
      g.style.cssText = `left:${r.x}px;top:${r.y}px;width:${w}px;clip-path:polygon(${half.map(p => `${(p[0] + w / 2).toFixed(1)}px ${(p[1] + h / 2).toFixed(1)}px`).join()})`;
      fx.append(g);
      g.animate(
        [
          {transform: go(0), opacity: 1, filter: 'brightness(2.2)', easing: 'cubic-bezier(.1,.7,.3,1)'},
          {transform: go(far * 0.75), opacity: 1, filter: 'brightness(1.1)', offset: 0.45},
          {transform: go(far), opacity: 0, filter: 'brightness(.5)'}
        ],
        {duration: 560, fill: 'both'}
      ).onfinish = () => g.remove();
    }
  }
  // The HP that was just lost: it flashes white in the bar, then drains away.
  function drain(P, was, now) {
    if (calm) return;
    P.querySelectorAll('.hp i').forEach((s, i) => {
      const lo = i ? LIMITS[i - 1] : 0,
        part = n => Math.max(0, Math.min(100, ((n - lo) / ((LIMITS[i] || 400) - lo)) * 100)),
        a = part(now),
        b = part(was);
      if (b <= a) return;
      const l = document.createElement('u');
      l.className = 'lost';
      l.style.left = a + '%';
      l.style.width = b - a + '%';
      s.append(l);
      s.animate([{opacity: 1}, {opacity: 1, offset: 0.8}, {opacity: getComputedStyle(s).opacity}], {duration: 560});
      l.animate(
        [
          {transform: 'scaleX(1)', background: '#fff'},
          {transform: 'scaleX(1)', background: '#fff', offset: 0.35, easing: 'ease-in'},
          {transform: 'scaleX(0)', background: '#ff8f7a'}
        ],
        {duration: 520, fill: 'both'}
      ).onfinish = () => l.remove();
    });
  }
  const HUE = {ST: '#ff5a5a', GU: '#ffcf3f', EN: '#ff6fb5', UM: '#3fdbe8', RI: '#4fe0b0', CE: '#e9d2ff', TK: '#b99bff'};
  const title = (t, s = '') => {
    const d = $('ttl');
    d.innerHTML = t ? `<h2>${t}</h2>${s ? `<p>${s}</p>` : ''}` : '';
    if (t && !calm)
      d.animate(
        [
          {opacity: 0, transform: 'translate(-50%,14px) scale(.94)'},
          {opacity: 1, transform: 'translate(-50%,0) scale(1)'}
        ],
        {duration: 220, easing: ease}
      );
  };
  const dim = on => $('shade').classList.toggle('on', on);
  // A card comes to the middle of the screen, full size, and turns face-up if it was hidden.
  async function reveal(id, from, o = {}) {
    const c = HUE[CARDS[id].c];
    ghost?.remove();
    const g = (ghost = spawn(id, from, o.back, o.p));
    dim(true);
    title(o.t || '', o.s);
    const m = mid();
    await Promise.all([
      fly(g, m, o.ms || 380),
      (async () => {
        if (o.back) {
          await wait(120);
          g.querySelector('.flip').classList.remove('down');
          play('flip');
        }
      })()
    ]);
    if (calm) g.querySelector('.flip').classList.remove('down');
    rings(m, c, o.n || 2, 1);
    sparks(m, c, o.sp || 16, 170);
    if (!calm) g.animate([{filter: 'brightness(2.2)'}, {filter: 'brightness(1)'}], {duration: 380});
    await read(o.hold || 750);
    title('');
    return g;
  }
  async function burn(to) {
    const g = ghost;
    ghost = null;
    dim(false);
    title('');
    if (!g) return;
    if (to) await fly(g, to, 260, 0.5, 'ease-in');
    else if (!calm) {
      sparks(g.at ? mid() : mid(), '#fff', 14, 150);
      await done(
        g.animate(
          [
            {opacity: 1, filter: 'brightness(1)'},
            {opacity: 0, filter: 'brightness(3)', transform: g.at + ' scale(1.12)'}
          ],
          {duration: 240}
        )
      );
    }
    g.remove();
  }
  const barOf = p => rect($('p' + p)),
    handSpot = (p, id) => {
      if (p) return {...barOf(1), w: 46};
      const b = id && [...$('hand').children].find(x => x.dataset.h === id);
      if (b) {
        const r = rect(b);
        b.style.visibility = 'hidden';
        return r;
      }
      const r = rect($('hand'));
      return {...r, w: 60};
    },
    pileSpot = p => {
      const r = rect($('pile' + p));
      return {...r, w: r.h / 1.4};
    };
  const cameFrom = (p, id) => {
    const q = PG?.p[p];
    return !q || q.hand.includes(id) ? handSpot(p, id) : q.grave.includes(id) ? pileSpot(p) : {...barOf(p), w: 46};
  };
  // Summoning: the card lands standing up, then turns into its position and locks.
  async function summon(e, from, o = {}) {
    const d = e.d,
      c = HUE[CARDS[d.id].c];
    d.up = true;
    state(e);
    e.style.opacity = 0;
    layout();
    void e.offsetWidth;
    e.style.transition = '';
    const i = pos[d.p].indexOf(d.uid),
      q = inZone(spot(d.p, i));
    const deck = o.from === 'deck' && !ghost,
      pile = (o.from === 'grave' || o.from === 'theirs') && !ghost,
      g = ghost || spawn(d.id, from, deck, d.p);
    ghost = null;
    if (o.big && !calm) return crash(e, g, q, o.big);
    dim(false);
    title('');
    if (pile) {
      play('fxraise');
      ANI.raise(boxOf(from));
      if (!calm) {
        g.animate(
          [
            {opacity: 0, filter: 'brightness(3)'},
            {opacity: 1, filter: 'none'}
          ],
          {duration: 320}
        );
        await fly(g, {...from, y: from.y - 56, w: from.w * 1.35}, 320);
      }
    } else if (deck) {
      play('fxcall');
      ANI.call(from);
      setTimeout(() => g.querySelector('.flip').classList.remove('down'), calm ? 0 : fast ? 75 : 150);
    }
    if (!calm) {
      if (o.quick) await fly(g, q, 260);
      else {
        await fly(g, {...q, y: q.y - 26}, o.ms || 360, 1.75);
        await fly(g, q, 150, 1, 'cubic-bezier(.7,0,1,.6)');
      }
    }
    e.style.opacity = '';
    g.remove();
    if (o.quick) {
      play('fxpop');
      ANI.pop(boxOf(q));
    } else play('slam');
    rings(q, c, 1, 0.6);
    sparks(q, c, 12, 90);
    shake(e, 3);
    await wait(calm ? 0 : o.quick ? 60 : 190);
    d.up = false;
    state(e);
    if (d.st && !calm) await wait(210);
    lock(e);
    await wait(calm ? 0 : o.quick ? 80 : 200);
  }
  function lock(e) {
    if (CARDS[e.d.id].c !== 'TK') play('lock');
    if (calm) return;
    const f = e.querySelector('.flip');
    f.animate([{filter: 'brightness(1)'}, {filter: 'brightness(1.9)'}, {filter: 'brightness(1)'}], {duration: 320});
    const r = e.querySelector('.rot'),
      k = document.createElement('i');
    k.className = 'lk';
    r.append(k);
    k.animate(
      [
        {opacity: 0, inset: '-16%'},
        {opacity: 1, inset: '-3%', offset: 0.45},
        {opacity: 0, inset: '-3%'}
      ],
      {duration: 440}
    ).onfinish = () => k.remove();
  }
  async function turnTo(e, st) {
    if (!e) return;
    e.d.st = st;
    e.d.up = false;
    state(e);
    if (!calm) await wait(230);
    lock(e);
    await wait(calm ? 0 : 140);
  }
  const CRACK = 'M50 -6L44 14L56 27L42 42L58 55L45 70L55 84L49 106';
  /* A Rift Summon: the units given up turn into light, the lights close into a ring, the ring folds into a crack,
     and the card bursts out of it. summon() then slams it into its place. A tap skips all of it.
     Crew bosses do the lights and then their own entrance. */
  const riftPal = (id, p) => STAR[id]?.pal || HOUSE[id.includes('_') ? id.slice(-1) : house[p]];
  const riftH = m => Math.max(innerHeight * 1.02, m.w * 2.2);
  // half the width of the crack at each height, on the right and on the left
  const RIP = [
    [0, 0, 0],
    [9, 9, 5],
    [14, 6, 12],
    [23, 22, 10],
    [29, 17, 27],
    [40, 42, 22],
    [46, 35, 45],
    [54, 49, 37],
    [61, 32, 47],
    [70, 37, 21],
    [77, 14, 26],
    [86, 18, 7],
    [92, 5, 10],
    [100, 0, 0]
  ];
  function rip(m, [c, c2], p) {
    const k = document.createElement('div'),
      edge = z => [
        ...RIP.map(([y, r]) => `${50 + Math.max(0, r - z)},${y}`),
        ...RIP.slice()
          .reverse()
          .map(([y, , l]) => `${50 - Math.max(0, l - z)},${y}`)
      ];
    k.className = 'crk';
    k.style.cssText = `left:${m.x}px;top:${m.y}px;width:${m.w * 1.75}px;height:${riftH(m)}px`;
    k.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${[
      [-1.5, '#0b0822'],
      [0, c2],
      [2.2, c],
      [5.5, '#fff'],
      [7.5, '#1c0d42']
    ]
      .map(([z, f]) => `<polygon points="${edge(z).join(' ')}" fill="${f}"/>`)
      .join('')}</svg><i style="background-image:url(${BM.WORLD[p ? 1 : 0].img});clip-path:polygon(${edge(7.5)
      .map(q => q.replace(',', '% ') + '%')
      .join(',')})"></i>`;
    fx.append(k);
    return k;
  }
  // Watches for a tap anywhere but the buttons.
  function skipper() {
    let go;
    const s = {on: false, tap: new Promise(z => (go = z))},
      f = x => {
        if (x.target.closest?.('#bar,#coach,#top')) return;
        s.on = true;
        go();
      };
    addEventListener('pointerdown', f, true);
    s.nap = ms => Promise.race([wait(ms), s.tap]);
    s.end = () => removeEventListener('pointerdown', f, true);
    return s;
  }
  async function riftShow(e) {
    const r = run,
      boss = !!STAR[e.id] && stars && !fast,
      pal = riftPal(e.id, e.p),
      m = mid(),
      out = {pal, boss, skip: false, k: null},
      ms = (e.mats || []).map(i => E[i]).filter(Boolean),
      from = ms.map(x => boxOf(rect(x)));
    const vanish = () =>
      ms.forEach(x => {
        x.style.opacity = 0;
        x.gone = true;
      });
    const card = () => {
      const g = (ghost = spawn(e.id, m, false, e.p));
      g.classList.add('prl');
      g.style.setProperty('--c', pal[0]);
      return g;
    };
    const im = new Image();
    im.src = boss ? `art/star/${big(e.id, e.p)}.webp` : BIG(skin(e.id, e.p));
    const ready = Promise.race([im.decode().catch(() => {}), wait(1500)]);
    dim(true);
    if (!boss) title(e.p ? 'Your rival Rift Summons' : 'Rift Summon');
    if (calm) {
      vanish();
      if (boss && (await entrance(e.id, e.p))) return (r === run && card(), out);
      play('rift', 0.7);
      cheer(e.p, 0.8, 'cheer');
      card();
      await wait(480);
      return out;
    }
    const sk = skipper();
    try {
      play('fxup', 0.55, 0.8);
      play('rift', boss ? 0.4 : 0.8);
      ms.forEach(x => {
        x.style.zIndex = 30;
        x.animate(
          [
            {translate: '0 0', scale: 1, opacity: 1, filter: 'brightness(1)', easing: 'cubic-bezier(.2,.8,.4,1)'},
            {translate: '0 -12%', scale: 1.1, opacity: 1, filter: 'brightness(4)', offset: 0.55, easing: 'ease-in'},
            {translate: '0 -22%', scale: 0.15, opacity: 0, filter: 'brightness(6)'}
          ],
          {duration: 270, fill: 'forwards'}
        );
      });
      await Promise.race([Promise.all([ANI.rift(from, {...m, h: m.w * 1.4, slit: riftH(m) / 2}, pal, e.p), ready]), sk.tap]);
      vanish();
      if (r !== run) return out;
      if (!sk.on && boss) {
        flash(pal[0], 0.5, 300);
        if (await entrance(e.id, e.p)) {
          if (r !== run) return out;
          card();
          await sk.nap(300);
          return out;
        }
        if (r !== run) return out;
        out.boss = false;
      }
      const g = card();
      if (sk.on) {
        ANI.clear();
        out.skip = true;
        out.boss = false;
        return out;
      }
      const k = (out.k = rip(m, pal, e.p));
      fx.append(g);
      k.animate(
        [
          {transform: 'translate(-50%,-50%) scale(.05,1)', easing: 'cubic-bezier(.1,.8,.3,1)'},
          {transform: 'translate(-50%,-50%) scale(1.12,1.04)', offset: 0.3, easing: 'ease-out'},
          {transform: 'translate(-50%,-50%) scale(1)'}
        ],
        {duration: 420, fill: 'both'}
      );
      g.querySelector('.flip').animate(
        [
          {scale: 0.3, rotate: '-9deg', filter: 'brightness(6)', easing: 'cubic-bezier(.1,.7,.3,1)'},
          {scale: 1.14, rotate: '2deg', filter: 'brightness(1.7)', offset: 0.5, easing: 'ease-in-out'},
          {scale: 1, rotate: '0deg', filter: 'brightness(1)'}
        ],
        {duration: 300}
      );
      shake($('board'), 7);
      await sk.nap(370);
      out.skip = sk.on;
      return out;
    } finally {
      sk.end();
    }
  }
  // The crack snaps shut behind the card.
  function mend(k) {
    k?.animate([{transform: 'translate(-50%,-50%) scale(1)'}, {transform: 'translate(-50%,-50%) scale(0,1.06)'}], {
      duration: 170,
      easing: 'cubic-bezier(.5,0,.9,.6)',
      fill: 'both'
    }).finished.then(
      () => k.remove(),
      () => k.remove()
    );
  }
  // The card from the Rift hits the table: everything holds still, the table gives way and its neighbours are knocked aside.
  async function crash(e, g, q, R) {
    const m = mid(),
      d = blowOf(m, q);
    title('');
    mend(R.k);
    if (!R.skip) await fly(g, {x: m.x - d.x * 16, y: m.y - d.y * 16, w: m.w * 1.09}, 110, 1, 'cubic-bezier(.3,0,.4,1)', -3);
    await fly(g, q, 150, 1, 'cubic-bezier(.6,0,1,.55)');
    // card and lights are there at once, with the blow
    for (const x of [e, $('shade')]) x.style.transition = 'none';
    dim(false);
    e.style.opacity = '';
    void e.offsetWidth;
    for (const x of [e, $('shade')]) x.style.transition = '';
    g.remove();
    ANI.slam(boxOf(q), R.pal);
    thud(2, 0.9);
    if (!R.boss) cheer(e.d.p, 0.8, 'cheer');
    e.querySelector('.flip').animate(
      [
        {scale: 1.1, filter: 'brightness(2.6) saturate(.3)'},
        {scale: 0.95, filter: 'brightness(1.6)', offset: 0.45},
        {scale: 1, filter: 'none'}
      ],
      {duration: 260}
    );
    await wait(70);
    push(zone, d, 11);
    for (const u of pos.flat()) {
      const x = u !== null && u !== e.d.uid && E[u];
      if (!x) continue;
      const w = rect(x),
        b = blowOf(q, w),
        n = Math.max(3, 15 * (1 - b.l / (q.h * 4)));
      x.animate(
        [
          {translate: '0 0', easing: 'cubic-bezier(.1,.8,.3,1)'},
          {translate: `${b.x * n}px ${b.y * n}px`, offset: 0.3, easing: 'ease-in-out'},
          {translate: '0 0'}
        ],
        {duration: 280}
      );
    }
    e.d.up = false;
    state(e);
    if (e.d.st) await wait(200);
    lock(e);
    await wait(120);
  }
  async function banner(html, ms) {
    const b = $('ban');
    b.innerHTML = html;
    b.hidden = false;
    if (!calm) b.animate([{opacity: 0}, {opacity: 1}], {duration: 160});
    await wait(ms);
    b.hidden = true;
  }
  // A small card pops up, then goes where it belongs: your hand or a discard pile.
  async function peek(p, id, to, t, c) {
    const g = spawn(id, {...barOf(p), w: 40}, false, p);
    g.insertAdjacentHTML('beforeend', `<b class="tag" style="color:${c}">${t}</b>`);
    const m = {x: innerWidth / 2, y: p ? innerHeight * 0.3 : innerHeight * 0.58, w: Math.min(150, innerWidth * 0.36)};
    await fly(g, m, 260);
    await read(p ? 620 : 480);
    await fly(g, to, 260, 0.6, 'ease-in');
    g.remove();
  }

  const say = t => {
      noted(`Turn ${G.t}: ${t}`);
      if (log.length > 240) log.shift();
    },
    col = {good: '#8de8cf', gold: '#ffd25e', bad: '#ffb3a6'},
    whoN = (p, t, s) => `${p ? 'Rival' : 'You'} ${p ? s : t}`;
  const enterMag = (p, uid) => {
    const i = [2, 1, 3, 0, 4].find(i => mag[p][i] === null);
    if (i != null) mag[p][i] = uid;
  };
  /* ---- playing out what happened, one event at a time ----
   Every kind of effect has one animation (cardfx.js) and one sound (snd/cardfx.mp3), whichever card does it. */
  const FXC = {
    burn: '#ff9a3e',
    hit: '#dcb0ff',
    doom: '#ff7f93',
    silence: '#c3b0ff',
    sleep: '#b4c6ff',
    draw: '#7de8d2',
    find: '#ffd25e',
    toss: '#ffb3a6',
    up: '#ffd25e',
    gust: '#7de8d2',
    steal: '#ff9fd2',
    stop: '#9fe0ff',
    raise: '#8df0b4',
    mend: '#ffe08a',
    deck: '#7de8f2',
    gone: '#ffe9a8',
    chain: '#ffd98a',
    mask: '#ffd27a',
    hang: '#8fe8c4'
  };
  const hpAt = p => {
      const e = $('p' + p).querySelector('.hp');
      return e ? rect(e) : barOf(p);
    },
    deckAt = p => {
      const e = $('p' + p).querySelector('.nm span:last-child'),
        r = e ? rect(e) : barOf(p);
      return {x: r.x, y: r.y, w: 22, h: 31};
    },
    handAt = p => (p ? {...barOf(1), w: 40} : {...rect($('hand')), w: 70}),
    boxOf = r => ({x: r.x, y: r.y, w: r.w, h: r.h || r.w * 1.4}),
    stand = () => {
      const m = mid();
      return {x: m.x, y: m.y, w: m.w * 0.8, h: m.w * 1.12};
    };
  // Where an effect comes from on the screen.
  function srcAt(e) {
    const s = e.src;
    if (!s) return null;
    const x = s.uid && E[s.uid];
    if (x && x.style.opacity !== '0') return rect(x);
    if (s.at === 'stage') return rect($('stage' + s.p));
    if (s.at === 'back') {
      const y = mag[s.p].map(i => E[i]).find(z => z && z.d.id === s.id);
      if (y) return rect(y);
    }
    if (s.at === 'rite') return {x: innerWidth / 2, y: innerHeight * 0.45, w: 90, h: 126};
    if (s.at === 'pile' || s.at === 'grave') return pileSpot(s.p);
    return barOf(s.p);
  }
  const showAt = p => ({x: innerWidth / 2, y: p ? innerHeight * 0.3 : innerHeight * 0.58, w: Math.min(150, innerWidth * 0.36)}),
    tagOn = (g, t, c) =>
      g.insertAdjacentHTML('beforeend', `<b class="tag" style="color:${c};scale:${(g.w / showAt(0).w).toFixed(2)};transform-origin:50% 0">${t}</b>`);
  // Add a card from the deck: the deck fans out and the right card turns over.
  async function findCard(p, id) {
    const m = showAt(p),
      d = deckAt(p);
    play('fxfind');
    if (!calm) {
      const B = [-2, -1, 1, 2].map(k => {
        const g = spawn('WISP_f', d, true);
        fly(g, {x: m.x + k * m.w * 0.42, y: m.y + Math.abs(k) * 9, w: m.w * 0.78}, 330, 1, ease, k * 8);
        return g;
      });
      const g = spawn(id, d, true, p);
      fx.append(g);
      await fly(g, m, 330);
      await wait(60);
      B.forEach((b, i) => fly(b, d, 260, 0.6, 'ease-in').then(() => b.remove()));
      g.querySelector('.flip').classList.remove('down');
      rings(m, FXC.find, 2, 0.5);
      sparks(m, FXC.find, 14, 120);
      tagOn(g, 'Added from the deck', FXC.find);
      await read(p ? 760 : 600);
      await fly(g, handAt(p), 260, 0.6, 'ease-in');
      g.remove();
    } else await peek(p, id, handAt(p), 'Added from the deck', FXC.find);
  }
  // Return a card from the discard pile: it rises out of the pile. A Rite that Niko sings too comes out of the other player's.
  async function backCard(p, id, theirs) {
    const a = pileSpot(theirs ? 1 - p : p),
      m = showAt(p);
    play('fxraise');
    ANI.raise(boxOf(a));
    const g = spawn(id, a, false, p);
    if (!calm)
      g.animate(
        [
          {opacity: 0, filter: 'brightness(3) hue-rotate(60deg)'},
          {opacity: 1, filter: 'none'}
        ],
        {duration: 320}
      );
    await fly(g, {...a, y: a.y - 54, w: a.w * 1.3}, 260);
    await fly(g, m, 280);
    tagOn(g, theirs ? 'Added to the hand' : 'Back to the hand', FXC.raise);
    await read(p ? 680 : 520);
    await fly(g, handAt(p), 260, 0.6, 'ease-in');
    g.remove();
  }
  // Discard from the hand: the card is torn in two and dropped on the pile.
  async function tossCard(p, id) {
    const m = showAt(p),
      to = pileSpot(p),
      g = spawn(id, {...barOf(p), w: 40}, false, p);
    play('fxdiscard');
    tagOn(g, 'Discarded', FXC.toss);
    if (calm) {
      await fly(g, m, 0);
      await wait(700);
      g.remove();
      return;
    }
    await fly(g, m, 170);
    await read(260);
    g.style.opacity = 0;
    ANI.scraps(m.x, m.y, 14);
    await Promise.all(
      [
        ['0 0,58% 0,46% 22%,56% 41%,44% 63%,54% 82%,47% 100%,0 100%', -1],
        ['58% 0,100% 0,100% 100%,47% 100%,54% 82%,44% 63%,56% 41%,46% 22%', 1]
      ].map(async ([c, s]) => {
        const h = spawn(id, m, false, p);
        h.querySelector('.flip').style.clipPath = `polygon(${c})`;
        await done(
          h.animate(
            [
              {transform: at(h, m)},
              {transform: at(h, {x: m.x + s * 34, y: m.y - 10, w: m.w}, 1, s * 13), offset: 0.35},
              {transform: at(h, to, 0.8, s * 70), opacity: 0.4}
            ],
            {duration: 560, easing: 'cubic-bezier(.4,.1,.7,1)'}
          )
        );
        h.remove();
      })
    );
    g.remove();
  }
  // Straight from the deck to the discard pile.
  async function millCard(p, id) {
    const m = showAt(p),
      d = deckAt(p),
      to = pileSpot(p),
      g = spawn(id, d, true, p);
    play('fxmill');
    fly(g, m, 230);
    await wait(110);
    g.querySelector('.flip').classList.remove('down');
    tagOn(g, 'Deck to discard pile', '#d3bcff');
    await read(p ? 760 : 620);
    play('fxmill', 0.6);
    ANI.trail(m, to, '#a78bfa', 0.24);
    await fly(g, to, 240, 0.6, 'ease-in');
    g.remove();
  }
  const FROM = {
    hand: 'Summoned from the hand',
    deck: 'Summoned from the deck',
    grave: 'Summoned from the discard pile',
    theirs: 'Summoned from the other discard pile',
    wall: 'Out of the painting'
  };
  /* ---- masks and paintings ---- */
  let poker = null; // the unit that is attacking right now. It is the one who knocks a mask off
  const flat = r => ({...r, w: Math.min(r.w, r.h) / 1.4}), // the place of a unit as a standing card
    PLAIN = {fd: false, mk: false, kn: false, neg: false, zz: false};
  // A loose mask in the air over the place r. size: the height of a unit there
  function looseMask(r, size) {
    const m = document.createElement('i');
    m.className = 'lm';
    m.style.cssText = `left:${r.x}px;top:${r.y}px;height:${size * 0.74}px`;
    fx.append(m);
    return m;
  }
  // A mask goes on a face-up unit: it flies in from its owner's edge of the table, so the title in the middle stays free, and the card turns over behind it. Everybody saw who it was.
  async function maskOn(x, e) {
    const d = {...PLAIN, id: e.id, fd: true, mk: true, kn: true, st: 2, up: false};
    if (calm) {
      dress(x, d);
      return state(x);
    }
    const r = rect(x),
      m = looseMask(r, x.offsetHeight),
      far = x.d.p ? [-190, -150] : [90, 40];
    await done(
      m.animate(
        [
          {transform: `translate(-50%,${far[0]}%) scale(1.7) rotate(-16deg)`, opacity: 0},
          {transform: `translate(-50%,${far[1]}%) scale(1.6) rotate(-9deg)`, opacity: 1, offset: 0.3, easing: 'cubic-bezier(.6,0,1,.6)'},
          {transform: 'translate(-50%,-50%) scale(1) rotate(0deg)', opacity: 1}
        ],
        {duration: 380, fill: 'forwards'}
      )
    );
    ANI.mask(boxOf(r));
    shake(x, 3);
    dress(x, d);
    state(x);
    await wait(330);
    m.remove();
  }
  // The mask comes off, by its owner's hand or because somebody attacked it.
  async function maskOff(x, e) {
    const K = CARDS[e.id],
      s = find(e.uid),
      u = s && s.id === e.id && !s.fd ? s : null, // later in this chain it may be somebody else, or wear a mask again
      by = poker && poker !== e.uid && E[poker]?.d.p !== e.p ? E[poker] : null,
      im = new Image(),
      r = rect(x),
      d = by ? blowOf(rect(by), r) : {x: 0.25, y: -1, l: 0};
    im.src = IMG(skin(e.id, e.p));
    await Promise.race([im.decode().catch(() => {}), wait(600)]);
    if (by && !calm) {
      const n = Math.min(70, d.l * 0.35);
      by.style.zIndex = 20;
      done(
        by.animate(
          [
            {translate: '0 0', scale: 1},
            {translate: `${-d.x * n * 0.3}px ${-d.y * n * 0.3}px`, scale: 1.08, offset: 0.4},
            {translate: `${d.x * n}px ${d.y * n}px`, scale: 1.08, offset: 0.62},
            {translate: '0 0', scale: 1}
          ],
          {duration: 460, easing: 'ease-out'}
        )
      ).then(() => (by.style.zIndex = ''));
      await wait(270);
    }
    say(`The mask comes off: ${K.n}`);
    call(K.n, FXC.mask);
    play('fxpop', 0.8, 0.8);
    play('flip');
    const size = x.offsetHeight;
    dress(x, {
      ...PLAIN,
      id: e.id,
      st: e.st,
      up: false,
      a: u ? atkOf(G, u) : K.a,
      h: u ? hpOf(G, u) : K.h,
      a0: K.a,
      h0: K.h
    });
    if (calm) {
      state(x);
      return wait(700);
    }
    const m = looseMask(r, size),
      far = size * 1.5,
      z0 = zone.getBoundingClientRect(),
      s0 = $('mid').getBoundingClientRect(),
      [top, end] = e.p ? [z0.top, s0.top] : [s0.bottom, z0.bottom],
      // it grows on its own half of the table, so the strip in the middle stays free for its name
      z = Math.max(1.1, Math.min(1.9, 215 / size, (end - top) / size)),
      within = (v, a, b) => Math.max(a + (size * z) / 2, Math.min(b - (size * z) / 2, v)) - v,
      gx = within(r.x, z0.left - size * 0.2, z0.right + size * 0.2),
      gy = within(r.y, top, end),
      home = {scale: 1, translate: '0 0'},
      big = {scale: z, translate: `${gx}px ${gy}px`};
    m.animate(
      [
        {transform: 'translate(-50%,-50%) scale(1) rotate(0deg)', opacity: 1, easing: 'cubic-bezier(.1,.7,.4,1)'},
        {
          transform: `translate(-50%,-50%) translate(${d.x * far}px,${d.y * far - 30}px) scale(1.25) rotate(${d.x < 0 ? -150 : 150}deg)`,
          opacity: 1,
          offset: 0.6
        },
        {
          transform: `translate(-50%,-50%) translate(${d.x * far * 1.3}px,${d.y * far * 1.1 + 50}px) scale(1.1) rotate(${d.x < 0 ? -260 : 260}deg)`,
          opacity: 0
        }
      ],
      {duration: 760, fill: 'forwards'}
    ).onfinish = () => m.remove();
    ANI.unmask({x: r.x + gx, y: r.y + gy, w: (size * z) / 1.4, h: size * z});
    x.style.zIndex = 30;
    x.querySelector('.bk').className = 'bk mb'; // the back it still shows while it turns over
    // it stands up first, so its name can be read, and then takes its position
    x.d.up = true;
    state(x, 'show');
    await done(
      x.animate([{...home, easing: 'cubic-bezier(.2,1.3,.4,1)'}, {...big, offset: e.p ? 0.3 : 0.4}, big], {
        duration: e.p ? 980 : 720,
        fill: 'forwards'
      })
    );
    x.d.up = false;
    state(x, 'show');
    const land = x.animate([big, home], {duration: 240, easing: 'cubic-bezier(.6,0,.9,.5)'});
    x.getAnimations().forEach(a => a !== land && a.effect.getTiming?.().fill === 'forwards' && a.playState === 'finished' && a.cancel());
    await done(land);
    state(x);
    x.style.zIndex = '';
    lock(x);
    await wait(120);
  }
  // A guest walks in behind a mask. You see your own guest put it on. Of the rival's you see only the mask.
  async function guestIn(y, from, kn) {
    const d = y.d,
      sees = d.id !== 'MASK',
      q = inZone(spot(d.p, pos[d.p].indexOf(d.uid))),
      g = ghost || spawn(d.id, from, !sees, d.p),
      f = g.querySelector('.flip');
    ghost = null;
    dim(false);
    title('');
    g.querySelector('.bk').className = 'bk mb';
    g.querySelector('.bk').innerHTML = '<i class="msk"></i>';
    if (!calm) {
      await fly(g, {...q, y: q.y - 34}, d.p ? 400 : 330, sees ? 1.6 : 1.3, ease, sees ? 0 : 90);
      if (sees) {
        if (kn && d.p) await wait(450); // the rival's guest climbs back in: time to see who
        f.classList.add('down');
        play('flip', 0.8);
        await wait(60);
      }
      await fly(g, q, sees ? 330 : 170, 1, sees ? 'cubic-bezier(.4,.1,.7,1)' : 'cubic-bezier(.7,0,1,.6)', 90);
    }
    y.style.opacity = '';
    g.remove();
    play('slam', 0.8);
    ANI.mask(boxOf(q));
    shake(y, 3);
    await wait(170);
  }
  // Shuffle the masks. They all go onto one pile, the pile spins, and everybody walks back out. The spaces stay, only the faces have changed.
  async function shuffleMasks(e) {
    const l = e.uids.map(i => E[i]).filter(Boolean);
    say('The masks are shuffled');
    call(e.p ? 'Your rival shuffles the masks' : 'Shuffle the masks', FXC.mask);
    // from here on they all look the same, on both sides of the table: no name tag, no portrait
    for (const y of l) {
      dress(y, {id: 'MASK', kn: false});
      state(y);
    }
    const w = l.map(rect),
      c = {x: w.reduce((n, r) => n + r.x, 0) / w.length, y: w.reduce((n, r) => n + r.y, 0) / w.length},
      size = l[0]?.offsetHeight || 80;
    play('shake', 0.9);
    if (calm) await wait(700);
    else {
      const jig = [
        [0, 0, 0],
        [-9, 3, -7],
        [10, -4, 8],
        [-7, -4, -5],
        [6, 4, 6],
        [0, 0, 0]
      ];
      ANI.shuffle(c, size * 0.95, 0.78);
      for (const s of [260, 520]) setTimeout(() => play('draw', 0.8, 1.15), fast ? s * 0.5 : s);
      await Promise.all(
        l.map((y, i) => {
          const dx = c.x - w[i].x,
            dy = c.y - w[i].y;
          y.style.zIndex = 21;
          return done(
            y.animate(
              [
                {translate: '0 0', rotate: '0deg', easing: 'cubic-bezier(.4,0,.3,1)'},
                ...jig.map(([a, b, t], k) => ({translate: `${dx + a}px ${dy + b}px`, rotate: t + 'deg', offset: 0.24 + k * 0.095})),
                {translate: '0 0', rotate: '0deg'}
              ],
              {duration: 1150, easing: 'cubic-bezier(.3,0,.2,1)'}
            )
          ).then(() => (y.style.zIndex = ''));
        })
      );
    }
    play('lock', 0.7);
    if (e.sec)
      e.uids.forEach((i, k) => {
        if (!E[i]) return;
        dress(E[i], {id: e.sec[k]});
        state(E[i]);
        if (!calm) E[i].querySelector('.bk img')?.animate([{scale: 0}, {scale: 1.25, offset: 0.7}, {scale: 1}], {duration: 300});
      });
    await wait(e.sec ? 420 : 200);
  }
  // Hang: the frame drops onto its nail and swings
  async function hangUp(y, g, a) {
    const q = inZone(spot(y.d.p, mag[y.d.p].indexOf(y.d.uid), true)),
      r = {x: q.x, y: q.y, w: q.w, h: q.h};
    call('Hang', FXC.hang);
    play('fxvanish', 0.6, 1.35);
    if (g) {
      await fly(g, q, 340, 0.9, 'cubic-bezier(.5,0,.8,.6)');
      g.remove();
    } else await ANI.ink(a, r);
    y.style.opacity = '';
    play('lock');
    if (!calm)
      await done(
        y.querySelector('.pf').animate(
          [
            {scale: 0.3, rotate: '-14deg', filter: 'brightness(3)'},
            {scale: 1.35, rotate: '9deg', filter: 'brightness(1.5)', offset: 0.4},
            {scale: 1.05, rotate: '-6deg', filter: 'none', offset: 0.66},
            {scale: 1, rotate: '3deg', offset: 0.85},
            {scale: 1, rotate: '0deg'}
          ],
          {duration: 520, easing: 'ease-out'}
        )
      );
    await wait(140);
  }
  // Somebody climbs out of a painting. The empty frame falls off the wall.
  async function climbOut(x, e) {
    const r = boxOf(rect(x)),
      g = spawn(e.id, {...r, w: r.h / 1.4}, false, e.p);
    play('fxraise', 0.9, 1.15);
    ANI.leap(r);
    ghost = g;
    if (!calm) {
      x.querySelector('.pf img')?.animate([{opacity: 1}, {opacity: 0}], {duration: 200, fill: 'forwards'});
      g.animate(
        [
          {opacity: 0, filter: 'brightness(3) saturate(2)'},
          {opacity: 1, filter: 'none'}
        ],
        {duration: 300}
      );
      const up = e.p ? 1 : -1;
      await fly(g, {x: r.x, y: r.y + up * r.h * 1.1, w: Math.min(120, r.h * 1.25)}, 360, 1, 'cubic-bezier(.2,1.2,.4,1)');
      done(
        x.animate(
          [
            {translate: '0 0', rotate: '0deg', opacity: 1},
            {translate: '4px 6px', rotate: '14deg', opacity: 1, offset: 0.4},
            {translate: '10px 60px', rotate: '40deg', opacity: 0}
          ],
          {duration: 380, easing: 'ease-in', fill: 'forwards'}
        )
      ).then(() => drop(e.uid));
      await wait(e.p ? 420 : 200);
    } else drop(e.uid);
    return r;
  }
  async function show(ev, r, more = '', keep = false) {
    hold = true;
    let ss = '',
      rift = false,
      hurtAt = null,
      blow = null, // the attack that is being played: who, to whom, which way, how heavy
      cameAs = null, // who climbs out behind a mask, when everybody can see it
      wallAt = null; // the place of the painting somebody just climbed out of
    const fellAt = {}; // where a unit stood that is on its way to the wall
    const hp = [PG.p[0].hp, PG.p[1].hp],
      doomed = new Set(),
      fall = x => {
        hurtAt = boxOf(rect(x));
        if (x.fell != null) cleave(x, x.cut);
        else shards(x);
        x.style.opacity = 0;
      };
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i];
      if (r !== run) break;
      fast = quick && !heavy(ev, i, rift);
      const P = e.p != null ? $('p' + e.p) : null,
        n = e.id === 'MASK' ? (typeof e.sec === 'string' ? CARDS[e.sec].n : 'a masked guest') : e.id && CARDS[e.id]?.n,
        x = e.uid && E[e.uid],
        K = e.id && CARDS[e.id];
      if (ghost && ghost.once && !['trap', 'negated', 'flip', 'spent', 'cont'].includes(e.k)) await burn();
      if (e.k === 'rite') {
        play('magic');
        const neg = ev.some(z => z.k === 'negated' && z.id === e.id);
        await reveal(e.id, handSpot(e.p, e.id), {
          p: e.p,
          t: e.p ? `Your rival plays ${{rite: 'a Rite', stage: 'a Stage Rite', cont: 'a Continuous Rite', equip: 'an Equip Rite'}[K.kind]}` : '',
          hold: e.p ? 1250 : 720
        });
        if (keep && i === ev.length - 1) {
          if (K.kind === 'rite') ghost.once = true;
        } else if (K.kind === 'rite' || neg) {
          if (neg) ghost.once = true;
          else await burn();
        } else dim(false);
      } else if (e.k === 'stage') {
        say(`Stage: ${n}`);
        const q = side(e.p, 'stage'),
          g = ghost;
        if (g) {
          ghost = null;
          await fly(g, inZone(q), 300);
          g.remove();
        }
        dim(false);
        setStage(e.p, e.id);
        rings(inZone(q), HUE.RI, 1, 0.6);
        play('slam');
        call(`Stage: ${n}`, HUE.RI);
        await wait(160);
      } else if (e.k === 'equip') {
        const g = ghost;
        ghost = null;
        dim(false);
        if (g && x) {
          const q = rect(x);
          await fly(g, {...q, w: L.hm / 1.4}, 320, 1, 'cubic-bezier(.6,0,.9,.5)');
          g.remove();
        } else g?.remove();
        if (x) {
          dress(x, {eq: e.id});
          play('lock');
          rings(rect(x), HUE.RI, 2, 0.7);
          sparks(rect(x), HUE.RI, 16, 90);
          lock(x);
        }
        say(`${n} is equipped`);
        await wait(260);
      }
      // Silence, on a Rite: squeezed flat, marked, and dropped on the pile with no effect
      else if (e.k === 'negated') {
        say(`${n} is Silenced`);
        let g = ghost;
        ghost = null;
        dim(true);
        if (!g) {
          g = spawn(e.id, stand(), false, e.p);
          await wait(60);
        }
        await fly(g, {...mid(), w: mid().w * 0.8}, 160);
        play('fxsilence');
        ANI.silence(stand());
        await wait(600);
        g.classList.add('no');
        if (!calm) g.animate([{scale: 1}, {scale: 0.94}, {scale: 1}], {duration: 160});
        title('Silenced', 'It does nothing.');
        await wait(780);
        title('');
        dim(false);
        await fly(g, pileSpot(e.p), 280, 0.8, 'ease-in');
        g.remove();
      }
      // Silence, on a unit: it keeps the mark while it stays on the field
      else if (e.k === 'silence') {
        say(`${n} is Silenced`);
        call('Silenced', FXC.silence);
        play('fxsilence');
        if (x) {
          ANI.silence(boxOf(rect(x)));
          await wait(600);
          x.d.neg = true;
          dress(x, {});
          state(x);
          shake(x, 3);
          await wait(420);
        } else await wait(700);
      } else if (e.k === 'sleep') {
        say(`${n} falls asleep`);
        call('Sleep', FXC.sleep);
        play('fxsleep');
        if (x) {
          ANI.sleep(boxOf(rect(x)));
          if (!calm)
            x.animate(
              [
                {translate: '0 0', filter: 'none'},
                {translate: '0 5px', filter: 'brightness(.6) saturate(.7)', offset: 0.6},
                {translate: '0 0', filter: 'brightness(.85)'}
              ],
              {duration: 760, easing: 'ease-in-out'}
            );
          await wait(720);
          x.d.zz = true;
          dress(x, {});
          state(x);
        }
      } else if (e.k === 'trap') {
        const kept = ghost;
        ghost = null;
        if (kept) await fly(kept, {x: innerWidth * 0.2, y: innerHeight * 0.26, w: 90}, 200);
        const back = x && x.d.fd,
          q = x ? rect(x) : barOf(e.p);
        if (x) x.style.opacity = 0;
        if (!back) play('flip');
        say(e.link ? `Chain ${e.link}: ${n} answers back` : `${n} answers`);
        if (e.link) {
          call(`Chain ${e.link}`, FXC.chain);
          play('fxchain');
          ANI.chain(e.link);
          await wait(430);
        }
        play('fxtrap');
        const rv = reveal(
          e.id,
          {...q, w: Math.min(q.w, q.h) / 1.4},
          {
            back,
            p: e.p,
            t: e.link ? `Chain ${e.link}` : `${e.p ? 'Your rival’s' : 'Your'} ${K.c === 'UM' ? 'Umbral' : 'answer'}!`,
            s: e.link ? `${e.p ? 'Your rival answers' : 'You answer'} back` : '',
            hold: e.p ? 1300 : 950,
            n: 3
          }
        );
        setTimeout(() => ANI.trap(stand()), fast ? 150 : 300);
        await rv;
        if (!back) {
          const g = ghost;
          ghost = null;
          dim(false);
          await fly(g, q, 240, 0.5);
          g.remove();
          if (x) x.style.opacity = '';
        }
        if (kept) {
          kept.once = true;
          if (back) {
            kept._u = ghost;
            ghost._k = kept;
          } else ghost = kept;
        }
      } else if (e.k === 'mask') {
        // several in a row go on together
        const all = [e];
        while (ev[i + 1]?.k === 'mask') all.push(ev[++i]);
        all.forEach(z => say(`A mask goes on ${CARDS[z.id].n}`));
        call(all.length > 1 ? 'Masks on' : 'Mask on', FXC.mask);
        play('fxmill', 0.8, 0.8);
        setTimeout(() => play('fxguard', 0.8, 0.85), calm ? 0 : fast ? 180 : 360);
        await Promise.all(all.map(z => E[z.uid] && maskOn(E[z.uid], z)));
        layout();
        await wait(all.length > 1 ? 300 : 180);
      } else if (e.k === 'mix') await shuffleMasks(e);
      else if (e.k === 'guess') {
        say(`${whoN(e.p, 'guess', 'guesses')}: ${e.say}`);
        play('ooh', 0.7);
        call(`${e.p ? 'Your rival guesses' : 'You guess'}: ${e.say}`, FXC.mask);
        if (x && !calm)
          for (let k = 0; k < 2; k++) {
            x.animate([{rotate: '0deg'}, {rotate: '-6deg'}, {rotate: '6deg'}, {rotate: '0deg'}], {duration: 420});
            await wait(560);
          }
        else await wait(1100);
      } else if (e.k === 'unhang') {
        if (x) wallAt = await climbOut(x, e);
      } else if (e.k === 'flip' && e.mask) {
        if (x) await maskOff(x, e);
      } else if (e.k === 'flip') {
        if (x) {
          const p = x.d.p,
            o = ghost,
            kept = o?._k;
          mag[p] = mag[p].map(i => (i === e.uid ? null : i));
          const s = find(e.uid);
          dress(x, {...PLAIN, id: e.id, st: 2, a: K.a, h: K.h, a0: K.a, h0: K.h});
          if (s && s.id === e.id && !s.fd) dress(x, {...facts(s), st: 2, neg: false, zz: false, h: hpOf(G, s)}); // he may be behind a mask by now
          seat(p, e.uid);
          x.style.opacity = '';
          if (!ghost) {
            const a = rect(x);
            ghost = spawn(e.id, {...a, w: a.h / 1.4}, true, e.p);
            const f = ghost.querySelector('.flip');
            void f.offsetWidth;
            f.classList.remove('down');
            play('flip');
          }
          await summon(x, null, {ms: 380});
          if (kept) ghost = kept;
        }
      } else if (e.k === 'spent') {
        const kept = ghost?._k;
        if (x) drop(e.uid);
        await burn(pileSpot(e.p));
        if (kept) ghost = kept;
      } else if (e.k === 'ss') {
        ss = e.from || 'hand';
        cameAs = e.id !== 'MASK' && MASKED.has(e.id) ? e.id : null;
        say(
          `${whoN(e.p, 'summon', 'summons')} ${n} from ${{wall: 'a painting', hand: e.p ? 'their hand' : 'your hand', deck: e.p ? 'their deck' : 'your deck', grave: e.p ? 'their discard pile' : 'your discard pile', theirs: e.p ? 'your discard pile' : 'the rival’s discard pile'}[ss]}`
        );
      } else if (e.k === 'rift') {
        say(`${whoN(e.p, 'Rift Summon', 'Rift Summons')} ${n}`);
        rift = await riftShow(e);
      } else if (e.k === 'enter') {
        // A masked unit is shown as it was when it came in: by the end of the chain somebody else may stand there.
        const s = find(e.uid),
          u = s && !e.fd && !s.fd && s.id === e.id ? s : null,
          id = e.mask ? e.sec || cameAs || 'MASK' : e.fd && e.p ? 'MASK' : e.id,
          d = {
            uid: e.uid,
            id,
            p: e.p,
            st: e.st,
            fd: !!e.fd,
            ct: !!e.ct,
            pt: !!e.pt,
            mk: !!e.mask,
            kn: !!(e.mask && cameAs),
            a: u && K.a != null ? atkOf(G, u) : K.a,
            h: u && K.a != null ? hpOf(G, u) : K.h,
            a0: K.a,
            h0: K.h
          };
        const y = make(d);
        y.style.transition = 'none';
        y.style.opacity = 0;
        void y.offsetWidth;
        dress(y, {...d, eq: null});
        if (e.pt) {
          enterMag(e.p, e.uid);
          state(y);
          y.style.opacity = 0;
          layout();
          void y.offsetWidth;
          y.style.transition = '';
          say(`${n} hangs as a painting`);
          let g = ghost;
          ghost = null;
          dim(false);
          title('');
          if (e.from === 'deck' || e.from === 'grave') {
            // from a pile: a look at the card first
            g = spawn(e.id, e.from === 'deck' ? deckAt(e.p) : pileSpot(e.p), false, e.p);
            tagOn(g, e.from === 'deck' ? 'From the deck' : 'From the discard pile', FXC.hang);
            play(e.from === 'deck' ? 'fxmill' : 'fxraise', 0.7);
            await fly(g, showAt(e.p), 260);
            await read(e.p ? 640 : 420);
            g.querySelector('.tag').remove();
          }
          await hangUp(y, g, fellAt[e.from] || boxOf(barOf(e.p)));
        } else if (e.mask) {
          seat(e.p, e.uid);
          state(y);
          y.style.opacity = 0;
          layout();
          void y.offsetWidth;
          y.style.transition = '';
          const at0 = ghost
            ? null
            : e.src?.id === 'STRAW'
              ? srcAt(e) || {...barOf(e.p), w: 40}
              : ss === 'deck'
                ? deckAt(e.p)
                : ss === 'grave'
                  ? pileSpot(e.p)
                  : ss === 'theirs'
                    ? pileSpot(1 - e.p)
                    : e.p
                      ? {...barOf(1), w: 46}
                      : handSpot(0, id);
          if (ss) call(FROM[ss], ss === 'deck' ? FXC.deck : ss === 'hand' ? col.gold : FXC.raise);
          if (ss === 'deck') play('fxcall');
          await guestIn(y, at0, !!cameAs);
          ss = '';
          cameAs = null;
        } else if (e.fd || e.ct) {
          enterMag(e.p, e.uid);
          state(y);
          y.style.opacity = 0;
          layout();
          void y.offsetWidth;
          y.style.transition = '';
          const q = inZone(spot(e.p, mag[e.p].indexOf(e.uid), true));
          let g = ghost;
          ghost = null;
          dim(false);
          const pile = e.fd && e.src && e.src.id === 'FIVE_n';
          if (pile) {
            play('fxraise');
            ANI.raise(boxOf(pileSpot(e.p)));
          }
          if (!g) {
            g = spawn(d.id, pile ? pileSpot(e.p) : cameFrom(e.p, e.p && e.fd ? null : e.id), e.fd, e.p);
          }
          if (pile) await wait(240);
          await fly(g, q, e.fd ? 320 : 300);
          g.remove();
          y.style.opacity = '';
          play('slam');
          rings(q, e.ct ? HUE.RI : '#a79bff', 1, 0.45);
          if (e.ct) say(`${n} stays in play`);
          await wait(170);
        } else {
          seat(e.p, e.uid);
          layout();
          const tk = K.c === 'TK',
            from = ss;
          if (ss) call(FROM[ss], ss === 'deck' ? FXC.deck : ss === 'hand' ? col.gold : FXC.raise);
          if (tk && ev[i - 1]?.k !== 'enter')
            call(`Summon ${ev.slice(i).findIndex(z => z.k !== 'enter') === 1 || ev.length - i === 1 ? 'a token' : 'tokens'}`, '#d9c8ff');
          const at0 = ghost
            ? null
            : tk
              ? (e.id === 'FRAM_p' && wallAt) || srcAt(e) || {...barOf(e.p), w: 40}
              : from === 'deck'
                ? deckAt(e.p)
                : from === 'grave'
                  ? pileSpot(e.p)
                  : from === 'theirs'
                    ? pileSpot(1 - e.p)
                    : cameFrom(e.p, e.id);
          await summon(y, at0 && tk ? {x: at0.x, y: at0.y, w: 26} : at0, {quick: tk, big: rift, ms: e.p ? 460 : 340, from});
          ss = '';
          rift = null;
        }
      } else if (e.k === 'turn') {
        await turnTo(x, e.st);
        if (x && e.src && !x.d.zz && e.st === 0) call('Switched to Strike', FXC.up);
      }
      // an effect starts. If nothing comes of it, it stays quiet
      else if (e.k === 'use') {
        if (e.soft && !ev.slice(i + 1).some(z => z.src === e.src) && !(more && i === ev.length - 1)) continue;
        say(`${n}’s effect`);
        const y = x && e.at !== 'grave' ? x : null,
          q = y ? rect(y) : pileSpot(e.p);
        play('fxuse');
        ANI.use(boxOf(q), HUE[K.c] || '#ffffff');
        if (y && !calm) y.animate([{scale: 1}, {scale: 1.14}, {scale: 1}], {duration: 380});
        await wait(330);
      } else if (e.k === 'stagefx') {
        say(`${n}’s effect`);
        const y = $('stage' + e.p);
        play('fxuse');
        call(n, HUE.RI);
        ANI.use(boxOf(rect(y)), HUE.RI);
        if (!calm) y.firstChild?.animate([{scale: 1}, {scale: 1.2}, {scale: 1}], {duration: 380});
        await wait(330);
      } else if (e.k === 'cont') {
        const hot = e.id === 'SAUCE';
        for (const y of mag[e.p].map(i => E[i]).filter(z => z && z.d.ct && z.d.id === e.id)) {
          if (!hot) {
            play('fxuse');
            ANI.use(boxOf(rect(y)), HUE.RI);
          }
          floatAt(y, hot ? '+10' : n, hot ? col.gold : col.good);
          if (!calm) y.animate([{scale: 1}, {scale: 1.35}, {scale: 1}], {duration: 420});
        }
        await wait(hot ? 140 : 340);
      } else if (e.k === 'clash') {
        const t = e.to ? E[e.to] : $('p' + (1 - e.p));
        if (x && t) {
          let z = null,
            late = false; // a hidden unit turns over first and takes the blow after that
          for (let j = i + 1; j < ev.length && ev[j].k !== 'clash' && !z; j++) {
            if (ev[j].k === 'flip' && ev[j].uid === e.to) late = true;
            if (e.to ? ev[j].k === 'hit' && ev[j].uid === e.to && !ev[j].src : ev[j].k === 'hp' && !ev[j].why) z = ev[j];
          }
          const a = rect(x),
            b = rect(t),
            c = inkOf(x.d.id),
            d = blowOf(a, b),
            k = heft(Math.max(z?.n || 0, z?.broke ? x.d.a || 0 : 0)),
            Q = HEFT[k],
            far = Math.max(d.l * 0.4, d.l - a.h * (e.to ? 0.68 * Q.up : 0.5)), // it stops at the edge, so the struck card can be seen
            dx = d.x * far,
            dy = d.y * far,
            tilt = (d.x < -0.2 ? 1 : -1) * Q.lean,
            T = (p, q) => `${p}px ${q}px`,
            home = {translate: '0 0', scale: 1, rotate: '0deg'},
            there = {translate: T(dx, dy), scale: Q.up * 0.98, rotate: -tilt * 0.6 + 'deg'};
          const kind = tagOf(x.d.id),
            last = !!e.to && ev.slice(i).some(z => z.k === 'die' && z.uid === e.to && z.why === 'die');
          blow = {to: e.to, by: e.uid, d, k, c, late, kind, last};
          hurtAt = e.to ? boxOf(b) : null;
          if (e.past) {
            call('Past the blockers', '#ffffff');
            play('fxsneak');
          }
          if (!calm) {
            x.style.zIndex = 20;
            if (e.past) {
              const s = a.x < innerWidth / 2 ? -1 : 1,
                w = Math.min(innerWidth * 0.3, 150),
                K_ = [
                  home,
                  {translate: T(-s * 24, -dy * 0.06), scale: 1.08, rotate: '0deg', offset: 0.18},
                  {translate: T(s * w, dy * 0.45), scale: 0.92, rotate: '0deg', offset: 0.6},
                  there
                ],
                o = {duration: 330, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'forwards'};
              for (const k of [1, 2, 3]) {
                const cp = x.cloneNode(true);
                cp.style.zIndex = 19;
                cp.style.opacity = 0.4 - k * 0.1;
                cp.style.pointerEvents = 'none';
                zone.append(cp);
                done(cp.animate(K_, {...o, delay: k * 38})).then(() => cp.remove());
              }
              await done(x.animate(K_, o));
            } else {
              const back_ = {translate: T(-d.x * a.h * Q.back, -d.y * a.h * Q.back), scale: Q.up, rotate: tilt + 'deg'};
              await done(x.animate([home, back_], {duration: Q.wind, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards'}));
              ANI.dash(boxOf(a), {x: a.x + dx, y: a.y + dy}, c, k, Q.run);
              await done(x.animate([back_, there], {duration: Q.run, easing: 'cubic-bezier(.7,0,1,.7)', fill: 'forwards'}));
            }
          }
          // the Guardian is faster: the attacker runs into the blow, and the next event shows it
          if (!late && !e.first) await land({x: b.x, y: b.y, w: a.h / 1.4, h: a.h}, e.to ? t : null, d, k, c, kind, last);
          if (!calm) {
            done(x.animate([there, home], {duration: 260, easing: 'cubic-bezier(.3,0,.2,1)'})).then(() => (x.style.zIndex = ''));
            x.getAnimations().forEach(a => a.effect.getTiming().fill === 'forwards' && a.playState === 'finished' && a.cancel());
          }
        }
      }
      // an attack is stopped: the attacker runs into a shield
      else if (e.k === 'stop') {
        say('The attack is stopped');
        const t0 = e.to && E[e.to];
        if (x && t0 && (t0.d.p === x.d.p || x.d.fd || t0.d.id === 'GATE_m')) {
          // it was charmed, masked or fooled on the way: there is nobody left to run into
          call('Attack stopped', FXC.stop);
          play('fxblock');
          ANI.shield(rect(t0).x, rect(t0).y, Math.min(60, rect(t0).h * 0.6));
          await wait(560);
        } else if (x) {
          const t = e.to ? E[e.to] : $('p' + (1 - e.p)),
            a = rect(x),
            b = rect(t || x),
            dx = (b.x - a.x) * 0.42,
            dy = (b.y - a.y) * 0.42;
          call('Attack stopped', FXC.stop);
          if (!calm) {
            x.style.zIndex = 20;
            await done(
              x.animate(
                [
                  {translate: '0 0', scale: 1},
                  {translate: `${-dx * 0.2}px ${-dy * 0.2}px`, scale: 1.12, offset: 0.5},
                  {translate: `${dx}px ${dy}px`, scale: 1.08}
                ],
                {duration: 300, easing: 'ease-in', fill: 'forwards'}
              )
            );
          }
          play('fxblock');
          await ANI.shield(a.x + dx * 1.45, a.y + dy * 1.45, Math.min(60, a.h * 0.6));
          shake(zone, 4);
          if (!calm) {
            done(
              x.animate(
                [
                  {translate: `${dx}px ${dy}px`, scale: 1.08},
                  {translate: `${-dx * 0.18}px ${-dy * 0.18}px`, scale: 0.96, offset: 0.5},
                  {translate: '0 0', scale: 1}
                ],
                {duration: 380, easing: 'ease-out'}
              )
            ).then(() => (x.style.zIndex = ''));
            x.getAnimations().forEach(a => a.effect.getTiming().fill === 'forwards' && a.playState === 'finished' && a.cancel());
          }
          await wait(420);
        }
      }
      // damage to a unit. From an effect: blades of light, all at once when it hits several
      else if (e.k === 'hit') {
        if (e.src && x && !e.fly) {
          const from = srcAt(e),
            all = [];
          for (let j = i; j < ev.length && ['hit', 'die'].includes(ev[j].k); j++)
            if (ev[j].k === 'hit' && ev[j].src === e.src && E[ev[j].uid]) all.push(ev[j]);
          call(`${e.n} damage${all.length > 1 ? ' to each' : ''}`, FXC.hit);
          play('fxhit');
          all.forEach(z => (z.fly = ANI.hit(z.src.uid === z.uid ? null : from, boxOf(rect(E[z.uid])), z.n)));
        }
        // from an attack: first the struck unit, then the one that gets hit back
        const by = !e.src && blow && x && (e.uid === blow.to ? 1 : e.uid === blow.by ? 2 : 0);
        if (e.fly) await e.fly;
        else if (!by) play(e.n >= 100 ? 'big' : 'hit', e.n >= 100 ? 0.7 : 1);
        if (by) {
          const o = E[blow.to],
            k = by === 1 ? blow.k : heft(e.n),
            d = by === 1 ? blow.d : turned(blow.d),
            c = by === 1 || !o ? blow.c : inkOf(o.d.id),
            dies = ev.slice(i).some(z => z.k === 'die' && z.uid === e.uid && z.why === 'die');
          if (by === 1 && blow.late) await land(boxOf(rect(x)), x, d, k, c, blow.kind, blow.last);
          if (by === 2) {
            const r = rect(x);
            push(o, d, r.h * 0.16);
            ANI.strike(boxOf(r), d, k, c, 0.04, o ? tagOf(o.d.id) : '');
            thud(k, 0.85);
          }
          x.cut = {d, k};
          x.d.h -= e.n;
          dress(x, {});
          knock(x, d, k, dies);
          const tag = floatAt(x, e.n, null, HEFT[k].num);
          if (by === 1) blow.tag = tag;
        } else if (x) {
          x.d.h -= e.n;
          dress(x, {});
          shake(x, 7);
          floatAt(x, e.n);
          if (!calm)
            x.querySelector('.flip').animate([{filter: 'brightness(1)'}, {filter: 'brightness(1.8) saturate(1.6)'}, {filter: 'brightness(1)'}], {
              duration: 260
            });
        }
        await wait(e.fly && ev[i + 1]?.fly ? 90 : e.fly ? 300 : 230);
        // after the last blow of the fight, whoever lost breaks at once
        if (by && !(ev[i + 1]?.k === 'hit' && ev[i + 1].uid === blow.by && !ev[i + 1].src))
          for (const id of [blow.by, blow.to]) {
            const y = id && E[id];
            if (!y || y.fell != null || !y.cut || !ev.slice(i).some(z => z.k === 'die' && z.uid === id && z.why === 'die')) continue;
            y.fell = i;
            play('shatter', 0.6, [1, 0.88, 0.76][y.cut.k]);
            heat = Math.max(heat, 0.35);
            hotP = 1 - y.d.p;
            fall(y);
          }
      }
      // Destroy: two cuts first, then it breaks
      else if (e.k === 'doom') {
        const t = e.stage != null ? $('stage' + e.stage) : x;
        call('Destroy', FXC.doom);
        play('fxdestroy');
        if (e.uid) doomed.add(e.uid);
        if (t) {
          await ANI.doom(boxOf(rect(t)));
          shake(zone, 6);
        }
      } else if (e.k === 'die') {
        if (x) {
          const hangs = ev.slice(i + 1).some(z => z.k === 'enter' && z.pt && z.from === e.uid);
          if (hangs) fellAt[e.uid] = boxOf(rect(x));
          // whoever was given up behind a mask is seen by everybody on the way out
          if (x.d.mk && !x.gone) {
            dress(x, {...PLAIN, id: e.id});
            state(x);
            play('flip', 0.7);
            await wait(e.p ? 720 : 300);
          }
          if (e.why === 'hang') {
            ghost = spawn(e.id, flat(rect(x)), false, e.p);
            drop(e.uid);
            layout();
          } else if (x.gone || (x.d.fd && e.why === 'grave')) drop(e.uid);
          else if (e.why === 'die') {
            say(`${cap(n)} is destroyed`);
            if (x.fell == null) {
              if (!doomed.has(e.uid)) play('shatter', 0.75);
              heat = Math.max(heat, 0.35);
              hotP = 1 - e.p;
              fall(x);
              await wait(260);
            } else if (!ev.slice(x.fell, i).some(z => ['note', 'hp', 'die'].includes(z.k))) await wait(260);
            drop(e.uid);
            layout();
          } else {
            if (!calm)
              await done(
                x.animate(
                  [
                    {opacity: 1, filter: 'brightness(1)'},
                    {opacity: 0, filter: 'brightness(3)', scale: 0.7}
                  ],
                  {duration: 260}
                )
              );
            sparks(rect(x), '#fff', 10, 70);
            drop(e.uid);
            layout();
          }
          drawPile(e.own ?? e.p);
        }
      } else if (e.k === 'bounce') {
        if (x) {
          const top = e.why === 'deck',
            t = top ? deckAt(e.own ?? e.p) : barOf(e.own ?? e.p),
            a = rect(x);
          say(`${x.d.fd && x.d.p && !x.d.mk ? 'A hidden card' : cap(n)} ${top ? 'goes on top of the deck' : 'returns to the hand'}`);
          call(top ? 'On top of the deck' : 'Back to the hand', FXC.gust);
          play('fxgust');
          ANI.gust(boxOf(a));
          if (!calm) {
            await done(
              x.animate(
                [
                  {translate: '0 0', rotate: '0deg', scale: 1},
                  {translate: '0 -16px', rotate: '-9deg', scale: 1.12, offset: 0.6},
                  {translate: '0 -22px', rotate: '8deg', scale: 1.1}
                ],
                {duration: 380, easing: 'ease-out', fill: 'forwards'}
              )
            );
            await done(
              x.animate(
                [
                  {translate: '0 -22px', rotate: '8deg', scale: 1.1, opacity: 1},
                  {translate: `${t.x - a.x}px ${t.y - a.y}px`, rotate: '300deg', scale: 0.35, opacity: 0.4}
                ],
                {duration: 380, easing: 'ease-in', fill: 'forwards'}
              )
            );
          }
          drop(e.uid);
          layout();
        }
      } else if (e.k === 'stageoff') {
        shards($('stage' + e.p));
        setStage(e.p, null);
        say(`${n} is destroyed`);
        await wait(480);
      } else if (e.k === 'eqoff') {
        if (x) {
          dress(x, {eq: null});
          shake(x);
        }
        say(`${n} is destroyed`);
        await wait(420);
      } else if (e.k === 'steal') {
        if (x) {
          const q = 1 - e.p;
          call('Take control', FXC.steal);
          say(`${whoN(e.p, 'take', 'takes')} control of ${CARDS[x.d.id].n}`);
          play('fxsteal');
          await ANI.strings(srcAt(e) || barOf(e.p), boxOf(rect(x)));
          if (!calm) x.animate([{filter: 'brightness(1)'}, {filter: 'brightness(2) hue-rotate(40deg)'}, {filter: 'none'}], {duration: 320});
          pos[q] = pos[q].map(i => (i === e.uid ? null : i));
          x.d.p = e.p;
          seat(e.p, e.uid);
          layout();
          await wait(520);
        }
      }
      // two units switch sides: strings from both, then each takes the other's place
      else if (e.k === 'trade') {
        const y = E[e.to],
          q = e.p;
        call('Switch sides', FXC.steal);
        say(x && y ? `${CARDS[x.d.id].n} and ${CARDS[y.d.id].n} switch sides` : 'Two units switch sides');
        play('fxsteal');
        if (x && y) {
          await Promise.all([ANI.strings(boxOf(rect(y)), boxOf(rect(x))), ANI.strings(boxOf(rect(x)), boxOf(rect(y)))]);
          pos[1 - q] = pos[1 - q].map(i => (i === e.uid ? e.to : i));
          pos[q] = pos[q].map(i => (i === e.to ? e.uid : i));
          x.d.p = q;
          y.d.p = 1 - q;
          layout();
          await wait(620);
        }
      } else if (e.k === 'cover') {
        if (x) {
          floatAt(x, 'Steps in', col.good);
          play('fxguard');
          ANI.shield(rect(x).x, rect(x).y, Math.min(44, rect(x).h * 0.42), '#ffcf3f');
          if (!calm) x.animate([{scale: 1}, {scale: 1.18}, {scale: 1}], {duration: 360});
        }
        await wait(420);
      } else if (e.k === 'note') {
        if (e.b && x) {
          const q = rect(x);
          if (e.t === 'Burn blocked') {
            call('Burn blocked', FXC.stop);
            play('fxburn');
            await ANI.burn(srcAt(e) || mid(), boxOf(q), 30, true);
            play('fxblock');
          } else {
            call('Burn halved', HUE.GU);
            play('fxguard');
          }
          ANI.shield(q.x, q.y, Math.min(50, q.h * 0.5), '#ffcf3f');
          await wait(300);
        } else {
          floatAt(x, e.t, col.good);
          await wait(350);
        }
      } else if (e.k === 'buff') {
        if (x) {
          const first = ev[i - 1]?.k !== 'buff' && ev[i - 1]?.k !== 'turn',
            m = [];
          if (e.src)
            for (let j = i; j < ev.length && ['buff', 'turn'].includes(ev[j].k); j++) if (ev[j].k === 'buff' && ev[j].src === e.src) m.push(ev[j]);
          if (!e.up) {
            call(`+${e.n} ATK`, FXC.up);
            play('fxup');
            (m.length ? m : [e]).forEach(z => {
              const y = E[z.uid];
              if (y) {
                z.up = ANI.up(boxOf(rect(y)));
              }
            });
          }
          await e.up;
          x.d.a += e.n || 0;
          dress(x, {});
          floatAt(x, '+' + e.n, col.gold);
        }
        await wait(ev[i + 1]?.up ? 60 : 200);
      }
      // damage comes off: golden thread closes the cracks, on all of them at once
      else if (e.k === 'heal') {
        if (x) {
          if (!e.mend) {
            const m = [];
            for (let j = i; j < ev.length && ev[j].k === 'heal'; j++) m.push(ev[j]);
            call('All damage removed', FXC.mend);
            play('fxraise', 0.8, 1.25);
            m.forEach(z => (z.mend = E[z.uid] ? ANI.mend(boxOf(rect(E[z.uid]))) : 1));
          }
          await e.mend;
          x.d.h += e.n;
          dress(x, {});
          floatAt(x, '+' + e.n + ' HP', col.good);
        }
        await wait(ev[i + 1]?.mend ? 60 : 320);
      } else if (e.k === 'draw') {
        if (e.src && ev[i - 1]?.k !== 'draw') call(e.p ? 'Rival draws' : 'Draw', FXC.draw);
        if (e.src) say(`${whoN(e.p, 'draw', 'draws')} a card`);
        if (!calm) {
          play('draw');
          const a = deckAt(e.p),
            t = e.p ? {...barOf(1), w: 30} : {...rect($('hand')), w: 60},
            g = spawn('WISP_f', {...a, w: 26}, true);
          if (e.src) ANI.trail(a, t, FXC.draw, 0.26);
          fly(g, t, 240).then(() => g.remove());
          await wait(e.src ? 230 : 130);
        }
      } else if (e.k === 'search') {
        say(`${whoN(e.p, 'add', 'adds')} ${n} to ${e.p ? 'their' : 'your'} hand`);
        await (e.from ? backCard(e.p, e.id, e.from === 'theirs') : findCard(e.p, e.id));
      } else if (e.k === 'count') {
        const y = e.stage != null ? $('stage' + e.stage) : x,
          more = ev[i + 1]?.k === 'count' && ev[i + 1].n > 0 === e.n > 0; // several cards at once
        if (y) {
          const c = counters(y, e.to);
          ANI.use(boxOf(rect(y)), '#ffd23f');
          if (c && !calm) c.animate([{scale: 1}, {scale: 1.8}, {scale: 1}], {duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)'});
        }
        if (!more) {
          call(e.n > 0 ? 'Rite Counter' : e.n < -1 ? 'Counters removed' : 'Counter removed', '#ffd23f');
          say(e.n > 0 ? `${n} has ${e.to} Rite Counter${e.to > 1 ? 's' : ''}` : `${-e.n} Rite Counter${e.n < -1 ? 's' : ''} removed from ${n}`);
          play(e.n > 0 ? 'draw' : 'fxuse', 0.9, e.n > 0 ? 1.3 : 1);
          await wait(380);
        }
      } else if (e.k === 'discard') {
        say(`${whoN(e.p, 'discard', 'discards')} ${n}`);
        await tossCard(e.p, e.id);
      } else if (e.k === 'mill') {
        say(`${n} goes from the deck to ${e.p ? 'the rival’s' : 'your'} discard pile`);
        await millCard(e.p, e.id);
      } else if (e.k === 'banish') {
        say(`${whoN(e.p, 'remove', 'removes')} ${n} from ${e.p ? 'their' : 'your'} discard pile`);
        const a = pileSpot(e.p),
          m = showAt(e.p),
          g = spawn(e.id, a, false, e.p);
        tagOn(g, 'Removed from the pile', FXC.gone);
        await fly(g, m, 300);
        await read(420);
        play('fxvanish');
        ANI.vanish({x: m.x, y: m.y, w: m.w, h: m.w * 1.4});
        if (!calm)
          await done(
            g.animate(
              [
                {opacity: 1, filter: 'none'},
                {opacity: 0, filter: 'brightness(3) blur(3px)'}
              ],
              {duration: 420}
            )
          );
        g.remove();
      } else if (e.k === 'safe') {
        floatAt(P, 'Shielded this turn', col.good);
        await wait(350);
      }
      // HP. Burn flies in as a fireball. Extra damage from a battle goes through as glass
      else if (e.k === 'hp') {
        const hot = e.why === 'Burn',
          b = rect(P);
        if (hot) {
          call(`Burn ${e.n}`, FXC.burn);
          play('fxburn');
          await ANI.burn(srcAt(e) || mid(), hpAt(e.p), e.n);
        } else if (e.why === 'Extra') {
          if (calm) await wait(400);
          // the card is already broken, so the blow can be seen going on to its owner
          if (!calm && ev[i - 1]?.k === 'hit') await wait(90);
          blow?.tag?.getAnimations().forEach(a => (a.playbackRate *= 3));
          call('Extra damage goes through', '#ff9fc8');
          play('fxpierce');
          await ANI.pierce(hurtAt || mid(), hpAt(e.p), blow?.c, heft(e.n));
        } else if (e.why === 'Price') {
          call(`The price: ${e.n} HP`, col.bad);
          await wait(300);
        }
        // how heavy it lands, and which way
        const straight = !e.why && blow && !blow.to,
          k = straight ? blow.k : heft(e.n),
          d = straight ? blow.d : blowOf(hurtAt || mid(), hpAt(e.p)),
          was = hp[e.p];
        hp[e.p] -= e.n;
        if (e.broke) {
          play('big', straight ? 0.75 : 1); // the blow itself was heard a moment ago
          play('shatter');
          hush(0.3, 1.4);
        } else if (!hot && e.why !== 'Extra') play('hurt', 0.45, [1, 0.9, 0.8][k]);
        P.innerHTML = who(e.p, hp[e.p], e.left) + (e.p ? '' : $('rift')?.outerHTML || '');
        drain(P, was, hp[e.p]);
        if (hot) shake(P, 8);
        else push(P, d, [7, 12, 18][k]);
        if (e.why === 'Extra') {
          const r = hpAt(e.p);
          ANI.strike({x: r.x, y: r.y, w: 60, h: [84, 100, 120][k]}, d, Math.min(k, 1), blow?.c || '#ff5fa8', 0.04, blow?.kind);
          thud(Math.min(k, 1), 0.7);
        }
        // the number and the breaking shield stand next to the panel, so the bar can be read
        const m = HEFT[e.broke ? 2 : k].num,
          s = Math.min(190, innerHeight * 0.3),
          by = q => ({x: b.x, y: b.y + (e.p ? 1 : -1) * (b.h / 2 + q)}),
          at = by(e.broke ? s * 0.55 : e.p ? m * 0.7 : m * 0.55);
        floatAt(at, '−' + e.n, null, m);
        if (e.broke) {
          ANI.crest(at, s, '#ffcf3f', d.cut, e.p ? 0.34 : -0.75); // your halves fly up, away from your HP
          shake($('board'), 10);
          rings(b, '#ffd25e', 1, 1.5);
          flash(e.p ? HOUSE[house[0]][0] : '#ff4f6a', 0.26, 420);
          bitsFrom(BIT[house[1 - e.p]], HOUSE[house[1 - e.p]], 18, {x: b.x, y: b.y, v: 560, life: 1.7});
          cheer(1 - e.p, 1, 'roar');
          call(
            e.left
              ? `${e.p ? 'Rival’s' : 'Your'} first shield breaks`
              : `${e.both ? 'Both shields break.' : `${e.p ? 'Rival’s' : 'Your'} last shield breaks.`} ${e.p ? 'They' : 'You'} draw 2`,
            e.p ? col.gold : col.bad
          );
        }
        say(hot ? `${e.src ? CARDS[e.src.id].n + ': ' : ''}Burn ${e.n} to ${e.p ? 'your rival' : 'you'}` : `${whoN(e.p, 'lose', 'loses')} ${e.n} HP`);
        await wait(e.broke ? (e.left ? 820 : 1150) : 460);
      } else if (e.k === 'open') {
        hush(0.2, 2.4);
        say(`${e.p ? 'Rival’s' : 'Your'} Rift opens`);
        await BM.opens(e.p, fast);
      } else if (e.k === 'deckout') say(e.p ? 'Rival’s deck ran out' : 'Your deck ran out');
    }
    const stay = keep && ghost;
    if (ghost && !stay) await burn();
    if (!stay) {
      dim(false);
      title('');
    }
    hold = false;
    if (r === run) fast = quick;
    fx.querySelectorAll('.gh').forEach(g => (g === ghost && stay) || g.remove());
    for (const k in E) E[k].style.opacity = '';
  }

  /* ---- sound: one sheet of effects and a looping song. Every note was written for this game. ---- */
  const SHEET = {
    'tap': [0.1, 0.16],
    'no': [0.34, 0.25],
    'draw': [0.67, 0.3],
    'play': [1.05, 0.55],
    'slam': [1.68, 0.55],
    'lock': [2.31, 0.45],
    'magic': [2.84, 1.1],
    'hit': [4.02, 0.45],
    'big': [4.55, 1.5],
    'hurt': [6.13, 0.6],
    'shatter': [6.81, 1.2],
    'flip': [8.09, 1.2],
    'rift': [9.37, 2.3],
    'open': [11.75, 2.6],
    'turn': [14.43, 0.9],
    'foe': [15.41, 0.9],
    'cheer': [16.39, 1.8],
    'roar': [18.27, 3.2],
    'ooh': [21.55, 1.3],
    'win': [22.93, 4.6],
    'lose': [27.61, 3.4],
    'star_CHIM_k': [31.09, 3.0],
    'star_HARV_n': [34.17, 3.2],
    'star_TITAN_g': [37.45, 3.0],
    'star_SUN_f': [40.53, 3.2],
    'star_ZOOM_b': [43.81, 3.0],
    'star_CHEF_h': [46.89, 3.1],
    'star_DIVS_k': [50.07, 3.8],
    'star_DIVH_k': [53.95, 3.9],
    'star_DIVB_k': [57.93, 3.7],
    'burn': [61.71, 1.0],
    'shake': [62.79, 0.5],
    'tear': [63.37, 1.1],
    'r1': [64.55, 0.8],
    'r2': [65.43, 0.9],
    'r3': [66.41, 1.2],
    'r4': [67.69, 1.7],
    'r5': [69.47, 2.4],
    'r6': [71.95, 3.4],
    'gift': [75.43, 1.3]
  };
  // The sounds of card effects, one for each kind.
  const FXS = {
    'fxuse': [0.0, 0.652],
    'fxtrap': [0.712, 1.553],
    'fxburn': [2.326, 1.161],
    'fxhit': [3.547, 0.572],
    'fxdestroy': [4.179, 1.017],
    'fxsilence': [5.256, 0.927],
    'fxsleep': [6.242, 2.457],
    'fxfind': [8.759, 1.211],
    'fxraise': [10.03, 2.305],
    'fxcall': [12.394, 0.92],
    'fxdiscard': [13.374, 0.616],
    'fxmill': [14.05, 0.547],
    'fxgust': [14.657, 2.13],
    'fxup': [16.847, 0.636],
    'fxsteal': [17.543, 0.975],
    'fxblock': [18.578, 0.779],
    'fxpop': [19.418, 0.42],
    'fxvanish': [19.898, 2.252],
    'fxsneak': [22.21, 0.639],
    'fxpierce': [22.909, 0.844],
    'fxguard': [23.813, 0.449],
    'fxchain': [24.322, 0.75]
  };
  // The songs are listed in tracks.js. Each one starts at its beginning and then repeats from `from` to `to`.
  const SONGS = window.TRACKS,
    BATTLE = ['skylark', 'nightglass', 'tour', 'front', 'sleep', 'diner2', 'rooftop', 'backstage', 'mirrors', 'encore', 'boss'],
    THEME = {
      k: 'skylark',
      n: 'nightglass',
      g: 'tour',
      f: 'front',
      b: 'sleep',
      h: 'diner2',
      m: 'mirrors',
      p: 'rooftop',
      r: 'encore',
      i: 'backstage',
      z: 'front'
    };
  let turnOf = 0,
    ac,
    fxOut,
    songOut,
    duckOut,
    sheet_,
    sheetAt = 0,
    sheet2_,
    sheet2At = 0,
    want = '',
    now_ = '',
    src = null,
    songAt = 0,
    musicOn = store.get('music', true),
    songPick = store.get('song', 'auto');
  if (songPick !== 'auto' && !BATTLE.includes(songPick)) songPick = 'auto';
  const raw = {},
    grab = f =>
      (raw[f] =
        raw[f] ||
        fetch(`snd/${f}.mp3`)
          .then(r => {
            if (!r.ok) throw Error(f);
            return r.arrayBuffer();
          })
          .catch(() => {
            delete raw[f];
            return null;
          }));
  const decode = async f => {
    const b = await grab(f);
    delete raw[f];
    return b && ac ? await ac.decodeAudioData(b.slice(0)) : null;
  };
  function wake() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        fxOut = ac.createGain();
        songOut = ac.createGain();
        duckOut = ac.createGain();
        fxOut.gain.value = 0.9;
        songOut.gain.value = 0.42;
        songOut.connect(duckOut).connect(ac.destination);
        fxOut.connect(ac.destination);
        decode('sfx')
          .then(b => {
            if (!b) return;
            const d = b.getChannelData(0);
            let i = 0;
            while (i < d.length && Math.abs(d[i]) < 0.4) i++;
            sheetAt = i / b.sampleRate;
            sheet_ = b;
          })
          .catch(() => {});
        decode('cardfx')
          .then(b => {
            if (!b) return;
            const d = b.getChannelData(0);
            let i = 0;
            while (i < d.length && Math.abs(d[i]) < 0.4) i++;
            sheet2At = i / b.sampleRate;
            sheet2_ = b;
          })
          .catch(() => {});
      }
      if (ac.state !== 'running' && !document.hidden) ac.resume();
      if (want && !box?.lead) music(want);
    } catch {}
  }
  for (const e of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(e, wake, {capture: true, passive: true});
  document.addEventListener('visibilitychange', () => {
    if (ac) document.hidden ? ac.suspend() : ac.resume();
  });
  function play(k, vol = 1, rate = 1) {
    const t = FXS[k],
      B = t ? sheet2_ : sheet_,
      T = t || SHEET[k];
    if (!sound || !B || !T || ac.state !== 'running') return;
    try {
      const s = ac.createBufferSource(),
        g = ac.createGain();
      s.buffer = B;
      s.playbackRate.value = rate;
      g.gain.value = vol;
      s.connect(g).connect(fxOut);
      s.start(0, (t ? sheet2At : sheetAt) + T[0], T[1]);
    } catch {}
  }
  // Only the newest request may start a song, so quick changes never leave two playing.
  // jukebox.js plays them and moves on to another one by itself.
  let box = null;
  const pickOnly = () => songPick !== 'auto' && G;
  function music(k, then, more) {
    want = then || k;
    if (!ac) return;
    box ||= jukebox({
      ac,
      grab: decode,
      out: songOut,
      tell: (m, x) => {
        now_ = x || '';
        np(m);
      }
    });
    box.play(musicOn ? k : '', {only: k === songPick, then, more});
  }
  // A short song for a win or a loss, then on to the next one. With the music off, the old sound effect plays.
  const cue = (k, then) => {
    if (musicOn && ac && SONGS[k]) music(k, then);
    else {
      play(k);
      want = then;
    }
  };
  // The line in the settings that says what you're hearing.
  let npAt = '';
  function npText() {
    return !musicOn
      ? 'Music is off'
      : npAt === 'on' && SONGS[now_]
        ? `Now playing: ${SONGS[now_].n}`
        : npAt === 'fail'
          ? 'The song couldn’t load. Check your connection, then pick it again.'
          : 'Loading the song…';
  }
  function np(k) {
    npAt = k;
    const e = $('np');
    if (e) e.textContent = npText();
  }
  // Turn the song down for a moment so a big sound has room.
  function hush(to, secs) {
    if (!ac) return;
    const g = duckOut.gain,
      t = ac.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(to, t + 0.12);
    g.setValueAtTime(to, t + Math.max(0.15, secs));
    g.linearRampToValueAtTime(1, t + secs + 1.1);
  }
  const beatNow = () => box?.beat() ?? (performance.now() / 1000) * 1.7;
  const matchSong = () => (songPick === 'auto' ? THEME[house[0]] : songPick);
  grab('sfx');
  grab('cardfx');
  grab('main');

  /* ---- the venue: each crew's own stage, its lights, and the crowd in front of it ---- */
  const HOUSE = {
      k: ['#7de8d2', '#ff7a66', '#eafffb'],
      n: ['#b98cff', '#ff5fa8', '#ffd25e'],
      g: ['#ffb45a', '#ff8a4a', '#e6d08a'],
      f: ['#ffd25e', '#ff4f6a', '#7f9dff'],
      b: ['#8fa8ff', '#ffd76a', '#ff9a76'],
      h: ['#ff6fa8', '#ff4538', '#ffe2ae'],
      m: ['#ff5a4a', '#ffd27a', '#ffe9c4'],
      p: ['#3fc79a', '#5f9dff', '#fff1d0'],
      r: ['#ff8f5a', '#8f7dff', '#ffd9a0'],
      i: ['#7df0d0', '#ff8fd0', '#fff6c8'],
      z: ['#4fc3ff', '#ffd23f', '#ff7a8a']
    },
    CREWS = openCrews(); // the crews whose cards are all finished
  const crewOf = k => {
    if (TAG[k] || DECKS[k]?.crew) return TAG[k] || DECKS[k].crew;
    const c = {};
    for (const i of [...(DECKS[k]?.list || []), ...(DECKS[k]?.rifts || [])]) {
      const t = tagOf(i);
      if (t) c[t] = (c[t] || 0) + 1;
    }
    return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || 'k';
  };
  let house = ['k', 'n'];
  const DAY = {RAMP: 'r', SUDS: 'i', BOOTH: 'z'}; // the Stages by daylight and their crews. The table makes them a little darker, so everything on it can be read (table.css)
  function setHouse() {
    G.p.forEach((q, p) => {
      for (const i of q.rifts) if (STAR[i]) new Image().src = `art/star/${big(i, p)}.webp`;
    });
    house = [crewOf(me().d), crewOf(foe().d)];
    for (const p of [0, 1]) {
      $('v' + p).style.backgroundImage = `url(art/bg/${house[p]}.webp)`;
      $('v' + p).classList.toggle('lit', Object.values(DAY).includes(house[p]));
      document.querySelectorAll('.bm.p' + p).forEach((b, i) => b.style.setProperty('--b', HOUSE[house[p]][i % 2]));
    }
  }
  const cv = $('crowd'),
    cx = cv.getContext('2d');
  let fans = [],
    heat = 0,
    hotP = 0,
    crowdOn = 0,
    cw = 0,
    chh = 0,
    cy0 = 0;
  const orb = c => {
      const o = document.createElement('canvas');
      o.width = o.height = 48;
      const x = o.getContext('2d'),
        g = x.createRadialGradient(24, 24, 1, 24, 24, 24);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.18, c);
      g.addColorStop(0.45, c + '66');
      g.addColorStop(1, c + '00');
      x.fillStyle = g;
      x.fillRect(0, 0, 48, 48);
      return o;
    },
    orbs = {};
  // Put the two stages either side of the middle strip, and the crowd along the bottom of the screen.
  function placeVenue() {
    const g = $('game'),
      r = g.getBoundingClientRect(),
      z = zone.getBoundingClientRect(),
      m = z.top - r.top + L.hm + 2 * L.g + L.B + L.mid / 2,
      h = $('hand').getBoundingClientRect(),
      y0 = (h.top > z.bottom - 8 || (h.top > r.bottom - 200 && innerHeight > 500) ? h.top : r.bottom - 34) - r.top - 26; // the hand can also sit beside the table
    g.style.setProperty('--m', m + 'px');
    g.style.setProperty('--y', y0 + 'px');
    const w = r.width,
      H = r.height - y0;
    if (w === cw && H === chh && fans.length) return;
    cw = w;
    chh = H;
    const d = Math.min(2, devicePixelRatio || 1);
    cv.width = w * d;
    cv.height = H * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
    fans = [];
    const rows = w > 900 ? 5 : 4;
    for (let k = 0; k < rows; k++) {
      const s = 0.45 + k * 0.2,
        st = w > 900 ? 26 * s + 8 : 20 * s + 6;
      for (let x = -10 + ((k % 2) * st) / 2; x < w + 10; x += st)
        fans.push({
          x: x + (Math.random() - 0.5) * st * 0.5,
          y: 14 + (H - 4) * Math.pow((k + 1) / rows, 1.15) * 0.86 + Math.random() * 7,
          s,
          ph: Math.random() * 6.28,
          c: Math.random() < 0.62 ? 0 : Math.random() < 0.75 ? 1 : 2,
          lit: Math.random() < 0.72
        });
    }
  }
  function drawCrowd() {
    cx.clearRect(0, 0, cw, chh);
    const b = beatNow(),
      pal = HOUSE[house[heat > 0.12 ? hotP : 0]],
      up = Math.min(1, heat);
    for (const f of fans) {
      const hop = up * Math.abs(Math.sin(b * 3.1416 + f.ph * 0.4)) * 13 * f.s,
        y = f.y - hop,
        r = 8.5 * f.s;
      cx.fillStyle = '#0a0720';
      cx.beginPath();
      cx.arc(f.x, y, r, 0, 6.3);
      cx.fill();
      cx.fillRect(f.x - r * 1.5, y + r * 0.8, r * 3, 40);
      if (!f.lit && up < 0.35) continue;
      const a = Math.sin(b * 1.5708 + f.x * 0.012) * 0.42 + Math.sin(f.ph) * 0.16,
        l = (17 + up * 9) * f.s,
        x1 = f.x + r * 0.9,
        y1 = y + 1,
        x2 = x1 + Math.sin(a) * l,
        y2 = y1 - Math.cos(a) * l,
        c = pal[f.c];
      cx.globalAlpha = 0.5 + 0.5 * up;
      cx.strokeStyle = c;
      cx.lineWidth = 3.2 * f.s;
      cx.lineCap = 'round';
      cx.beginPath();
      cx.moveTo(x1, y1);
      cx.lineTo(x2, y2);
      cx.stroke();
      cx.globalCompositeOperation = 'lighter';
      cx.globalAlpha = 0.34 + 0.6 * up;
      const o = (orbs[c] = orbs[c] || orb(c)),
        z = (24 + up * 18) * f.s;
      cx.drawImage(o, x2 - z / 2, y2 - z / 2, z, z);
      cx.globalCompositeOperation = 'source-over';
      cx.globalAlpha = 1;
    }
  }
  let tick_ = 0;
  function crowdLoop() {
    if (!crowdOn) return;
    requestAnimationFrame(crowdLoop);
    if (++tick_ % 2 || document.hidden) return;
    heat *= 0.982;
    drawCrowd();
  }
  function crowd(on) {
    if (!on) {
      crowdOn = 0;
      return;
    }
    if (calm) {
      drawCrowd();
      return;
    }
    if (!crowdOn) {
      crowdOn = 1;
      crowdLoop();
    }
  }
  // Something big happened for one side: their colours light up the crowd and the beams swing.
  let beamT;
  function cheer(p, n, snd = '') {
    hotP = p;
    heat = Math.max(heat, n);
    if (snd) play(snd, 0.55 + 0.45 * n);
    if (calm) {
      heat = 0;
      return;
    }
    document.querySelectorAll('.bm').forEach((b, i) => {
      b.style.setProperty('--b', HOUSE[house[p]][i % 2]);
      b.classList.add('hot');
    });
    clearTimeout(beamT);
    beamT = setTimeout(
      () => {
        document.querySelectorAll('.bm').forEach(b => b.classList.remove('hot'));
        for (const q of [0, 1]) document.querySelectorAll('.bm.p' + q).forEach((b, i) => b.style.setProperty('--b', HOUSE[house[q]][i % 2]));
      },
      700 + 900 * n
    );
  }
  function flash(c, a = 0.7, ms = 420) {
    if (calm) return;
    const d = document.createElement('div');
    d.className = 'flash';
    d.style.background = c;
    document.body.append(d);
    d.animate([{opacity: a}, {opacity: 0}], {duration: ms, easing: 'ease-out', fill: 'both'}).onfinish = () => d.remove();
  }

  /* ---- flying bits: feathers, mirror pieces, sparks, confetti, paper stars and fries ---- */
  const pc = $('pop'),
    px = pc.getContext('2d');
  let bits = [],
    popOn = false;
  const BIT = {k: 'feather', n: 'shard', g: 'spark', f: 'paper', b: 'star', h: 'fry', m: 'paper', p: 'drop', r: 'feather', i: 'drop', z: 'star'};
  function sizePop() {
    const d = Math.min(2, devicePixelRatio || 1),
      w = innerWidth,
      h = innerHeight;
    if (pc.width !== Math.round(w * d) || pc.height !== Math.round(h * d)) {
      pc.width = Math.round(w * d);
      pc.height = Math.round(h * d);
    }
    px.setTransform(d, 0, 0, d, 0, 0);
  }
  // kind, colours, how many; from a point (burst) or from the top of the screen (rain)
  function bitsFrom(kind, cols, n, o = {}) {
    if (calm) return;
    sizePop();
    const W = innerWidth,
      H = innerHeight;
    for (let i = 0; i < n; i++) {
      const a = o.x == null ? 0 : Math.random() * 6.283,
        v = (o.v || 620) * (0.35 + Math.random() * 0.8);
      bits.push({
        k: kind,
        c: cols[Math.floor(Math.random() * cols.length)],
        x: o.x ?? Math.random() * W,
        y: o.x == null ? -20 - Math.random() * H * 0.6 : o.y,
        vx: o.x == null ? (Math.random() - 0.5) * 60 : Math.cos(a) * v,
        vy: o.x == null ? 120 + Math.random() * 160 : Math.sin(a) * v - (o.up || 120),
        r: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 7,
        s: (o.s || 1) * (0.6 + Math.random() * 0.8),
        t: 0,
        life: (o.life || 2.4) * (0.7 + Math.random() * 0.6),
        fl: Math.random() * 6.28
      });
    }
    if (!popOn) {
      popOn = true;
      let l = performance.now();
      const f = t => {
        const dt = Math.min(0.04, (t - l) / 1000);
        l = t;
        px.clearRect(0, 0, innerWidth, innerHeight);
        bits = bits.filter(b => (b.t += dt) < b.life && b.y < innerHeight + 40);
        for (const b of bits) drawBit(b, dt);
        if (bits.length) requestAnimationFrame(f);
        else {
          popOn = false;
          px.clearRect(0, 0, innerWidth, innerHeight);
        }
      };
      requestAnimationFrame(f);
    }
  }
  function drawBit(b, dt) {
    const light = b.k === 'feather' || b.k === 'paper' || b.k === 'star';
    b.vx *= 1 - dt * (light ? 1.9 : 1.1);
    b.vy = b.vy * (1 - dt * (light ? 1.7 : 0.6)) + dt * (b.k === 'ember' ? -300 : b.k === 'spark' ? 520 : light ? 230 : 640);
    b.x += b.vx * dt + (light ? Math.sin(b.t * 3 + b.fl) * 26 * dt : 0);
    b.y += b.vy * dt;
    b.r += b.vr * dt * (light ? 0.55 : 1);
    px.save();
    px.globalAlpha = Math.min(1, (b.life - b.t) * 2.2);
    px.translate(b.x, b.y);
    px.scale(b.s, b.s);
    if (b.k === 'ember') {
      const q = 1 - b.t / b.life;
      px.globalCompositeOperation = 'lighter';
      px.fillStyle = b.c;
      px.beginPath();
      px.arc(0, 0, 3 + 8 * q, 0, 6.3);
      px.fill();
      px.fillStyle = '#fff6c8';
      px.beginPath();
      px.arc(0, 0, 1 + 3.4 * q, 0, 6.3);
      px.fill();
    } else if (b.k === 'spark') {
      px.rotate(Math.atan2(b.vy, b.vx));
      px.fillStyle = b.c;
      px.fillRect(-11, -1.4, 22, 2.8);
      px.fillStyle = '#fff';
      px.fillRect(4, -1, 7, 2);
    } else if (b.k === 'drop') {
      const q = Math.min(1.7, 1 + Math.hypot(b.vx, b.vy) / 900);
      px.rotate(Math.atan2(b.vy, b.vx));
      px.scale(q, 1 / Math.sqrt(q));
      px.fillStyle = b.c;
      px.beginPath();
      px.moveTo(-15, 0);
      px.quadraticCurveTo(-6, -7, 1, -7.5);
      px.arc(1, 0, 7.5, -1.571, 1.571);
      px.quadraticCurveTo(-6, 7, -15, 0);
      px.fill();
      px.fillStyle = '#0003';
      px.beginPath();
      px.ellipse(1.5, 3.4, 5, 2.4, 0, 0, 6.3);
      px.fill();
      px.fillStyle = '#ffffffe6';
      px.beginPath();
      px.ellipse(1.5, -3.4, 3.6, 1.7, -0.2, 0, 6.3);
      px.fill();
    } else {
      px.rotate(b.r);
      if (b.k === 'paper') {
        px.scale(1, Math.cos(b.t * 7 + b.fl));
        px.fillStyle = b.c;
        px.fillRect(-6, -4, 12, 8);
      } else if (b.k === 'star') {
        px.fillStyle = b.c;
        px.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 4.2 : 9.5,
            a = i * 0.6283 - 1.5708;
          px.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        px.closePath();
        px.fill();
      } else if (b.k === 'fry') {
        px.fillStyle = '#c97a12';
        px.fillRect(-4, -14, 8, 28);
        px.fillStyle = b.fl > 3 ? '#ffd45c' : '#ffc23e';
        px.fillRect(-4, -14, 5.4, 27);
        px.fillStyle = '#fff3bf';
        px.fillRect(-3, -13, 1.6, 24);
      } else if (b.k === 'shard') {
        px.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(b.t * 4 + b.fl)));
        px.fillStyle = b.c;
        px.beginPath();
        px.moveTo(-9, 7);
        px.lineTo(1, -13);
        px.lineTo(8, 9);
        px.closePath();
        px.fill();
        px.fillStyle = '#ffffffb0';
        px.beginPath();
        px.moveTo(-9, 7);
        px.lineTo(1, -13);
        px.lineTo(0, 3);
        px.closePath();
        px.fill();
      } else {
        px.fillStyle = b.c;
        px.beginPath();
        px.moveTo(-17, 5);
        px.quadraticCurveTo(-6, -11, 17, -5);
        px.quadraticCurveTo(5, 8, -17, 5);
        px.fill();
        px.strokeStyle = '#0002';
        px.lineWidth = 1;
        px.beginPath();
        px.moveTo(-20, 7);
        px.quadraticCurveTo(0, 0, 14, -4);
        px.stroke();
      }
    }
    px.restore();
  }

  /* ---- star entrances: each crew's boss arrives in their own way ---- */
  // a: when the picture is fully open, b: when the name lands (both timed to that boss's own sound), end: total length, all in ms
  const STAR = {
    CHIM_k: {c: 'k', a: 260, b: 920, end: 2700},
    HARV_n: {c: 'n', a: 500, b: 1300, end: 3000},
    TITAN_g: {c: 'g', a: 300, b: 900, end: 2700},
    SUN_f: {c: 'f', a: 520, b: 1430, end: 3000},
    ZOOM_b: {c: 'b', a: 320, b: 1220, end: 2800},
    CHEF_h: {c: 'h', a: 340, b: 1080, end: 2900},
    // the three heroes of the story. snd: whose sound they borrow
    RISE_r: {c: 'r', a: 300, b: 900, end: 2800, snd: 'TITAN_g'},
    FLOOR_i: {c: 'i', a: 320, b: 1220, end: 3000, snd: 'ZOOM_b'},
    AIM_z: {c: 'z', a: 520, b: 1430, end: 3200, snd: 'SUN_f'},
    // the curtain of masks opens around the host, the painted screen bursts
    HOST_m: {c: 'm', a: 500, b: 1300, end: 3100, snd: 'HARV_n'},
    FIVE_p: {c: 'p', a: 340, b: 1080, end: 3000, snd: 'CHEF_h'},
    // the divine cards: their own opening shape (o), colors and flying slime
    DIVS_k: {c: 'k', o: 'river', a: 620, b: 1400, end: 3500, pal: ['#74f2d6', '#a06bff', '#ff9af0'], bit: 'drop'},
    DIVH_k: {c: 'k', o: 'eclipse', a: 900, b: 1560, end: 3600, pal: ['#eef0ff', '#8f9dff', '#ffc9f4'], bit: 'drop'},
    DIVB_k: {c: 'k', o: 'thunder', a: 360, b: 1240, end: 3400, pal: ['#ffc23c', '#ff5fae', '#ff8a3a'], bit: 'drop'}
  };
  let stars = store.get('stars', true);
  const fanCut = d => {
    const p = ['50% 112%'];
    for (let i = 0; i <= 8; i++) {
      const a = ((-d + (2 * d * i) / 8) * Math.PI) / 180;
      p.push(`${(50 + 230 * Math.sin(a)).toFixed(1)}% ${(112 - 170 * Math.cos(a)).toFixed(1)}%`);
    }
    return `polygon(${p.join(',')})`;
  };
  const starCut = r =>
    `polygon(${Array.from({length: 10}, (_, i) => {
      const a = (i / 10) * 6.2832 - 1.5708,
        l = i % 2 ? r * 0.48 : r;
      return `${(50 + l * Math.cos(a) * 1.5).toFixed(1)}% ${(32 + l * Math.sin(a)).toFixed(1)}%`;
    }).join(',')})`;
  const OPENS = {
    k: [0, 12, 30, 52, 74, 90].map((d, i) => ({clipPath: fanCut(d), offset: [0, 0.3, 0.52, 0.72, 0.88, 1][i]})),
    g: [
      {clipPath: 'inset(100% 0 0 0)'},
      {clipPath: 'inset(62% 0 0 0)', offset: 0.45},
      {clipPath: 'inset(66% 0 0 0)', offset: 0.6},
      {clipPath: 'inset(0 0 0 0)'}
    ],
    f: [
      {clipPath: 'circle(0% at 50% 28%)'},
      {clipPath: 'circle(17% at 38% 30%)', offset: 0.35},
      {clipPath: 'circle(19% at 60% 27%)', offset: 0.62},
      {clipPath: 'circle(17% at 50% 28%)', offset: 0.78},
      {clipPath: 'circle(150% at 50% 28%)'}
    ],
    h: [
      [0, 0],
      [4, 0.34],
      [7, 0.5],
      [60, 1]
    ].map(([d, offset]) => ({clipPath: `polygon(${-d}% ${100 - d}%,${d}% ${100 + d}%,${100 + d}% ${d}%,${100 - d}% ${-d}%)`, offset})),
    b: [
      {clipPath: 'circle(0% at 50% 34%)'},
      {clipPath: 'circle(52% at 50% 34%)', offset: 0.55},
      {clipPath: 'circle(38% at 50% 34%)', offset: 0.72},
      {clipPath: 'circle(150% at 50% 34%)'}
    ]
  };
  const drip = (y, h) => {
      const L = [
          [5, 0.5, 4],
          [15, 0.95, 5],
          [25, 0.3, 4],
          [35, 0.7, 5.5],
          [49, 1, 6],
          [61, 0.4, 4.5],
          [71, 0.85, 5],
          [82, 0.35, 4],
          [92, 0.75, 5]
        ],
        p = ['0% -5%'];
      for (let i = 0; i <= 110; i++) {
        const x = (i / 110) * 100;
        let d = 0.05 * Math.sin(x * 0.37);
        for (const [c, k, w] of L) {
          const u = (x - c) / w;
          if (u * u < 1) d = Math.max(d, k * (1 - u * u) ** 0.38);
        }
        p.push(`${x.toFixed(1)}% ${(y + h * d).toFixed(1)}%`);
      }
      p.push('100% -5%');
      return `polygon(${p.join(',')})`;
    },
    splat = (r, k) => {
      const p = [];
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * 6.2832,
          l = 1 + k * (0.62 * Math.max(0, Math.cos(a * 9)) ** 3 + 0.2 * Math.sin(a * 4 + 1));
        p.push(`${(48 + r * l * Math.cos(a) * 1.5).toFixed(1)}% ${(40 + r * l * Math.sin(a)).toFixed(1)}%`);
      }
      return `polygon(${p.join(',')})`;
    };
  // Dawn: the first light is one line over the whole sky. The wash: a drum that fills the screen. The booth: a star that bursts.
  OPENS.r = [
    {clipPath: 'inset(37% 100% 62.4% 0)'},
    {clipPath: 'inset(37% 0 62.4% 0)', offset: 0.42},
    {clipPath: 'inset(33% 0 58% 0)', offset: 0.6},
    {clipPath: 'inset(0 0 0 0)'}
  ];
  OPENS.i = [
    {clipPath: 'circle(0% at 50% 32%)'},
    {clipPath: 'circle(24% at 50% 32%)', offset: 0.4},
    {clipPath: 'circle(21% at 50% 32%)', offset: 0.66},
    {clipPath: 'circle(150% at 50% 32%)'}
  ];
  OPENS.z = [0, 15, 12, 190].map((r, i) => ({clipPath: starCut(r), offset: [0, 0.34, 0.62, 1][i]}));
  OPENS.m = [
    {clipPath: 'inset(0 50% 0 50%)'},
    {clipPath: 'inset(0 31% 0 31%)', offset: 0.34},
    {clipPath: 'inset(0 36% 0 36%)', offset: 0.68},
    {clipPath: 'inset(0 0 0 0)'}
  ];
  OPENS.p = [{clipPath: splat(0, 0)}, {clipPath: splat(21, 0.8), offset: 0.38}, {clipPath: splat(18, 1), offset: 0.6}, {clipPath: splat(120, 0.3)}];
  OPENS.river = [{clipPath: drip(-6, 0)}, {clipPath: drip(4, 30), offset: 0.3}, {clipPath: drip(22, 46), offset: 0.62}, {clipPath: drip(112, 40)}];
  OPENS.eclipse = [
    {clipPath: 'circle(0% at 50% 24%)'},
    {clipPath: 'circle(23% at 50% 24%)', offset: 0.3},
    {clipPath: 'circle(20% at 50% 24%)', offset: 0.72},
    {clipPath: 'circle(150% at 50% 24%)'}
  ];
  OPENS.thunder = [
    {clipPath: splat(0, 0)},
    {clipPath: splat(17, 1.15), offset: 0.3},
    {clipPath: splat(14, 0.7), offset: 0.5},
    {clipPath: splat(120, 0.3)}
  ];
  const SLICE = [
    '0 0,34% 0,20% 100%,0 100%',
    '34% 0,52% 0,44% 100%,20% 100%',
    '52% 0,70% 0,63% 100%,44% 100%',
    '70% 0,88% 0,84% 100%,63% 100%',
    '88% 0,100% 0,100% 100%,84% 100%'
  ];
  const big = (id, p) => {
    const k = skin(id, p);
    return k.endsWith('_ka') ? k : id;
  }; // which picture the entrance shows
  async function entrance(id, p) {
    const S = STAR[id],
      o = $('boss'),
      c = CARDS[id],
      pal = S.pal || HOUSE[S.c],
      bit = S.bit || BIT[S.c],
      u = `art/star/${big(id, p)}.webp`,
      im = new Image();
    im.src = u;
    await Promise.race([im.decode().catch(() => {}), wait(1500)]);
    if (!G || !im.naturalWidth) return false;
    const full = S.c === 'n' && !calm;
    o.style.setProperty('--a', pal[0]);
    o.style.setProperty('--b', pal[1]);
    o.innerHTML = `<div class="sbg" style="background-image:url(${u})"></div><div class="sart">${full ? SLICE.map((s, i) => `<img src="${u}" alt="" style="clip-path:polygon(${s})">`).join('') : `<img src="${u}" alt="">`}</div><div class="sry"></div><div class="sgl"></div><div class="sdk"></div><div class="snm"><small>${p ? 'Your rival’s Rift Summon' : 'Rift Summon'}</small><h2>${c.n
      .split(' ')
      .map(w => `<span>${w}</span>`)
      .join(' ')}</h2></div><em>Tap to skip</em>`;
    o.classList.toggle('fans', !calm);
    o.hidden = false;
    const r = run,
      all = [],
      A = (e, k, t) => {
        const a = e.animate(k, {fill: 'both', ...t});
        all.push(a);
        return a;
      },
      art = o.querySelector('.sart'),
      nm = o.querySelector('.snm'),
      imgs = [...art.children];
    let skip;
    const tapped = new Promise(z => (skip = z));
    o.onclick = () => skip(true);
    const nap = ms => Promise.race([wait(ms), tapped]);
    play('star_' + (S.snd || id));
    hush(0.12, S.end / 1000);
    if (calm) {
      await nap(1700);
      o.hidden = true;
      o.innerHTML = '';
      return true;
    }
    A(o.querySelector('.sbg'), [{opacity: 0}, {opacity: 1}], {duration: S.a});
    if (full)
      imgs.forEach((e, i) =>
        A(e, [{transform: `translateY(${i % 2 ? -115 : 115}%) rotate(${i % 2 ? 5 : -5}deg)`}, {transform: 'translateY(0) rotate(0)'}], {
          duration: S.a - i * 18,
          delay: i * 18,
          easing: 'cubic-bezier(.6,0,.2,1)'
        })
      );
    else A(art, OPENS[S.o || S.c], {duration: S.a, easing: 'ease-out'});
    A(art, [{scale: 1.3}, {scale: 1.12}], {duration: S.b, easing: 'cubic-bezier(.1,.7,.3,1)'});
    if (S.c === 'i') A(art, [{rotate: '-26deg'}, {rotate: '0deg'}], {duration: S.a * 1.5, easing: 'cubic-bezier(.1,.7,.3,1)'}); // out of the drum
    A(nm, [{opacity: 0}, {opacity: 0}], {duration: S.b});
    if (!(await nap(S.a))) {
      flash(pal[0], 0.42, 340);
      bitsFrom(bit, pal, 26, {x: innerWidth / 2, y: innerHeight * 0.45, v: 760, life: 2});
      if (!(await nap(S.b - S.a))) {
        flash('#fff', 0.38, 280);
        A(
          art,
          [
            {scale: 1.2, translate: '0 0'},
            {scale: 1, translate: '0 0'}
          ],
          {duration: 260, easing: 'cubic-bezier(.1,.9,.2,1)'}
        );
        shake(o, 12);
        // the house lights turn, a gleam runs over the picture, and the hall lifts its light sticks
        const ray = o.querySelector('.sry'),
          show = S.end - S.b;
        A(ray, [{opacity: 0}, {opacity: 0.85, offset: 0.12}, {opacity: 0.4}], {duration: show});
        A(ray, [{rotate: '0deg'}, {rotate: '34deg'}], {duration: show, easing: 'ease-out'});
        A(
          o.querySelector('.sgl'),
          [
            {opacity: 1, translate: '-60% 0'},
            {opacity: 1, translate: '60% 0'}
          ],
          {duration: 620, delay: 180, easing: 'ease-in-out'}
        );
        nm.before(BM.sticks(o, [pal[0], pal[1], '#fff3cf']));
        const echo = nm.querySelector('h2').cloneNode(true);
        echo.className = 'secho';
        echo.setAttribute('aria-hidden', 'true');
        nm.append(echo);
        A(
          echo,
          [
            {opacity: 0.9, scale: 1},
            {opacity: 0, scale: 1.55}
          ],
          {duration: 620, easing: 'cubic-bezier(.1,.7,.3,1)'}
        );
        A(
          nm,
          [
            {opacity: 0, transform: 'translateX(-16%) scale(1.25)'},
            {opacity: 1, transform: 'none'}
          ],
          {duration: 220, easing: 'cubic-bezier(.1,.9,.2,1)'}
        );
        nm.querySelectorAll('h2:not(.secho) span').forEach((s, i) =>
          A(
            s,
            [
              {transform: 'translateY(60%)', opacity: 0},
              {transform: 'none', opacity: 1}
            ],
            {duration: 260, delay: i * 60, easing: 'cubic-bezier(.1,1.3,.4,1)'}
          )
        );
        bitsFrom(bit, pal, 60, {x: innerWidth / 2, y: innerHeight * 0.62, v: 900, up: 420, life: 2.6});
        cheer(p, 1);
        A(art, [{scale: 1}, {scale: 1.08}], {duration: S.end - S.b, delay: 260, easing: 'ease-out'});
        await nap(S.end - S.b);
      }
    }
    // the picture folds up into the card that stands there next
    if (r === run) {
      const m = mid(),
        [x, y] = [(innerWidth - m.w) / 2, m.y - m.w * 0.7];
      A(nm, [{opacity: 1}, {opacity: 0}], {duration: 90});
      await Promise.race([
        A(
          o,
          [{clipPath: 'inset(0 0 0 0 round 0px)'}, {clipPath: `inset(${y}px ${x}px ${innerHeight - y - m.w * 1.4}px ${x}px round ${m.w * 0.05}px)`}],
          {
            duration: 210,
            easing: 'cubic-bezier(.6,0,.9,.6)'
          }
        ).finished.catch(() => {}),
        new Promise(z => setTimeout(z, 500))
      ]);
      flash('#fff', 0.5, 380);
    }
    all.forEach(a => a.cancel());
    o.hidden = true;
    o.innerHTML = '';
    return true;
  }

  /* ---- sheets ---- */
  let shut = null,
    sheetFrom = null; // the button that opened the sheet
  const FRONT = ['menu', 'free'], // the screens before a match
    behind = off => FRONT.forEach(k => ($(k).inert = off)); // out of reach while something lies on top
  function sheet(html, wire, dismiss = true) {
    const at = document.activeElement;
    if (at !== document.body && !$('sheet').contains(at)) sheetFrom = at;
    $('sheet').innerHTML = html;
    $('sheet').hidden = $('veil').hidden = false;
    $('sheet').scrollTop = 0;
    $('sheet').setAttribute('aria-label', $('sheet').querySelector('h2')?.textContent || 'Card');
    if (FRONT.some(k => !$(k).hidden)) {
      behind(true);
      $('sheet').focus({preventScroll: true});
    }
    changed();
    if (G) holdTable();
    return new Promise(res => {
      shut = v => {
        shut = null;
        freeTable();
        $('sheet').hidden = $('veil').hidden = true;
        changed();
        if ($('menu').inert) {
          behind(false);
          dust();
          sheetFrom?.focus({preventScroll: true});
        }
        res(v);
      };
      $('veil').onclick = () => dismiss && shut?.(null);
      $('sheet')
        .querySelectorAll('[data-v]')
        .forEach(
          b =>
            (b.onclick = () => {
              play('tap');
              shut?.(b.dataset.v);
            })
        );
      wire?.();
    });
  }
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!shut) return $('game').hidden ? $('free').hidden || $('h-back').click() : $('more').click();
    if (!$('sheet').querySelector('[data-must]')) shut(null);
  });
  const cls = c => `<i class="ty" aria-hidden="true" style="--m:url(art/m/${c}.webp)"></i>`;
  const ONE = {
      ST: 'a Striker',
      EN: 'an Enchanter',
      GU: 'a Guardian',
      UM: 'an Umbral',
      TK: 'a token',
      any: 'another unit (no tokens)',
      unit: 'any other unit',
      'mask': 'a masked unit',
      '#': 'a painting'
    },
    MANY = {ST: 'Strikers', EN: 'Enchanters', GU: 'Guardians', UM: 'Umbrals', TK: 'tokens', 'mask': 'masked units', '#': 'paintings'};
  // a or an, by the name that stands on the page (names.js)
  const an = w => (/^[AEIOU]/i.test(window.fanName ? window.fanName(w) : w) ? 'an ' : 'a ') + w;
  // What a Rift card costs, in words: "Hana + any other unit", "2 Umbrals", "3 tokens".
  const costOf = c =>
    [...new Set(c)]
      .map(k => {
        const n = c.filter(x => x === k).length;
        return k[0] === '^'
          ? `${an(k.slice(1))} Rift card`
          : k[0] === '~'
            ? n > 1
              ? `${n} other ${k.slice(1)} units`
              : `${an(k.slice(1))} unit`
            : k[0] === '@'
              ? n > 1
                ? `${n} ${CREW[k[1]]} units`
                : `${an(CREW[k[1]])} unit`
              : n > 1
                ? `${n} ${MANY[k] || (k === 'any' ? 'units (no tokens)' : 'units')}`
                : ONE[k];
      })
      .join(' + ');
  const POWER = {
      ST: 'In Strike: attacks once more if it destroys a unit.',
      GU: 'In Guard: once per turn, takes a hit for a teammate. Burns on you are halved.',
      EN: 'In Balance: can’t attack. Once per turn, gives a teammate # ATK.'
    },
    powerOf = id =>
      (POWER[isGu({id}) ? 'GU' : CARDS[id].c] || '')
        .replace('#', CARDS[id].a)
        .replace(
          CARDS[id].x.includes('can’t Burn you')
            ? ' Burns on you are halved.'
            : CARDS[id].x.includes('any number of hits')
              ? 'once per turn, takes a hit for a teammate. B'
              : '¦',
          CARDS[id].x.includes('any number of hits') ? 'b' : ''
        );
  const says = id => {
    const c = CARDS[id];
    return `${c.n}. ${kindOf(c)}. ${c.t.length ? `Archetypes: ${c.t.join(', ')}. ` : ''}${c.a != null ? `${c.a} attack, ${c.h} HP. ` : ''}${c.cost ? `Rift cost: ${costOf(c.cost)}. ` : ''}${c.x} ${c.weak ? `Weak spot: ${c.weak} ` : ''}${powerOf(id)}`;
  };
  const rare = (R, t = '') => `<p class="rl"><img src="art/m/r${R}.webp" alt="" draggable="false">${RARE[R]}${t}</p>`;
  // The real card, as big as the screen allows, plus anything that has changed on the board.
  // The four named effects and the phrases a new player may not know, explained under the card.
  const KW = [
    [/\bBurns?\b/, 'Burn', 'Damage straight to the rival’s HP. Units can’t block it.'],
    [/\bSilenced?\b/, 'Silence', 'Switches off a card’s effects.'],
    [/\bto Sleep\b/, 'Sleep', 'It stays in Guard and can’t attack until it wakes up.'],
    [/\bHangs?\b/, 'Hang', 'It goes to your Rite zone as a painting, if there’s a free space. It does nothing there until a card calls it back.'],
    [/When Rift Summon/, 'Rift Summon', 'Bringing a card out of your Rift deck.'],
    [/extra damage/, 'Extra damage', 'What is left of a hit after it destroys a unit. This card sends it through Guard and tokens too.'],
    [/extra summon/, 'Extra summon', 'It doesn’t use up your one Normal Summon for the turn.'],
    [/past blockers/, 'Past blockers', 'It can attack the rival directly even if units are in the way.'],
    [/When Normal Summoned/, 'Normal Summon', 'The one unit you can play from your hand each turn.']
  ];
  // what the card itself doesn't say
  const MASKK = ['', 'Behind a mask', 'Face-down, in Guard. Only you know who it is. It blocks, but it can’t attack.'],
    WHENK = [
      [/When you reveal/, '', 'You reveal', 'From your next turn on you can take the mask off.'],
      [/attack reveals/, '', 'An attack reveals', 'The mask comes off first, then the hit lands.'],
      [/When revealed/, '', 'Revealed', 'You take the mask off next turn, or an attack does.']
    ].map(k => [k[0], ...k.slice(2)]);
  const kwOf = id => {
    const c = CARDS[id],
      L = [
        ...(MASKED.has(id) ? [MASKK, ...WHENK.filter(k => k[0].test(c.x)).slice(0, 1)] : inA(id, 'm') && /masked? /.test(c.x + ' ') ? [MASKK] : []),
        ...KW.filter(k => k[0].test(c.x + ' ' + powerOf(id)))
      ];
    return L.length ? `<div class="kw">${L.map(k => `<p><b>${k[1]}</b> ${k[2]}</p>`).join('')}</div>` : '';
  };
  // In a lesson the coach has just one thing to say about the card, so nothing else explains itself.
  const words = id => (LES && cStep()?.do ? '' : kwOf(id));
  const cardView = (id, u, own = !!u && u.p === 0) => {
    const c = CARDS[id],
      a = u && c.a != null ? atkOf(G, u) : 0,
      h = u && c.a != null ? hpOf(G, u) - u.dmg : 0;
    return `<img class="big" src="${BIG(skin(id, own ? 0 : 1))}" alt="${esc(says(id))}" draggable="false">${LES && cStep()?.do ? '' : `<p class="ctx" aria-hidden="true"><b>${c.n}</b>${c.cost ? `<i>Cost: ${costOf(c.cost)}.</i>` : ''}${c.x}${c.weak ? ` Weak spot: ${c.weak}` : ''}</p>`}${u && (isMask(u) || u.pt) ? '' : words(id)}${u && !u.fd && !u.ct && !u.pt ? `<div class="now"><span>${posIcon(u.st)}${STN[u.st]}</span><span>ATK <b class="${a > c.a ? 'up' : a < c.a ? 'down' : ''}">${a}</b></span><span>HP <b class="${h < c.h ? 'down' : h > c.h ? 'up' : ''}">${h}</b></span></div>${u.rc ? `<p><b>${u.rc} Rite Counter${u.rc > 1 ? 's' : ''}</b> on this card.</p>` : ''}${u.neg ? '<p><b>Silenced.</b> Its effects are switched off.</p>' : ''}${asleep(u) ? `<p><b>Asleep.</b> It stays in Guard and can’t attack until the end of ${u.nap > G.t ? (G.cur ? 'your' : 'your rival’s') + ' next turn' : 'this turn'}.</p>` : ''}${c.weak && u.p === G.cur && WEAK[id](G.p[u.p], u) ? `<p class="wk">Its weak spot is showing: it’s destroyed when ${u.p ? 'your rival’s' : 'your'} turn ends.</p>` : ''}${u.eq ? `<div class="eqn">${small(u.eq)}<p><b>${CARDS[u.eq].n}</b><br>${CARDS[u.eq].x}</p></div>` : ''}` : ''}`;
  };
  const opt = (v, t, s, i, cls = '') =>
    `<button class="opt ${cls}" data-v="${v}">${i ?? ''}<span>${t}${s ? `<small>${s}</small>` : ''}</span></button>`;
  const closeBtn = '<button class="opt sub" data-v="">Close</button>';
  const home = id => id && (isGu({id}) ? 2 : HOME[CARDS[id].c]);
  // Where a card stands when it arrives. Everything but Rift cards has one position for good.
  const STANDS = ['It stands straight, in Strike.', 'It stands on the diagonal, in Balance.', 'It lies sideways, in Guard.'],
    TYPES = {ST: 'Strikers', EN: 'Enchanters', GU: 'Guardians', UM: 'Umbrals', TK: 'Tokens'};
  const stays = u => {
    const h = homeOf(u);
    if (u.st !== h)
      return `An effect moved it to ${STN[u.st]}. It goes back to ${STN[h]} at the end of ${(u.till || 0) > G.t ? (G.cur ? 'your' : 'your rival’s') + ' next turn' : 'this turn'}.`;
    return C(u).c === 'CE'
      ? 'Rift cards keep the position they arrive in. Only card effects can move them.'
      : u.eq === 'VEST'
        ? 'Crew Vest keeps it in Guard.'
        : `${TYPES[C(u).c]} always ${h === 2 ? 'stay' : 'stand'} in ${STN[h]}. Only card effects can move them.`;
  };
  const stOpts = (a, id) =>
    `<div class="stn">${a.map(s => `<button class="${home(id) === s ? 'go' : ''}" data-v="${s}">${posIcon(s)}<b>${STN[s]}</b><small>${STX[s]}</small>${home(id) === s ? '<em>Its power works here</em>' : ''}</button>`).join('')}</div>`;
  const tile = (id, o = {}) =>
    `<button class="tl${o.off ? ' off' : ''}${o.on ? ' on' : ''}" data-v="${o.v ?? id}">${o.src ? `<img class="sc" src="${o.src}" alt="" draggable="false">` : small(id)}<b>${CARDS[id].w}</b>${o.s ? `<small>${o.s}</small>` : ''}</button>`;
  // Choosing from a list of cards: three in a row, name and picture. A tap shows the text at the bottom, where the buttons stay in view.
  const chooseRead = (ids, head, must, no) =>
    sheet(
      `<h2>${head}</h2><div class="tiles pickt"${must ? ' data-must' : ''}>${ids.map(id => tile(id).replace('data-v=', 'data-p=')).join('')}</div><div class="foot"><p class="ftx">Tap a card to read it.</p><div>${must ? '' : `<button class="opt sub" data-v="">${no}</button>`}<button class="opt go" data-v="" disabled>Choose</button></div></div>`,
      () => {
        const all = [...$('sheet').querySelectorAll('[data-p]')],
          go = $('sheet').querySelector('.foot .go'),
          show = b => {
            const c = CARDS[b.dataset.p];
            all.forEach(x => x.classList.toggle('on', x === b));
            $('sheet').querySelector('.ftx').innerHTML = `<b>${c.w}</b> ${c.x}`;
            go.dataset.v = b.dataset.p;
            go.disabled = false;
          };
        all.forEach(b => (b.onclick = () => (play('tap'), show(b))));
        if (all.length === 1) show(all[0]);
      },
      !must
    );
  const chooseCard = (ids, head, must, full, no = 'Close') =>
    full
      ? chooseRead(ids, head, must, no)
      : sheet(
          `<h2>${head}</h2><div class="tiles"${must ? ' data-must' : ''}>${ids.map(id => tile(id)).join('')}</div>${must ? '' : `<button class="opt sub" data-v="">${no}</button>`}`,
          null,
          !must
        );
  const grid = (ids, o = () => ({})) => `<div class="tiles">${ids.map(i => tile(i, o(i))).join('')}</div>`;
  // Choose something on the board. Options: a card's number, 'stage' (their Stage), or 'e:' + a number (the Equip on that unit).
  function pickOn(opts, text, cancel = true, no = 'Cancel') {
    const keys = new Map(opts.map(o => [o === 'stage' ? 'stage1' : 'u' + (typeof o === 'string' ? o.slice(2) : o), o]));
    return new Promise(r => {
      pick = {
        keys,
        text,
        cancel,
        no,
        done: v => {
          pick = null;
          r(v);
          render();
        }
      };
      render();
    });
  }
  function why(id) {
    const c = CARDS[id],
      q = me();
    if (G.cur) return 'Wait for your turn.';
    if (ph === 'battle') return 'You can play cards before or after your attacks.';
    if (c.c === 'UM') return q.m.length >= MZONES ? 'Your Rite zone is full.' : 'You’ve already set two Umbrals this turn.';
    if (c.r && q.ns)
      return FX[id]?.hand
        ? 'You’ve already Normal Summoned this turn, and its extra summon isn’t ready.'
        : 'You’ve already Normal Summoned this turn.';
    if (c.r === 2 && !q.f.length) return 'Rank 2 units need a tribute: one of your units.';
    if (c.r && q.f.length >= ZONES) return 'Your unit zone is full.';
    if (q.done?.[id]) return 'You can only play this once per match.';
    if (q.used[id] && ONCE.has(id)) return 'You can only play this once per turn.';
    if (c.stage) return 'You already have this Stage out.';
    if (c.kind === 'cont') return 'Your Rite zone is full.';
    if (c.kind === 'equip') return 'You need a unit that has no Equip yet.';
    return (
      {
        CROSS: 'Your rival has no Rank 1 or 2 unit to return.',
        ASH: 'Your rival needs to control more units than you.',
        CONC: 'You need a face-up unit.',
        CRY: 'You need a face-up unit.',
        PASS: 'You need a free space and a Rank 1 unit in hand.',
        CIRCLE: 'You need a Masked Ball unit without its mask.',
        STRAW: 'Your unit zone is full.',
        MIDNT: 'You need somebody behind a mask. Straw Dummies don’t count.',
        GUESS: 'You need somebody behind a mask. Straw Dummies don’t count.',
        FRAME: 'You need a painting and a free space in your unit zone.',
        COAT: q.m.length >= MZONES ? 'Your Rite zone is full.' : 'You need a unit that can Hang in your discard pile.',
        OUT: 'You need a painting and a free space in your unit zone.',
        STITCH: 'You need a unit to give up, and a match in your deck.',
        AGAIN: 'You need a free space and a unit in your discard pile.',
        SMASH: 'Your rival has nothing in the Rite zone, no Stage and no Equips.',
        CHECK: 'Your deck is too small.',
        STEAL: 'Your rival has no Rank 1 or 2 unit to take control of.',
        TORCH: 'Your unit zone is full.',
        NAP: 'Your rival has no unit awake with 100 or more ATK.',
        PLAY: 'You need a free space and a Rank 1 Sleepover unit in your discard pile.',
        MEAL: 'Your unit zone is full.',
        STORM: 'Your rival has no card in the Rite zone.',
        VOTE: me().hp >= foe().hp ? 'You need to have less HP than your rival.' : 'Your rival has no face-up unit.',
        TRADE: 'Both of you need a unit that isn’t a token.',
        DEAL:
          me().hp <= 80
            ? 'You need more than 80 HP to pay for it.'
            : q.m.length > MZONES - 2
              ? 'You need two free spaces in your Rite zone.'
              : 'You need two different Nightglass Umbrals in your discard pile.',
        SLAM: 'You need a face-up Tour Crew Guardian.',
        VOICE: 'You need at least two units.',
        DARE: 'Your rival’s strongest unit is already in Guard, or they have none.',
        BILL: foe().bd ? 'Your rival is shielded for the rest of this turn.' : 'You lost no HP on your rival’s last turn.',
        PEPPER: crewed(G, 0) < 3 ? 'You need 3 or more Night Shift units.' : 'Your rival is shielded for the rest of this turn.'
      }[id] || 'You can’t play this right now.'
    );
  }
  const PLAYS = {rite: 'Play it', stage: 'Play this Stage', cont: 'Play it. It stays out', equip: 'Equip a unit'};
  async function openHand(id) {
    if (shut || (busy && G.cur === 0)) return;
    const c = CARDS[id],
      as = mine() && ph !== 'battle' ? actions(G, ph === 'main1').filter(a => a.id === id && ['summon', 'hss', 'set', 'rite'].includes(a.k)) : [];
    const has = k => as.some(a => a.k === k);
    if (!as.length) {
      await sheet(cardView(id, null, true) + `<div class="opts"><p>${why(id)}</p>${closeBtn}</div>`);
      return;
    }
    if (has('set') || has('rite')) {
      const v = await sheet(
        cardView(id, null, true) +
          `<div class="opts">${has('set') ? opt('go', 'Set face-down', 'It hides in your Rite zone. It can trigger from your rival’s next turn.', '', 'go') : opt('go', PLAYS[c.kind], '', '', 'go')}${closeBtn}</div>`
      );
      if (v) await doAct({k: has('set') ? 'set' : 'rite', id});
      return;
    }
    let k = has('summon') ? 'summon' : 'hss';
    if (has('summon') && has('hss')) {
      k = await sheet(
        cardView(id, null, true) +
          `<div class="opts">${opt('hss', 'Extra summon', 'Uses its effect. You keep your Normal Summon.', '', 'go')}${opt('summon', 'Normal Summon', c.r === 2 ? 'Costs one of your units as a tribute.' : 'Once per turn.')}${closeBtn}</div>`
      );
      if (!k) return;
    }
    const st = MASKED.has(id) ? 2 : homeId(id),
      lands = MASKED.has(id) ? 'It walks in behind a mask.' : STANDS[st];
    if (!(has('summon') && has('hss'))) {
      const v = await sheet(
        cardView(id, null, true) +
          `<div class="opts">${opt('go', k === 'hss' ? 'Extra summon' : 'Normal Summon', (k === 'summon' && c.r === 2 ? 'It costs one of your units as a tribute. ' : '') + lands, posIcon(st), 'go')}${closeBtn}</div>`
      );
      if (!v) return;
    }
    const a = {k, id};
    if (k === 'summon' && c.r === 2) {
      a.trib = await pickOn(
        me().f.map(u => u.uid),
        `Choose a unit to give up for ${c.n}.`
      );
      if (!a.trib) return;
    }
    await doAct(a);
  }
  async function openRift() {
    if (shut || busy) return;
    const q = me(),
      as = mine() && ph !== 'battle' ? actions(G, ph === 'main1').filter(a => a.k === 'rift') : [],
      ok = new Set(as.map(a => a.id));
    const top = !q.rifts.length
      ? 'You’ve used every card in your Rift deck.'
      : !riftOpen(G, 0)
        ? 'Your Rift is still closed. It opens when your first shield breaks.'
        : q.rs
          ? 'You’ve already Rift Summoned this turn.'
          : ok.size
            ? 'Lit cards are ready. You can Rift Summon once per turn.'
            : 'Nothing is ready yet. Tap a card to see what it costs.';
    let id, v;
    for (;;) {
      id = await sheet(
        `<h2>Your Rift deck</h2><p>${top}</p>${grid(q.rifts, i => ({src: IMG(skin(i, 0)), off: !ok.has(i), on: ok.has(i), s: costOf(CARDS[i].cost)}))}${closeBtn}`
      );
      if (!id) return;
      v = await sheet(
        cardView(id, null, true) +
          `<div class="opts">${ok.has(id) ? '<p><b>Rift Summon in which position?</b> It keeps the one you pick.</p>' + stOpts([0, 2], id) : ''}<button class="opt sub" data-v="">Back</button></div>`
      );
      if (v) break;
    }
    let left = as.filter(a => a.id === id && a.st === +v);
    const mats = [],
      n = left[0].mats.length;
    while (mats.length < n) {
      if (left.length === 1) {
        mats.push(...left[0].mats.filter(m => !mats.includes(m)));
        break;
      }
      const ids = [...new Set(left.flatMap(a => a.mats))].filter(m => !mats.includes(m)),
        u = await pickOn(ids, `Give up ${costOf(CARDS[id].cost)}. Choose ${mats.length + 1} of ${n}.`);
      if (!u) return;
      mats.push(u);
      left = left.filter(a => a.mats.includes(u));
    }
    await doAct({k: 'rift', id, mats: left.find(a => mats.every(m => a.mats.includes(m))).mats, st: +v});
  }
  // Does a guest do something when you take the mask off, and has that already happened this turn for somebody of the same name?
  const reveals = id => !!(FX[id]?.own || FX[id]?.rev),
    usedUp = u => reveals(u.id) && !!me().used['rev' + u.id];
  async function tapUnit(id) {
    if (pick) {
      const k = 'u' + id;
      if (pick.keys.has(k)) {
        play('tap');
        pick.done(pick.keys.get(k));
      }
      return;
    }
    if (shut || busy) return;
    const u = find(id);
    if (!u) return;
    const own = u.p === 0,
      front = G.p[u.p].f.includes(u);
    if (mine() && ph === 'battle' && front) {
      if (sel) {
        const x = find(sel);
        if (id === sel) {
          sel = null;
          return render();
        }
        if (!own && canAttack(G, x) && legalTarget(G, u, x)) return doAttack(x, u);
        if (!own) return;
        if (canBoost(G, x) && canAttack(G, u)) {
          // she can't attack herself, so there is nothing to ask
          went('boost');
          sel = null;
          say(`${C(x).n} gives ${C(u).n} ${giftOf(x, u)} ATK`);
          fought = true;
          return step(z => boost(z, x.uid, id), ['gift', x.uid, id]).then(render);
        }
        if (canFight(u)) {
          sel = id;
          return render();
        }
      } else if (own && canFight(u)) {
        play('tap');
        sel = id;
        return render();
      }
    }
    if (isMask(u) && !own) {
      const lines = u.kn
        ? '<p><b>Behind a mask.</b> You both know who this is, until the masks are shuffled. It blocks, but it can’t attack.</p>'
        : '<h2>Who is this?</h2><p>Only your rival knows. It blocks, but it can’t attack.</p><p>Attack it and the mask comes off. Its effect happens first, then your hit lands.</p>';
      await sheet(`${u.kn ? cardView(u.id, u) : '<div class="askw"><i class="msk"></i></div>'}${lines}<div class="opts">${closeBtn}</div>`);
      return;
    }
    if (u.pt) {
      await sheet(
        cardView(u.id, u) +
          `<div class="opts"><p><b>A painting.</b> It can’t be attacked, and it waits until a card calls it out or spends it.${u.own !== u.p ? ` It still belongs to ${u.own ? 'your rival' : 'you'}.` : ''}</p>${closeBtn}</div>`
      );
      return;
    }
    if (u.fd && !own) {
      await sheet(`<h2>Hidden card</h2><p>This is an Umbral. It could flip up and answer what you do.</p><div class="opts">${closeBtn}</div>`);
      return;
    }
    if (u.ct) {
      await sheet(cardView(u.id) + `<div class="opts"><p>This card stays out until something breaks it.</p>${closeBtn}</div>`);
      return;
    }
    const as = own && mine() && ph !== 'battle' ? actions(G, ph === 'main1').filter(a => a.uid === id) : [],
      all = isMask(u) ? offs() : [];
    let body = as
      .map(a =>
        a.k === 'ig'
          ? opt('ig', FX[u.id].ig.t, 'Once per turn', '', 'go')
          : isMask(u)
            ? opt(
                'f',
                'Take the mask off',
                `Then it stands in ${STN[homeOf(u)]}${homeOf(u) > 1 || u.atkd ? '' : ph === 'main1' ? ' and can attack' : '. Your battle is over, so it can’t attack this turn'}.`,
                posIcon(homeOf(u)),
                usedUp(u) ? '' : 'go'
              ) +
              (all.length > 1
                ? opt(
                    'all',
                    `Take ${all.length > 2 ? `all ${all.length}` : 'both'} masks off`,
                    all.some((x, i) => usedUp(find(x.uid)) || all.slice(0, i).some(y => find(y.uid).id === find(x.uid).id && reveals(find(x.uid).id)))
                      ? 'One after another. Two with the same name: only the first one’s effect works.'
                      : 'One after another'
                  )
                : '')
            : opt('f', 'Flip it face-up', 'It moves to your unit zone in Guard, without using its effect.')
      )
      .join('');
    if (isMask(u)) {
      if (!as.length)
        body += `<p>${
          u.id === 'DUMMY_m'
            ? 'A Straw Dummy keeps its mask on until somebody hits it.'
            : G.cur || u.arr || G.t <= (u.nap || 0)
              ? `You can take the mask off ${(u.nap || 0) > G.t ? 'after your next turn' : 'on your next turn'}.`
              : 'You can take the mask off before or after your attacks.'
        }</p>`;
      if (as.length && usedUp(u)) body = `<p><b>Its effect already worked this turn.</b> It works once per turn for each name.</p>` + body;
      if (u.kn) body += '<p>Your rival has seen who this is. Shuffle your masks and nobody knows any more.</p>';
    } else if (u.fd && !as.length) body += '<p>It can trigger from your rival’s next turn.</p>';
    else if (own && front && !u.neg && FX[u.id]?.ig && me().used['i' + u.id] && !G.cur)
      body += '<p><b>Its effect already worked this turn.</b> It works once per turn for each name.</p>';
    if (front && !u.fd) body += `<p>${stays(u)}</p>`;
    const v = await sheet(cardView(u.id, u) + `<div class="opts">${body}${closeBtn}</div>`);
    if (!v || !as.length) return;
    if (v === 'all') {
      // each one is its own reveal, with its own answers and choices
      for (const {uid} of all) {
        const a = offs().find(a => a.uid === uid);
        if (a && !(await doAct(a))) return;
      }
      return;
    }
    await doAct(v === 'ig' ? {k: 'ig', uid: id, id: u.id} : {k: 'flip', uid: id});
  }

  const topOf = p => G.p[p].f.filter(u => !u.fd).sort((a, b) => atkOf(G, b) - atkOf(G, a) || a.st - b.st)[0];
  // The engine stops at every choice. You answer yours here; the computer works out its own. An undefined answer means you backed out.
  async function answer(a, first) {
    while (shut) await wait(120);
    if (!G) return;
    const i = a.info || {},
      T = a.cards,
      free = first && G.cur === 0 && !['trap', 'cover'].includes(a.kind);
    const line = () => {
      const x = find(i.x),
        y = i.y && find(i.y);
      if (!x) return a.text;
      const v = preview(G, x.uid, y?.uid || null, 0),
        m = y && isMask(y) ? ' The mask comes off first.' : '';
      if (v.stop) return `${C(x).n} attacks ${C(y).n}.${m} The attack is stopped.`;
      return `${C(x).n} attacks ${y ? C(y).n : 'you directly'} for ${y ? v.dmg : v.foe} damage${v.kill ? `, enough to destroy it${v.wins ? ' and win' : v.foe ? `. ${v.foe} extra damage goes through${v.shield ? ' and breaks a shield' : ''}` : ''}` : v.shield ? ', enough to break a shield' : v.wins ? ', enough to win' : ''}.${m}`;
    };
    if (a.kind === 'trap' || a.kind === 'cover') {
      const t = a.kind === 'trap',
        hpLeft = u => hpOf(G, u) - u.dmg,
        to = !t && find(i.y),
        twin = u => to && !to.fd && u.id === to.id; // two of your units with one name: say which is which
      const v = await sheet(
        `<h2>${t ? (i.chain ? `Chain ${i.chain}: answer back?` : 'Respond?') : 'Step in?'}</h2><p>${t && !i.x ? a.text : line()}${T.some(twin) ? ` It has ${hpLeft(to)} HP left.` : ''}</p><div class="opts" data-must>${T.map(u => opt(u.uid, t ? C(u).n : `${twin(u) ? 'Your other ' : ''}${C(u).n} takes the hit`, t ? C(u).x : `It has ${hpLeft(u)} HP left`, small(u.id), 'card')).join('')}<button class="opt sub" data-v="">${t ? 'Don’t respond' : 'Let it happen'}</button></div>`,
        null,
        false
      );
      return v ? +v : null;
    }
    if (a.kind === 'dare') {
      const t = topOf(a.p);
      const v = await sheet(
        `<h2>Truth or Dare</h2><p>Your rival played Truth or Dare. You choose what happens.</p><div class="opts" data-must>${opt('draw', 'They draw 2 cards')}${opt('sleep', `${t ? C(t).n : 'Your strongest unit'} goes to Sleep`, 'It stays in Guard and can’t attack until the end of your next turn.', t ? small(t.id) : '', 'card')}</div>`,
        null,
        false
      );
      return v || 'draw';
    }
    if (a.kind === 'guess') {
      const u = find(i.u),
        x = E[i.u];
      // first which one, then the question
      call('Who is this?', FXC.mask);
      x?.classList.add('target');
      if (x && !calm) x.animate([{scale: 1}, {scale: 1.3}, {scale: 1.2}, {scale: 1.3}, {scale: 1}], {duration: 900});
      await wait(950);
      if (!G) return;
      const v = await sheet(
        `<div class="askw"><i class="msk"></i></div><h2>Who is behind this mask?</h2><p>${u?.kn ? `You saw it: ${C(u).n}. ` : ''}${u?.kn && !a.opts.some(g => inA(u.id, g)) ? 'In neither group, so every guess is wrong. Your rival draws 2 cards.' : `Guess right, or your rival draws 2 cards.${u?.kn ? '' : ' Dubu is in neither group.'}`}</p><div class="two_" data-must>${[
          ['Girl Group', 'Sori, Hana or Bom', 'girl'],
          ['Boy Group', 'One of the Nightglass', 'boy']
        ]
          .map(([v, t, c]) => `<button class="opt ${c}" data-v="${v}"><span>${v}<small>${t}</small></span></button>`)
          .join('')}</div>`,
        null,
        false
      );
      return v || a.opts[0];
    }
    if (a.kind === 'stance') {
      const v = await sheet(
        `<h2>${a.text}</h2><div class="opts"${free ? '' : ' data-must'}>${stOpts(a.opts)}${free ? closeBtn : ''}</div>`,
        null,
        free
      );
      return v ? +v : undefined;
    }
    if (a.opts.every(o => (typeof o === 'number' ? find(o) : o === 'stage' || /^e:/.test(o))))
      return a.opt ? await pickOn(a.opts, a.text, true, 'Don’t') : (await pickOn(a.opts, a.text, free)) || undefined;
    // Some choices include a unit that arrived a moment ago and isn't drawn on the board yet, so those are picked from a list.
    if (a.opts.some(o => typeof o === 'number' || o === 'stage' || /^e:/.test(o))) {
      const row = o => {
        if (o === 'stage') {
          const id = G.p[1 - a.p].stage;
          return opt(o, id ? CARDS[id].n : 'Their Stage', 'Stage', id ? small(id) : '', 'card');
        }
        const e = typeof o === 'string',
          n = e ? +o.slice(2) : o,
          u = T.find(u => u.uid === n) || find(n);
        if (!u) return opt(o, 'A card on the board');
        if (e) return opt(o, CARDS[u.eq].n, `On ${C(u).n}`, small(u.eq), 'card');
        if (secret(u)) return opt(o, cap(nameOf(u).replace(/^a /, '')));
        return opt(
          o,
          C(u).n,
          (u.p === a.p ? 'Yours' : 'Your rival’s') + (C(u).a != null ? `, ${atkOf(G, u)} ATK, ${hpOf(G, u) - u.dmg} HP` : ''),
          small(u.id),
          'card'
        );
      };
      const v = await sheet(
        `<h2>${a.text}</h2><div class="opts"${a.opt || free ? '' : ' data-must'}>${a.opts.map(row).join('')}${a.opt ? '<button class="opt sub" data-v="">Don’t</button>' : free ? closeBtn : ''}</div>`,
        null,
        !!a.opt || free
      );
      return v ? (/^\d+$/.test(v) ? +v : v) : free && !a.opt ? undefined : null;
    }
    const v = await chooseCard(a.opts, a.text, !a.opt, true, 'Don’t');
    return v || null;
  }
  // Plays one thing out in order. The engine stops at every choice: what happened up to then is shown first, and only then does it ask.
  // The one exception is picking a target for your own card. That comes first, so you can still back out.
  const AIM = new Set(['foe', 'give', 'buff', 'turn', 'equip', 'slam', 'show', 'painting']);
  // m: the same thing in words, for the room of a match against a friend (referee.js)
  async function step(fn, m) {
    if (net?.on) return net.move(m);
    const r = run;
    busy = true;
    // nothing new starts behind an open window
    if (G.cur && (still || held)) {
      await rest();
      if (r !== run || !G) return false;
    }
    const ans = [],
      from = G;
    let w,
      seen = 0;
    const part = async (more, keep) => {
      PG = G;
      G = w.z;
      const ev = forEyes(w.ev.slice(seen), 0); // without the names you may not know
      seen = w.ev.length;
      tally(ev);
      try {
        await show(ev, r, more, keep);
      } catch (e) {
        console.error(e);
        hold = false;
      }
    };
    for (;;) {
      w = work(from, fn, ans);
      if (!w.ask) break;
      const a = w.ask;
      let v;
      if (a.p === 0) {
        const first = !seen && !ans.length,
          aim = first && AIM.has(a.kind) && w.ev.every(e => e.p === 0 && ['rite', 'use', 'banish'].includes(e.k));
        if (w.ev.length > seen && !aim) {
          await part('ask', a.kind === 'trap');
          if (r !== run || !G) return false;
          render();
        }
        await rest();
        if (r !== run || !G) return false;
        v = await answer(a, !seen && !ans.length);
        if (r !== run || !G) return false;
        if (v !== undefined) went('pick');
      } else {
        const w =
          LES &&
          (LES.L.want?.map(w => a.opts.find(o => o === w || find(o)?.id === w)).find(Boolean) || (a.kind === 'trap' && LES.L.yes && a.opts[0]));
        v = w || (lvl === 'easy' && a.kind === 'trap' && Math.random() < 0.4 ? null : solve(from, fn, ans, a));
      }
      if (v === undefined) {
        log.pop();
        busy = G.cur === 1;
        note = '';
        render();
        return false;
      }
      ans.push(v);
    }
    await part('', false);
    if (r !== run) return false;
    busy = G.cur === 1;
    render();
    if (G.win >= 0) {
      await finish();
      return false;
    }
    if (G.cur === 0) save();
    if (!LES) await tips(w.ev);
    return r === run;
  }
  function tell(a) {
    const n = G.cur ? 'Rival' : 'You',
      v = (t, s) => (G.cur ? s : t),
      m = a.id && MASKED.has(a.id),
      c = a.id && (m && G.cur ? 'a masked guest' : CARDS[a.id].n + (m ? ' behind a mask' : ''));
    return a.k === 'summon'
      ? `${n} ${v('summon', 'summons')} ${c}`
      : a.k === 'set'
        ? `${n} ${v('set', 'sets')} a hidden card`
        : a.k === 'rite'
          ? `${n} ${v('play', 'plays')} ${c}`
          : a.k === 'rift'
            ? `${n} Rift ${v('Summon', 'Summons')} ${c}`
            : a.k === 'flip'
              ? isMask(find(a.uid))
                ? `${n} ${v('take', 'takes')} a mask off`
                : `${n} ${v('flip', 'flips')} a card face-up`
              : a.k === 'hss'
                ? `${n} ${v('summon', 'summons')} ${c}`
                : a.k === 'ig' || a.k === 'gy'
                  ? `${n} ${v('use', 'uses')} ${c}’s effect`
                  : `${n} ${v('turn', 'turns')} ${C(find(a.uid)).n} to ${STN[a.st]}`;
  }
  async function doAct(a) {
    if (!G.cur) went(a.k);
    if (!G.cur && a.k === 'set') knows('s:set'); // whoever does it needs no tip about it
    note = tell(a);
    say(note);
    busy = true;
    render();
    return step(z => apply(z, a), ['act', a]);
  }
  async function doAttack(x, t) {
    went('attack');
    fought = true;
    const xi = x.uid,
      ti = t ? t.uid : null;
    sel = null;
    busy = true;
    note = t ? `${C(x).n} attacks ${nameOf(t)}` : `${C(x).n} attacks directly`;
    say(`Your ${C(x).n} attacks ${t ? nameOf(t) : 'directly'}`);
    render();
    poker = xi;
    const on = await step(z => attack(z, xi, ti), ['hit', xi, ti]);
    poker = null;
    if (!on) return;
    if (!me().f.some(u => canAttack(G, u))) {
      ph = 'main2';
      save();
    }
    render();
  }

  /* ---- the table: it waits behind windows, match speed, the bottom buttons, the hand, reading any card, and the end of a match ---- */
  // While a window is open or a card is being read, everything that asks rest() stands still. A window that opens right after another keeps it held.
  function holdTable() {
    held ||= new Promise(ok => (letGo = ok));
  }
  function freeTable() {
    setTimeout(() => {
      if (shut || (lensOn && !lensSide)) return;
      const go = letGo;
      held = letGo = null;
      go?.();
    }, 0);
  }
  function setSpeed(v) {
    quick = v;
    store.set('fast', v);
    if (!G || G.win >= 0) return;
    fast = v;
    document.getAnimations().forEach(a => {
      try {
        if (a.effect.getComputedTiming().iterations !== Infinity) a.playbackRate = v ? 2 : 1;
      } catch {}
    });
    bar();
  }
  // Moments that keep their time in a fast match: hits on you, breaking shields, Rift Summons, and a unit your rival brings out.
  function heavy(ev, i, rift) {
    const e = ev[i],
      hurts = z => z.k === 'hp' && (!z.p || z.broke);
    if (e.k === 'rift' || e.k === 'open' || hurts(e)) return true;
    if (e.k === 'enter') return !!rift || (e.p === 1 && !e.fd && CARDS[e.id]?.c !== 'TK');
    if (e.k === 'clash' || e.k === 'hit') for (let j = i + 1; j < ev.length && ev[j].k !== 'clash'; j++) if (hurts(ev[j])) return true;
    return false;
  }

  /* The bottom buttons. They ignore taps for 0.4 seconds after they change, so a double tap never answers the next question. */
  let barWas = '',
    barAt = -1e4,
    red = '', // the sensible next step, the only one that is red: 'battle', 'end' or nothing
    fought = false, // somebody has attacked, or helped an attacker, in this battle
    asked = ''; // the turn in which the empty stage was already mentioned
  function bar() {
    if (G.cur || G.win >= 0) red = '';
    else if (mine()) red = nextUp();
    drawBar();
    if (net?.on) net.bar($('bar'));
    const now = [...$('bar').children].map(b => b.textContent).join('|');
    if (now !== barWas) barAt = performance.now();
    barWas = now;
  }
  // can attack, and there is something to hit
  const canHit = u => canAttack(G, u) && (foe().f.some(t => legalTarget(G, t, u)) || (!foe().bd && legalTarget(G, null, u)));
  function nextUp() {
    if (ph === 'battle') return me().f.some(canFight) ? '' : 'end';
    const a = actions(G, ph === 'main1');
    if (ph === 'main1' && me().f.some(canHit))
      return a.some(x => ['hss', 'rite', 'rift'].includes(x.k) || (x.k === 'summon' && CARDS[x.id].r !== 2)) ? '' : 'battle';
    return a.some(x => ['summon', 'hss', 'set', 'rite', 'rift', 'ig', 'gy'].includes(x.k) || (x.k === 'flip' && isMask(find(x.uid)))) ? '' : 'end';
  }
  function toBattle() {
    ph = 'battle';
    fought = false;
    sel = null;
    note = '';
    save();
    render();
  }
  async function stopBattle() {
    const on = me().f.filter(canHit);
    if (fought && on.length && cStep()?.do?.[0] !== 'end') {
      const v = await sheet(
        `<h2>Stop attacking?</h2><p>${on.length > 1 ? `${on.length} of your units` : C(on[0]).n} can still attack. If you stop, nobody attacks until your next turn.</p><div class="opts">${opt('', 'Keep attacking', '', '', 'go')}${opt('stop', 'Stop attacking')}</div>`
      );
      if (v !== 'stop' || !G) return;
    }
    sel = null;
    ph = fought ? 'main2' : 'main1'; // nothing has happened yet, so the battle can still come later
    save();
    render();
  }
  // Nobody on your side, and somebody could be: say so once a turn. True: go back.
  async function bareStage() {
    const k = run + '|' + G.t;
    if (me().f.length || asked === k || cStep()?.do) return false;
    const a = actions(G, ph === 'main1').find(x => x.k === 'summon' || x.k === 'hss');
    if (!a) return false;
    asked = k;
    const v = await sheet(
      `<h2>Your stage is empty</h2><p>Nobody stands in front of you, so your rival can hit your HP directly. You can still summon ${CARDS[a.id].n}.</p><div class="opts">${opt('', 'Back to my cards', '', '', 'go')}${opt('e', 'End turn anyway')}</div>`
    );
    return v !== 'e';
  }

  /* The hand. On a phone held sideways it stands beside the table, in two rows from five cards on. */
  const SIDE = matchMedia('(min-width: 560px) and (max-height: 500px) and (orientation: landscape)');
  function handRows(n, H) {
    const W = H.clientWidth,
      h = H.clientHeight,
      two = SIDE.matches && n > 4,
      top = two ? Math.ceil(n / 2) : 0,
      ch = two ? (h - 14) / 2 : SIDE.matches ? Math.min(150, h - 8) : h - 11,
      w = two || SIDE.matches ? ch / 1.4 : h / 1.4 - 8;
    return i => {
      const low = i >= top,
        k = low ? i - top : i,
        m = low ? n - top : top,
        st = Math.min(w + 6, (W - w - 8) / Math.max(1, m - 1)),
        y = !SIDE.matches ? 8 : low ? h - ch : h - 2 * ch - 6;
      return `width:${w}px;left:${W / 2 + (k - (m - 1) / 2) * st - w / 2}px;top:${y}px`;
    };
  }

  /* Reading a card. A finger held on any open card shows it large until it lets go, in every phase and also over a question.
     On a computer, pointing at it shows it in the free space on the right. It only ever knows what the page already shows. */
  const lens = document.createElement('div');
  lens.id = 'lens';
  lens.hidden = true;
  lens.setAttribute('aria-hidden', 'true');
  document.body.append(lens);
  let lensOn = null, // the card on the page that is shown large
    lensSide = false, // at the side, for a mouse. That one doesn't stop the match
    lensT = 0,
    press = null,
    deaf = 0; // until when a click belongs to the finger that just let go
  function openCard(el) {
    if (!G || !el?.closest) return null;
    let e = el.closest('#hand .hc');
    if (e) return {e, id: e.dataset.h, own: true};
    if ((e = el.closest('#zone .u'))) {
      const d = e.d;
      if (!d || !CARDS[d.id] || (d.fd && d.p === 1 && !d.kn)) return null;
      const u = find(d.uid);
      return {e, id: d.id, own: d.p === 0, u: u && u.id === d.id && !secret(u) && !!u.fd === !!d.fd ? u : null};
    }
    if ((e = el.closest('#zone .sd'))) {
      const p = +e.id.slice(-1),
        id = e.id.startsWith('stage') ? stg[p] : e.querySelector('img') && G.p[p].grave.at(-1);
      return id ? {e, id, own: p === 0} : null;
    }
    if ((e = el.closest('#sheet [data-v], #sheet [data-p], #sheet .eqn, #sheet .star_, #moment .star_, #log li'))) {
      const id = [e.dataset.p, e.dataset.v, e.querySelector('[data-c]')?.dataset.c].find(k => CARDS[k]);
      return id ? {e, id, own: true} : null;
    }
    return null;
  }
  // what lies under this point. The dark layer behind a window doesn't count, so the table can be read while the game asks something
  function cardUnder(x, y) {
    for (const el of document.elementsFromPoint(x, y)) {
      if (el.id === 'veil') continue;
      const c = openCard(el);
      if (c) return c;
      if (el.closest('#sheet, #moment, #boss, #ban')) return null;
    }
    return null;
  }
  function showLens(c, side) {
    if (lensOn === c.e && !lens.hidden) return;
    lensOn = c.e;
    lensSide = side;
    lens.className = side ? 'side' : '';
    lens.innerHTML = `<div>${cardView(c.id, c.u || null, c.own)}</div>`;
    lens.hidden = false;
    if (!side) holdTable();
    if (!calm)
      lens.firstChild.animate(
        [
          {opacity: 0, scale: 0.92},
          {opacity: 1, scale: 1}
        ],
        {duration: 130, easing: 'ease-out'}
      );
  }
  function hideLens() {
    clearTimeout(lensT);
    if (!lensOn) return;
    const side = lensSide;
    lensOn = null;
    lens.hidden = true;
    lens.innerHTML = '';
    if (!side) freeTable();
  }
  const popUp = b => {
    for (const x of document.querySelectorAll('.hc.pop')) if (x !== b) x.classList.remove('pop');
    b?.classList.add('pop');
  };
  // Which card of the hand lies here, by its place in the row: the one that has come out covers its neighbors.
  const inHand = (x, y) => {
    const r = $('hand').getBoundingClientRect();
    return (
      [...$('hand').children].reverse().find(b => {
        const [dx, dy] = [x - r.left - b.offsetLeft, y - r.top - b.offsetTop];
        return dx >= 0 && dy >= -24 && dx <= b.offsetWidth && dy <= b.offsetHeight;
      }) || null
    );
  };
  // the free space on a computer. A window in the middle needs a wider screen
  const beside = () => matchMedia('(min-width: 960px) and (min-height: 560px)').matches && ($('sheet').hidden || innerWidth >= 1190);
  const arm = (x, y) => {
    clearTimeout(lensT);
    lensT = setTimeout(() => {
      const c = press && (press.slid ? openCard(inHand(x, y)) : cardUnder(x, y));
      if (c) showLens(c, false);
    }, 350);
  };
  function letUp() {
    press = null;
    clearTimeout(lensT);
    popUp(null);
    if (lensOn && !lensSide) hideLens();
  }
  addEventListener(
    'pointerdown',
    e => {
      deaf = 0; // a new tap
      if (!G || !e.isPrimary || e.button) return;
      if (e.pointerType === 'mouse' && beside()) return; // pointing at it is enough
      letUp();
      press = {id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse', hand: e.target.closest?.('#hand'), slid: false};
      arm(e.clientX, e.clientY);
    },
    true
  );
  addEventListener(
    'pointermove',
    e => {
      if (!press || e.pointerId !== press.id) return;
      const {clientX: x, clientY: y} = e,
        far = Math.hypot(x - press.x, y - press.y) > 10;
      if (lensOn && !lensSide) {
        // the finger goes on to the next card
        const c = far && (press.hand ? openCard(inHand(x, y)) : cardUnder(x, y));
        if (c) showLens(c, false);
        if (press.hand && c) popUp(inHand(x, y));
        return;
      }
      if (!far) return;
      if (!press.hand || !press.touch) return void ((press = null), clearTimeout(lensT)); // this is a scroll
      press.slid = true;
      const b = inHand(x, y);
      if (b !== press.at) {
        press.at = b;
        popUp(b);
        arm(x, y);
      }
    },
    true
  );
  addEventListener(
    'pointerup',
    e => {
      if (!press || e.pointerId !== press.id) return;
      const {slid} = press,
        big_ = lensOn && !lensSide,
        b = slid && !big_ && inHand(e.clientX, e.clientY);
      letUp();
      if (b) b.click(); // sliding ends on a card: the same as tapping it
      if (big_ || slid) deaf = performance.now() + 450;
    },
    true
  );
  addEventListener('pointercancel', letUp, true);
  addEventListener('blur', () => (letUp(), hideLens()));
  addEventListener(
    'click',
    e => {
      if (!e.detail || performance.now() > deaf) return;
      deaf = 0;
      e.stopImmediatePropagation();
      e.preventDefault();
    },
    true
  );
  addEventListener('contextmenu', e => G && press?.touch && e.preventDefault(), true); // the phone's own menu would take the finger away
  for (const k of ['game', 'sheet', 'veil'])
    $(k).addEventListener('touchmove', e => lensOn && !lensSide && e.cancelable && e.preventDefault(), {passive: false});
  addEventListener(
    'pointerover',
    e => {
      if (e.pointerType !== 'mouse' || (lensOn && !lensSide)) return;
      clearTimeout(lensT);
      const c = beside() && openCard(e.target);
      if (c) lensT = setTimeout(() => c.e.isConnected && G && showLens(c, true), lensOn ? 40 : 140);
      else if (lensOn) lensT = setTimeout(hideLens, 160);
    },
    true
  );
  setInterval(() => lensOn && (!lensOn.isConnected || !G) && hideLens(), 300); // it left the table

  /* What a match was made of, for the last screen: who did how much damage, who fell, and what the last hit was. */
  const fresh_ = () => ({by: {}, them: {}, all: 0, out: [0, 0], last: null, dry: -1});
  let sum = fresh_();
  function tally(ev) {
    const who = {}, // uid: [card, side]
      add = (s, n) => {
        const o = s[1] ? sum.them : sum.by;
        if (CARDS[s[0]]) o[s[0]] = (o[s[0]] || 0) + n;
        if (!s[1]) sum.all += n;
      };
    for (const k in E) who[k] = [E[k].d.id, E[k].d.p];
    let x = null,
      y = null;
    for (const e of ev) {
      if (e.uid && CARDS[e.id] && (e.k === 'enter' || e.k === 'flip')) who[e.uid] = [e.id, e.p ?? who[e.uid]?.[1] ?? 0];
      else if (e.k === 'steal' && who[e.uid]) who[e.uid] = [who[e.uid][0], e.p];
      else if (e.k === 'clash') [x, y] = [e.uid, e.to];
      const s = e.src ? [e.src.id, e.src.p] : who[e.k === 'hit' && e.uid === x ? y : x];
      if (e.k === 'hit' && s && who[e.uid] && s[1] !== who[e.uid][1]) add(s, e.n);
      if (e.k === 'hp' && e.n) {
        const by = e.why === 'Price' ? null : s;
        if (by && by[1] !== e.p) add(by, e.n);
        sum.last = {p: e.p, n: e.n, burn: e.why === 'Burn', id: by && CARDS[by[0]] ? by[0] : null};
      }
      if (e.k === 'die' && e.why === 'die') sum.out[e.p ?? 0]++;
      if (e.k === 'deckout') sum.dry = e.p;
    }
  }
  const TITLE_ = w => (w ? 'You win the night' : 'Your rival takes the night');
  // One sentence that says why it is over.
  function because(w, gave) {
    const l = sum.last,
      whose = w ? 'their' : 'your';
    if (gave) return typeof gave === 'string' ? gave : 'You left the stage early.';
    if (sum.dry === (w ? 1 : 0)) return w ? 'Their deck ran out of cards.' : 'Your deck ran out of cards, so you couldn’t draw.';
    if (!l || l.p !== (w ? 1 : 0)) return w ? 'Your rival has no HP left.' : 'You have no HP left.';
    return l.id
      ? `${CARDS[l.id].n} ${l.burn ? 'burned away' : 'took'} ${whose} last ${l.n} HP.`
      : `${w ? 'They' : 'You'} lost ${whose} last ${l.n} HP.`;
  }
  function sumUp(w, gave) {
    const best = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0],
      s = best(sum.by),
      t = !w && !s && best(sum.them),
      [id, n] = s || t || [];
    return `<p class="why_">${because(w, gave)}</p>${id ? `<div class="star_"><img src="${BIG(skin(id, t ? 1 : 0))}" data-c="${id}" alt="" draggable="false"><p><small>${t ? 'Their star of the show' : 'Your star of the show'}</small><b>${CARDS[id].n}</b><span>${n} damage</span></p></div>` : ''}<div class="nums_">${[
      [G.t, G.t > 1 ? 'turns' : 'turn'],
      [sum.all, 'damage by you'],
      [sum.out[1], net?.on ? 'of their units out' : sum.out[1] === 1 ? 'rival unit out' : 'rival units out']
    ]
      .map(([n, t]) => `<p><b>${n}</b><small>${t}</small></p>`)
      .join('')}</div>`;
  }
  // The whole screen for a moment: your star in the light, or a dark, quiet stage. It stays behind what comes next. A tap goes on.
  async function curtain(w) {
    const o = $('moment'),
      f = me().face;
    o.className = 'curtain' + (w ? '' : ' dark');
    o.innerHTML = w
      ? `<div class="rays"></div><img class="cs_" src="${STAR[f] ? `art/star/${big(f, 0)}.webp` : `art/${f}.jpg`}" alt=""><h2>${TITLE_(w)}</h2>`
      : `<i class="cs_" style="background-image:url(art/bg/${house[0]}.webp)"></i><h2>${TITLE_(w)}</h2>`;
    o.hidden = false;
    if (!calm) {
      o.animate([{opacity: 0}, {opacity: 1}], {duration: w ? 260 : 700});
      o.querySelector('.cs_').animate([{scale: w ? 1.18 : 1.06}, {scale: 1}], {duration: w ? 900 : 2200, easing: 'cubic-bezier(.1,.7,.3,1)'});
      o.querySelector('h2').animate(
        [
          {opacity: 0, scale: w ? 2 : 1, offset: 0},
          {opacity: 1, scale: 1}
        ],
        {duration: w ? 340 : 900, delay: w ? 320 : 400, fill: 'backwards', easing: 'cubic-bezier(.3,0,.3,1)'}
      );
    }
    let go;
    const t0 = performance.now(),
      tap = new Promise(ok => (go = () => performance.now() - t0 > 500 && ok()));
    o.addEventListener('pointerdown', go);
    await Promise.race([wait(w ? 2400 : 2100), tap]);
    o.removeEventListener('pointerdown', go);
    o.querySelector('h2')?.remove(); // the window in front says it now
    for (const b of bits) b.life = Math.min(b.life, b.t + 0.35); // and no confetti falls over its words
  }
  // The same look back before a story match goes on with its scene and rewards.
  async function looksBack(w, r) {
    for (;;) {
      const v = await moment(
        `<h2>${TITLE_(w)}</h2>${sumUp(w)}<button class="btn go" type="button" data-g="on">Continue</button><button class="btn quiet" type="button" data-g="log">What happened</button>`,
        'gain sum' + (w ? '' : ' lost')
      );
      if (v !== 'log' || r !== run) return;
      await sheet(logView() + closeBtn, logEnd);
      if (r !== run) return;
    }
  }
  // One line for what happened. The same summon isn't told twice, and a unit falls before the rest of the hit reaches its owner.
  function noted(l) {
    const last = log.at(-1) || '',
      again = /: (You|Rival) (Rift Summon|summon)/.test(last) && l.startsWith(last) && (l !== last || last.includes('Rift Summon'));
    if (again) log[log.length - 1] = l;
    else if (/: Stage: /.test(l) && /: (You|Rival) plays? /.test(last) && last.endsWith(l.split(': Stage: ')[1])) return;
    else {
      let i = log.length;
      if (l.endsWith(' is destroyed')) while (/( loses? \d+ HP| Rift opens)$/.test(log[i - 1])) i--;
      if (i < log.length && !/ attacks /.test(log[i - 1])) i = log.length;
      log.splice(i, 0, l);
    }
  }
  /* What happened: from the first turn to the last, with a small picture of the cards each line names. */
  let nameRx = null;
  const byName = {};
  function logView() {
    if (!nameRx) {
      for (const k in CARDS) byName[CARDS[k].n] ??= k;
      nameRx = new RegExp(
        Object.keys(byName)
          .sort((a, b) => b.length - a.length)
          .map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
          .join('|'),
        'g'
      );
    }
    let at = 0;
    const rows = log.map(l => {
      const [, t, s] = /^Turn (\d+): ([^]*)$/.exec(l) || [0, at, l],
        ids = [...new Set((s.match(nameRx) || []).map(n => byName[n]))].slice(0, 2),
        head = +t === at ? '' : `<li class="lt">Turn ${(at = +t)}, ${(G.first + at - 1) % 2 ? 'rival’s turn' : 'your turn'}</li>`;
      return `${head}<li><span class="lp">${ids.map(k => small(k)).join('')}</span><span>${s}</span></li>`;
    });
    return `<h2>What happened</h2><ol id="log">${rows.join('') || '<li>Nothing yet.</li>'}</ol>`;
  }
  const logEnd = () => ($('sheet').scrollTop = 1e6); // the newest line is at the bottom

  /* ---- turns ---- */
  // Divine cards whose weak spot is showing. They are destroyed when the turn ends, so you get a warning first.
  const frail = p => G.p[p].f.filter(u => WEAK[u.id] && !u.fd && WEAK[u.id](G.p[p], u)),
    FIX = {DIVS_k: 'She needs another unit beside her.', DIVH_k: 'She can’t be in Guard.', DIVB_k: 'You need a card in your hand.'};
  async function fades() {
    return !frail(G.cur).length || (await step(z => fade(z)));
  }
  async function endEarly() {
    if (LES?.L.end === G.t) return finishTurn(); // it asks on its own
    if (ph === 'main1' && me().f.some(canHit)) {
      const v = await sheet(
        `<h2>End without attacking?</h2><p>You still have units that can attack this turn.</p><div class="opts">${opt('b', 'Go to battle', '', '', 'go')}${opt('e', 'End turn anyway')}</div>`
      );
      if (v === 'b') return toBattle();
      if (v !== 'e' || !G) return;
    }
    if (await bareStage()) return;
    if (!G) return;
    const w = frail(0)[0];
    if (w) {
      const v = await sheet(
        `<h2>${C(w).n} will be destroyed</h2><p>Her weak spot is showing. ${FIX[w.id]}</p><div class="opts">${opt('b', 'Go back', '', '', 'go')}${opt('e', 'End turn anyway')}</div>`
      );
      if (v !== 'e' || !G) return;
    }
    finishTurn();
  }
  async function finishTurn(sure) {
    if (LES && sure !== true && (await wasted())) return;
    if (!G) return;
    went('end');
    if (net?.on) return net.endTurn();
    const r = run;
    busy = true;
    sel = null;
    const q = me();
    while (q.hand.length > 7) {
      const id = await chooseCard(q.hand, `Hand limit is 7. Discard ${q.hand.length - 7}.`, true);
      if (r !== run) return;
      q.hand.splice(q.hand.indexOf(id), 1);
      q.grave.push(id);
    }
    note = '';
    if (!(await fades()) || r !== run) return;
    G = clone(G);
    endTurn(G);
    render();
    rival();
  }
  const turnCard = async (t, p) => {
    const d = $('turn');
    hint();
    bar();
    d.innerHTML = `<span>${t}</span>`;
    d.className = p ? 'foe' : '';
    d.hidden = false;
    play(p ? 'foe' : 'turn');
    if (!calm)
      await done(
        d.animate(
          [{transform: 'translateX(-100%)'}, {transform: 'none', offset: 0.25}, {transform: 'none', offset: 0.75}, {transform: 'translateX(100%)'}],
          {duration: 900, easing: 'ease-in-out'}
        )
      );
    else await wait(500);
    d.hidden = true;
  };
  async function beginMine() {
    await rest();
    if (!G) return;
    fast = quick;
    ph = 'main1';
    note = '';
    busy = true;
    const r = run;
    dawn = true;
    let on;
    try {
      await turnCard('Your turn', 0);
      if (r !== run) return;
      stack();
      on = await step(z => startTurn(z));
    } finally {
      if (r === run) dawn = false;
    }
    if (!on || r !== run) return;
    busy = false;
    render();
    save();
    if (!LES) tips();
  }
  async function rival() {
    const r = run,
      ok = () => r === run && G.win < 0,
      noise = tale != null ? StoryRules.slips(bag, tale) : lvl === 'easy' ? 600 : 0;
    busy = true;
    fast = quick;
    theirT = performance.now();
    await wait(200);
    if (!ok()) return;
    await turnCard('Rival’s turn', 1);
    if (!ok()) return;
    stack();
    if (!(await step(z => startTurn(z)))) return;
    const plan = LES?.L.foe[G.t];
    if (plan && !(await acted(plan, ok))) return;
    for (const m of plan ? [] : [true, false]) {
      for (let k = 0; k < 26 && ok(); k++) {
        const a = pickAction(G, m, noise);
        if (!a) break;
        await wait(260);
        if (!ok()) return;
        if (!(await doAct(a))) return;
        await wait(320);
      }
      if (!ok()) return;
      if (m && G.t > 1)
        for (let k = 0; k < 14 && ok(); k++) {
          const b = pickAttack(G, noise);
          if (!b) break;
          const x = find(b.x);
          if (b.emp) {
            note = `${C(x).n} gives ${C(find(b.emp)).n} ${giftOf(x, find(b.emp))} ATK`;
            say(note);
            if (!(await step(z => boost(z, b.x, b.emp)))) return;
            await wait(300);
            continue;
          }
          const t = b.t ? find(b.t) : null;
          note = `${C(x).n} attacks ${t ? C(t).n : 'you directly'}`;
          say(note);
          render();
          E[b.x]?.classList.add('sel');
          if (t) E[b.t]?.classList.add('target');
          else $('p0').classList.add('target');
          await wait(620);
          if (!ok()) return;
          poker = b.x;
          const on = await step(z => attack(z, b.x, b.t || null));
          poker = null;
          if (!on) return;
          await wait(300);
        }
      if (!ok()) return;
    }
    const q = foe();
    while (q.hand.length > 7) {
      const id = q.hand.slice().sort((a, b) => worth(a) - worth(b))[0];
      q.hand.splice(q.hand.indexOf(id), 1);
      q.grave.push(id);
    }
    note = '';
    if (!(await fades()) || !ok()) return;
    G = clone(G);
    endTurn(G);
    await beginMine();
  }
  // The music of the end, and the light on the winner's side
  function lights(w) {
    fast = false;
    cue(w ? 'win' : 'lose', 'main');
    if (!w) return;
    const m = mid(),
      k = house[0];
    sparks(m, '#ffd25e', 40, 300);
    rings(m, '#ffd25e', 3, 1.6);
    cheer(0, 1);
    bitsFrom('paper', [...HOUSE[k], '#fff'], 90, {life: 3});
    bitsFrom(BIT[k], HOUSE[k], 40, {x: innerWidth / 2, y: innerHeight * 0.6, v: 900, up: 420, life: 3});
  }
  let over = -1; // the match that has ended already, so nothing is ever paid twice
  async function finish(gave) {
    if (!G || over === run) return;
    over = run;
    if (LES && G.win) {
      render();
      await wait(900);
      return LES && lostLesson();
    }
    if (!LES) store.set('save', null);
    const r = run,
      w = G.win === 0,
      rec = store.get('rec', {w: 0, l: 0});
    rec[w ? 'w' : 'l']++;
    store.set('rec', rec);
    const gift = earned(w, gave);
    render();
    lights(w);
    await curtain(w, gave);
    if (r !== run) return;
    if (tale != null) {
      if (!LES && !gave) await looksBack(w, r);
      if (r !== run) return;
      momentOff(); // it would lie over the closing scene
      return chapterEnd(w, gift, r);
    }
    let v;
    do {
      if (v) await sheet(logView() + closeBtn, logEnd);
      if (r !== run) return;
      v = await sheet(
        `<h2>${TITLE_(w)}</h2>${sumUp(w, gave)}${gift}<p class="rec_">You’ve won ${rec.w} and lost ${rec.l}.</p><div class="opts" data-must>${bag.pk ? opt('packs', bag.pk > 1 ? `Open your ${bag.pk} packs` : 'Open your pack', '', '', 'go') : ''}${opt('again', 'Play again', 'Same crews', '', bag.pk ? '' : 'go')}${opt('log', 'What happened')}<button class="opt sub" data-v="menu">Change crews</button></div>`,
        null,
        false
      );
      if (r !== run) return;
    } while (v === 'log');
    const a = me().d,
      b = foe().d;
    if (v === 'packs') {
      menu();
      return openPacks(menu);
    }
    if (v === 'again' && full(DECKS[a]) && full(DECKS[b])) return begin(a, b);
    menu();
    openFree();
  }
  function wipe() {
    clearBoard();
    fx.innerHTML = '';
    ghost = poker = null;
    hold = false;
    dim(false);
    title('');
    $('ban').hidden = $('turn').hidden = true;
    $('hand')._ids = null;
    fast = quick;
    red = '';
    momentOff();
  }
  function open_() {
    wipe();
    screen('game');
    $('pile1').setAttribute('aria-label', 'Rival’s discard pile'); // a match against a friend calls it something else (names.js)
    setHouse();
    music(matchSong(), '', songPick === 'auto' ? [THEME[house[1]]] : []);
    crowd(true);
  }
  async function begin(a, b, ch = null) {
    store.set('save', null); // there is room for one match. Whoever comes here with one waiting has been asked
    LES = null;
    taught = false;
    tale = ch;
    run++;
    pick = sel = null;
    log = [];
    sum = fresh_();
    note = '';
    const f = Math.random() < 0.5 ? 0 : 1;
    G = newGame(a, b, f);
    let act = '';
    if (DECKS[b].foe) G.p[1].face = DECKS[b].face;
    if (ch != null) {
      const c = stopAt(ch);
      Object.assign(G.p[1], {n: c.foe, face: c.face});
      G.p[0].face = hero()?.top[0] || 'CHIM_k';
      StoryRules.wear(bag, ch, G.p[1]); // lost here twice? Then they start tired
      if (c.encore && !StoryRules.worn(bag, ch)) act = c.act;
      G = StoryRules.opening(bag, ch, G); // an Encore begins with an opening act
    }
    ph = 'main1';
    busy = true;
    open_();
    render();
    const r = run;
    await banner(
      `<div class="vs">${G.p.map((q, p) => `<img src="${BIG(skin(q.face, p))}" alt="">`).join('<b>vs</b>')}</div><h2>${esc(me().n)} vs ${esc(foe().n)}</h2>${act ? `<p class="act_">${act}</p>` : ''}<p>${f ? 'Your rival goes first.' : 'You go first. No attacks on turn 1.'}</p>`,
      act ? 3200 : 1900
    );
    if (r !== run) return;
    f ? rival() : beginMine();
  }
  let full_ = false; // the last try to keep the match failed
  function save() {
    if (LES || net?.on) return;
    if (G && G.cur === 0 && G.win < 0)
      full_ = !store.set('save', {v: SAVE, G: JSON.parse(JSON.stringify(G, (q, v) => (q === 'k' ? undefined : v))), ph, lvl, log, tale, fought, sum});
  }
  // Starting something else ends the match that waits, so ask first. True: go ahead.
  async function mayStart() {
    const s = waiting();
    if (!s) return true;
    const v = await sheet(
      `<h2>A match is still waiting</h2><p>You’re at turn ${s.G.t} against ${esc(s.G.p[1].n)}. If you start a new match, that one ends.</p><div class="opts">${opt('on', 'Play on', '', '', 'go')}${opt('new', 'Start the new match')}${closeBtn}</div>`
    );
    if (v === 'on') load(s);
    return v === 'new';
  }
  // The list on the road has fewer than 40 cards: the match fills it up, but never without a word. back: where you come out after finishing it yourself
  async function topUp(back) {
    const n = StoryRules.short(bag),
      them = n > 1 ? `the ${n} missing cards` : 'the missing card';
    if (!n) return true;
    const v = await sheet(
      `<h2>Your list has ${SIZE - n} of ${SIZE} cards</h2><p>For this match we add ${them} from your best other cards. Your list stays as you left it.</p><div class="opts">${opt('y', 'Play', '', '', 'go')}${opt('ed', 'Finish my list')}${closeBtn}</div>`
    );
    if (v === 'ed') openDeck(back);
    return v === 'y';
  }
  function load(s) {
    run++;
    ({G, ph, lvl, log} = s);
    fought = s.fought ?? true;
    sum = s.sum?.by ? s.sum : fresh_();
    tale = s.tale ?? null;
    LES = null;
    taught = false;
    busy = false;
    pick = sel = null;
    note = '';
    open_();
    render();
  }
  function menu() {
    net?.left();
    run++;
    rivals();
    pick = sel = null;
    shut?.(null);
    momentOff();
    G = null;
    fast = false;
    crowd(false);
    music('main');
    clearBoard();
    dim(false);
    title('');
    $('ban').hidden = $('turn').hidden = true;
    screen('menu');
  }

  const MASKRULES = `<div><h3>Masks</h3><p><b>Masked Ball</b> units with one or two stars, and Straw Dummies, always enter behind a <b>mask</b>: face-down in the unit zone, in Guard. Only their owner knows who it is. A masked unit blocks, but it can’t attack and its effects are off.</p><p>From your next turn on you can <b>take the mask off</b>, as many as you like. The unit stands in its usual position and can attack at once. That counts as summoning it, so your rival can answer.</p><p><b>An attack</b> takes the mask off too: first the mask, then the unit’s effect, then the hit. It takes that hit in Guard and doesn’t hit back.</p><p>What a guest does when you take the mask off works once per turn for each name. When an attack takes the mask off, there is no such limit.</p><p>Only attacks and cards that say “mask” can touch a masked unit. A <b>name tag</b> means both of you know who it is. When masks are <b>shuffled</b>, the tags are gone and nobody but the owner knows who stands where.</p></div>`;
  const COUNTRULES = `<div><h3>Rite Counters</h3><p>Some <b>Sunny Pier</b> cards and Mok’s Strong Tonic collect them. Each Rite you play puts one on every card of yours that collects them, up to three on a card. Some cards get stronger with every counter. Others remove counters to do something. If the card leaves the field, its counters are gone.</p></div>`;
  const RULES = () => `<h2>How to play</h2><div class="rules">
<div><h3>Goal</h3><p>Take your rival’s 400 HP. Two shields stand in the way.</p></div>
<div><h3>Shields</h3><p>Your <b>first shield</b> breaks at 320 HP and opens your Rift. It doesn’t stop the attacks. Your <b>last shield</b> breaks at 80 HP. It stops the hit, you draw 2 cards, and you can’t lose any more HP that turn. From the next turn on, nothing protects you.</p></div>
<div><h3>Your turn</h3><p>Draw ${DRAWS > 1 ? `${DRAWS} cards` : 'a card'}. Play cards, battle, then play more cards. Each turn you get one Normal Summon and can set up to two Umbrals. Two-star units cost one of your units. Extra summons, the ones that come from card effects, have no limit. You can also play as many Rites as you like, even several copies of the same one, unless a card says “Once per turn”. Summon effects and “when destroyed” effects work once per turn per card name. Damage stays on a unit until it leaves the field. If you can’t draw, you lose.</p></div>
<div><h3>The board</h3><p>The front row is your <b>unit zone</b>, with five spaces. The row behind it is your <b>Rite zone</b>, also with five. Hidden Umbrals and Continuous Rites live there. Nothing in the Rite zone can be attacked.</p><p><b>To read a card at any time</b>, hold a finger on it. With a mouse, just point at it.</p></div>
<div><h3>Positions</h3><div>${posIcon(0)}<p><b>Strike, standing straight.</b> Attacks at full power but can’t block direct attacks.</p></div><div>${posIcon(1)}<p><b>Balance, diagonal.</b> Blocks direct attacks. Only tokens can attack from here.</p></div><div>${posIcon(2)}<p><b>Guard, sideways.</b> Can’t attack. It blocks direct attacks, takes half damage and hits back with its full ATK, even if it’s destroyed. It’s the only position that hits back.</p></div><p>A unit’s type decides its position: <b>Strikers</b> stand in Strike, <b>Enchanters</b> and tokens in Balance, <b>Guardians</b> and Umbrals in Guard. You pick Strike or Guard for a <b>Rift card</b> when you summon it, and it keeps that one. Only card effects can switch a unit, and it goes back at the end of the turn unless the card says otherwise. Halved numbers round up to the next 10.</p></div>
<div><h3>Attacking</h3><p>Only units in <b>Strike</b> attack, and tokens. When you destroy a unit, the <b>extra damage</b> hits your rival’s HP: 100 ATK against 40 HP costs them 60. Units in Guard and tokens soak it all up. Your own HP is safe when you attack, though a unit in Guard can destroy your attacker when it hits back. You can also attack your rival directly or Burn them. You can attack directly if none of their units is in Balance or Guard. Some units can sneak past blockers.</p></div>
<div><h3>The order things happen</h3><p>A unit always lands and locks into place first. Then your rival can answer with a hidden Umbral. Only after that does the unit’s own effect go off. A card finishes everything it says before the next effect starts, so units it brought out wait their turn.</p></div>
<div><h3>Chains</h3><p>An answer can be answered. When an Umbral triggers, the other player may answer it with <b>News Anchor Eunbi</b>, and that answer can be answered too. When nobody adds another card, the chain goes off from the last card back to the first. So if your rival stops your attack and you Silence that card, your attack goes through. You need to have set yours on an earlier turn.</p></div>
<div><h3>${CREWS.p ? 'Five' : 'Four'} words to know</h3><p><b>Burn</b> is damage straight to a player’s HP, with no attack and no blocking. “Burn 40” takes 40 HP. It can break a shield like any other hit. While you have a <b>Guardian</b> in Guard, Burns on you are halved. With <b>Pillow Fort General Sori</b> in Guard, you can’t be Burned at all.</p><p><b>Silence</b> switches off a card’s effects. A Silenced unit stays Silenced while it’s on the field. A Silenced Rite does nothing.</p><p><b>Sleep</b> puts a unit in Guard. It can’t attack until it wakes up.</p><p><b>Rift Summon</b> brings a card out of your Rift deck.</p>${CREWS.p ? '<p><b>Hang</b> puts a card face-up in its owner’s Rite zone, as a painting. It takes up one of the five spaces and does nothing until a card calls it back or spends it. If there is no space, it goes to the discard pile.</p>' : ''}</div>${CREWS.m ? MASKRULES : ''}${CREWS.z ? COUNTRULES : ''}
<div><h3>What effects look like</h3><p><b class="k1">Burn</b>: a fireball to the HP bar. <b class="k2">Damage to a unit</b>: a blade of light. <b class="k3">Destroy</b>: two red cuts. <b class="k4">Silence</b>: a sound wave goes flat. <b class="k5">Sleep</b>: a moon and Zs. <b class="k6">Draw</b>: a card slides over. <b class="k7">Add from the deck</b>: the deck fans out. <b class="k3">Discard</b>: the card is torn. <b class="k8">From the discard pile</b>: green spirits lift it. <b class="k6">Back to the hand</b>: a gust of wind. <b class="k7">More ATK</b>: golden arrows. <b class="k9">Take control</b>: pink strings. ${SOON.has('SUNL_g') ? '' : '<b class="k7">Damage removed</b>: golden thread. '}${CREWS.m ? '<b class="k1">Mask off</b>: the mask flies away and moonlight bursts out. <b class="k1">Shuffle</b>: all masks whirl on one pile. ' : ''}${CREWS.p ? '<b class="k8">Hang</b>: ink runs into a frame. <b class="k8">Out of a painting</b>: a wave of ink, and the empty frame falls. ' : ''}<b class="k5">Attack stopped</b>: a round shield.</p></div>
<div><h3>Black cards: units</h3><p><b>Strikers</b> in Strike can attack again after they destroy a unit, once per turn. <b>Enchanters</b> in Balance can’t attack. Once per turn, each can give a teammate the ATK printed on her card. <b>Guardians</b> in Guard can each take one hit per turn for a teammate, and Burns on you are halved.</p></div>
<div><h3>White cards: Rites</h3><p>There are four kinds. A <b>Normal Rite</b> is used once. A <b>Continuous Rite</b> stays in your Rite zone, and copies of the same one add up. An <b>Equip Rite</b> attaches to a unit, one per unit. A <b>Stage Rite</b> stays on the field. Each player can have one Stage out, and playing a new one replaces your own.</p></div>
<div><h3>Torn cards: Umbrals</h3><p>Half unit, half Rite. Set one face-down in your Rite zone. From your rival’s next turn it can answer an attack, a summon, a Rite or a Rift Summon. Then it flips up and jumps into your unit zone. It has almost no ATK or HP, so its effect is what counts.</p></div>
<div><h3>Discard pile</h3><p>Some cards work from your discard pile. Tap the pile to look through it. Cards removed from it are gone for the rest of the game.</p></div>
<div><h3>The Rift</h3><p>Your Rift deck sits beside your main deck. Once your Rift is open, you can give up the units a Rift card asks for and bring it out, once per turn. Only units in your unit zone count. An Umbral has to be there too, hidden in the Rite zone it pays for nothing, and some Umbrals never count. Umbrals that answer a summon can answer a Rift Summon too.</p></div>
<div><h3>Divine cards</h3><p>River Dragon Sori, Eclipse Hana and Thunder Drum Bom are the strongest Rift cards, and the hardest to call. Each costs one of her Rift cards plus two more of her units. The two can be Rift cards too, but not tokens. Each card also prints a <b>weak spot</b>. If it’s true at the end of its owner’s turn, the card is destroyed, even if it’s Silenced.</p></div>
<div><h3>Archetypes</h3><p>Look just under the name for a card’s archetypes, like Skylark / Girl Group / Hana. The character is always last. When an effect or a Rift cost names an archetype, every card with that archetype on this line counts. The title never counts, so Sori’s Mother Ara is not a Sori unit.</p></div><div><h3>Packs and your collection</h3><p>In a free match you can play with every card. In the story you play with your starter deck and the cards you win there. Every match pays tickets, and ${tickets(NUM.pack)} buy a pack. Beating a crew’s rival opens their packs. Foils and rare versions you find show up on your cards in matches.</p></div><div><h3>Story</h3><p>Sixteen stops, and the first four teach you the game. After that you bring your own deck. Beating a rival for the first time pays the most tickets and brings some of their cards. After every win, even a rematch, you also pick one card from their deck. Granny’s night store on the road sells packs and single cards.</p></div><div><h3>Decks</h3><p>At least 40 cards with up to 3 copies of each, plus up to 6 different Rift cards. Build your own under Decks, with cards from any crew.</p></div><div><h3>Your save</h3><p>Everything you win is kept in this browser. In the settings, under <b>Your save</b>, you can save a copy and bring it back on another phone or computer.</p></div>${SaveUI.about}</div>`;
  const ready = Object.keys(CARDS).filter(i => !cardWaits(i)); // cards whose picture is finished
  /* ---- pause: the button in the top right corner, Escape, or the browser's Back button. The table stands still until it closes, also in the rival's turn ---- */
  $('more').onclick = async () => {
    if (net?.on) return net.menu();
    if (shut || still || !G || G.win >= 0) return;
    const r = run;
    let on;
    still = new Promise(ok => (on = ok));
    try {
      for (;;) {
        const v = await sheet(
          `<h2>Paused</h2><div class="opts pause">${opt('', 'Keep playing', '', '', 'go')}${opt('rules', 'How to play')}${opt('log', 'What happened')}${opt('snd', 'Sound and speed')}${opt('quit', LES ? 'Quit the lesson' : waiting() ? 'Save and quit' : 'Quit', LES ? 'It starts over next time.' : full_ ? 'This browser has no room to keep it. The match is gone if you leave.' : waiting() ? 'Play on later from the start page.' : 'It has only just begun, so it won’t be kept.')}${opt('give', 'Give up', LES || G.t >= StoryRules.NUM.quit ? 'Counts as a loss' : 'Counts as a loss. No tickets this early')}</div>`
        );
        if (!v || r !== run) return;
        if (v === 'rules') await sheet(RULES() + closeBtn);
        if (v === 'log') await sheet(logView() + closeBtn, logEnd);
        if (v === 'snd') await settings();
        if (v === 'quit') return menu();
        if (
          v === 'give' &&
          (await sheet(
            `<h2>Give up this match?</h2><div class="opts">${opt('yes', 'Yes, give up')}${opt('', 'Keep playing', '', '', 'go')}</div>`
          )) === 'yes'
        )
          return giveUp();
        if (r !== run) return;
      }
    } finally {
      still = null;
      on();
    }
  };
  // A window over whatever window is open. That one comes back afterwards, just as it was
  async function onTop(html) {
    const s = $('sheet'),
      v = $('veil'),
      old = shut && {shut, all: [...s.childNodes], off: v.onclick, name: s.getAttribute('aria-label'), at: s.scrollTop},
      x = await sheet(html);
    if (old) {
      s.replaceChildren(...old.all);
      s.setAttribute('aria-label', old.name);
      s.hidden = v.hidden = false;
      s.scrollTop = old.at;
      v.onclick = old.off;
      shut = old.shut;
      changed();
    }
    return x;
  }
  /* A friend's link was opened in this window while something else is going on. Gives back 'go': the way is free, a match is kept as "Save and quit" keeps it.
     'stay': the player would rather play on. 'load': the page has to start fresh, and everything is saved */
  async function makeWay() {
    if (G && G.win < 0) {
      const hold_ = !still,
        r = run;
      let on;
      if (hold_) still = new Promise(ok => (on = ok));
      try {
        const v = await onTop(
          `<h2>Go to your friend?</h2><p>${LES ? 'This lesson starts over next time.' : waiting() ? 'Your match is kept. Play on later from the start page.' : 'This match has only just begun, so it won’t be kept.'}</p><div class="opts">${opt('y', 'Go to your friend', '', '', 'go')}${opt('', 'Keep playing')}</div>`
        );
        if (!v && r === run) return 'stay';
      } finally {
        if (hold_) {
          still = null;
          on();
        }
      }
      if (G) menu();
      return 'go';
    }
    if (!$('side').hidden)
      window.RIFT.close(); // a running show waits on its map
    else if (G || !$('build').hidden || ['scene', 'moment', 'rip', 'boss'].some(k => !$(k).hidden) || $('sheet').querySelector('[data-must]'))
      return 'load';
    shut?.(null);
    return 'go';
  }
  // Works at any moment, so whatever is still moving on the table stops first.
  function giveUp() {
    run++;
    if (LES) LES.run = run;
    pick = sel = null;
    fx.innerHTML = '';
    ghost = poker = null;
    hold = fast = false;
    dim(false);
    title('');
    $('ban').hidden = $('turn').hidden = true;
    busy = true;
    G = clone(G);
    G.win = 1;
    finish(true);
  }
  const pile = (p, gy = []) => {
    const q = G.p[p],
      g = uniq(q.grave).sort((a, b) => gy.includes(b) - gy.includes(a));
    return sheet(
      `<h2>${p ? 'Your rival' : 'You'}: ${esc(q.n)}</h2><p>${q.deck.length} cards in the deck, ${q.hand.length} in hand and ${q.rifts.length} left in the Rift deck.</p><h3>Discard pile</h3>${g.length ? grid(g, i => ({off: gy.length && !gy.includes(i), on: gy.includes(i), s: (q.grave.filter(x => x === i).length > 1 ? `×${q.grave.filter(x => x === i).length} ` : '') + (gy.includes(i) ? 'Effect ready' : '')})) : '<p>Empty.</p>'}${closeBtn}`
    );
  };
  const look = async p => {
    if (pick || shut || !G || (busy && G.cur === 0)) return;
    const v = await pile(p);
    if (v) sheet(cardView(v, null, p === 0) + closeBtn);
  };
  $('p1').onclick = () => {
    if (sel && mine() && !pick && canAttack(G, find(sel)) && legalTarget(G, null, find(sel))) return doAttack(find(sel), null);
    look(1);
  };
  $('pile1').onclick = () => look(1);
  $('pile0').onclick = async () => {
    if (pick || shut || !G) return;
    const as = mine() && ph !== 'battle' ? actions(G, ph === 'main1').filter(a => a.k === 'gy') : [],
      v = await pile(
        0,
        as.map(a => a.id)
      );
    if (!v) return;
    const a = as.find(a => a.id === v);
    const k = await sheet(
      cardView(v, null, true) + `<div class="opts">${a ? opt('gy', FX[v].gy.t, 'Once per turn', '', 'go') : ''}${closeBtn}</div>`
    );
    if (k === 'gy') await doAct(a);
  };
  for (const p of [0, 1])
    $('stage' + p).onclick = () => {
      if (pick) {
        if (p && pick.keys.has('stage1')) {
          play('tap');
          pick.done('stage');
        }
        return;
      }
      if (shut || !stg[p]) return;
      sheet(cardView(stg[p], null, p === 0) + closeBtn);
    };

  /* ---- sound and music ---- */
  async function settings() {
    for (;;) {
      const on = (v, k, t, s_ = '') =>
        `<button class="opt sw${k ? ' on' : ''}" data-v="${v}" role="switch" aria-checked="${k}"><span>${t}${s_ ? `<small>${s_}</small>` : ''}</span><i></i></button>`;
      const v = await sheet(
        `<h2>${G ? 'Sound and speed' : 'Settings'}</h2><div class="opts">${on('f', quick, 'Fast matches', 'Cards move quicker. Big moments keep their time.')}${on('m', musicOn, 'Music')}${on('s', sound, 'Sound effects')}${on('e', stars, 'Star entrances', 'Full-screen moments when a crew’s boss arrives')}${opt('save', 'Your save', YOURS.line(), `<i class="h-ic">${icon('h-i-save')}</i>`)}</div><p id="np" role="status">${npText()}</p><h3>Battle songs</h3><div class="opts songs">${[['auto', {n: 'Mix', s: 'Starts with your crew’s song, then keeps changing'}], ...BATTLE.map(k => [k, SONGS[k]])].map(([k, x]) => `<button class="opt${songPick === k ? ' go' : ''}" data-v="song:${k}"${songPick === k ? ' aria-current="true"' : ''}><span>${x.n}<small>${x.s}</small></span></button>`).join('')}</div>${closeBtn}`
      );
      if (!v) {
        if (!G) music('main');
        return;
      }
      if (v === 'm') {
        musicOn = !musicOn;
        store.set('music', musicOn);
        music(want || 'main');
      }
      if (v === 's') {
        sound = !sound;
        store.set('sound', sound);
        play('tap');
      }
      if (v === 'save') await YOURS.open();
      if (v === 'f') setSpeed(!quick);
      if (v === 'e') {
        stars = !stars;
        store.set('stars', stars);
      }
      if (v.startsWith('song:')) {
        songPick = v.slice(5);
        store.set('song', songPick);
        if (!musicOn) {
          musicOn = true;
          store.set('music', true);
        }
        music(G ? matchSong() : songPick === 'auto' ? 'skylark' : songPick);
      }
    }
  }
  $('set').onclick = () => settings();

  /* ---- packs and the collection ---- */
  // Every collectible picture: all finished cards, plus the rarer versions of some of them. Tokens aren't collected.
  const VERS = [
      ...ready.filter(i => CARDS[i].c !== 'TK').map(i => ({key: i, id: i, R: RARITY[i] || 1})),
      ...FULLART.map(([id, R, f]) => ({key: f, id, R}))
    ].map(v => ({...v, sets: Object.keys(CREWS).filter(k => CARDS[v.id].t.includes(CREW[k]))})), // whose packs it comes in. None: everybody's
    VER = Object.fromEntries(VERS.map(v => [v.key, v]));
  const NUM = StoryRules.NUM,
    tickets = n => `${n} ${n === 1 ? 'ticket' : 'tickets'}`;
  // bag: what you own. Everything in it, and how old saves come over, is in story.js.
  // Someone who was here before packs were saved still has the three packs everybody used to start with.
  const visited = () => {
    try {
      return Object.keys(localStorage).some(k => k.startsWith('stolen-chorus-'));
    } catch {
      return false;
    }
  };
  const kept = SaveBox.openBag();
  let bag = StoryRules.mend(kept ?? {pk: visited() ? 3 : 0}),
    cloud = null,
    sending = false;
  if (kept && !kept.road) store.set('bag-before-story', kept); // the last copy from before the new story, just in case
  bag = SaveBox.keepBag(SaveBox.born(bag));
  const owned = k => bag.own[k] || 0,
    skin = (id, p) => {
      if (p !== 0) return id;
      const u = bag.use[id];
      if (u && owned(u)) return u;
      let b = id,
        r = RARITY[id] > 5 ? 6 : 0;
      for (const v of VERS)
        if (v.id === id && v.key !== id && owned(v.key) && v.R > r) {
          r = v.R;
          b = v.key;
        }
      return u === id ? id : b;
    },
    shiny = (id, p) => p === 0 && !!bag.foil[id] && skin(id, 0) === id;
  // A short line on top of whatever is open. It goes away by itself and never blocks a tap
  function pill(t, ms = 6000) {
    document.querySelector('.sv-pill')?.remove();
    const e = document.createElement('div');
    e.className = 'sv-pill';
    e.setAttribute('role', 'alert');
    e.textContent = t;
    document.body.append(e);
    setTimeout(() => e.remove(), ms);
  }
  let pilled = 0; // when this last said that nothing is saved
  let building = () => false; // is a deck open in the deck builder? The deck room says so as soon as it is there
  // Gives back whether this browser had room for it
  function keep() {
    bag.n++;
    bag = SaveBox.keepBag(bag);
    if (SaveBox.keepDecks.failed && !building()) reg(); // decks the browser had no room for: maybe now
    badge();
    send();
    // the deck builder says it in its own line
    if (SaveBox.keepBag.failed && !building() && Date.now() - pilled > 20000) {
      pilled = Date.now();
      pill('Not saved. This browser has no room. In the settings you can save a copy before you close the page.', 9000);
    }
    return !SaveBox.keepBag.failed;
  }
  // The game is open in a second tab: what was won there counts here too, or the next save would undo it.
  addEventListener('storage', e => {
    // your own decks. One that is open here follows what the other window did
    if (e.key === SaveBox.KEY.decks && e.newValue) {
      reg();
      if (building()) ROOM.outside();
      if (!$('free').hidden) (crews(), net.draw());
    }
    if (e.key !== SaveBox.KEY.bag || !e.newValue) return;
    bag = SaveBox.otherBag(bag);
    badge();
    if (!$('story').hidden) drawRoad();
    if (!$('packs').hidden) pkText();
    if (!$('nstore').hidden) NIGHT.draw();
    if (building()) ROOM.outside();
    if (!$('mydeck').hidden) ROOM.drawDeck();
    if (!$('album').hidden) drawAlbum();
  });
  function badge() {
    const n = bag.pk,
      b = $('gopacks'),
      i = b.querySelector('i');
    i.textContent = n;
    i.hidden = !n;
    b.setAttribute('aria-label', n ? `Packs, ${n} to open` : 'Packs');
    $('goalbum').setAttribute('aria-label', `Collection, ${VERS.filter(v => owned(v.key)).length} of ${VERS.length} cards`);
    for (const e of document.querySelectorAll('.tix')) {
      e.innerHTML = TIX + bag.echo;
      e.setAttribute('aria-label', `You have ${tickets(bag.echo)}. ${e.closest('#story, #mydeck') ? 'Go to the store' : 'Go to the packs'}`);
    }
    posters();
  }
  // Saved with your account when the page can, so your phone and computer share one collection. Otherwise it stays in this browser.
  async function send() {
    if (!cloud || sending) return;
    sending = true;
    try {
      let n;
      do {
        n = bag.n;
        await cloud.set(JSON.parse(JSON.stringify(bag)));
      } while (n !== bag.n);
    } catch {}
    sending = false;
  }
  (async () => {
    try {
      const u = window.claude?.use;
      if (!u) return;
      const [db, user] = await Promise.all([u('db'), u('user')]);
      const id = db && user && (await user.id());
      if (!id) return;
      const ref = db.doc(`data/users/${id}/collection`);
      let s;
      for (let t = 0; t < 4; t++) {
        s = await ref.get();
        if (!s.metadata?.fromCache) break;
        await new Promise(r => setTimeout(r, 1500));
      }
      if (s.metadata?.fromCache) return;
      const was = s.exists ? StoryRules.mend(s.data()) : null;
      if (was) {
        const j = SaveBox.joinBag(bag, was);
        if (!SaveBox.same(j, bag)) {
          bag = SaveBox.keepBag(j);
          badge();
          if (!$('album').hidden) drawAlbum();
        }
      }
      cloud = ref;
      if (!was || JSON.stringify(was) !== JSON.stringify(bag)) send();
    } catch {}
  })();
  // What a match pays. In the story it is what StoryRules.win gives back, and chapterEnd shows it.
  function earned(w, gave) {
    const mirror = tale == null && myOwn(G.p[1].d); // the rival played a deck of yours
    if (w)
      try {
        localStorage.setItem('rift-echoes', (+localStorage.getItem('rift-echoes') || 0) + (mirror ? 30 : lvl === 'normal' ? 90 : 50)); // for Kpop Defenders
      } catch {}
    const o =
      tale == null
        ? StoryRules.freePlay(bag, w, lvl, G.t, gave, mirror)
        : w
          ? StoryRules.win(bag, tale, Math.random, {nb: me().nb})
          : StoryRules.lose(bag, tale, G.t, gave);
    keep();
    if (w && tale == null) setTimeout(() => play('gift'), 2600);
    return tale == null
      ? paid(
          o.tickets,
          w && mirror
            ? `A win against another crew pays up to ${NUM.free.normal}.`
            : w && lvl === 'easy'
              ? `A win on Normal pays ${NUM.free.normal}.`
              : ''
        )
      : o;
  }
  const paid = (n, more = '') =>
    n ? `<div class="won">${ticket(n)}<p><b>+${tickets(n)}</b>You have ${bag.echo}. A pack costs ${NUM.pack}. ${more}</p></div>` : '';

  // Opens one pack of a crew: five cards, already in the bag. v is the picture to show.
  function rollPack(k) {
    const l = StoryRules.openPack(bag, k);
    keep();
    return l && l.map(x => ({...x, v: VER[x.key]}));
  }

  /* a card you can hold: it leans toward your finger and the light slides across it */
  const holo = (v, foil) =>
    `<div class="hold${WEAK[v.id] ? ' dv' : v.R >= 4 ? ' h' + v.R : foil ? ' h3' : ' h1'}"><img src="${BIG(v.key)}" alt="${esc(says(v.id))}" draggable="false"><i class="hsh"></i><i class="gl"></i></div>`;
  function holdable(e) {
    if (!e) return;
    let on = 0,
      x = 0.5,
      y = 0.35,
      tx = x,
      ty = y,
      live = true;
    const put = () => {
      e.style.setProperty('--mx', x.toFixed(3));
      e.style.setProperty('--my', y.toFixed(3));
      e.style.setProperty('--rx', ((0.5 - y) * 20).toFixed(2) + 'deg');
      e.style.setProperty('--ry', ((x - 0.5) * 24).toFixed(2) + 'deg');
    };
    put();
    if (calm) return;
    const mv = q => {
      const r = e.getBoundingClientRect();
      tx = Math.max(0, Math.min(1, (q.clientX - r.left) / r.width));
      ty = Math.max(0, Math.min(1, (q.clientY - r.top) / r.height));
      on = performance.now() + 1200;
    };
    e.addEventListener('pointerdown', q => {
      try {
        e.setPointerCapture(q.pointerId);
      } catch {}
      mv(q);
    });
    e.addEventListener('pointermove', q => {
      if (q.pointerType === 'mouse' || q.buttons) mv(q);
    });
    const f = t => {
      if (!live || !e.isConnected) return;
      if (t > on) {
        tx = 0.5 + 0.34 * Math.sin(t / 1500);
        ty = 0.42 + 0.2 * Math.cos(t / 2100);
      }
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      put();
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  /* ---- the packs screen: six packs in a row, one at a time and large ---- */
  // Where the Back button of a screen leads. Whoever opens the screen can say so.
  const backToRoad = () => openStory(),
    way = {
      packs: menu,
      album: menu,
      story: menu,
      mydeck: backToRoad,
      nstore: backToRoad,
      free() {
        if (net?.back()) return;
        menu();
        $('gofree').focus({preventScroll: true});
      }
    };
  let atHome = () => {}; // what "Your save" has to say on the start page (saveui.js)
  function screen(id) {
    for (const k of ['menu', 'free', 'game', 'build', 'packs', 'album', 'story', 'mydeck', 'nstore']) $(k).hidden = k !== id;
    $('menu').classList.remove('h-boot');
    lit = -1; // the start page lights its first poster again
    if (id === 'menu') atHome();
    badge();
    changed();
  }
  // Packs and the collection open each other. Going there and back again must not make a circle, or Back never leaves it.
  const toPacks = () => openPacks(),
    toAlbum = () => openAlbum();
  /* A quick second tap in the same place was meant for the screen before. It must not press whatever has just come up there. */
  let shownAt = -1e4, // when the last screen or sheet came up
    tapAt = [-1e4, 0, 0],
    downAt = -1e4; // when the finger last came down
  addEventListener('pointerdown', e => (downAt = e.timeStamp), true);
  /* In a match a window can come up under the finger at any moment. For 0.4 seconds it ignores every tap, and also a finger that was
     already down before it came up: that tap was meant for what was there before. */
  addEventListener(
    'click',
    e => {
      if (!e.detail || !G || window.WARP || !e.target.closest?.('#sheet, #veil')) return; // from the keyboard, or no match
      if (e.timeStamp - shownAt >= 400 && downAt >= shownAt) return;
      e.stopPropagation();
      e.preventDefault();
    },
    true
  );
  addEventListener(
    'click',
    e => {
      if (!e.detail || G || window.WARP) return; // from the keyboard, or in a match
      const now = e.timeStamp; // when the finger came down, not when a slow phone got to it
      if (now - shownAt < 350 && now - tapAt[2] < 700 && Math.hypot(e.clientX - tapAt[0], e.clientY - tapAt[1]) < 24) {
        e.stopPropagation();
        e.preventDefault();
      } else tapAt = [e.clientX, e.clientY, now];
    },
    true
  );
  /* The phone's own Back button does what Back or Close on the screen does. While the player is anywhere but on the bare start page,
     there is one extra step in the browser's history. Pressing Back uses it up, and it is put there again if there is still a way to go. */
  const onMenu = () => !$('menu').hidden && $('sheet').hidden && $('side').hidden;
  let stepT = 0,
    stepping = false; // our own step back is on its way
  function changed() {
    shownAt = performance.now();
    requestAnimationFrame(() => (shownAt = performance.now())); // slow phones show it later
    clearTimeout(stepT);
    stepT = setTimeout(steps, 0); // several changes in a row count as one
  }
  function steps() {
    if (stepping) return;
    try {
      const inside = history.state?.inside;
      if (!onMenu() && !inside) history.pushState({inside: 1}, '');
      else if (onMenu() && inside) {
        stepping = true;
        history.back();
      }
    } catch {
      stepping = false; // a page that may not touch the history
    }
  }
  addEventListener('popstate', () => {
    if (net.link())
      stepping = false; // a friend's link, and nobody pressed Back
    else if (stepping) stepping = false;
    else if (!onMenu()) goBack();
    steps();
  });
  function goBack() {
    if (!$('side').hidden) return leaveSide();
    if (shut) return $('sheet').querySelector('[data-must]') || shut(null);
    if (['scene', 'moment', 'rip', 'boss'].some(k => !$(k).hidden)) return; // these end by themselves
    if (!$('game').hidden) return $('more').click();
    if (!$('build').hidden) return $('bdone').click();
    document.querySelector('section:not([hidden]) [data-home]')?.click();
  }
  const ofCrew = k => VERS.filter(v => v.sets.includes(k)),
    // Three crews have a wrapper of their own. The others get the same foil in their colors with their star on it.
    WRAP = {k: 1, b: 2, h: 3},
    COVER = {n: 'FIVE_n', g: 'TITAN_g', f: 'RIDE_f', m: 'HOST_m', p: 'FIVE_p', r: 'RISE_r', i: 'FLOOR_i', z: 'AIM_z'},
    wrapOf = k =>
      WRAP[k]
        ? `<span class="wr"><img src="art/pack/${WRAP[k]}.webp" alt="" draggable="false"></span>`
        : `<span class="wr own w${k}" style="--a:${HOUSE[k][0]};--b:${HOUSE[k][1]}"><img class="wf" src="art/pack/1.webp" alt="" draggable="false"><span class="wp"><img src="art/${COVER[k]}.jpg" alt="" draggable="false"></span><em>${CREW[k]}</em><strong>Rift<br>Summoners</strong><small>5 cards, 1 always foil</small></span>`;
  let pkAt = 'k', // the pack in the middle
    pkFirst = false; // the first pack after the lessons: the road comes next
  const crewLeft = k => StoryRules.inPack(bag, k).crewLeft; // copies of this crew's cards a pack can still bring
  function openPacks(back, first) {
    if (back) way.packs = back;
    pkFirst = !!first;
    pkAt = StoryRules.packs(bag, pkAt) && pkAt !== 'k' ? pkAt : bag.fav || 'k';
    if (StoryRules.packs(bag, pkAt) && !crewLeft(pkAt)) {
      const most = Object.keys(CREWS)
        .filter(k => StoryRules.packs(bag, k))
        .sort((a, b) => crewLeft(b) - crewLeft(a))[0];
      if (crewLeft(most)) pkAt = most;
    }
    screen('packs');
    music('main');
    drawPacks();
  }
  function drawPacks() {
    $('pks').innerHTML = Object.keys(CREWS)
      .map(
        k =>
          `<button class="pk${StoryRules.packs(bag, k) ? '' : ' shut'}" type="button" data-k="${k}" aria-label="${CREW[k]} pack${StoryRules.packs(bag, k) ? '' : ', locked'}">${wrapOf(k)}${StoryRules.packs(bag, k) ? '' : LOCKI}</button>`
      )
      .join('');
    $('pks')
      .querySelectorAll('.pk')
      .forEach(
        b =>
          (b.onclick = () => {
            if (b.dataset.k === pkAt) return buyOpen();
            play('tap');
            toPack(b.dataset.k, true);
          })
      );
    toPack(pkAt);
    pkText();
  }
  function toPack(k, soft) {
    const l = $('pks'),
      b = l.querySelector(`[data-k="${k}"]`);
    l.scrollTo({left: b.offsetLeft + b.offsetWidth / 2 - l.clientWidth / 2, behavior: soft && !calm ? 'smooth' : 'instant'});
  }
  $('pks').onscroll = () => {
    const l = $('pks'),
      x = l.scrollLeft + l.clientWidth / 2;
    let best = null,
      d = 1e9;
    for (const b of l.children) {
      const v = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x);
      if (v < d) {
        d = v;
        best = b;
      }
    }
    if (best && best.dataset.k !== pkAt) {
      pkAt = best.dataset.k;
      pkText();
    }
  };
  addEventListener('resize', () => !$('packs').hidden && toPack(pkAt));
  // What has to happen before this crew's packs open
  const opensAt = k => {
    const s = STORY[StoryRules.AT[StoryRules.OPENS[k]]];
    return k in StoryRules.HEROES ? 'Finish the story to open these.' : `Beat ${s.foe} to open these.`;
  };
  function pkText() {
    const n = bag.pk,
      l = ofCrew(pkAt),
      have = l.filter(v => owned(v.key)).length,
      ks = Object.keys(CREWS),
      at = ks.indexOf(pkAt),
      yes = StoryRules.packs(bag, pkAt),
      short = NUM.pack - bag.echo;
    $('pks')
      .querySelectorAll('.pk')
      .forEach(b => b.classList.toggle('on', b.dataset.k === pkAt));
    $('packs').style.setProperty('--c1', HOUSE[pkAt][0]);
    $('pkgift').innerHTML = n ? `${n} ${n > 1 ? 'packs are' : 'pack is'} waiting for you` : 'Pick a crew';
    $('pkgift').classList.toggle('some', n > 0);
    $('pkn').innerHTML =
      `<b>${CREW[pkAt]}</b><i><u style="width:${(have / l.length) * 100}%"></u></i><span>${bag.opened ? `${have} of ${l.length} cards` : DECKS[Object.keys(TAG).find(k => TAG[k] === pkAt)].plan}</span>`; // a new player reads what the crew does
    $('pkgo').innerHTML = !yes ? 'Locked' : n ? 'Open it' : `Buy for ${TIX}${NUM.pack}`;
    $('pkgo').disabled = !yes || (!n && short > 0);
    const few = yes && crewLeft(pkAt) < 3; // then a pack is no longer what it says on the wrapper
    $('pkhow').classList.toggle('few', few);
    $('pkhow').textContent = !yes
      ? opensAt(pkAt)
      : [
          few ? NIGHT.brings(pkAt) : '',
          !n && short > 0
            ? `${tickets(short)} to go.${few ? '' : ' Every match pays some.'}`
            : StoryRules.choosing(bag) && !few
              ? 'For your collection. The story starts with your hero’s own deck.'
              : ''
        ]
          .filter(Boolean)
          .join(' ');
    $('pkl').disabled = at < 1;
    $('pkr').disabled = at >= ks.length - 1;
  }
  for (const [b, d] of [
    ['pkl', -1],
    ['pkr', 1]
  ])
    $(b).onclick = () => {
      const ks = Object.keys(CREWS);
      play('tap');
      toPack(ks[ks.indexOf(pkAt) + d], true);
    };
  // Packs that are waiting go first. After that one costs tickets.
  function buyOpen() {
    if (!$('rip').hidden) return; // one is being opened: Enter still points at the button behind it
    if (!StoryRules.packs(bag, pkAt) || (!bag.pk && !StoryRules.buyPack(bag))) return play('no');
    ripPack(pkAt);
  }
  $('pkgo').onclick = buyOpen;
  const odds = k =>
    sheet(
      `<h2>What’s in a pack</h2><div class="rules"><div><p>Five cards of one crew. The third card is always a foil. In the story, a crew’s packs open once you beat them.</p></div><div><h3>First three cards</h3><p>Cards of that crew. Once you have all you can use, cards that fit every deck come instead.</p></div><div><h3>Fourth card</h3><p>A card that fits every deck, or one your story deck is waiting for.</p></div><div><h3>Last card</h3><p>The big one: about one in three is a Rift card. ${Math.round((NUM.five + NUM.six) * 100)}% are special pictures you don’t have yet, a Midnight Encore or a Lost Master.${StoryRules.SPECIAL[k].length ? '' : ` ${CREW[k]} has none yet.`}</p></div><div><h3>No wasted cards</h3><p>You never get a card you have enough of while that crew still has one for you. Enough is 3 copies, or 1 of a Rift card. After that, a card is extra, and Granny buys it in the night store on the story road.</p></div><div><h3>For your story deck</h3><p>At least one of ${NUM.dryDeck + 1} packs in a row has a card that makes your deck better, as long as those packs still hold one.</p></div><div><h3>No long dry spells</h3><p>You’ll see a Midnight Encore or better at least once every ${NUM.dry5} packs, and a Lost Master at least once every ${NUM.dry6}, as long as that crew has one left.</p></div><div><h3>Divine cards</h3><p>River Dragon Sori, Eclipse Hana and Thunder Drum Bom only come as Lost Masters, in Skylark packs. Each has a second picture to find. Tap it in your collection to play with it.</p></div></div>${closeBtn}`
    );
  $('pkodds').onclick = () => odds(pkAt);
  $('gopacks').onclick = () => {
    play('tap');
    openPacks(menu);
  };
  $('goalbum').onclick = () => {
    play('tap');
    openAlbum(menu);
  };
  for (const b of document.querySelectorAll('.tix'))
    b.onclick = () => {
      play('tap');
      const id = b.closest('section').id;
      if ((id === 'story' || id === 'mydeck') && !StoryRules.choosing(bag)) toNight(id === 'story' ? undefined : () => openDeck());
      else if (id !== 'packs')
        openPacks(
          id === 'menu'
            ? menu
            : id === 'album'
              ? way.album === toPacks
                ? undefined
                : toAlbum
              : id === 'mydeck'
                ? () => openDeck()
                : () => openStory()
        );
    };
  for (const b of document.querySelectorAll('[data-home]'))
    b.onclick = () => {
      play('tap');
      way[b.closest('section').id]();
    };
  $('pkalbum').onclick = () => {
    play('tap');
    openAlbum(way.packs === toAlbum ? undefined : toPacks);
  };

  /* ---- opening one ---- */
  // back: the screen it was bought on, if that isn't the packs screen
  async function ripPack(set, back) {
    const o = $('rip'),
      cards = rollPack(set),
      toRoad = pkFirst;
    if (!cards) return;
    o.hidden = false;
    o.tabIndex = -1;
    o.focus({preventScroll: true});
    o.onkeydown = e => {
      // Enter and the space bar work like a tap
      if (e.target !== o || e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      o.click();
    };
    o.className = 'of-' + set;
    o.innerHTML = `<div class="rays"></div><div class="wrap"><div class="pb">${wrapOf(set)}</div><div class="pt">${wrapOf(set)}</div><i class="cut"></i></div><p class="tip">Swipe across the top to tear it open</p>`;
    for (const x of cards) {
      const i = new Image();
      i.src = BIG(x.v.key);
    }
    const w = o.querySelector('.wrap'),
      top = o.querySelector('.pt'),
      cut = o.querySelector('.cut');
    play('shake');
    if (!calm)
      w.animate([{transform: 'translateY(60vh) rotate(-8deg)'}, {transform: 'translateY(-3vh) rotate(2deg)', offset: 0.7}, {transform: 'none'}], {
        duration: 620,
        easing: 'cubic-bezier(.2,.9,.3,1)'
      });
    await new Promise(done => {
      let x0 = null,
        go = false;
      const fin = () => {
          if (go) return;
          go = true;
          o.onpointerdown = o.onpointermove = o.onpointerup = null;
          o.onclick = null;
          done();
        },
        set_ = d => {
          const k = Math.max(0, Math.min(1, d / (w.clientWidth * 0.8)));
          cut.style.width = k * 100 + '%';
          top.style.transform = `rotate(${-k * 5}deg) translateY(${-k * 9}px)`;
          if (k >= 1) fin();
        };
      o.onpointerdown = e => {
        x0 = e.clientX;
        play('shake', 0.6);
      };
      o.onpointermove = e => {
        if (x0 !== null) set_(Math.abs(e.clientX - x0));
      };
      o.onpointerup = e => {
        if (x0 !== null && Math.abs(e.clientX - x0) > w.clientWidth * 0.35) fin();
        x0 = null;
      };
      o.onclick = fin;
    });
    play('tear');
    hush(0.35, 1.2);
    cut.style.width = '100%';
    o.querySelector('.tip').textContent = '';
    const best = cards[4].v.R,
      pal = HOUSE[set];
    if (!calm) {
      const a = top.animate(
        [
          {transform: top.style.transform || 'none', opacity: 1},
          {transform: 'translate(70vw,-46vh) rotate(48deg)', opacity: 1}
        ],
        {duration: 560, delay: 120, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'both'}
      );
      await wait(440);
      const r = rect(w);
      flash('#fff', 0.55, 460);
      bitsFrom(BIT[set], [...pal, '#fff'], 34, {x: r.x, y: r.y - r.h * 0.4, v: 620, up: 320, life: 2});
      o.classList.add('lit');
      done(
        w.animate(
          [
            {transform: 'none', opacity: 1},
            {transform: 'translateY(70vh) rotate(6deg)', opacity: 0.2}
          ],
          {duration: 460, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'both'}
        )
      );
      await wait(300);
      a.cancel();
    }
    w.remove();
    if (o.hidden) return;
    // the cards, one at a time, best one last
    let quick = false;
    const row = document.createElement('div');
    row.className = 'row5';
    row.innerHTML = cards.map(() => '<i></i>').join('');
    o.append(row);
    const all = document.createElement('button');
    all.className = 'btn flipall';
    all.textContent = 'Flip them all';
    o.append(all);
    let bump = () => {};
    all.onclick = e => {
      e.stopPropagation();
      quick = true;
      play('tap');
      bump();
    };
    const tip = o.querySelector('.tip'),
      tapOnce = () =>
        quick
          ? Promise.resolve()
          : new Promise(z => {
              bump = z;
              o.onclick = () => z();
            });
    for (let i = 0; i < 5; i++) {
      const x = cards[i],
        R = x.v.R,
        s = document.createElement('div');
      s.className = 'one r' + R;
      s.innerHTML = `<div class="turn"><div class="fr">${holo(x.v, x.foil)}</div><i class="bk"></i></div>`;
      o.append(s);
      const t = s.querySelector('.turn');
      if (!calm && !quick)
        s.animate(
          [
            {transform: 'translate(-50%,-50%) translateY(46vh) scale(.6)', opacity: 0},
            {transform: 'translate(-50%,-50%)', opacity: 1}
          ],
          {duration: 300, easing: 'cubic-bezier(.2,1.2,.4,1)'}
        );
      if (!quick) play('draw');
      o.classList.toggle('hot5', R >= 5);
      tip.textContent = quick ? '' : R >= 5 ? 'Something rare. Tap to turn it over' : i ? 'Tap to turn it over' : 'Tap the card to turn it over';
      if (R >= 5 && !calm && !quick)
        s.animate([{rotate: '0deg'}, {rotate: '1.6deg'}, {rotate: '-1.6deg'}, {rotate: '0deg'}], {duration: 160, iterations: Infinity});
      await tapOnce();
      if (o.hidden) return;
      s.getAnimations().forEach(a => a.effect.getTiming().iterations === Infinity && a.cancel());
      t.classList.add('up');
      play('r' + R, quick && R < 4 ? 0.6 : 1);
      if (R >= 4) hush(R >= 6 ? 0.05 : 0.25, R >= 6 ? 2.8 : R >= 5 ? 1.6 : 0.7);
      await wait(quick ? (R >= 4 ? 260 : 120) : 240);
      const m = rect(s);
      if (R >= 4) {
        flash(R === 6 ? '#ffb02e' : R === 5 ? '#d9b6ff' : '#fff', R >= 5 ? 0.5 : 0.28, 520);
        bitsFrom(
          R === 6 ? 'spark' : R === 5 ? 'paper' : 'shard',
          R === 6 ? ['#ffd25e', '#ff8a2e', '#fff'] : R === 5 ? ['#7de8d2', '#ff9ecb', '#ffe39a', '#a7b4ff'] : ['#e9d2ff', '#fff', '#b9a6ff'],
          R === 6 ? 110 : R === 5 ? 80 : 26,
          {x: m.x, y: m.y, v: R >= 5 ? 900 : 560, up: 260, life: R >= 5 ? 2.8 : 1.6}
        );
        if (R >= 5) shake(o, 8);
      } else if (R === 3 || x.foil) sparks(m, '#fff', 14, 170);
      holdable(s.querySelector('.hold'));
      const lab = document.createElement('div');
      lab.className = 'lab';
      lab.innerHTML = `<b>${CARDS[x.v.id].n}</b>${rare(R, x.foil ? ', foil' : '')}<em class="${x.isNew || x.newFoil ? 'nw' : ''}">${x.isNew ? 'New' : x.newFoil ? 'New foil' : x.extra ? `You have ${owned(x.v.key)}. One too many` : `You have ${owned(x.v.key)} now`}</em>`;
      o.append(lab);
      if (!calm)
        lab.animate(
          [
            {opacity: 0, translate: '0 12px'},
            {opacity: 1, translate: '0 0'}
          ],
          {duration: 240, easing: ease}
        );
      tip.textContent = '';
      if (quick) await wait(R >= 5 ? 1500 : R >= 4 ? 750 : 330);
      else await tapOnce();
      if (o.hidden) return;
      lab.remove();
      const c = row.children[i];
      c.innerHTML = `<img src="${IMG(x.v.key)}" alt="">`;
      if (!calm && !quick) {
        const a = rect(c);
        done(
          s.animate(
            [
              {transform: 'translate(-50%,-50%)'},
              {transform: `translate(-50%,-50%) translate(${a.x - m.x}px,${a.y - m.y}px) scale(${(a.w / m.w).toFixed(3)})`}
            ],
            {duration: 240, easing: 'ease-in', fill: 'both'}
          )
        ).then(() => s.remove());
        c.firstChild.animate([{opacity: 0}, {opacity: 0, offset: 0.95}, {opacity: 1}], {duration: 250});
      } else s.remove();
    }
    o.classList.remove('hot5');
    o.onclick = null;
    all.remove();
    row.remove();
    tip.remove();
    const end = document.createElement('div'),
      fresh = cards.filter(x => x.isNew).length;
    end.className = 'haul';
    end.innerHTML = `<h2>${fresh ? `${fresh} new for your collection` : best >= 5 ? 'What a pull' : 'Five more voices'}</h2><div class="tiles">${cards.map((x, i) => tile(x.v.id, {v: i, src: `art/s/${x.v.key}.webp`, s: `<span class="rn">${RARE[x.v.R]}${x.foil ? ', foil' : ''}</span>` + (x.isNew ? '<b class="nw">New</b>' : x.newFoil ? '<b class="nw">New foil</b>' : '')})).join('')}</div><div class="opts"></div>`;
    o.append(end);
    end.querySelectorAll('.tl').forEach(
      b =>
        (b.onclick = () => {
          play('tap');
          showVer(cards[+b.dataset.v].v);
        })
    );
    // the story deck first, then the next pack
    const box = NIGHT.deckBox(cards.map(x => x.id));
    const buttons = () => {
      const st = StoryRules.choosing(bag) ? {pairs: []} : box.state(), // nobody has a deck before there is a hero
        into = st.into,
        free = bag.pk > 0,
        fit = into ? 0 : st.pairs.length,
        next = bag.pk
          ? `Open another<small>${bag.pk} left</small>`
          : bag.echo >= NUM.pack
            ? `Another one for ${tickets(NUM.pack)}<small>You have ${bag.echo}</small>`
            : '',
        b = (d, t, c = '') => `<button class="opt ${c}" type="button" data-d="${d}"><span>${t}</span></button>`;
      end.querySelector('.opts').innerHTML =
        (into ? `<p class="into">${into}</p>` : '') +
        (fit
          ? b(
              'fit',
              `Put ${fit > 1 ? fit : 'it'} in your deck<small>${st.out ? `${st.out} ${st.gone > 1 ? 'go' : 'goes'} out` : 'There is a free space'}</small>`,
              'go'
            )
          : '') +
        (into ? b('undo', 'Undo') : '') +
        (next && !toRoad ? b('again', next, fit || !bag.pk ? '' : 'go') : '') +
        b('', toRoad ? 'To the road' : back ? 'Back to the store' : 'Done', toRoad && !fit ? 'go' : 'sub');
      end.querySelectorAll('.tl').forEach((e, i) => e.classList.toggle('fits', !!st.pairs.some(p => p[0] === cards[i].v.id)));
      end.querySelectorAll('[data-d]').forEach(
        e =>
          (e.onclick = () => {
            const d = e.dataset.d;
            play('tap');
            if (d === 'fit' || d === 'undo') {
              d === 'fit' ? box.put() : box.undo();
              return buttons();
            }
            if (d === 'again' && !bag.pk && (free || bag.echo < NUM.pack)) return buttons(); // that pack went in a second tab
            o.hidden = true;
            o.innerHTML = '';
            if (d === 'again' && (bag.pk || StoryRules.buyPack(bag))) return ripPack(set, back);
            if (back) return back();
            if (!toRoad) return openPacks();
            pkFirst = false;
            openStory(StoryRules.next(bag));
          })
      );
    };
    buttons();
  }

  /* ---- the collection ---- */
  // The screen is in deckroom.js: openAlbum, drawAlbum and showVer.

  /* ---- story mode: the screens. The road, the scenes, the rivals and every reward are in story.js ---- */
  const STORY = StoryRules.STOPS,
    ENC = StoryRules.ENC,
    stopAt = StoryRules.stop; // a stop by its number, also an Encore (ENC and up)
  let tale = null; // the number of the stop being played (see stopAt), or null in an ordinary match
  // Who has a talking picture of their own. Everybody else talks from the picture on their card.
  const TALKS = new Set('ARCH_g CAPT_f CIND_f CIND_g COUR_k COUR_n DREAM_b GATE_g HOLL_g LANCE_n NEED_f PIKE_k PIKE_n READ_k'.split(' '));
  const talk = i => (STAR[i] ? `art/star/${i}.webp` : TALKS.has(i) ? `art/t/${i}.webp` : `art/${i}.jpg`),
    first = i => (CARDS[i].t.includes('Sleepover') ? 'Little ' : '') + CARDS[i].t[CARDS[i].t.length - 1];
  const hero = () => StoryRules.HEROES[bag.hero];
  // The story deck: only cards you own. In the story you always are Skylark.
  function myDeck() {
    DECKS['s:me'] = {
      n: hero() ? hero().w : 'Skylark',
      crew: bag.fav || 'k', // the crew picks the lights and the venue
      ...StoryRules.deckOf(bag)
    };
    return 's:me';
  }
  // Show a scene. A tap finishes the line, the next tap moves on.
  async function scene(lines, c, song = 'story') {
    const o = $('scene'),
      own = CORNER[c.id] && cornerOf(c.id, innerWidth, innerHeight);
    music(song);
    for (const [i] of lines) if (i) new Image().src = talk(i);
    o.innerHTML = `<div class="scb${own ? ' soft' : ''}" style="background:url(${own ? own[0] : `art/bg/${c.bg}.webp`}) ${own ? own[1] : '50% 40%/cover'}"></div><div class="scp"></div><div class="scd"></div><div class="sct"><b></b><p></p><i aria-hidden="true"></i></div><p class="plc">${c.place}</p><button class="btn skipit">Skip</button>`;
    o.hidden = false;
    const pic_ = o.querySelector('.scp'),
      nm = o.querySelector('b'),
      tx = o.querySelector('p'),
      bx = o.querySelector('.sct');
    let quit = false,
      next = () => {},
      was = null;
    o.querySelector('.skipit').onclick = e => {
      e.stopPropagation();
      quit = true;
      next();
    };
    o.onclick = () => {
      play('tap', 0.6);
      next();
    };
    for (const [i, t] of lines) {
      if (quit) break;
      if (i !== was) {
        was = i;
        pic_.innerHTML = i ? `<img src="${talk(i)}" class="${STAR[i] ? 'tall' : ''}" alt="">` : '';
        if (i && !calm)
          pic_.firstChild.animate(
            [
              {opacity: 0, transform: 'translateY(18px) scale(1.04)'},
              {opacity: 1, transform: 'none'}
            ],
            {duration: 320, easing: ease}
          );
      }
      nm.textContent = i ? first(i) : '';
      nm.hidden = !i;
      bx.classList.toggle('nar', !i);
      let n = calm ? t.length : 0;
      const draw_ = () => {
        tx.innerHTML = '';
        const a = document.createElement('span'),
          b = document.createElement('span');
        a.textContent = t.slice(0, n);
        b.textContent = t.slice(n);
        b.className = 'rest';
        tx.append(a, b);
        bx.classList.toggle('full', n >= t.length);
      };
      draw_();
      if (n < t.length) {
        let stop = false;
        next = () => {
          stop = true;
        };
        while (n < t.length && !stop && !quit) {
          await new Promise(r => setTimeout(r, 24));
          n = Math.min(t.length, n + 1);
          draw_();
        }
        n = t.length;
        draw_();
      }
      if (!quit) await new Promise(r => (next = r));
    }
    o.onclick = null;
    o.hidden = true;
    o.innerHTML = '';
  }
  /* ---- the road: the golden thread of the Honmoon, and the place of the next rival behind it ---- */
  // Where the face is in a picture (from 0 to 1) and how close to go.
  const FACE = {
    CAPT_f: [0.57, 0.12, 2.8],
    DREAM_b: [0.62, 0.3, 2.1],
    TITAN_g: [0.71, 0.31, 2.4],
    LANCE_f: [0.61, 0.28, 2],
    SCOUT_f: [0.66, 0.31, 1.8],
    COUR_g: [0.77, 0.42, 2.4],
    NEED_h: [0.55, 0.3, 1.9],
    SUN_f: [0.46, 0.22, 2.3],
    CIND_n: [0.65, 0.34, 2.1],
    ARCH_n: [0.55, 0.24, 2.3],
    PIKE_n: [0.42, 0.22, 2.2],
    ZOOM_b: [0.76, 0.25, 2.1],
    SCOUT_n: [0.63, 0.24, 2.1],
    LANCE_n: [0.54, 0.28, 2.1],
    HARV_n: [0.5, 0.32, 1.35],
    TRIO_k: [0.5, 0.42, 2.6],
    CHEF_h: [0.5, 0.3, 2.1],
    CHIM_k: [0.46, 0.3, 3],
    GLASS_n: [0.53, 0.41, 2.9],
    SORI_k: [0.4, 0.34, 2.5]
  };
  const faceBg = (id, near = 1) => {
    const [x, y, far] = FACE[id] || [0.5, 0.3, 1.6],
      z = far * near,
      at = p => (Math.max(0, Math.min(1, (p * z - 0.5) / (z - 1))) * 100).toFixed(1);
    return `background:#2a1650 url(art/${id}.jpg) ${at(x)}% ${at(y)}%/${z * 100}%`;
  };
  // The place behind each stop: whose venue, which part of it (0 left, 100 right), and a picture of the place itself where there is one. Those are small, so big screens keep the venue.
  const PLACE = {
    three: ['f', 88],
    pass: ['b', 0],
    rift: ['g', 100],
    ask: ['f', 12],
    live: ['f', 100],
    bath: ['k', 0],
    nine: ['h', 0],
    air: ['f', 0],
    storm: ['k', 50],
    heel: ['f', 100, 'ARENA'],
    word: ['n', 0],
    bed: ['b', 100],
    teach: ['g', 0],
    copy: ['n', 100, 'HALL'],
    bird: ['k', 100, 'ROOF'],
    king: ['n', 50]
  };
  // No venue looks like these two, but a corner of a card picture does: tiles and warm windows, the windows of the airplane.
  // The picture, then which corner on an upright screen and on a wide one (percent from the left and the top).
  const CORNER = {bath: ['COUR_g', '26% 100%', '100% 0%'], storm: ['CIND_n', '7% 100%', '0% 95%']},
    cornerOf = (id, w, h) => {
      const [k, up, wide] = CORNER[id];
      return w > h ? [`art/${k}.jpg`, wide + '/240% auto'] : [`art/${k}.jpg`, up + '/auto 220%'];
    };
  const TIX =
    '<svg class="tk" viewBox="0 0 30 22" aria-hidden="true"><path d="M3 1h24a2 2 0 0 1 2 2v4.500a3.500 3.500 0 0 0 0 7V19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-4.500a3.500 3.500 0 0 0 0-7V3a2 2 0 0 1 2-2z"/><path d="M20 4v14" class="pf"/></svg>';
  const STARI =
      '<svg class="bdg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.600l3.100 6.600 7.200.9-5.300 5 1.400 7.100L12 17.700l-6.400 3.500L7 14.100l-5.300-5 7.200-.9z" fill="#fddd77" stroke="#3b2500" stroke-width="1.600" stroke-linejoin="round"/></svg>',
    // the star of an Encore, in all the colors of the Honmoon
    STARE_ =
      '<svg class="bdg" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb3e2"/><stop offset=".5" stop-color="#c3b8ff"/><stop offset="1" stop-color="#7ff2e6"/></linearGradient></defs><path d="M12 1.600l3.100 6.600 7.200.9-5.300 5 1.400 7.100L12 17.700l-6.400 3.500L7 14.100l-5.300-5 7.200-.9z" fill="url(#au)" stroke="#2a1060" stroke-width="1.600" stroke-linejoin="round"/></svg>',
    LOCKI =
      '<svg class="bdg lk" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#fff4e4" stroke-width="2.600"/><rect x="4" y="10.500" width="16" height="11" rx="3" fill="#fff4e4"/></svg>',
    ticket = n => `<i class="tik"><b>${n}</b></i>`,
    // a big concert ticket. The number counts up
    bigTicket = `<div class="tkt"><small>Skylark, live in Seoul</small><b class="cnt">0</b><span>tickets</span></div>`;
  const LESSONS_DONE = STORY.filter(s => s.lesson).length - 1, // the place of the last lesson
    atSchool = () => StoryRules.furthest(bag) < LESSONS_DONE;
  let stop_ = -1, // the stop in the panel
    newly = -1, // just beaten: its thread turns gold when the road opens
    placed = '',
    front = 0,
    roadY = [],
    // The same road twice: the story, and after the ending the twelve Encores. onRoad: the numbers of the stops it shows
    second = null, // null: nobody has chosen yet
    onRoad = STORY.map((_, i) => i);
  const allStars = () => StoryRules.stars(bag) === ENCORES,
    ENCORES = StoryRules.ENCORE.filter(Boolean).length;
  // Which of the two roads, and which stop on it
  function takeRoad(two) {
    second = two;
    onRoad = (two ? StoryRules.ENCORE : STORY).flatMap((s, i) => (s ? [two ? ENC + i : i] : []));
  }
  function openStory(i) {
    screen('story');
    music('main');
    const over_ = StoryRules.ended(bag);
    takeRoad(i != null ? i >= ENC : over_ && (stop_ >= 0 && second != null ? stop_ >= ENC : !allStars()));
    const first_ = () => (second ? StoryRules.nextEncore(bag) : StoryRules.next(bag));
    stop_ = i ?? (newly >= 0 || !onRoad.includes(stop_) ? first_() : stop_);
    $('roads').hidden = !over_;
    placed = '';
    drawRoad();
    const n = newly;
    newly = -1;
    if (n >= 0) turnGold(n);
    if (bag.due || bag.ask) choice().then(() => momentOff()); // a question may still be open from last time
  }
  const linkOf = (P, i) => {
    // a smooth piece of thread from stop i to the next one
    const a = P[i],
      b = P[i + 1],
      z = P[i - 1] || a,
      y = P[i + 2] || b,
      k = 0.3;
    return `C${(a[0] + (b[0] - z[0]) * k).toFixed(1)} ${(a[1] + (b[1] - z[1]) * k).toFixed(1)} ${(b[0] - (y[0] - a[0]) * k).toFixed(1)} ${(b[1] - (y[1] - a[1]) * k).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  };
  function drawRoad() {
    panel();
    const box = $('road'),
      W = box.clientWidth,
      H = box.clientHeight;
    if (!H) return;
    const d = Math.round(Math.min(W * 0.215, H * 0.19, 104)),
      step = Math.round(d * 1.36),
      amp = Math.min(W * 0.25, d * 2.3),
      sway = [-0.95, 0.85, -0.8, 1, -1, 0.8, -0.85, 0.95],
      low = Math.round(H * 0.34),
      top = Math.round(H * 0.4),
      N = onRoad.length,
      T = top + low + step * (N - 1),
      P = onRoad.map((_, i) => [W / 2 + (i === N - 1 ? 0 : amp * sway[i % 8]), T - low - i * step]),
      now = second ? N - 1 : StoryRules.next(bag),
      new_ = onRoad.indexOf(newly),
      // the piece of thread that lights up after a win: to the next rival, or in the Encore the one that leads to this star
      lit_ = new_ < 0 ? -1 : second ? new_ : new_ < N - 1 && new_ + 1 <= now ? new_ + 1 : -1;
    $('story').classList.toggle('enc', second);
    $('roads')
      .querySelectorAll('button')
      .forEach((b, i) => b.setAttribute('aria-pressed', second === !!i));
    $('roads').lastChild.innerHTML = `Encore${StoryRules.stars(bag) ? '' : '<em>New</em>'}`;
    roadY = P.map(p => p[1]);
    const all = [[W * 0.5, T + 60], ...P],
      seg = (a, b) =>
        `M${all[a].map(v => v.toFixed(1)).join(' ')}` +
        all
          .slice(a, b)
          .map((p, k) => linkOf(all, a + k))
          .join(''),
      gold = seg(0, now + 1);
    box.innerHTML = `<div class="way" style="height:${T}px;--d:${d}px"><svg width="${W}" height="${T}" aria-hidden="true">${second ? `<defs><linearGradient id="aurora" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W * 0.5}" y2="${step * 3}" spreadMethod="reflect"><stop offset="0" stop-color="#ff8fd0"/><stop offset=".5" stop-color="#a99bff"/><stop offset="1" stop-color="#6fe9e0"/></linearGradient></defs>` : ''}<path class="w1" d="${gold}"/><path class="w2" d="${gold}"/>${now < N - 1 ? `<path class="w3" d="${seg(now + 1, N)}"/>` : ''}${second ? onRoad.map((i, k) => (StoryRules.beaten(bag, i) ? `<path class="w5" d="${seg(k, k + 1)}"/>` : '')).join('') : ''}${lit_ >= 0 ? `<path class="w4" pathLength="1" d="${seg(lit_, lit_ + 1)}"/>` : ''}</svg>${onRoad
      .map((i, k) => {
        const c = stopAt(i),
          s = StoryRules.beaten(bag, i) ? 'done' : StoryRules.open(bag, i) ? 'open' : 'lock';
        return `<button class="spot ${s}" type="button" data-i="${i}" style="left:${P[k][0].toFixed(1)}px;top:${P[k][1]}px" aria-label="${esc(`${second ? 'Encore' : 'Stop'} ${k + 1}: ${c.t}, against ${c.foe}. ${s === 'done' ? 'Beaten' : s === 'open' ? 'Open' : 'Locked'}`)}"><i class="fa" style="${faceBg(c.face)}"></i>${s === 'done' ? (second ? STARE_ : STARI) : s === 'lock' ? LOCKI : !second && StoryRules.isNew(bag, i) ? '<em class="bdg nw_">New</em>' : ''}</button>`;
      })
      .join(
        ''
      )}${second || StoryRules.choosing(bag) || atSchool() ? '' : `<button class="ns-stand" type="button" style="left:${(W / 2 + (P[now][0] > W / 2 ? -1 : 1) * Math.min(Math.max(amp, d * 1.45), W / 2 - d * 0.5)).toFixed(1)}px;top:${P[now][1]}px" aria-label="The night store"><i></i><b>Store</b>${NIGHT.ready(bag) ? '<em></em>' : ''}</button>`}</div>`;
    if (box.querySelector('.ns-stand'))
      box.querySelector('.ns-stand').onclick = () => {
        play('tap');
        toNight();
      };
    box.querySelectorAll('.spot').forEach(
      b =>
        (b.onclick = () => {
          play('tap');
          choose_(+b.dataset.i);
        })
    );
    lightSpot();
    box.scrollTop = restAt(stop_);
    seePlace();
  }
  function lightSpot() {
    $('road')
      .querySelectorAll('.spot')
      .forEach(b => {
        const on = +b.dataset.i === stop_;
        b.classList.toggle('on', on);
        on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
      });
  }
  function choose_(i) {
    if (i === stop_ && StoryRules.open(bag, i) && !StoryRules.beaten(bag, i)) return playStop(i); // tapping the big face starts it
    stop_ = i;
    lightSpot();
    panel();
    $('road').scrollTo({top: restAt(i), behavior: calm ? 'auto' : 'smooth'});
  }
  // Where the road stands when stop i is the chosen one
  const restAt = i =>
    Math.max(0, Math.min($('road').scrollHeight - $('road').clientHeight, roadY[onRoad.indexOf(i)] - $('road').clientHeight * 0.62));
  // The place behind the road is that of the nearest stop, so it changes as you scroll up.
  let seeing = 0,
    placing = null; // the place that is still loading
  function seePlace() {
    const up = $('road').scrollTop,
      far = i => Math.abs(restAt(i) - up) - (i === stop_ ? 1 : 0); // near the ends several stops share one position: the chosen one goes first
    let k = onRoad[0];
    for (const i of onRoad) if (far(i) <= far(k)) k = i;
    const id = stopAt(k).id,
      [bg, x, own] = PLACE[id],
      wide = $('road').clientWidth > 620,
      corner = CORNER[id] && cornerOf(id, $('road').clientWidth, $('road').clientHeight),
      f = corner ? corner[0] : own && !wide ? `art/${own}.jpg` : `art/bg/${bg}.webp`,
      key = f + x;
    if (key === placed) return;
    const fresh = !placed,
      n = ++seeing,
      im = new Image();
    placed = key;
    im.src = f;
    placing = im
      .decode()
      .catch(() => {})
      .then(() => {
        if (n !== seeing) return;
        front = 1 - front;
        const e = $('sb' + front);
        e.style.transition = fresh ? 'none' : '';
        e.className = corner ? 'sb soft' : 'sb';
        e.style.background = `url(${f}) ${corner ? corner[1] : `${x}% 40%/cover`}`;
        e.style.opacity = 1;
        const old = $('sb' + (1 - front));
        old.style.transition = ''; // or the first picture blinks out instead of fading
        old.style.opacity = 0;
      });
  }
  // the switch between the two roads, once the story is finished
  $('roads')
    .querySelectorAll('button')
    .forEach(
      (b, k) =>
        (b.onclick = () => {
          if (second === !!k) return;
          play('tap');
          openStory(k ? StoryRules.nextEncore(bag) : STORY.length - 1);
        })
    );
  $('road').onscroll = () => requestAnimationFrame(seePlace);
  addEventListener('resize', () => {
    if (!$('story').hidden) {
      placed = '';
      drawRoad();
    }
  });
  // The panel: what the stop is, what it brings, and one big button.
  function panel() {
    const i = stop_,
      c = stopAt(i),
      L = c.lesson && LESSONS[i],
      won = StoryRules.beaten(bag, i),
      can = StoryRules.open(bag, i),
      p = StoryRules.prize(i, bag),
      weak = StoryRules.tired(bag, i),
      w = waiting(),
      on = w?.tale === i; // the match that was left here goes on
    const pack = `<img src="art/pack/1.webp" alt="A pack">`,
      cards = p.cards.map(k => `<img src="art/s/${k}.webp" alt="${esc(CARDS[VER[k].id].n)}">`).join('');
    let pics, say;
    if (won && c.lesson) {
      pics = '';
      say = `Freed: ${c.free}`;
    } else if (won) {
      const n = StoryRules.theirs(bag, i).length;
      pics =
        ticket(StoryRules.pays(i)) +
        (n
          ? `<img src="art/m/back.webp" alt=""><button class="btn theirs" type="button" data-p="theirs">A card you pick<small>${n} still to win. See them</small></button>`
          : '');
      say = n ? '' : 'You have every card they play';
    } else if (c.lesson && !p.tickets) {
      pics = '';
      say = 'You have played this one before';
    } else if (c.lesson) {
      pics = ticket(p.tickets) + (p.packs ? pack : '');
      say = 'for finishing';
    } else {
      pics =
        ticket(p.tickets) +
        (p.packs > 1 ? `<span class="many">${pack}<b>×${p.packs}</b></span>` : p.packs ? pack : '') +
        `<span class="cds">${cards}</span>`;
      say = 'for your first win';
    }
    const know = atSchool() && c.lesson && !won,
      learn = know || StoryRules.choosing(bag); // nothing to do with a deck or packs yet
    $('panel').innerHTML = `<div class="pt_"><small class="plc">${c.place}</small><h1>${c.t}</h1><p>${
      !can
        ? c.encore
          ? `Win the other ${ENCORES - 1} Encores first. You have ${StoryRules.stars(bag)}`
          : `Beat ${STORY[i - 1].foe} first`
        : L
          ? `Lesson ${i + 1}: ${L.about.split(':')[0]}`
          : `Against ${c.foe}${on ? `. Turn ${w.G.t} is waiting` : ''}`
    }</p>${can && weak && (c.encore || !won) ? '<p class="weak">They’re getting tired</p>' : c.encore && can ? `<p class="act_">${c.act}</p>` : ''}</div><div class="win_">${pics}${say ? `<span>${say}</span>` : ''}</div>${!second && StoryRules.ended(bag) && bag.hero && StoryRules.nextHero(bag) ? `<button class="btn star_" type="button" data-p="next">${STARI}Now with ${StoryRules.HEROES[StoryRules.nextHero(bag)].w}</button>` : ''}<div class="acts${learn ? ' few' : ''}${know ? '' : ' solo'}">${
      learn
        ? know
          ? '<button class="btn" type="button" data-p="know">I know how to play</button>'
          : ''
        : `<button class="btn" type="button" data-p="deck">Deck</button><button class="btn" type="button" data-p="store">Store${bag.pk ? `<b>${bag.pk}</b>` : ''}</button>`
    }<button class="btn go" type="button" data-p="play"${can ? '' : ' disabled'}>${!can ? 'Locked' : on ? 'Play on' : won ? (c.lesson || c.encore ? 'Play again' : 'Rematch') : 'Play'}</button></div>`;
    $('panel')
      .querySelectorAll('[data-p]')
      .forEach(
        b =>
          (b.onclick = () => {
            const v = b.dataset.p;
            play('tap');
            if (v === 'play') playStop(stop_);
            else if (v === 'deck') openDeck(backToRoad);
            else if (v === 'store') toNight();
            else if (v === 'theirs') theirCards(stop_);
            else if (v === 'next') starHeroes();
            else knowIt();
          })
      );
  }
  // A thread of the Honmoon turns gold: the star lands on the rival you beat, the line runs on to the next one.
  function turnGold(i) {
    const at = k => $('road').querySelector(`.spot[data-i="${k}"]`),
      a = at(i),
      // who steps into the light next. In the Encore only the king, once everybody else has a star
      b = second ? StoryRules.stars(bag) === ENCORES - 1 && at(onRoad.at(-1)) : at(StoryRules.next(bag)),
      l = $('road').querySelector('.w4'),
      s = a?.querySelector('.bdg');
    if (calm || !a) return;
    s?.animate([{transform: 'scale(0) rotate(-200deg)'}, {transform: 'scale(1.5) rotate(10deg)', offset: 0.7}, {transform: 'none'}], {
      duration: 520,
      delay: 220,
      fill: 'backwards',
      easing: 'ease-out'
    });
    setTimeout(() => play('r2', 0.7), 420);
    if (!l) return;
    l.animate([{strokeDashoffset: 1}, {strokeDashoffset: 0}], {duration: 760, delay: 620, fill: 'both', easing: 'ease-in-out'});
    if (b && b !== a)
      b.animate(
        [
          {filter: 'brightness(.45) saturate(.4)', transform: 'translate(-50%,-50%) scale(.95)'},
          {filter: 'brightness(1.6)', transform: 'translate(-50%,-50%) scale(1.95)', offset: 0.6},
          {filter: 'none', transform: 'translate(-50%,-50%) scale(1.74)'}
        ],
        {duration: 460, delay: 1300, fill: 'backwards', easing: 'ease-out'}
      );
    setTimeout(() => {
      if ($('story').hidden || !b || !b.isConnected) return;
      play('gift', 0.7);
      const r = rect(b);
      rings(r, col.gold, 2, 1.5);
      sparks(r, '#ffd25e', 18, 130);
      if (NIGHT.ready(bag))
        $('panel')
          .querySelector('[data-p=store]')
          ?.animate([{scale: 1}, {scale: 1.14}, {scale: 1}], {duration: 360, iterations: 2});
    }, 1480);
  }
  async function playStop(i) {
    const c = stopAt(i);
    if (!StoryRules.open(bag, i)) return play('no');
    const w = waiting();
    if (w?.tale === i) return load(w);
    if (!(await myHero())) return;
    if (!c.lesson && (!(await mayStart()) || !(await topUp(backToRoad)))) return;
    // a rematch goes straight to the stage
    if (c.lesson || !StoryRules.beaten(bag, i)) await scene(c.pre, c, c.bg === 'n' ? 'mirrors' : 'story');
    toStage(i);
  }
  function toStage(i) {
    if (stopAt(i).lesson) return teach(i);
    lvl = StoryRules.slips(bag, i) >= NUM.slips ? 'easy' : 'normal';
    begin(myDeck(), stopAt(i).d, i);
  }
  // Before the first match of a story: whose deck? True once there is one.
  async function myHero() {
    if (!StoryRules.choosing(bag)) return true;
    const h = await pickHero();
    if (h) {
      StoryRules.begin(bag, h);
      keep();
      panel();
    }
    momentOff();
    return !!h;
  }
  // "I know how to play": all the lessons are done and pay what they would have paid.
  async function knowIt() {
    const v = await sheet(
      `<h2>Skip the lessons?</h2><p>${STORY.some((c, i) => c.lesson && StoryRules.prize(i, bag).tickets) ? 'You still get everything they pay: tickets and a pack.' : 'You have played them before.'}</p><div class="opts">${opt('y', 'Yes, I know how to play', '', '', 'go')}${opt('', 'Not yet', '', '', 'sub')}</div>`
    );
    if (!v || !(await myHero())) return;
    const o = StoryRules.skipLessons(bag);
    keep();
    newly = LESSONS_DONE;
    if (o.tickets) await gains('Straight to the stage', '', o);
    firstPack();
  }

  /* ---- the night store on the road: Granny's stand. The screen is in nightstore.js, the rules are in story.js ---- */
  const NIGHT = nightStore({
    $,
    bag: () => bag,
    keep,
    calm,
    sheet,
    shut: () => shut?.(null),
    play,
    music,
    screen,
    opt,
    closeBtn,
    esc,
    says,
    cardView,
    wrapOf,
    ofCrew,
    tickets,
    odds,
    rect,
    sparks,
    rip: ripPack,
    stars: () => bitsFrom('star', ['#ffe39a', '#fff', '#b9a6ff'], 30, {x: innerWidth / 2, y: innerHeight * 0.4, v: 620}),
    once: k => {
      const seen = store.get('tips', {});
      if (seen[k]) return false;
      store.set('tips', {...seen, [k]: 1});
      return true;
    },
    TIX,
    LOCKI,
    RARE,
    VER,
    CREWS,
    STORY
  });
  function toNight(back = backToRoad) {
    way.nstore = back;
    NIGHT.open();
  }
  // The cards of a beaten rival you could still use. After every win you pick one of three of them
  async function theirCards(i) {
    const l = StoryRules.theirs(bag, i),
      good = l.filter(c => StoryRules.helps(bag, c)),
      list = [...good, ...l.filter(c => !good.includes(c))];
    for (;;) {
      const v = await sheet(
        `<h2>Cards to win from ${esc(stopAt(i).foe)}</h2><p>After every win you turn over three of these and keep one.${good.length ? ' The gold ones would make your deck better.' : ''}</p><div class="hall ns-hall">${list
          .map(
            c =>
              `<button type="button" data-v="${c}" class="${good.includes(c) ? 'fits' : ''}"><img src="art/s/${c}.webp" alt="${esc(says(c))}"></button>`
          )
          .join('')}</div>${closeBtn}`
      );
      if (!v) return;
      await sheet(cardView(v) + closeBtn);
    }
  }

  /* ---- big moments: what a match brought, a card to pick, your first deck, the end ---- */
  // Fills the screen until a button with data-g is tapped, and gives back what it says. The next moment takes its place.
  function moment(html, cls = '', wire) {
    const o = $('moment');
    o.className = cls;
    o.innerHTML = `<div class="rays"></div><div class="mm">${html}</div>`;
    o.hidden = false;
    o.scrollTop = 0;
    const t0 = performance.now();
    return new Promise(res => {
      const ok = v => {
        o.onclick = null;
        o.querySelectorAll('button').forEach(b => (b.onclick = null));
        res(v);
      };
      o.querySelectorAll('[data-g]').forEach(
        b =>
          (b.onclick = e => {
            e.stopPropagation();
            if (performance.now() - t0 < 400 || (e.detail && downAt < t0)) return; // the second half of a double tap on the moment before, or a finger that was already down
            play('tap');
            ok(b.dataset.g);
          })
      );
      wire?.(o, ok);
    });
  }
  function momentOff() {
    $('moment').hidden = true;
    $('moment').innerHTML = '';
  }
  const pop_ = (e, i = 0) =>
    e &&
    !calm &&
    e.animate(
      [
        {opacity: 0, transform: 'translateY(26px) scale(.7)'},
        {opacity: 1, transform: 'translateY(-5px) scale(1.06)', offset: 0.7},
        {opacity: 1, transform: 'none'}
      ],
      {
        duration: 380,
        delay: i * 130,
        fill: 'backwards',
        easing: 'ease-out'
      }
    );
  // The number on the ticket runs up. A tap anywhere jumps to the end.
  function countUp(o, n) {
    const e = o.querySelector('.cnt');
    if (!e) return;
    const t0 = performance.now(),
      ms = calm ? 0 : Math.min(900, 300 + n * 45);
    let end = !ms;
    o.addEventListener('click', () => (end = true), {once: true});
    const f = t => {
      const k = end ? 1 : Math.min(1, Math.max(0, (t - t0) / ms));
      e.textContent = '+' + Math.round(n * k);
      if (k < 1) requestAnimationFrame(f);
    };
    f(t0);
  }
  // What you won: tickets first, then packs and cards. o is what StoryRules gave.
  // shop: may the player go on to the store from here? Then it gives back 'store' or 'road'.
  function gains(head, text, o, more = '', shop) {
    const n = o.tickets,
      go = (d, t, main) => `<button class="btn${main ? ' go' : ''}" type="button" data-g="${d}">${t}</button>`,
      buy = shop && NIGHT.ready(bag),
      l = [...Array(o.packs || 0)]
        .map(() => `<img src="art/pack/1.webp" alt="A pack">`)
        .concat((o.cards || []).map(x => `<img class="cd" src="art/c/${x.key}.webp" alt="${esc(CARDS[x.id].n)}">`)),
      names_ = [...new Set((o.cards || []).map(x => x.id))].map(k => CARDS[k].n + ((o.cards || []).filter(x => x.id === k).length > 1 ? ' ×2' : ''));
    if (o.packs) names_.unshift(o.packs > 1 ? `${o.packs} packs` : 'A pack');
    // the rival's cards can go straight into the deck, like the ones from a pack
    const box = !atSchool() && o.cards?.length ? NIGHT.deckBox(o.cards.map(x => x.id)) : null,
      fitIn = e => {
        const f = e.querySelector('.fitin');
        if (!f) return;
        const st = box.state(),
          n = st.pairs.length;
        f.innerHTML = st.into
          ? `<p class="into" role="status">${st.into}</p><button class="btn quiet" type="button">Undo</button>`
          : n
            ? `<button class="btn" type="button">Put ${n > 1 ? `${n} cards` : 'it'} in your deck</button>`
            : '';
        if (f.querySelector('button'))
          f.querySelector('button').onclick = () => {
            if (st.into) box.undo();
            else box.put();
            fitIn(e);
          };
      };
    return moment(
      `<h2>${head}</h2>${text ? `<p>${text}</p>` : ''}${n ? bigTicket : ''}${o.why?.length ? `<ul class="ns-why">${o.why.map(w => `<li>${w[0]} <b>+${w[1]}</b></li>`).join('')}</ul>` : ''}${l.length ? `<div class="got">${l.join('')}</div><p class="gn">${names_.join(', ')}</p>` : ''}${box ? '<div class="fitin"></div>' : ''}${more}${shop ? (buy ? go('store', 'Visit the store', true) + go('road', 'Back to the road') : go('road', 'Back to the road', true) + go('store', 'Visit the store')) : go('1', 'Continue', true)}`,
      'gain',
      e => {
        play('gift');
        if (n) {
          countUp(e, n);
          pop_(e.querySelector('.tkt'));
        }
        e.querySelectorAll('.got img').forEach((x, i) => pop_(x, i + 4));
        fitIn(e);
      }
    );
  }
  // After a story win: three cards from the rival's deck turn over, you keep one, and it goes into your deck if it helps.
  async function choice() {
    if (bag.due) await threeCards();
    if (bag.ask) await putIn(bag.ask);
  }
  async function threeCards() {
    const l = bag.due.cards.slice(),
      c = STORY[StoryRules.AT[bag.due.stop]],
      few = l.length;
    const id = await moment(
      `<h2>${few > 1 ? 'Pick a card to keep' : 'A card for you'}</h2><p>From the deck of ${esc(c.foe)}</p><div class="trio">${l
        .map(
          k =>
            `<button class="pc r${RARITY[k] || 1}" type="button" data-k="${k}" aria-label="${esc(says(k))}"><span class="turn"><img class="fr" src="art/c/${k}.webp" alt=""><i class="bk"></i></span></button>`
        )
        .join('')}</div><button class="btn go" type="button" id="take" disabled>${few > 1 ? 'Tap a card' : 'Take it'}</button>`,
      'pick',
      (o, ok) => {
        const b = [...o.querySelectorAll('.pc')],
          go = o.querySelector('#take');
        let sel_ = '';
        const mark = k => {
          sel_ = k;
          b.forEach(x => x.classList.toggle('on', x.dataset.k === k));
          o.querySelector('.trio').classList.add('sel');
          go.disabled = false;
          go.textContent = 'Keep this one';
        };
        b.forEach((x, i) => {
          setTimeout(
            () => {
              if (!x.isConnected) return;
              x.querySelector('.turn').classList.add('up');
              play('r' + Math.min(3, RARITY[x.dataset.k] || 1), 0.7);
              if (few === 1) mark(x.dataset.k);
            },
            calm ? 0 : 350 + i * 260
          );
          x.onclick = () => {
            if (!x.querySelector('.turn').classList.contains('up')) return;
            play('tap');
            mark(x.dataset.k);
          };
        });
        go.onclick = () => sel_ && ok(sel_);
      }
    );
    bag.deck ||= StoryRules.deckOf(bag);
    if (!StoryRules.choose(bag, id)) return;
    bag.ask = StoryRules.swapIn(bag, id) ? id : '';
    keep();
    play('r' + (RARITY[id] || 1));
    bitsFrom('star', ['#ffe39a', '#fff', '#b9a6ff'], 26, {x: innerWidth / 2, y: innerHeight * 0.4, v: 560});
  }
  // The question waits in the save too, until it is answered.
  async function putIn(id) {
    const d = StoryRules.swapIn(bag, id),
      v =
        d &&
        (await moment(
          `<h2>Put it in your deck?</h2><div class="swap"><img src="art/c/${id}.webp" alt="${esc(CARDS[id].n)}">${d.out ? `<span><small>It takes the place of</small><img src="art/c/${d.out}.webp" alt=""><small>${CARDS[d.out].n}</small></span>` : ''}</div><button class="btn go" type="button" data-g="y">Yes, put it in</button><button class="btn quiet" type="button" data-g="">Not now</button>`,
          'pick'
        ));
    bag.ask = '';
    if (v) {
      bag.deck = {list: d.list, rifts: d.rifts};
      play('lock');
    }
    keep();
  }
  // After the lessons: the first pack, if one is waiting.
  function firstPack() {
    momentOff();
    if (bag.far || !bag.pk || !hero()) return openStory(StoryRules.next(bag));
    pkAt = bag.hero;
    openPacks(() => openStory(), true);
  }

  /* ---- the hero: whose deck you take through the story ---- */
  // Gives back her letter, or nothing if you'd rather not start yet.
  // at once: the hero somebody has just tapped, so the list is only needed after "Go back"
  const heroTile = (k, H) =>
    `<button type="button" data-g="${k}" style="--h1:${HOUSE[k][0]};--h2:${HOUSE[k][1]}"><i style="${faceBg(H.top[0])}"></i><span><b>${H.w}${bag.done[k] ? STARI : ''}</b><small>${bag.done[k] ? 'Her story is finished' : H.say}</small></span></button>`;
  const heroPic = H => `art/star/${H.rifts[0]}.webp`,
    heroPoster = (k, H) =>
      `<button type="button" data-g="${k}" style="--h1:${HOUSE[k][0]};--h2:${HOUSE[k][1]}"><span class="hp-c"><img src="${heroPic(H)}" alt=""></span><span class="hp-t"><b>${H.w}${bag.done[k] ? STARI : ''}</b><small>${bag.done[k] ? 'Her story is finished' : H.say}</small></span></button>`;
  async function pickHero(more = '', at_ = '') {
    for (;;) {
      const h =
        at_ ||
        (await moment(
          `<div><h2>Whose deck do you take?</h2><p>${more || 'It stays with you for the whole story, and grows with every card you win.'}</p></div><div class="heroes hps">${Object.entries(
            StoryRules.HEROES
          )
            .map(([k, H]) => heroPoster(k, H))
            .join('')}</div><button class="btn quiet" type="button" data-g="">Not now</button>`,
          'pick hero posters',
          o => {
            if (calm) return;
            // the posters shoot in from both sides, one after the other
            const wide = innerWidth >= innerHeight;
            o.querySelectorAll('.hps button').forEach((b, i) => {
              const s = i % 2 ? 1 : -1;
              b.animate([{translate: wide ? `0 ${s * 105}%` : `${s * 105}% 0`}, {translate: '0 0'}], {
                duration: 420,
                delay: 60 + i * 90,
                easing: 'cubic-bezier(.1,.9,.2,1)',
                fill: 'backwards'
              });
              b.querySelector('img').animate([{scale: 1.35}, {scale: 1}], {
                duration: 900,
                delay: 60 + i * 90,
                easing: 'cubic-bezier(.1,.7,.2,1)',
                fill: 'backwards'
              });
            });
          }
        ));
      if (!h) return '';
      const H = StoryRules.HEROES[h],
        from = $('moment').querySelector(`.hps [data-g="${h}"]`)?.getBoundingClientRect(); // her poster grows from where it was tapped
      at_ = '';
      const v = await moment(
        `<div class="hw"><small>${CREW[h]}</small><h2>${H.w}</h2></div><p>${H.say} ${H.how}</p>${fan(H.top)}<button class="btn go" type="button" data-g="y">Take ${H.w}’s deck</button><div class="two"><button class="btn" type="button" id="hall">See all cards</button><button class="btn" type="button" data-g="">Go back</button></div>`,
        'gain hero hers',
        o => {
          o.style.setProperty('--h1', HOUSE[h][0]);
          o.style.setProperty('--h2', HOUSE[h][1]);
          o.insertAdjacentHTML('afterbegin', `<div class="hz"><img src="${heroPic(H)}" alt=""></div>`);
          play('open', 0.6);
          const z = o.firstChild;
          if (!calm) {
            if (from) {
              const b = z.getBoundingClientRect(),
                px = n => Math.max(0, n).toFixed(0) + 'px';
              z.animate(
                [
                  {clipPath: `inset(${px(from.top - b.top)} ${px(b.right - from.right)} ${px(b.bottom - from.bottom)} ${px(from.left - b.left)})`},
                  {clipPath: 'inset(0 0 0 0)'}
                ],
                {duration: 340, easing: 'cubic-bezier(.3,0,.1,1)'}
              );
            }
            z.firstChild.animate([{scale: 1.22}, {scale: 1}], {duration: 700, easing: 'cubic-bezier(.1,.8,.2,1)'});
            o.querySelector('h2').animate(
              [
                {opacity: 0, scale: 1.8},
                {opacity: 1, scale: 0.95, offset: 0.75},
                {opacity: 1, scale: 1}
              ],
              {duration: 320, delay: 160, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards'}
            );
          }
          o.querySelectorAll('.fan img').forEach((x, i) => pop_(x.parentNode, i * 0.5 + 2));
          o.querySelector('#hall').onclick = () => {
            play('tap');
            allOf(H);
          };
        }
      );
      if (!v) continue;
      // she steps on stage, and the hall lifts its light sticks
      const o = $('moment');
      play('r4');
      play('cheer', 0.55);
      if (!calm) {
        flash(HOUSE[h][0], 0.6, 420);
        shake(o, 9);
        BM.sticks(o, [HOUSE[h][0], HOUSE[h][1], '#fff3cf']);
        o.querySelectorAll('.mm > :not(.hw)').forEach(e => e.animate([{opacity: 1}, {opacity: 0}], {duration: 160, fill: 'forwards'}));
        o.querySelector('.hz img').animate([{scale: 1}, {scale: 1.16, offset: 0.14}, {scale: 1.22}], {
          duration: 1500,
          easing: 'ease-out',
          fill: 'forwards'
        });
        o.querySelector('.hw').animate([{scale: 1}, {scale: 1.22, offset: 0.15}, {scale: 1.14}], {
          duration: 1400,
          easing: 'ease-out',
          fill: 'forwards'
        });
        bitsFrom(BIT[h], ['#ffe39a', '#fff', ...HOUSE[h]], 70, {x: innerWidth / 2, y: innerHeight * 0.45, v: 860, up: 260});
        await wait(1300);
      }
      return h;
    }
  }
  // Every card of a hero's deck, how many of each, and what it does when you tap it
  async function allOf(H) {
    const l = [...H.list, ...H.rifts];
    for (;;) {
      const v = await sheet(
        `<h2>${H.w}’s deck</h2><div class="hall">${[...new Set(l)]
          .map(
            i =>
              `<button type="button" data-v="${i}"><img src="art/s/${i}.webp" alt="${esc(says(i))}"><b>×${l.filter(x => x === i).length}</b></button>`
          )
          .join('')}</div>${closeBtn}`
      );
      if (!v) return;
      await sheet(cardView(v) + closeBtn);
    }
  }
  const fan = l =>
    `<div class="fan" style="--n:${l.length}">${l.map((k, i) => `<span style="--i:${i - (l.length - 1) / 2}"><img src="art/c/${k}.webp" alt=""></span>`).join('')}</div>`;
  // The end of the story: every thread of the Honmoon lights up over Seoul, and everybody you freed is there.
  // all: the end of the Encore, with every color
  function theEnd(all) {
    const th = [];
    for (let i = 0; i < 9; i++) {
      const y = 60 + i * 46,
        b = 90 - i * 9;
      th.push(`M-20 ${y}Q200 ${y + b} 420 ${y}`, `M${-60 + i * 62} -20Q${90 + i * 28} 250 ${-20 + i * 55} 520`);
    }
    return moment(
      `<svg class="hon" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">${th.map((d, i) => `<path d="${d}" style="animation-delay:${i * 90}ms"/>`).join('')}</svg><h2>${all ? 'The Honmoon has every color' : 'Every voice is home'}</h2><p>${all ? 'Twelve Encores, twelve stars. All over Seoul people look up, and nobody wants to go home.' : 'The Honmoon closes over Seoul, gold from edge to edge. Can you hear them singing?'}</p><div class="crowd">${STORY.slice(
        0,
        all ? 16 : -1
      )
        .map(c => `<i style="${faceBg(c.face)}"></i>`)
        .join(
          ''
        )}<i class="us" style="${faceBg('TRIO_k')}"></i></div><button class="btn go" type="button" data-g="1">${all ? 'Take a bow' : 'One more song'}</button>`,
      all ? 'end all' : 'end',
      o => {
        play('star_CHIM_k', 0.6);
        o.querySelectorAll('.crowd i').forEach((x, i) => pop_(x, i * 0.7 + 5));
        bitsFrom('paper', ['#ffd25e', '#ff9ecb', '#7de8d2', '#fff'], 110, {life: 5});
        setTimeout(() => play('cheer', 0.5), 1500);
      }
    );
  }
  // Right after the ending: the city shouts for more
  async function encoreCall() {
    const n = StoryRules.nextHero(bag),
      v = await moment(
        `<h2>Encore!</h2><p>Seoul isn’t going home. All twelve rivals are free now, and they want to play you once more. This time nobody holds back.</p><div class="crowd">${STORY.filter(
          c => !c.lesson
        )
          .map(c => `<i style="${faceBg(c.face)}"></i>`)
          .join(
            ''
          )}</div><button class="btn go" type="button" data-g="enc">To the Encore</button>${hero() ? `<button class="btn" type="button" data-g="hero">${n ? `Now with ${StoryRules.HEROES[n].w}` : 'Your golden stars'}</button>` : ''}<button class="btn quiet" type="button" data-g="">Stay on the road</button>`,
        'end all call',
        o => {
          play('cheer', 0.6);
          o.querySelectorAll('.crowd i').forEach((x, i) => pop_(x, i * 0.5 + 2));
          if (!calm) BM.sticks(o, ['#ff8fd0', '#a99bff', '#6fe9e0']);
        }
      );
    if (v === 'hero') return starHeroes();
    momentOff();
    openStory(v === 'enc' ? StoryRules.nextEncore(bag) : STORY.length - 1);
  }
  // The three heroes with their golden stars, and who could be next. Comes up after the ending and from the road
  async function starHeroes() {
    const n = StoryRules.nextHero(bag),
      H = StoryRules.HEROES,
      v = await moment(
        `<h2>${n ? `A golden star for ${hero().w}` : 'Three golden stars'}</h2><p>${n ? 'Play the story again with another hero, another deck and all your tickets. Your collection stays.' : 'You finished the story with all three. You can still play it again with anyone.'}</p><div class="heroes stars_">${Object.entries(
          H
        )
          .map(([k, h]) => heroTile(k, h))
          .join(
            ''
          )}</div>${n ? `<button class="btn go" type="button" data-g="${n}">Now with ${H[n].w}</button><button class="btn quiet" type="button" data-g="">Stay on the road</button>` : '<button class="btn go" type="button" data-g="">Stay on the road</button>'}`,
        'pick hero',
        o => {
          play('r5', 0.6);
          o.querySelectorAll('.stars_ .bdg').forEach((e, i) => pop_(e, i + 2));
        }
      );
    if (!v || !(await listsFirst())) return momentOff();
    newStory('', v);
  }
  // After a story match: the closing scene and the rewards, then back to the road, where the next stop waits. o is what StoryRules gave.
  async function chapterEnd(w, o, r) {
    const i = tale,
      c = stopAt(i),
      L = taught && LESSONS[i],
      gone = () => r !== run;
    crowd(false);
    if (!w) return lostTo(i, o, r);
    if (o.first || L) await scene(c.post, c);
    if (gone()) return;
    if (o.end || o.last) await theEnd(o.last);
    if (gone()) return;
    // first the card you keep, then the tickets, because from there the way leads to the store
    if (!L) await choice();
    if (gone()) return;
    let to = '';
    const book = L ? `<div class="learned"><h3>What you learned</h3><ul>${L.got.map(t => `<li>${t}</li>`).join('')}</ul></div>` : '';
    if (o.first) {
      const open_ = StoryRules.unlocks(bag, i),
        news = open_.length ? `<p class="news">${open_.map(k => CREW[k]).join(' and ')} packs are open now</p>` : '';
      to = await gains(
        o.end ? 'Demon King Muyeol is yours' : o.last ? 'Twelve stars' : c.encore ? 'A star for your Encore' : 'Another thread turns gold',
        o.last
          ? `You have beaten everybody at their best.${o.cards.length ? ` ${CARDS[o.cards[0].id].n} is your prize.` : ''}`
          : c.encore
            ? `${StoryRules.stars(bag)} of ${ENCORES}. ${StoryRules.stars(bag) === ENCORES - 1 ? 'Now Demon King Muyeol wants to sing, too.' : 'Another thread shines in every color.'}`
            : o.end
              ? `His Lost Master card, and packs for the whole crew.${o.foil ? ` And your ${CARDS[o.foil].w} shines as a foil now.` : ''}`
              : `Freed: ${c.free}`,
        o,
        book + news,
        !L && !o.end && !o.last
      );
    } else if (L) await moment(`<h2>You still have it</h2>${book}<button class="btn go" type="button" data-g="1">Continue</button>`, 'gain');
    else
      to = await gains(
        c.encore ? 'You win the Encore again' : 'You win the rematch',
        o.pick.length ? '' : 'You have every card they play.',
        o,
        '',
        true
      );
    if (gone()) return;
    if (o.first) newly = i;
    menu();
    if (o.first && i === LESSONS_DONE) return firstPack();
    momentOff();
    if (to === 'store') {
      stop_ = o.first && !c.encore ? -1 : i;
      return toNight();
    }
    openStory(o.first && !c.encore ? StoryRules.next(bag) : i);
    if (o.end) encoreCall();
  }
  async function lostTo(i, o, r) {
    const c = stopAt(i),
      worn = StoryRules.worn(bag, i),
      weak = StoryRules.tired(bag, i),
      other = c.encore ? -1 : STORY.reduce((m, s, k) => (!s.lesson && k !== i && StoryRules.beaten(bag, k) ? k : m), -1),
      still = c.encore ? 'The crowd is still calling for more.' : 'The voices are still out there.',
      shop = NIGHT.ready(bag);
    const v = await moment(
      `<i class="who_" style="${faceBg(c.face)}"></i><h2>${esc(c.foe)} wins this one</h2>${o.tickets ? bigTicket : ''}<p>${weak ? '<b class="weak">They’re getting tired.</b> They’ll start with ' + (worn.hp ? worn.hp + ' HP and no shields' : 'only one shield') + (c.encore ? ', and without an opening act,' : '') + ' until you win.' : o.tickets ? 'You keep the tickets. ' + still : still}</p><button class="btn go" type="button" data-g="again">Try again</button>${shop ? `<button class="btn" type="button" data-g="store">${StoryRules.onHouse(bag) ? 'Granny has a pack for you' : 'Get better cards at the store'}</button>` : ''}<button class="btn${shop ? ' quiet' : ''}" type="button" data-g="other">${other < 0 ? 'Back to the road' : 'Rematch someone else'}</button>`,
      'gain lost',
      e => {
        if (!o.tickets) return;
        play('r1');
        countUp(e, o.tickets);
        pop_(e.querySelector('.tkt'));
      }
    );
    if (r !== run) return;
    momentOff();
    if (v === 'again') return toStage(i);
    menu();
    if (v === 'store') return toNight(() => openStory(i));
    openStory(other < 0 ? i : other);
  }
  /* ---- your story deck ---- */
  const LEAD = {
      k: 'TRIO_k',
      n: 'LANCE_n',
      g: 'TITAN_g',
      f: 'CAPT_f',
      b: 'DREAM_b',
      h: 'CHEF_h',
      m: 'HOST_m',
      p: 'FIVE_p',
      r: 'RISE_r',
      i: 'FLOOR_i',
      z: 'AIM_z'
    }, // the face of each crew
    more_ = (a, b) => {
      // the cards deck b has and deck a doesn't
      const l = [...a.list, ...a.rifts];
      return [...b.rifts, ...b.list].filter(i => {
        const k = l.indexOf(i);
        if (k >= 0) l.splice(k, 1);
        return k < 0;
      });
    };
  // The screen is in deckroom.js: openDeck.
  // A new story from the first stop, with a new choice of hero
  // saved: how many set lists have just been copied
  async function startOver(saved = 0) {
    play('tap');
    const lists = ROOM.setsMade().length,
      v = await sheet(
        `<h2>Start the story over?</h2><p>You choose a hero and begin with only her starter deck. Your collection, tickets and packs stay.</p><p>The road you have finished so far starts again, and your three set lists are emptied.</p>${saved ? `<p class="into" role="status">${saved < 0 ? 'This browser has no room for copies. Share your lists as codes first.' : `${saved > 1 ? `${saved} set lists are` : 'Your set list is'} copied to your own decks.`}</p>` : ''}<div class="opts">${opt('y', 'Choose a hero', '', '', 'go')}${lists && !saved ? opt('copy', `Copy my ${lists > 1 ? 'set lists' : 'deck'} first`, `You find ${lists > 1 ? 'them' : 'it'} under Decks, for free matches`) : ''}${opt('', 'Keep my story', '', '', 'sub')}</div>`
      );
    if (v === 'copy') return startOver(ROOM.keepSets());
    if (v) newStory('This starts your story over.');
  }
  // After the ending the next hero is one tap away, and the deck that won the story would be gone without a word. So this asks first. False: not now
  async function listsFirst() {
    const l = ROOM.setsMade(),
      one = l.length === 1,
      v =
        !l.length ||
        (await sheet(
          `<h2>Keep your ${one ? 'deck' : 'decks'}?</h2><p>The new story begins with a starter deck and empty set lists. ${one ? `Your deck “${l[0]}” can go` : `${l.slice(0, -1).join(', ')} and ${l.at(-1)} can go`} to your own decks, and you play ${one ? 'it' : 'them'} in free matches.</p><div class="opts">${opt('copy', `Keep ${one ? 'it' : 'them'}`, '', '', 'go')}${opt('y', `Go on without ${one ? 'it' : 'them'}`)}${opt('', 'Not now', '', '', 'sub')}</div>`
        ));
    if (v !== 'copy' || ROOM.keepSets() > 0) return !!v;
    return !!(await sheet(
      `<h2>No room for copies</h2><p>This browser has no room left. You can share your set lists as codes on the deck screen first.</p><div class="opts">${opt('y', 'Go on without copies')}${opt('', 'Not now', '', '', 'go')}</div>`
    ));
  }
  // at_: the hero that was tapped already. Who has seen the lessons begins at the first real rival
  async function newStory(more, at_) {
    const h = await pickHero(more, at_);
    if (!h) return momentOff();
    if (waiting()?.tale != null) store.set('save', null); // a match from the story before
    const known = StoryRules.learned(bag);
    StoryRules.begin(bag, h);
    if (known) StoryRules.skipLessons(bag);
    keep();
    momentOff();
    stop_ = -1;
    newly = -1;
    openStory(StoryRules.next(bag));
  }
  /* ---- the lessons: four short matches that teach the game ---- */
  // Every lesson is a real match with fixed cards that starts in the middle, so there is something to do from the first tap. See docs/LESSONS.md.
  // t: the turn it starts on, cur: whose turn that is, end: the last turn, where you win alone.
  // foe: what the rival does on each turn. steps: what the coach says and what you do. last: the winning moves, for the nudge when somebody is stuck.
  // Step kinds: next (read, then Next), do (only that tap works), watch (the rival is busy), free (you play on alone). say2 is for when the card is open, say3 for the last window.
  let LES = null,
    taught = false;
  const LESSONS = [
    {
      about: 'how to attack',
      rival: {n: 'Dojin’s Front Row', face: 'CAPT_f', d: 'swarm'},
      t: 3,
      cur: 0,
      end: 5,
      hp: [400, 2, 80, 0],
      field: [[], ['SPARK_f']],
      hand: ['PIKE_k'],
      fhand: ['TORCH'],
      deck: ['PIKE_k', 'SCOUT_k'], // what Bom can look for
      draw: {3: ['SORI_k', 'CONC'], 4: ['CRY', 'PIKE_f'], 5: ['COUR_k', 'READ_k']},
      foe: {4: [{k: 'rite', id: 'TORCH'}]},
      got: [
        'You get one Normal Summon each turn.',
        'Units standing at an angle or lying sideways block for their owner.',
        'Strikers attack again after destroying a unit.'
      ],
      steps: [
        {
          who: 'CHIM_k',
          say: 'A demon is pulling their strings, but they only have 80 HP left. Let’s sing them free!',
          at: () => $('p1'),
          next: 1
        },
        {
          who: 'PIKE_k',
          say: 'Black cards are units. Tap mine.',
          say2: 'Left is my attack, right is my health. Tap Normal Summon.',
          do: ['summon', 'PIKE_k']
        },
        {who: 'PIKE_k', say: 'Go to battle.', do: ['battle']},
        {who: 'PIKE_k', say: 'Tap me.', say2: 'The plushie is in the way. Tap it!', do: ['attack', 'PIKE_k', 'SPARK_f']},
        {
          who: 'PIKE_k',
          say: 'Strikers go again after destroying a unit. Tap me.',
          say2: 'Nobody is in the way. Tap their HP.',
          do: ['attack', 'PIKE_k', null]
        },
        {who: 'COUR_k', say: 'Only 20 HP left! End your turn.', do: ['end']},
        {who: 'COUR_k', say: 'What will they do now?', watch: 'turn'},
        {
          who: 'COUR_k',
          say: 'Three flags to hide behind. Every Striker goes again, so bring me in too. Finish it!',
          h: ['Three flags to hide behind. Every Striker goes again, so bring in one more. Finish it!'],
          free: 1
        }
      ],
      last: [
        [['summon', 'COUR_k'], 'COUR_k', 'Bring me in too!', 'There’s room for one more of me. Tap {B}.'],
        [['battle'], 'PIKE_k', 'Go to battle.'],
        [['attack', 'PIKE_k', 'FLARE_f'], 'PIKE_k', 'Tap me, then a flag.'],
        [['attack', 'COUR_k', 'FLARE_f'], 'COUR_k', 'My turn! Tap me, then the last flag.', 'Now tap {B}, then the last flag.'],
        [['attack', 'COUR_k', null], 'COUR_k', 'The way is clear. Tap me, then their HP!', 'The way is clear. Tap {B}, then their HP!'],
        [['attack', 'PIKE_k', null], 'PIKE_k', 'The way is clear. Tap me, then their HP!']
      ]
    },
    {
      about: 'how to hide a card',
      rival: {n: 'Pillow Fort', face: 'DREAM_b', d: 'baby'},
      t: 3,
      cur: 0,
      end: 5,
      hp: [80, 0, 80, 0],
      field: [[], ['GATE_b']],
      hand: ['PIKE_k', 'HOLL_g'],
      fhand: ['COUR_b', 'PIKE_b', 'BOOST'],
      deck: ['COUR_k', 'PIN', 'STITCH'],
      fdeck: ['BROOD_b'],
      draw: {3: ['READ_k', 'PASS'], 4: ['NAP', 'PLAY'], 5: ['SORI_k', 'CHECK']},
      want: ['BROOD_b', 'PIKE_b'], // Bom looks for the first, the hammer goes to the second
      foe: {4: [{k: 'summon', id: 'COUR_b'}, {k: 'hss', id: 'PIKE_b'}, {k: 'rite', id: 'BOOST'}, {hit: 'PIKE_b'}, {hit: 'COUR_b'}]},
      got: [
        'Umbrals wait face-down and answer on your rival’s turn.',
        'Damage stays on a unit.',
        'Enchanters can’t attack. They give a teammate the ATK printed on their card.'
      ],
      steps: [
        {who: 'CHIM_k', say: 'Careful. We’re down to 80 HP. One big hit and it’s over.', at: () => $('p0'), next: 1},
        {
          who: 'CHIM_k',
          say: 'This torn card is an Umbral. Tap it.',
          say2: 'It stops one attack. Set it face-down, so they can’t see it.',
          do: ['set', 'HOLL_g']
        },
        {who: 'PIKE_k', say: 'Now me.', say2: 'Tap Normal Summon.', do: ['summon', 'PIKE_k']},
        {who: 'PIKE_k', say: 'Go to battle.', do: ['battle']},
        {who: 'PIKE_k', say: 'Tap me.', say2: 'The fort has to go first. Crack it!', do: ['attack', 'PIKE_k', 'GATE_b']},
        {who: 'PIKE_k', say: 'It’s cracked, and damage stays. End your turn.', do: ['end']},
        {who: 'COUR_k', say: 'Here they come. Pots, pans and all.', watch: () => foe().f.some(u => u.eq)},
        {who: 'COUR_k', say: 'Uh oh. That is a very big hammer.', watch: 'sheet'},
        {who: 'COUR_k', say: 'Now! Use your hidden card!', do: ['trap', 'HOLL_g']},
        {who: 'COUR_k', say: 'Stopped!', watch: 'turn'},
        {
          who: 'CHIM_k',
          say: 'They all ran out to attack, so only the cracked fort is in the way. Summon me and I’ll give Hana 40 ATK. Finish it!',
          h: ['They all ran out to attack, so only the cracked fort is in the way. Summon {E} for {N} more ATK. Finish it!'],
          free: 1
        }
      ],
      last: [
        [['summon', 'SORI_k'], 'CHIM_k', 'Summon me first.', 'Summon {E} first.'],
        [['battle'], 'CHIM_k', 'Go to battle.'],
        [['boost', 'SORI_k', 'PIKE_k'], 'CHIM_k', 'Tap me, then Hana. I’ll give her 40 ATK.', 'Tap {E}, then me. That’s {N} more ATK.'],
        [['attack', 'PIKE_k', 'GATE_b'], 'PIKE_k', 'Tap me, then the cracked fort.'],
        [['attack', 'PIKE_k', null], 'PIKE_k', 'Again! Tap me, then their HP.']
      ]
    },
    {
      about: 'how to open the Rift',
      rival: {n: 'Yeon’s Tour Crew', face: 'TITAN_g', d: 'guard'},
      t: 4,
      cur: 1,
      end: 5,
      hp: [360, 2, 80, 0],
      field: [['PIKE_k'], ['GATE_g']],
      hand: ['SMASH'],
      fhand: ['PIKE_g'],
      rifts: ['CHIM_k'],
      deck: ['PASS', 'CONC'],
      draw: {4: ['DOOR', 'CASES'], 5: ['READ_k', 'CIND_k', 'PIN']}, // Dubu draws the third one when he is given up
      foe: {4: [{k: 'summon', id: 'PIKE_g'}, {hit: 'PIKE_g'}]},
      got: ['Your Rift opens when your first shield breaks.', 'Rift cards cost units you control.', 'You can Rift Summon once per turn.'],
      steps: [
        {who: 'TITAN_g', say: 'My turn. Stand up straight.', watch: 'turn'},
        {
          who: 'TITAN_g',
          say: 'I broke your first shield. Don’t be sad about it. Look what it opened: the Rift.',
          at: () => $('rift'),
          next: 1
        },
        {
          who: 'TITAN_g',
          say: 'Your leader costs an Enchanter and a Striker. You have the Striker. Tap Dubu.',
          say2: 'He’s an Enchanter. Tap Normal Summon.',
          do: ['summon', 'READ_k']
        },
        {who: 'TITAN_g', say: 'Now tap Rift.', say2: 'Pick your leader.', say3: 'Pick Strike, for full power.', do: ['rift', 'CHIM_k', 0]},
        {who: 'TITAN_g', say: 'Discard this card, and she destroys one of my units.', do: ['pick', 'SMASH']},
        {who: 'TITAN_g', say: 'Who is blocking the door?', do: ['pick', 'GATE_g']},
        {who: 'TITAN_g', say: 'The door is open. Finish the lesson.', free: 1}
      ],
      last: [
        [['summon', 'READ_k'], 'TITAN_g', 'You need an Enchanter. Summon Dubu.'],
        [['rift', 'CHIM_k', 0], 'TITAN_g', 'Your Rift is open. Call your leader.'],
        [['battle'], 'TITAN_g', 'Go to battle.'],
        [['attack', 'CHIM_k', null], 'TITAN_g', 'Tap your leader, then my HP.']
      ]
    },
    {
      about: 'how to break the last shield',
      rival: {n: 'Late Night Live', face: 'LANCE_f', d: 'swarm'},
      t: 5,
      cur: 0,
      end: 7,
      hp: [270, 1, 140, 1],
      field: [['PIKE_k', 'SORI_k'], ['LANCE_f']],
      hand: [],
      fhand: ['COUR_f', 'CIND_f'],
      rifts: ['CHIM_k'],
      deck: ['PASS', 'COUR_k'],
      fdeck: ['TOWEL', 'CHANT'], // the two cards her last shield draws
      draw: {5: ['SMASH', 'ASH'], 6: ['CRY', 'SCOUT_f'], 7: ['READ_k', 'CONC']},
      yes: 1, // she always uses her hidden card
      foe: {
        6: [
          {k: 'summon', id: 'COUR_f'},
          {k: 'set', id: 'CIND_f'}
        ]
      },
      got: ['The last shield stops the hit. Then their HP is safe until the turn ends.', 'Get rid of a hidden card before your big attack.'],
      steps: [
        {
          who: 'COUR_k',
          say: 'She still has one shield, so nobody can beat her this turn. But we can break it. Go to battle.',
          do: ['battle']
        },
        {who: 'PIKE_k', say: 'Tap me.', say2: 'Her first.', do: ['attack', 'PIKE_k', 'LANCE_f']},
        {who: 'PIKE_k', say: 'And again!', say2: 'Tap her HP.', do: ['attack', 'PIKE_k', null]},
        {
          who: 'CHIM_k',
          say: 'The last shield always stops the hit at 80 HP. She draws 2 cards, and her HP is safe until your turn ends.',
          at: () => $('p1'),
          next: 1
        },
        {who: 'CHIM_k', say: 'So stop here, and end your turn.', say2: 'Now end your turn.', do: ['end']},
        {who: 'COUR_k', say: 'She’s hiding something.', watch: 'turn'},
        {who: 'COUR_k', say: 'One hidden card, one plushie, 80 HP. You can win this turn. No more hints!', free: 1}
      ],
      last: [
        [['rite', 'SMASH'], 'COUR_k', 'That hidden card has to go first.'],
        [['battle'], 'CHIM_k', 'Go to battle.'],
        [['boost', 'SORI_k', 'PIKE_k'], 'CHIM_k', 'Tap me, then Hana. I’ll give her 40 ATK.', 'Tap {E}, then me. That’s {N} more ATK.'],
        [['attack', 'PIKE_k', 'SPARK_f'], 'PIKE_k', 'Tap me, then the plushie.'],
        [['attack', 'PIKE_k', null], 'PIKE_k', 'Again! Tap me, then her HP.']
      ]
      // This rival is new in the story, so the lesson brings her scene along.
    }
  ];
  // With a hero the lessons are played with her cards: this one instead of that one. The rival's cards stay the same.
  const CAST = {
    r: {PIKE_k: 'JOG_r', COUR_k: 'LAMP_r', SORI_k: 'HUM_r', READ_k: 'HUM_r', CHIM_k: 'RISE_r', SCOUT_k: 'WARM_r', me: 'SORI_k'},
    i: {PIKE_k: 'CART_i', COUR_k: 'COIN_i', SORI_k: 'LOST_i', READ_k: 'LOST_i', CHIM_k: 'FLOOR_i', SCOUT_k: 'SLIDE_i', me: 'PIKE_k'},
    z: {PIKE_k: 'HOP_z', COUR_k: 'NOTE_z', SORI_k: 'PAGE_z', READ_k: 'PAGE_z', CHIM_k: 'AIM_z', SCOUT_k: 'TOSS_z', me: 'COUR_k'}
  };
  // The third lesson opens the Rift, and every hero's Rift card gets past the guard in its own way.
  const power = (say, say2, target) => ({
    field: ['COUR_k'],
    draw: ['SORI_k', 'PIKE_k', 'PIN'],
    steps: [
      {who: 'TITAN_g', say: 'She has a power of her own. Tap her.', say2: say, do: ['ig', 'CHIM_k']},
      {who: 'TITAN_g', say: target, do: ['pick', 'GATE_g']},
      {who: 'TITAN_g', say: 'You have a teammate of hers in your hand. Tap {S}.', say2: 'She comes in as an extra summon.', do: ['hss', 'PIKE_k']},
      {who: 'TITAN_g', say: say2, free: 1}
    ],
    last: [
      [['ig', 'CHIM_k'], 'TITAN_g', 'Use the power of {R} first.'],
      [['hss', 'PIKE_k'], 'TITAN_g', 'Bring in {S} as well.'],
      [['battle'], 'TITAN_g', 'Go to battle.'],
      [['attack', 'CHIM_k', 'GATE_g'], 'TITAN_g', 'Tap {R}, then my guard.'],
      [['attack', 'PIKE_k', null], 'TITAN_g', 'Nobody is in the way. Tap {S}, then my HP.']
    ]
  });
  const RIFT3 = {
    r: {
      field: ['PIKE_k'],
      draw: ['SORI_k', 'CIND_k', 'PIN'],
      dmg: 40,
      steps: [
        {
          who: 'TITAN_g',
          say: 'My guard is cracked from the last show. Your Rift card breaks through, then attacks once more. Go to battle and finish the lesson.',
          free: 1
        }
      ],
      last: [
        [['battle'], 'TITAN_g', 'Go to battle.'],
        [['attack', 'CHIM_k', 'GATE_g'], 'TITAN_g', 'Tap {R}, then my guard.'],
        [['attack', 'CHIM_k', null], 'TITAN_g', 'Tap {R}, then my HP.']
      ]
    },
    i: power(
      'Switch my guard to Strike.',
      'In Strike, my guard takes the full hit and blocks nobody. Go to battle and finish the lesson.',
      'Tap the guard at my door.'
    ),
    z: {...power('Throw a knife.', 'My guard is cracked now. Go to battle and finish the lesson.', 'Aim at the guard at my door.'), hp: 60}
  };
  // Lesson i as this player gets it
  function lessonOf(i, h = bag.hero) {
    const L = LESSONS[i],
      A = CAST[h];
    if (!A) return L;
    const H = StoryRules.HEROES[h],
      R = i === 2 ? RIFT3[h] : null,
      my = id => A[id] || id,
      gift = CARDS[A.SORI_k].a + (h === 'r' ? 20 : 0), // what her Enchanter gives her
      fill = t =>
        t &&
        t.replace(
          /\{(\w)\}/g,
          (m, k) => ({S: CARDS[A.PIKE_k].n, B: CARDS[A.COUR_k].n, E: CARDS[A.SORI_k].n, R: CARDS[A.CHIM_k].n, N: gift, W: H.w})[k]
        ),
      who = id => (['PIKE_k', 'COUR_k', 'CHIM_k'].includes(id) ? A.me : id), // she teaches her own deck
      move = d => d && [d[0], my(d[1]), d[0] === 'boost' ? my(d[2]) : d[2]],
      yours = t => (t - L.t) % 2 === L.cur, // draws on the rival's turns are the rival's
      line = x => ({...x, who: who(x.who), say: fill(x.h?.[0] || x.say), say2: fill(x.h?.[1] || x.say2), say3: fill(x.say3), do: move(x.do)});
    const steps = R
        ? [
            ...L.steps.slice(0, 2),
            {
              who: 'TITAN_g',
              say: 'Your Rift card costs two units, and one has to be a {W} unit. You need one more. Tap {E}.',
              say2: 'Tap Normal Summon.',
              do: ['summon', 'SORI_k']
            },
            {who: 'TITAN_g', say: 'Now tap Rift.', say2: 'Pick {R}.', say3: 'Pick Strike. In Guard she couldn’t attack.', do: ['rift', 'CHIM_k', 0]},
            ...R.steps
          ]
        : L.steps,
      last = R
        ? [
            [['summon', 'SORI_k'], 'TITAN_g', 'You need a second unit. Summon {E}.'],
            [['rift', 'CHIM_k', 0], 'TITAN_g', 'Your Rift is open. Call {R}.'],
            ...R.last
          ]
        : L.last;
    return {
      ...L,
      hp: R?.hp ? [...L.hp.slice(0, 2), R.hp, 0] : L.hp,
      dmg: R?.dmg,
      field: [(R?.field || L.field[0]).map(my), L.field[1]],
      hand: L.hand.map(my),
      deck: L.deck.map(my),
      rifts: L.rifts?.map(my),
      draw: Object.fromEntries(Object.entries(L.draw).map(([t, l]) => [t, yours(+t) ? (R && +t === L.end ? R.draw : l).map(my) : l])),
      steps: steps.map(line),
      last: last.map(([d, w, t, t2]) => [move(d), who(w), fill(t2 || t)])
    };
  }
  // A won lesson ends in chapterEnd() with tale = 0 to 3 and taught = true. For trying one: LESSON.start(1) to LESSON.start(4).
  window.LESSON = {count: LESSONS.length, list: LESSONS.map(({about, got, rival}) => ({about, got, rival})), start: n => teach(n - 1)};
  // where things are on the screen
  const cAt = (id, p = 0, ok) => {
      const q = G.p[p],
        l = [...q.f, ...q.m].filter(u => u.id === id);
      return l.find(u => ok?.(u)) || l[0];
    },
    cEl = (id, p, ok) => {
      const u = G && cAt(id, p, ok);
      return u && E[u.uid];
    },
    cIn = s => $('sheet').querySelector(s),
    cBtn = t => [...$('bar').children].find(b => b.textContent === t);
  // What has to be tapped for this step right now. Gives [element, which of the step's lines to say].
  function cAim([k, a, b] = []) {
    if (shut) {
      if (['summon', 'hss', 'set', 'rite'].includes(k)) return [cIn(`[data-v="${k}"]`) || cIn('[data-v="go"]'), 2];
      if (k === 'ig') return [cIn('[data-v="ig"]'), 2];
      if (k === 'rift') return cIn('.stn') ? [cIn(`.stn [data-v="${b}"]`), 3] : [cIn(`.tl[data-v="${a}"]`), 2];
      if (k === 'pick') {
        const u = cAt(a) || cAt(a, 1);
        return [cIn(`[data-v="${a}"]`) || cIn(`[data-p="${a}"]`) || (u && cIn(`[data-v="${u.uid}"]`)), 1]; // in a list of cards: first the card, then Choose
      }
      if (k === 'trap' || k === 'cover') {
        const u = cAt(a);
        return [u && cIn(`[data-v="${u.uid}"]`), 1];
      }
      return [null, 1];
    }
    if (k === 'pick')
      return pick
        ? [
            [0, 1]
              .map(p => G.p[p].f.find(u => u.id === a && pick.keys.has('u' + u.uid)))
              .filter(Boolean)
              .map(u => E[u.uid])[0],
            1
          ]
        : [null, 1];
    if (busy || pick || G.cur) return [null, 1];
    if (['summon', 'hss', 'set', 'rite'].includes(k)) return [$('hand').querySelector(`[data-h="${a}"]`), 1];
    if (k === 'rift') return [$('rift'), 1];
    if (k === 'ig') return [cEl(a), 1];
    if (k === 'battle') return [cBtn('Go to battle'), 1];
    if (k === 'end') return ph === 'battle' ? [cBtn('Stop attacking') || cBtn('Back to my cards'), 1] : [cBtn('End turn'), LES.half ? 2 : 1];
    if (k === 'attack' || k === 'boost') {
      const x = cAt(a, 0, u => (k === 'boost' ? canBoost : canAttack)(G, u));
      if (!x) return [null, 1];
      if (sel !== x.uid) return [E[x.uid], 1];
      return [k === 'boost' ? cEl(b) : b ? cEl(b, 1) : $('p1'), 2];
    }
    return [null, 1];
  }
  const cStep = () => LES && LES.L.steps[LES.i];
  function went(k) {
    const s = cStep();
    if (LES) LES.idle = 0;
    if (s?.free) LES.i++; // you've started, so the coach goes quiet
    if (s?.do && (s.do[0] === k || (k === 'pick' && ['trap', 'cover'].includes(s.do[0])))) {
      LES.i++;
      LES.half = false;
      LES.lost = 0;
      cTick(true);
    }
  }
  // The coach: a light around what to tap, and a speech box beside it.
  const coach = document.createElement('div');
  coach.id = 'coach';
  coach.hidden = true;
  coach.innerHTML =
    '<i class="lit"></i><div class="cb" role="status" aria-live="polite"><img alt=""><div><b></b><p></p></div><div class="cn"><button class="cs">Skip lesson</button><span></span><button class="cg">Next</button></div></div>';
  document.body.append(coach);
  const cLit = coach.querySelector('.lit'),
    cBox = coach.querySelector('.cb');
  let cSeen = '';
  coach.querySelector('.cg').onclick = () => {
    const s = cStep();
    if (!s) return;
    play('tap');
    LES.i++;
    LES.lost = 0;
    cTick();
  };
  coach.querySelector('.cs').onclick = async () => {
    if (!LES) return;
    play('tap');
    LES.i = LES.L.steps.length;
    LES.alone = true;
    cTick();
    call('Play on by yourself', col.gold);
  };
  function cTick(early) {
    if (still) {
      coach.hidden = true; // paused
      return;
    }
    const s = cStep(),
      quiet = !!G && !shut && !busy && !G.cur && $('ban').hidden && $('turn').hidden;
    if (LES && LES.run === run && quiet && G.win < 0 && early !== true) keepTurn(s); // early: the tap is known, but the card hasn’t moved yet
    if (!LES || LES.run !== run || !G || G.win >= 0 || !s) {
      if (LES && LES.run === run && G && G.win < 0) return nudge(quiet);
      coach.hidden = true;
      cSeen = '';
      if (LES && (LES.run !== run || !G)) LES = null;
      return;
    }
    if (LES.menu) {
      if (shut || (busy && !pick)) {
        coach.hidden = true;
        return;
      }
      LES.menu = false;
    }
    let e = null,
      line = 1,
      on = true;
    if (s.watch) {
      if ((s.watch === 'turn' && quiet) || (s.watch !== 'turn' && shut) || (typeof s.watch === 'function' && s.watch())) {
        LES.i++;
        return cTick();
      }
      on = G.cur === 1 && $('turn').hidden;
    } else if (s.do) {
      if (s.do[0] === 'battle' && ph === 'battle') {
        LES.i++;
        return cTick();
      }
      [e, line] = cAim(s.do);
      if (s.do[0] === 'end' && e?.textContent === 'Stop attacking') LES.half = true;
      on = !!e;
      // something unexpected happened: after a few seconds the coach steps back instead of leaving you stuck
      if (!e && quiet && s.do[0] === 'pick' && LES.lost > 8) {
        // there was only one to choose, so nobody asked
        LES.i++;
        LES.lost = 0;
        return cTick();
      }
      if (!e && (quiet || shut)) {
        if (++LES.lost > 60) {
          LES.i = LES.L.steps.length;
          LES.alone = true;
          call('Play on by yourself', col.gold);
        }
      } else LES.lost = 0;
    } else {
      if (s.free && ph === 'battle') {
        LES.i++;
        return cTick();
      }
      on = quiet;
      e = on && s.at ? s.at() : null;
    }
    coach.hidden = !on;
    if (!on) {
      cSeen = '';
      return;
    }
    const t = line === 3 ? s.say3 || s.say2 || s.say : line === 2 ? s.say2 || s.say : s.say,
      key = LES.i + '|' + line;
    cSay(s.watch ? 'watch' : s.do ? 'do' : s.free ? 'free' : 'read', key, s.who, t, e, s.free ? 'Got it' : s.next ? 'Next' : '');
    cPlace(e, s);
  }
  // Fill the speech box. It only moves in again when there is something new to say.
  function cSay(kind, key, who, t, e, btn) {
    coach.className = kind;
    if (key !== cSeen) {
      cSeen = key;
      const face = who === 'CHIM_k' ? 'SORI_k' : who;
      cBox.querySelector('img').src = `art/${face}.jpg`;
      cBox.querySelector('b').textContent = first(who);
      cBox.querySelector('p').textContent = t;
      const g = coach.querySelector('.cg');
      g.hidden = !btn;
      g.textContent = btn;
      cBox.querySelector('span').textContent = `Lesson ${LES.n + 1}`;
      if (!calm)
        cBox.animate(
          [
            {opacity: 0, translate: '0 10px'},
            {opacity: 1, translate: '0 0'}
          ],
          {duration: 200, easing: 'ease-out'}
        );
      if (e && shut) e.scrollIntoView({block: 'nearest'});
    }
    // cards in the hand overlap: the one to tap comes to the front
    for (const x of document.querySelectorAll('.hc.aim')) if (x !== e) x.classList.remove('aim');
    if (e?.classList.contains('hc')) e.classList.add('aim');
  }
  // The first winning move that can still be made on the last turn.
  function nextMove() {
    if (G.t !== LES.L.end || G.cur || ph === 'main2') return null; // every lesson is won with an attack, so after the battle it's too late
    const can = (k, id) => ph !== 'battle' && actions(G, ph === 'main1').some(a => a.k === k && (a.id === id || find(a.uid)?.id === id)),
      unit = (id, able = canAttack) => ph === 'battle' && me().f.find(u => u.id === id && able(G, u));
    return (
      LES.L.last.find(([[k, a, b]]) => {
        if (k === 'battle') return ph === 'main1' && me().f.some(u => canAttack(G, u));
        if (k === 'boost') {
          return unit(a, canBoost) && unit(b);
        }
        if (k !== 'attack') return can(k, a);
        const x = unit(a),
          y = b && foe().f.find(u => u.id === b);
        return x && (!b || y) && legalTarget(G, y || null, x);
      }) || null
    );
  }
  // The last turn is quiet. Only after a long wait does the light show the next good tap, and any touch puts it away.
  const STUCK = 22000,
    TICK = 90;
  function nudge(quiet) {
    if (busy || G.cur || LES.alone || G.t !== LES.L.end || !(quiet || shut || pick)) LES.idle = 0;
    LES.idle += TICK;
    const m = LES.idle > STUCK && nextMove(),
      e = m && cAim(m[0])[0];
    if (e) {
      cSay('nudge', 'nudge|' + m[0], m[1], m[2], e, '');
      coach.hidden = false;
      return cPlace(e, {});
    }
    coach.hidden = true;
    cSeen = '';
    // every winning move is gone: don't let them sit there
    if (LES.idle > STUCK / 2 && quiet && !nextMove() && !me().f.some(u => ph !== 'main2' && canAttack(G, u))) {
      LES.idle = 0;
      endLast();
    }
  }
  addEventListener('pointerdown', () => LES && (LES.idle = 0), true);
  // "Try that turn again": a copy of the table from the start of the turn, or from where the coach went quiet.
  function keepTurn(s) {
    const k = LES.keep;
    if (G.t > LES.L.end || (k && k.t === G.t && !(s?.free && k.i !== LES.i))) return;
    LES.keep = {t: G.t, i: LES.i, G: clone(G), ph, log: log.slice()};
  }
  function turnBack() {
    const k = LES.keep;
    run++;
    Object.assign(LES, {run, i: LES.alone ? LES.L.steps.length : k.i, half: false, lost: 0, idle: 0, menu: false});
    G = clone(k.G);
    ph = k.ph;
    log = k.log.slice();
    pick = sel = null;
    note = '';
    busy = false;
    wipe();
    render();
    play('gift');
    rings(mid(), col.gold, 3, 1.4);
    call('Once more, from the top', col.gold);
  }
  const againBtn = () => opt('back', 'Try that turn again', 'The table goes back to how it was.', '', 'go');
  // The last turn is about to end without a win. Says whether the turn starts over.
  async function wasted() {
    const r = run;
    if (G.t !== LES.L.end || !LES.keep) return false;
    const v = await sheet(
      `<h2>So close!</h2><p>They have ${foe().hp} HP left. The Honmoon still holds your last note, so you can sing that part again.</p><div class="opts" data-must>${againBtn()}${opt('on', 'Keep playing', 'Your rival goes next.')}</div>`,
      null,
      false
    );
    if (r !== run || !G) return true;
    if (v === 'back') turnBack();
    return v === 'back';
  }
  async function endLast() {
    if (await wasted()) return;
    if (G && LES && !busy) finishTurn(true);
  }
  // A lost lesson costs nothing and counts nowhere.
  async function lostLesson() {
    const r = run,
      i = LES.n;
    const v = await sheet(
      `<h2>They got us this time</h2><p>Nobody loses their voice in a lesson. Shake it off and go again.</p><div class="opts" data-must>${LES.keep ? againBtn() : ''}${opt('new', 'Start the lesson again', '', '', LES.keep ? '' : 'go')}<button class="opt sub" data-v="out">Back to the story</button></div>`,
      null,
      false
    );
    if (r !== run) return;
    if (v === 'back') return turnBack();
    if (v === 'new') return teach(i);
    menu();
    openStory(i);
  }
  function cPlace(e, s) {
    const W = innerWidth,
      H = innerHeight;
    cBox.style.width = '';
    let h = cBox.offsetHeight,
      w = cBox.offsetWidth;
    cLit.hidden = !e;
    let y,
      x = (W - w) / 2;
    const low = H < 480 && W > H, // a phone held sideways
      card = low && e?.closest('#sheet') && $('sheet').querySelector('.big')?.getBoundingClientRect();
    if (e) {
      let r = e.getBoundingClientRect();
      const n = e.classList.contains('u') && e.querySelector('.ah')?.getBoundingClientRect();
      if (n?.width)
        r = {left: Math.min(r.left, n.left), top: Math.min(r.top, n.top), right: Math.max(r.right, n.right), bottom: Math.max(r.bottom, n.bottom)};
      const p = e.closest('#sheet') ? 3 : 6,
        l = Math.max(2, r.left - p),
        t = Math.max(2, r.top - p),
        R = Math.min(W - 2, r.right + p),
        B = Math.min(H - 2, r.bottom + p);
      cLit.style.cssText = `left:${l}px;top:${t}px;width:${R - l}px;height:${B - t}px`;
      x = Math.max(8, Math.min(W - w - 8, (l + R) / 2 - w / 2));
      y =
        e.closest('#sheet') && t > h + 20
          ? Math.max(10, Math.min(t - h - 14, H * 0.04))
          : t > H - B
            ? Math.max(8, t - h - 14)
            : Math.min(H - h - 8, B + 14);
      // left of the card it talks about, not on top of it
      if (card && card.left > 246) {
        cBox.style.width = Math.min(w, card.left - 16) + 'px';
        x = 8;
        y = Math.max(8, Math.min(card.top, t - cBox.offsetHeight - 10));
        cBox.style.left = x + 'px';
        cBox.style.top = y + 'px';
        return;
      }
      // no room above or below: stand beside it, narrower if it has to be
      const side = Math.max(W - R, l) - 16;
      if (t < h + 16 && H - B < h + 16 && side >= 230) {
        if (w > side) {
          cBox.style.width = side + 'px';
          w = side;
          h = cBox.offsetHeight;
        }
        x = W - R >= l ? R + 8 : l - w - 8;
        y = Math.max(8, Math.min(H - h - 8, (t + B) / 2 - h / 2));
      }
    } else if (s.free) {
      // the last thing said before you play alone, kept off the middle of the table: over your name on an upright phone, at the right edge on a wide screen
      const q = $('hand').getBoundingClientRect();
      y = Math.max(8, q.top - h - 2);
      if (q.left > W / 2 || W > 900) x = W - w - 8;
      if (low && q.left > W / 2) {
        // a phone held sideways: over your own row, so their side stays in sight
        x = Math.max(8, q.left - w - 8);
        y = H - h - 8;
      }
    } else y = s.watch ? H - h - Math.max(10, H * 0.03) : (H - h) / 2;
    cBox.style.left = x + 'px';
    cBox.style.top = y + 'px';
  }
  setInterval(() => LES && cTick(), TICK);
  // While a step waits for one tap, only that tap works. The menu button and the coach always do.
  addEventListener(
    'click',
    v => {
      const s = cStep();
      if (!s || coach.hidden || s.watch || s.free || LES.menu) return;
      if (v.target.closest('#coach')) return;
      if (v.target.closest('#more')) {
        LES.menu = true;
        return;
      }
      const e = s.do ? cAim(s.do)[0] : null;
      if (e && e.contains(v.target)) return;
      if (s.do?.[0] === 'attack' && !s.do[2] && sel && v.target.closest('#bar .go')) return;
      v.stopPropagation();
      v.preventDefault();
      if (!calm) (e ? cLit : cBox).animate([{scale: 1}, {scale: 1.08}, {scale: 1}], {duration: 240});
    },
    true
  );
  // The cards both sides draw in a lesson are fixed too, whatever shuffled the deck in between.
  function stack() {
    const l = LES?.L.draw[G.t],
      d = G.p[G.cur].deck;
    if (l)
      for (const id of l.slice().reverse()) {
        const i = d.lastIndexOf(id);
        if (i >= 0) d.splice(i, 1);
        d.push(id);
      }
  }
  // The rival follows the script on its first turns, then thinks for itself.
  async function acted(list, ok) {
    for (const a of list) {
      await wait(420);
      if (!ok()) return false;
      if (a.hit) {
        const x = foe().f.find(u => u.id === a.hit),
          t = a.on ? me().f.find(u => u.id === a.on) : null;
        if (!x) continue;
        note = `${C(x).n} attacks ${t ? C(t).n : 'you directly'}`;
        say(note);
        render();
        E[x.uid]?.classList.add('sel');
        if (t) E[t.uid]?.classList.add('target');
        else $('p0').classList.add('target');
        await wait(700);
        if (!ok()) return false;
        if (!(await step(z => attack(z, x.uid, t?.uid || null)))) return false;
      } else if (foe().hand.includes(a.id) && !(await doAct(a))) return false;
      await wait(380);
    }
    return ok();
  }
  // Starts lesson i, counted from 0.
  async function teach(i) {
    const L = lessonOf(i);
    tale = i;
    taught = true;
    lvl = 'easy';
    run++;
    pick = sel = null;
    log = [];
    sum = fresh_();
    note = '';
    G = newGame('combo', L.rival.d, L.cur, 4242);
    G.dr = 2; // the lessons were written for two cards a turn
    const [a, b] = G.p,
      rest = q => [...q.deck, ...q.hand];
    // the lesson brings every card it needs, so the starter decks can change
    a.deck = [...(L.deck || []), ...rest(a)];
    b.deck = [...rest(b), ...(L.fdeck || [])];
    a.hand = L.hand.slice();
    b.hand = L.fhand.slice();
    a.rifts = (L.rifts || []).slice();
    [a.hp, a.nb, b.hp, b.nb] = L.hp;
    Object.assign(b, {n: L.rival.n, face: L.rival.face});
    if (hero()) Object.assign(a, {n: hero().w, face: hero().top[0]});
    G.t = L.t;
    L.field.forEach((f, p) => f.forEach(id => (put(G, p, id, null, {}).arr = false)));
    if (L.dmg) b.f[0].dmg = L.dmg;
    ph = 'main1';
    busy = true;
    LES = {L, n: i, i: 0, run, lost: 0, idle: 0, half: false, menu: false, alone: false, keep: null};
    open_();
    render();
    const r = run;
    await banner(
      `<div class="vs">${G.p.map((q, p) => `<img src="${BIG(skin(q.face, p))}" alt="">`).join('<b>vs</b>')}</div><h2>Lesson ${i + 1}</h2><p>You learn ${L.about}.</p>`,
      2100
    );
    if (r === run) L.cur ? rival() : beginMine();
  }
  /* ---- first-time tips: what the lessons leave out, in one line, the first time it happens in a real match ---- */
  const TIPS = {
    cover: [e => e.k === 'cover', 'A Guardian can take one hit each turn for a teammate.'],
    chain: [e => e.k === 'trap' && e.link > 1, 'You can answer an answer. The last card goes off first.'],
    back: [e => e.k === 'ss' && e.from === 'grave', 'Units can come back from the discard pile.'],
    over: [e => e.k === 'hp' && e.why === 'Extra' && e.n, 'That hit was too big for one unit. The rest costs HP.'],
    extra: [e => e.k === 'ss' && e.from === 'hand', 'Extra summons don’t use up the Normal Summon.'],
    mine: [e => e.k === 'enter' && e.mask && !e.p, 'Only you know who it is. From your next turn on, tap it to take the mask off.'],
    theirs: [e => e.k === 'enter' && e.mask && e.p, 'Who is that? Attack it and the mask comes off first.'],
    seen: [e => e.k === 'mask', 'A name tag: you both know who is behind that mask.'],
    mix: [e => e.k === 'mix', 'Shuffled. Now only their owner knows who is where.'],
    hang: [e => e.k === 'enter' && e.pt, 'It hangs in the Rite zone as a painting. Cards can call it back.'],
    leap: [e => e.k === 'unhang', 'Out of the painting, as good as new. Its frame space is free again.'],
    gift: [e => e.k === 'buff' && e.from && G.cur === 1, 'An Enchanter gives a teammate the ATK printed on her card.'],
    count: [e => e.k === 'count' && !e.p && e.n > 0, 'Rite Counters! Each Rite you play adds one to every card that collects them.'],
    hold: [
      e => e.k === 'enter' && e.p && !e.fd && !e.mask,
      matchMedia('(hover: hover)').matches ? 'Point at any card to read it.' : 'Hold a finger on any card to read it.'
    ],
    rite: [e => e.k === 'rite' && !e.p, 'White cards are Rites. Play as many as you like.'],
    fast: [() => G.cur === 1 && !quick && !net?.on && performance.now() - theirT > 14000, 'Too slow for you? Tap “Play faster”.']
  };
  let theirT = Infinity; // when the rival's turn began
  // The soft landing after the lessons: one line at the start of your turn in a real match, only when it fits what you hold or see.
  // One per turn at most, each once ever. The first that fits comes first
  const SOFT = {
    first: [() => G.t === 1, 'You go first, so you can’t attack yet. Fill your side.'],
    set: [
      q => q.hand.some(i => CARDS[i].c === 'UM') && !q.m.some(u => u.fd),
      'Set an Umbral face-down. From your rival’s next turn on it can answer.'
    ],
    two: [q => !q.ns && q.f.length && q.hand.some(i => CARDS[i].r === 2), 'A unit with two stars costs one of your units. Give up the weakest one.'],
    stage: [q => q.hand.some(i => CARDS[i].kind === 'stage'), 'A Stage is a Rite that stays. Its effect goes on every turn.'],
    equip: [q => q.f.length && q.hand.some(i => CARDS[i].kind === 'equip'), 'An Equip goes on one of your units and stays with it.'],
    hidden: [() => G.t > 2 && foe().m.some(u => u.fd), 'Your rival hides a card. Attack with your weakest unit first, to draw it out.'],
    hurt: [q => q.f.some(u => u.dmg > 0 && C(u).c !== 'TK'), 'Damage stays on a unit until it leaves. Watch the small HP numbers.'],
    room: [q => q.f.length === 3 || q.m.length === 3, 'There is room for five units, and for five Rites and Umbrals behind them.']
  };
  const knows = k => {
    const seen = store.get('tips', {});
    if (!seen[k]) store.set('tips', {...seen, [k]: 1});
  };
  const tipBox = document.createElement('div');
  tipBox.id = 'tip';
  tipBox.hidden = true;
  tipBox.setAttribute('role', 'status');
  tipBox.innerHTML = `<img src="art/READ_k.jpg" alt=""><p></p>`;
  $('mid').prepend(tipBox);
  let tipT = 0,
    tipAt = 0;
  function tipOff() {
    clearTimeout(tipT);
    tipBox.hidden = true;
    $('mid').classList.remove('tipped');
  }
  // It sits in the strip between the two sides, where no card ever is. Each tip shows once, ever, and only one at a time.
  // ev: what has just happened. Without it: your turn begins (SOFT)
  async function tips(ev) {
    const seen = store.get('tips', {}),
      l = ev ? TIPS : SOFT,
      k = tipBox.hidden && G && G.win < 0 && Object.keys(l).find(k => !seen[(ev ? '' : 's:') + k] && (ev ? ev.some(l[k][0]) : l[k][0](me())));
    if (!k) return;
    seen[(ev ? '' : 's:') + k] = 1;
    store.set('tips', seen);
    tipBox.querySelector('p').textContent = l[k][1];
    tipBox.hidden = false;
    $('mid').classList.add('tipped');
    tipAt = performance.now();
    clearTimeout(tipT);
    tipT = setTimeout(tipOff, 7000);
    if (!calm)
      tipBox.animate(
        [
          {opacity: 0, translate: '-12px 0'},
          {opacity: 1, translate: '0 0'}
        ],
        {duration: 260, easing: 'ease-out'}
      );
    // on the rival's turn the match waits a moment, so there is time to read
    if (G.cur) {
      await wait(3600);
      tipOff();
    }
  }
  addEventListener('pointerdown', () => !tipBox.hidden && performance.now() - tipAt > 1200 && tipOff(), true);
  /* ---- crews and rivals for a free match, and the deck builder ---- */
  const PRE = Object.keys(DECKS).filter(k => !k.startsWith('s:') && deckReady(k)), // the crews' own decks. s: is the story's: its rivals, and the deck you take on the road
    SIZE = 40, // the smallest deck. Bigger ones are fine
    RIFTS = 6,
    full = d => !!d && listLen(d) >= SIZE,
    listLen = d => (d.list ? d.list.length : SIZE);
  let mineD = SaveBox.decksOf(store.get('decks', []));
  const known = i => CARDS[i] && CARDS[i].c !== 'TK' && !cardWaits(i);
  // back: at the start, when crews may have come out since the last visit. look: only read, write nothing. Gives back whether it is saved
  function reg(back, look) {
    for (const k in DECKS) if (DECKS[k].own) delete DECKS[k];
    for (const d of mineD) {
      // A card that waits for its picture is put aside with the deck, never thrown away. It comes back when its crew comes out.
      const old = d.wait || [],
        all = [...d.list, ...d.rifts, ...(back ? old : [])].filter(i => (CARDS[i] ? CARDS[i].c !== 'TK' : StoryRules.fromNewer(i))), // cards of a newer game wait, too
        ce = [...new Set(all.filter(i => known(i) && CARDS[i].c === 'CE'))];
      d.list = all.filter(i => known(i) && CARDS[i].c !== 'CE');
      d.rifts = ce.slice(0, RIFTS); // what doesn't fit any more waits, too
      d.wait = [...(back ? [] : old), ...ce.slice(RIFTS), ...all.filter(i => !known(i))];
      if (!d.wait.length) delete d.wait;
    }
    if (!look) mineD = SaveBox.keepDecks(mineD, back); // with what another window has changed in the meantime
    for (const d of mineD)
      DECKS[d.id] = {
        get n() {
          return window.ownName?.(d.n) ?? d.n; // names.js comes after this file
        },
        list: d.list,
        rifts: d.rifts,
        own: true
      };
    return !SaveBox.keepDecks.failed;
  }
  // Your last crew, rival and difficulty. Anything odd in the save becomes the usual start; crews() and rivals() check that the decks still exist.
  const pref = (p => ({d: String(p.d), o: typeof p.o === 'string' ? p.o : 'any', l: p.l === 'normal' ? 'normal' : 'easy'}))(store.get('pref', {}));
  const deckKeys = () => Object.keys(DECKS).filter(k => PRE.includes(k) || DECKS[k].own); // the crews and your own decks, finished or not
  const myOwn = k => k === 's:me' || /^u/.test(k) || !!DECKS[k]?.own,
    TALE = 's:me', // the deck you take on the road. In a free match it is the first one on the list
    withTale = () => !StoryRules.choosing(bag) && !!myDeck();
  function crews() {
    if (!(pref.d === TALE ? withTale() : deckKeys().some(k => k === pref.d && full(DECKS[k])))) pref.d = PRE.includes('combo') ? 'combo' : PRE[0];
    rivals();
    $('lvl').value = pref.l;
    if (!$('free').hidden) drawFree(true);
  }
  // Who you can play against: every full deck, and the story rivals you have beaten
  function rivals() {
    const o = (k, n) => `<option value="${k}">${esc(n)}</option>`,
      met = STORY.filter(c => !c.lesson && bag.met[c.id]), // also from an earlier story
      encs = StoryRules.ENCORE.filter(c => c && Object.keys(bag.enc).some(k => k.endsWith('-' + c.id)));
    $('opp').innerHTML =
      o('any', 'Surprise me') +
      deckKeys()
        .filter(k => full(DECKS[k]))
        .map(k => o(k, DECKS[k].n))
        .join('') +
      (met.length ? `<optgroup label="From the story">${met.map(c => o(c.d, c.foe)).join('')}</optgroup>` : '') +
      (encs.length ? `<optgroup label="From the Encore">${encs.map(c => o(c.d, `${c.foe}, Encore`)).join('')}</optgroup>` : '');
    $('opp').value = pref.o;
    if ($('opp').selectedIndex < 0) $('opp').value = pref.o = 'any';
  }
  $('setup').onsubmit = async e => {
    e.preventDefault();
    const d = pref.d,
      o = $('opp').value,
      ks = PRE.filter(k => k !== d);
    lvl = $('lvl').value;
    store.set('pref', pref);
    if (!(await mayStart()) || (d === TALE && !(await topUp(openFree)))) return;
    play('slam', 0.6);
    if (d === TALE) myDeck(); // as it is right now
    begin(d, o === 'any' ? ks[Math.floor(Math.random() * ks.length)] : o);
  };
  const tagOf = i => (i.includes('_') ? i.slice(-1) : '');
  // The deck builder, the story deck and the collection: deckroom.js
  const ROOM = deckRoom({
    $,
    bag: () => bag,
    keep,
    owned,
    skin,
    calm,
    sheet,
    play,
    music,
    screen,
    way,
    menu,
    crews,
    opt,
    closeBtn,
    cls,
    esc,
    says,
    cardView,
    rare,
    kindOf,
    costOf,
    tickets,
    holo,
    holdable,
    fan,
    faceBg,
    pop_,
    more_,
    hero,
    opensAt,
    pill,
    shut: () => shut?.(null),
    startOver: () => (hero() && StoryRules.ended(bag) ? (play('tap'), starHeroes()) : startOver()),
    startWords: () =>
      !hero()
        ? 'New story with Sori, Hana or Bom'
        : StoryRules.ended(bag) && StoryRules.nextHero(bag)
          ? `Now with ${StoryRules.HEROES[StoryRules.nextHero(bag)].w}`
          : 'Start the story over',
    // a card you just paid for
    cheer(R) {
      play('r' + R);
      if (R >= 4) hush(0.2, 1.4);
      bitsFrom('star', ['#ffe39a', '#fff', '#b9a6ff'], 40, {x: innerWidth / 2, y: innerHeight * 0.35, v: 700});
    },
    // your own decks. Every change goes through here
    decks: () => mineD,
    // SaveBox puts them together with what another window has saved, and writes down when a deck was changed (t)
    saveDeck(d) {
      const i = mineD.findIndex(x => x.id === d.id);
      if (i < 0) mineD.push(d);
      else mineD[i] = d;
      return reg();
    },
    dropDeck(id) {
      mineD = mineD.filter(d => d.id !== id);
      return reg();
    },
    // the deck you play with in a free match
    choose(id) {
      pref.d = id;
      store.set('pref', pref);
    },
    LEAD,
    STORY,
    VERS,
    VER,
    RARE,
    CREWS,
    PRE,
    SIZE,
    RIFTS
  });
  const {openBuild, openDeck, openAlbum, drawAlbum, showVer, newDeck} = ROOM; // ROOM.bd changes, so ROOM itself stays whole
  building = () => !!ROOM.bd;
  /* ---- the start page: three posters. The one in front knows what comes next ---- */
  const WALL = [...document.querySelectorAll('.h-poster')], // Story, Kpop Defenders, Free match
    WIDE = matchMedia('(min-aspect-ratio: 5/4)'), // side by side. Otherwise one big poster and two small ones
    icon = i => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${i}"/></svg>`,
    attempt = f => {
      try {
        return f();
      } catch {
        return null;
      }
    },
    write = (e, html) => e.html !== html && (e.innerHTML = e.html = html); // the page is only touched when something changed
  const nap_ = ms => new Promise(ok => setTimeout(ok, ms));
  let lead = 0, // the big poster. Story, unless a free match is waiting
    lit = -1, // the poster in front, on a wide screen the one you point at
    leaveSide = () => {}; // the browser's Back button on Kpop Defenders
  /* Everything the start page says about Kpop Defenders. It reads the save of Kpop Defenders itself, so it is right after a closed page too.
     A show waits on its map until it is over. Kpop Defenders always opens on its map select. */
  function stageSays() {
    const s = attempt(() => JSON.parse(SaveBox.text('hold-the-stage'))) || {},
      L = Object.values(s.shows || {}).filter(h => h?.id),
      list = v => (Array.isArray(v) ? v : []),
      wave = L[0]?.w | 0,
      won = list(s.mapWins).filter(n => n > 0).length,
      best = Math.max(s.best | 0, ...list(s.mapBest).map(n => n | 0)),
      // [the long words, the short ones for a small poster]
      wait =
        L.length > 1
          ? [`${L.length} shows wait for you`, `${L.length} shows wait`]
          : !L.length
            ? null
            : L[0].won && !L[0].endless // nobody has said yet if it goes on
              ? ['You won! Your show waits', 'You won!']
              : [`Your show waits at wave ${wave}`, `Wave ${wave} is waiting`],
      act = wait ? 'Play on' : 'Pick a map';
    return {
      act,
      line: wait
        ? `<span class="h-now"><span class="h-w">${wait[0]}</span><span class="h-nw">${wait[1]}</span></span>`
        : won
          ? `${won} of 6 maps won`
          : best
            ? `Best: wave ${best}`
            : 'Stop the demons',
      label: `Kpop Defenders. ${wait ? wait[0].replace(/[!]?$/, m => m || '.') + ' ' : ''}${act}`
    };
  }
  // a save nobody thought of may cost a few words here, but never the whole game
  const posters = () => {
    try {
      drawPosters();
    } catch (e) {
      console.error(e);
    }
  };
  function drawPosters() {
    if ($('menu').hidden) return;
    const wait = waiting(),
      home = !wait ? -1 : wait.tale != null ? 0 : 2, // the poster the waiting match belongs to
      go = $('resume'),
      own = [$('gostory'), $('goside'), $('gofree')],
      rich = (face, b, t) => `<i class="h-face" style="${faceBg(face, 1.2)}"></i><span><b>${b}</b><small>${esc(t)}</small></span>${icon('h-i-go')}`,
      put = (i, line, act, label, plain) => {
        const b = own[i];
        write(WALL[i].querySelector('.h-line'), line);
        write(b, i === home ? act : plain ? `<span><b>${act}</b></span>${icon('h-i-go')}` : act);
        b.className = i === home ? 'h-alt' : plain ? 'h-act h-plain' : 'h-act';
        b.setAttribute('aria-label', label);
        WALL[i].classList.toggle('h-two', i === home);
      };
    // the waiting match. #resume always goes on with it, wherever it stands
    go.hidden = !wait;
    if (wait) {
      const q = wait.G.p[1];
      if (go.nextSibling !== own[home]) own[home].before(go);
      write(go, rich(home && q.face === 'HARV_n' ? 'GLASS_n' : q.face, 'Play on', q.n)); // a crew has a face, the king is only a fire
      go.setAttribute('aria-label', `Play on against ${q.n}, turn ${wait.G.t}`);
    } else $('h-motes').before(go); // out of the poster, whose main button is its own again
    const N = STORY.length,
      at = home === 0 ? wait.tale : StoryRules.next(bag),
      c = stopAt(at),
      ended = StoryRules.ended(bag),
      done = STORY.map((_, i) => StoryRules.beaten(bag, i)),
      road = `<span class="h-road" role="img" aria-label="${done.filter(Boolean).length} of ${N} stops done">${done.map((d, i) => `<i class="${d ? 'h-y' : i === at ? 'h-nx' : ''}"></i>`).join('')}</span>`;
    if (home === 0 && at >= ENC) put(0, `Encore, turn ${wait.G.t}${road}`, 'The road', 'Story. Go to the road');
    else if (home === 0) put(0, `Stop ${at + 1} of ${N}, turn ${wait.G.t}${road}`, 'The road', 'Story. Go to the road');
    else if (ended) {
      const n = StoryRules.stars(bag),
        s = stopAt(StoryRules.nextEncore(bag)),
        stars_ = `<span class="h-road h-enc" role="img" aria-label="${n} of ${ENCORES} Encore stars">${StoryRules.ENCORE.map((c, i) => (c ? `<i class="${StoryRules.beaten(bag, ENC + i) ? 'h-y' : ''}"></i>` : '')).join('')}</span>`;
      if (n === ENCORES)
        put(0, `Every star is yours${stars_}`, rich('TRIO_k', 'Play again', 'Pick any rival'), 'Story. Every star is yours. Play any rival again');
      else put(0, `Encore: ${n} of ${ENCORES} stars${stars_}`, rich(s.face, 'Encore', s.t), `Story. Encore, ${n} of ${ENCORES} stars. Next: ${s.t}`);
    } else if (StoryRules.furthest(bag) < 0)
      put(
        0,
        'New here?<span class="h-long"> Learn as you play.</span>',
        rich(c.face, home === 2 ? 'Start' : 'Start here', c.t),
        `Story. New here? Start with stop 1: ${c.t}`
      );
    else put(0, `Stop ${at + 1} of ${N}${road}`, rich(c.face, 'Continue', c.t), `Story. Continue with stop ${at + 1} of ${N}: ${c.t}`);
    const sky = ended ? 'art/home/story-end.webp' : 'art/home/story.webp', // the golden veil is whole again
      top_ = WALL[0].querySelector('.h-art');
    if (top_.src_ !== sky && (ended || top_.src_)) top_.src = top_.src_ = sky;
    const h = stageSays();
    put(1, h.line, h.act, h.label, true);
    if (home === 2) put(2, `Turn ${wait.G.t} is waiting`, 'New match', 'Free match. Start a new match');
    else put(2, 'Any crew, any rival', 'Pick your crew', 'Free match. Pick your crew', true);
    $('h-cnr').firstChild.hidden = !bag.echo && StoryRules.furthest(bag) < 0; // tickets mean nothing yet
    const L = home === 2 ? 2 : 0;
    if (lead !== L || lit < 0) {
      lead = L;
      const rest = [0, 1, 2].filter(i => i !== L);
      WALL.forEach((p, i) => {
        p.classList.toggle('h-big', i === L);
        p.classList.toggle('h-small', i !== L);
        p.classList.toggle('h-l', i === rest[0]);
        p.classList.toggle('h-r', i === rest[1]);
      });
      light(L);
    }
    dust();
  }
  const mainOf = p => p.querySelector('.h-act:not([hidden])');
  function light(i) {
    lit = i;
    WALL.forEach((p, k) => p.classList.toggle('h-on', k === i));
  }
  WALL.forEach((p, i) => {
    p.addEventListener('pointerenter', e => e.pointerType === 'mouse' && WIDE.matches && light(i));
    p.addEventListener('focusin', () => WIDE.matches && p.querySelector(':focus-visible') && light(i));
    p.addEventListener('click', e => {
      const l = $('h-logo'); // where it rests, also while it is still flying there
      if (!e.target.closest('button') && (e.clientX > l.offsetLeft + l.offsetWidth || e.clientY > l.offsetTop + l.offsetHeight)) mainOf(p).click(); // the whole poster can be tapped, only not the name of the game
    });
  });
  $('h-wall').addEventListener('pointerleave', e => e.pointerType === 'mouse' && light(lead));
  WIDE.addEventListener('change', () => light(lead));
  addEventListener('keydown', e => {
    if (!/^Arrow(Left|Right)$/.test(e.key) || $('menu').hidden || $('menu').inert) return;
    const at = WALL.findIndex(p => p.contains(document.activeElement)),
      i = Math.max(0, Math.min(2, (at < 0 ? lit : at) + (e.key === 'ArrowRight' ? 1 : -1)));
    if (WIDE.matches) light(i);
    mainOf(WALL[i]).focus();
  });
  // Going in: the poster grows out of its place until it fills the screen, and when its light fades the next screen stands there.
  let going = false;
  function grow(p) {
    const d = $('h-door'),
      im = d.firstChild,
      clip = p.querySelector('.h-clip'),
      art = p.querySelector('.h-art'),
      c = getComputedStyle(clip),
      s = getComputedStyle(art),
      r = clip.getBoundingClientRect(),
      q = art.getBoundingClientRect(),
      W = innerWidth,
      H = innerHeight,
      k = Math.max(W / q.width, H / q.height), // the picture at the end
      o = {duration: 380, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both'},
      at = (x, y) => `${x - r.left}px ${y - r.top}px`;
    for (const x of [d, im]) x.getAnimations().forEach(x => x.cancel());
    // it starts exactly where the poster is, with the poster's own slanted edges
    d.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;--w:${c.backgroundColor}`;
    im.src = art.currentSrc || art.src;
    im.style.cssText = `left:${q.left - r.left}px;top:${q.top - r.top}px;width:${q.width}px;height:${q.height}px;object-position:${s.objectPosition}`;
    d.hidden = false;
    im.animate(
      [{transform: 'none'}, {transform: `translate(${(W - q.width * k) / 2 - q.left}px,${(H - q.height * k) * 0.2 - q.top}px) scale(${k})`}],
      o
    );
    d.animate([{clipPath: c.clipPath}, {clipPath: `polygon(${at(0, 0)}, ${at(W, 0)}, ${at(W, H)}, ${at(0, H)})`}], o);
    d.animate([{opacity: 0}, {opacity: 1}], {duration: 130, fill: 'both'});
  }
  // the pictures you see first on the screen that has just opened
  const picturesOf = e =>
    [...e.querySelectorAll('img, [style*="url("]')]
      .filter(x => {
        const r = x.getBoundingClientRect();
        return r.width && r.bottom > 0 && r.top < innerHeight;
      })
      .map(x => x.currentSrc || x.src || /url\(["']?(.+?)["']?\)/.exec(x.style.backgroundImage)?.[1])
      .filter(Boolean);
  const fetched = l =>
    Promise.all(
      l.map(u => {
        const i = new Image();
        i.src = u;
        return i.decode().catch(() => {});
      })
    );
  async function enter(i, then) {
    if (going) return;
    going = true;
    play('tap');
    const d = $('h-door');
    if (!calm) {
      $('menu').inert = true; // a quick tap on something else must not open that too
      grow(WALL[i]);
      await nap_(380);
      $('menu').inert = false;
    }
    try {
      then();
    } finally {
      going = false; // from here on every tap counts again, the light only fades on top
      if (!calm) {
        const e = document.querySelector('body > section:not([hidden]):not(#sheet)');
        await Promise.race([Promise.all([fetched(picturesOf(e)), placing]), nap_(300)]);
        if (!going) {
          const a = d.animate([{opacity: 1}, {opacity: 0}], {duration: 220, fill: 'both'});
          await Promise.race([a.finished.catch(() => {}), nap_(500)]);
          if (!going) d.hidden = true;
        }
      }
    }
  }
  $('gostory').onclick = () =>
    enter(0, () => {
      stop_ = -1;
      openStory(waiting()?.tale ?? undefined); // where a match waits, or at the next stop
    });
  $('gofree').onclick = () => enter(2, openFree);
  $('resume').onclick = () =>
    enter(WALL.indexOf($('resume').closest('.h-poster')), () => {
      const s = waiting();
      if (s) load(s);
      else posters(); // finished in another tab
    });
  // Once the start page is quiet: the place behind the next stop, so that the road stands there at once.
  setTimeout(() => {
    const s = STORY[StoryRules.next(bag)];
    if (!$('menu').hidden) fetched([CORNER[s.id] ? cornerOf(s.id, innerWidth, innerHeight)[0] : `art/bg/${PLACE[s.id][0]}.webp`]);
  }, 2600);
  // The name stands in the middle, the thread cuts it, it flies to its corner and the posters light up. Once per page.
  function opening() {
    const m = $('menu'),
      l = $('h-logo'),
      f = $('first'); // the name that stood there before the game had arrived (index.html)
    if (calm || m.hidden) {
      f?.remove();
      return m.classList.remove('h-wait');
    }
    Promise.race([document.fonts.load('27px "Dela Gothic One"').catch(() => {}), new Promise(ok => setTimeout(ok, 600))]).then(() => {
      const was = f?.querySelector('svg').getBoundingClientRect(); // it starts exactly where the first name stood
      m.classList.remove('h-wait');
      f?.remove();
      if (m.hidden) return;
      const r = l.getBoundingClientRect(),
        k = was ? (was.width * 726) / 738 / r.width : Math.min((innerWidth * 0.8) / r.width, (innerHeight * 0.42) / r.height, 3.4);
      l.style.setProperty('--fs', k);
      l.style.setProperty('--fx', `${(innerWidth - r.width * k) / 2 - r.left}px`);
      l.style.setProperty('--fy', `${(was ? was.top + (was.width * 4) / 738 : (innerHeight - r.height * k) / 2) - r.top}px`);
      m.classList.add('h-boot');
      m.classList.toggle('h-met', !!was);
      setTimeout(() => m.classList.remove('h-boot', 'h-met'), 2200);
    });
  }
  // Something small in the air over the poster in front: gold dust, stage glitter, embers. It rests while nobody can see it.
  const AIR = [
      {c: '255,214,120', vx: 6, vy: -16, r: 1.9},
      {c: '120,232,255', vx: -5, vy: 13, r: 1.7},
      {c: '255,110,150', vx: 9, vy: -30, r: 1.9}
    ],
    dots = Array.from({length: 24}, () => ({x: Math.random(), y: Math.random(), z: 0.4 + Math.random() * 0.9, p: Math.random() * 7}));
  let dusty = 0, // the next picture is asked for
    dustAt = 0;
  function dust() {
    if (!calm && !dusty) dusty = requestAnimationFrame(blow);
  }
  function blow(t) {
    dusty = 0;
    if ($('menu').hidden || $('menu').inert) return; // posters() starts it again, and so does closing what lies on top
    dust();
    if (t - dustAt < 32) return;
    const cv = $('h-motes'),
      cx = cv.getContext('2d'),
      z = Math.min(2, devicePixelRatio || 1),
      dt = Math.min(0.1, (t - dustAt) / 1000),
      b = WALL[lit].getBoundingClientRect(),
      a = AIR[lit],
      h = b.height * 0.72;
    dustAt = t;
    if (cv.width !== Math.round(innerWidth * z) || cv.height !== Math.round(innerHeight * z)) {
      cv.width = Math.round(innerWidth * z);
      cv.height = Math.round(innerHeight * z);
    }
    cx.setTransform(z, 0, 0, z, 0, 0);
    cx.clearRect(0, 0, innerWidth, innerHeight);
    for (const o of dots) {
      o.y = (o.y + (a.vy * o.z * dt) / h + 1) % 1;
      o.x = (o.x + (a.vx * o.z * dt) / b.width + 1) % 1;
      o.p += dt * 2.2;
      cx.fillStyle = `rgba(${a.c},${Math.max(0, 0.4 + 0.35 * Math.sin(o.p)) * Math.min(1, (1 - o.y) * 4, o.y * 8)})`;
      cx.beginPath();
      cx.arc(b.left + 20 + o.x * (b.width - 40), b.top + o.y * h, a.r * o.z, 0, 7);
      cx.fill();
    }
  }
  /* the signs */
  $('godecks').onclick = async () => {
    play('tap');
    const n = StoryRules.deckIn(bag, bag.at),
      own = mineD
        .slice()
        .reverse()
        .sort((a, b) => (b.t || 0) - (a.t || 0)) // the one you changed last first
        .map(d => d.id),
      v = await sheet(
        `<h2>Decks</h2><div class="opts h-rows">${opt('new', 'Build a deck', 'From a crew, or from nothing', `<i class="h-ic">${icon('h-i-plus')}</i>`)}${!StoryRules.choosing(bag) ? opt('story', 'Your story deck', `${n.list.length + n.rifts.length} cards${n.list.length < SIZE ? '. Not finished yet' : ''}`, pic(n.rifts[0] || n.list[0] || faceOf(TALE))) : ''}${own
          .map(k =>
            opt(
              'd:' + k,
              esc(DECKS[k].n),
              full(DECKS[k]) ? `${listLen(DECKS[k])} cards, ready to play` : `${listLen(DECKS[k])} of ${SIZE} cards. Finish it to play it`,
              pic(faceOf(k))
            )
          )
          .join(
            ''
          )}${opt('all', 'See all cards', 'Search them, and see what each one does', `<i class="h-ic">${icon('h-i-col')}</i>`)}</div>${closeBtn}`
      );
    if (v === 'story') openDeck(menu);
    else if (v === 'new') newDeck(menu);
    else if (v === 'all') openAlbum(menu);
    else if (v) openBuild(v.slice(2));
  };
  $('how').onclick = async () => {
    play('tap');
    const row = `<div class="opts h-rows">${opt('lessons', 'Play the lessons', 'Four short matches in the story', pic('CHIM_k'))}</div>`;
    if (await sheet(RULES().replace('</h2>', '</h2>' + row) + closeBtn)) openStory(0);
  };

  /* ---- the free match screen: two halves, you and your rival. Tap one to change it ---- */
  let half = 'me';
  const faceOf = k => DECKS[k].face || DECKS[k].rifts[0] || DECKS[k].list?.[0] || 'POSTER', // the card that stands for a deck
    TALL = {n: 'art/home/vs-n.webp', m: 'art/home/vs-m.webp', p: 'art/home/vs-p.webp'}, // crews with a tall picture made for this screen. The others show their star
    LEFT = {CHIM_k: 42, TITAN_g: 66, ZOOM_b: 76, SUN_f: 46}, // where the face is in a star's picture, in percent from the left
    tall = k => {
      if (k === 'any') return '<span class="h-q" aria-hidden="true">?</span>';
      const id = faceOf(k),
        own = PRE.includes(k) && TALL[crewOf(k)],
        x = own ? 50 : STAR[id] ? (LEFT[id] ?? 50) : FACE[id] ? Math.max(0, Math.min(100, FACE[id][0] * 200 - 50)) : 50,
        src = own || (STAR[id] ? `art/star/${id}.webp` : `art/${id}.jpg`);
      return `<img src="${src}" alt="" style="object-position:${x}% 16%">`;
    };
  $('h-lvl').innerHTML = ['easy', 'normal']
    .map(l => `<button type="button" data-l="${l}">${l === 'easy' ? 'Easy' : 'Normal'} <em>${TIX}${NUM.free[l]}</em></button>`)
    .join('');
  function openFree() {
    net?.home();
    half = 'me';
    screen('free');
    music('main');
    crews();
    $('h-back').focus({preventScroll: true});
  }
  // The tiles come from the list of rivals (#opp) and from the decks there are, so a new crew shows up by itself.
  function drawFree(top) {
    const mine_ = half === 'me',
      box = $('crews'),
      y = box.scrollTop,
      nameOf_ = k => (k === 'any' ? 'Surprise me' : k === TALE ? 'Your story deck' : DECKS[k].n),
      now = {me: pref.d, opp: $('opp').value},
      tile = (k, half) => {
        const part = k !== 'any' && !full(DECKS[k]);
        return `<button type="button" class="h-tile${part ? ' h-part' : ''}${PRE.includes(k) ? ' h-crew' : ''}" data-k="${k}" aria-pressed="${now[half] === k}"><span>${k === 'any' ? '<span aria-hidden="true">?</span>' : pic(faceOf(k))}</span>${part ? `<em>${listLen(DECKS[k])} of ${SIZE}</em>` : ''}<span>${esc(nameOf_(k))}</span></button>`;
      };
    for (const h of ['me', 'opp']) {
      const e = $('free').querySelector('.h-' + h);
      write(e.querySelector('.h-pic'), tall(now[h]));
      write(e.querySelector('b'), esc(nameOf_(now[h])));
      e.classList.toggle('h-sel', half === h);
      e.setAttribute('aria-pressed', half === h);
    }
    $('h-ask').textContent = mine_ ? 'Pick your crew' : 'Pick your rival';
    $('newdeck').hidden = !mine_;
    for (const b of $('h-lvl').children) {
      b.setAttribute('aria-pressed', b.dataset.l === $('lvl').value);
      b.querySelector('em').innerHTML = TIX + NUM.free[myOwn(now.opp) ? 'own' : b.dataset.l];
    }
    const list = {
      me: () => [...(withTale() ? [TALE] : []), ...deckKeys()].map(k => tile(k, 'me')).join(''),
      opp: () =>
        [...$('opp').children]
          .map(e => (e.value ? tile(e.value, 'opp') : `<h3>${e.label}</h3>${[...e.children].map(o => tile(o.value, 'opp')).join('')}`))
          .join('')
    };
    if (top) roomFor(box, [list.me(), list.opp()]);
    box.innerHTML = list[half]();
    const on = box.querySelector('[aria-pressed=true]');
    box.scrollTop = top ? 0 : y;
    if (top && on && on.offsetTop + on.offsetHeight > box.offsetTop + box.clientHeight) on.scrollIntoView({block: 'nearest'});
    box.onscroll();
    const k = now[half],
      d = DECKS[k];
    write(
      $('h-plan'),
      `<p>${k === 'any' ? 'One of the other crews. You find out on stage.' : k === TALE ? `The deck you take on the road, ${listLen(StoryRules.deckIn(bag, bag.at))} cards. Nothing here counts for the story.` : d.own ? `Your own deck, ${listLen(d)} cards.` : d.foe ? 'You beat this deck in the story.' : d.plan}</p>${mine_ && (d.own || k === TALE) ? `<button type="button" class="btn" data-ed="${k}">Edit</button>` : ''}`
    );
    const r = store.get('rec', {w: 0, l: 0});
    $('rec').textContent = r.w + r.l ? `${r.w} won, ${r.l} lost` : '';
  }
  // Both sides get a list of the same height, so nothing jumps when you change sides. Where not everything fits, the next row shows its head.
  function roomFor(box, lists) {
    box.style.height = box.style.maxHeight = '';
    const css = getComputedStyle(box);
    if (css.flexGrow !== '0') return; // a phone held sideways: the list gets whatever is left
    const most = parseFloat(css.maxHeight);
    let h = 0;
    box.style.maxHeight = 'none';
    for (const l of lists) {
      box.innerHTML = l;
      let need = box.scrollHeight;
      if (need > most)
        for (const e of box.children) {
          const head = e.offsetTop - box.offsetTop + (e.tagName === 'H3' ? e.offsetHeight + 4 : e.firstChild.offsetHeight * 0.45);
          if (head <= most + 30) need = head;
        }
      h = Math.max(h, need);
    }
    box.style.height = Math.ceil(h) + 'px';
  }
  // rows fade out where there is more to see
  $('crews').onscroll = () => {
    const b = $('crews');
    b.classList.toggle('h-more', b.scrollTop + b.clientHeight < b.scrollHeight - 8);
    b.classList.toggle('h-less', b.scrollTop > 8);
  };
  addEventListener('resize', () => $('free').hidden || drawFree(true));
  $('free').onclick = e => {
    const b = e.target.closest('button');
    if (!b || b.id === 'start' || b.id === 'h-back') return;
    const {k, l, side, ed} = b.dataset;
    play('tap');
    if (b.id === 'newdeck') return newDeck(openFree);
    if (ed === TALE) return openDeck(openFree);
    if (ed || (k && half === 'me' && !full(DECKS[k]))) return openBuild(ed || k, openFree);
    if (side) {
      half = side;
      return drawFree(true);
    }
    if (l) $('lvl').value = pref.l = l;
    if (k && half === 'me') pref.d = k;
    else if (k) $('opp').value = pref.o = k;
    store.set('pref', pref);
    drawFree();
    if (k) $('crews').querySelector(`[data-k="${k}"]`).focus({preventScroll: true});
  };
  /* ---- play a friend: friend.js does it all, and this is its key to the table ---- */
  net = friendPlay({
    $,
    esc,
    store,
    sheet,
    opt,
    closeBtn,
    play,
    wait,
    icon,
    pic,
    write,
    screen,
    menu,
    onTop,
    makeWay,
    openFree,
    openBuild,
    banner,
    turnCard,
    show,
    tally,
    answer,
    render,
    say,
    call,
    tell,
    find,
    chooseCard,
    cheer,
    lights,
    curtain,
    sumUp,
    logView,
    logEnd,
    settings,
    RULES,
    tall,
    faceOf,
    deckKeys,
    full,
    listLen,
    TALE,
    withTale,
    topUp,
    pref,
    SIZE,
    els: E,
    TITLE: TITLE_,
    // the table for a match that the room has started, or goes on with (old: what this page remembers of it)
    begin(v, p, old) {
      LES = tale = null;
      taught = false;
      run++;
      pick = sel = PG = null;
      note = '';
      log = old?.log || [];
      sum = old?.sum?.by ? old.sum : fresh_();
      G = v;
      ph = p;
      fought = p === 'battle';
      busy = true;
      open_();
      render();
    },
    get G() {
      return G;
    },
    set G(v) {
      G = v;
    },
    set PG(v) {
      PG = v;
    },
    get ph() {
      return ph;
    },
    set ph(v) {
      ph = v;
    },
    set busy(v) {
      busy = v;
    },
    set sel(v) {
      sel = v;
    },
    set note(v) {
      note = v;
    },
    get note() {
      return note;
    },
    set hold(v) {
      hold = v;
    },
    set poker(v) {
      poker = v;
    },
    set fought(v) {
      fought = v;
    },
    get quick() {
      return quick;
    },
    set quick(v) {
      quick = v;
    },
    get pick() {
      return pick;
    },
    get shut() {
      return shut;
    },
    get run() {
      return run;
    },
    get log() {
      return log;
    },
    get sum() {
      return sum;
    }
  });
  reg(true);
  myDeck();
  crews();
  menu();
  opening();
  /* ---- your save: the window in the settings, copies, the Backstage Pass, and what is said when a save can't be read. All in saveui.js ---- */
  const YOURS = SaveUI({
    sheet,
    opt,
    close: closeBtn,
    icon,
    esc,
    play,
    shut: v => shut?.(v ?? null),
    calm: () => onMenu() && !$('menu').inert,
    playing: () => !!G,
    // something came in from outside: another device, or a copy
    reread() {
      bag = StoryRules.mend(SaveBox.openBag());
      mineD = SaveBox.decksOf(store.get('decks', []));
      reg(true);
      badge();
      crews();
    }
  });
  atHome = YOURS.home;
  atHome();
  net.wake();
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => (G && G.cur === 0 && !busy ? {v: SAVE, G, ph, lvl, log, tale} : {}));
  hot?.ready?.(d => {
    if (d?.G && d.v === SAVE) load(d);
  });
  // The side game: Kpop Defenders opens on top of the card game and hands back packs.
  // The tower defense lives in stage/. It talks to this file through window.RIFT.
  (() => {
    const box = $('side');
    let frame = null,
      was = 0;
    const get = (k, d) => {
        try {
          return JSON.parse(localStorage.getItem(k)) ?? d;
        } catch {
          return d;
        }
      },
      put = (k, v) => {
        try {
          localStorage.setItem(k, JSON.stringify(v));
        } catch {}
      };
    // Packs won while the tower defense was open on its own page
    function collect() {
      const n = get('rift-packs', 0) | 0;
      if (n > 0) {
        put('rift-packs', 0);
        bag.pk += n;
        keep();
      }
    }
    function open() {
      if (!frame) {
        frame = document.createElement('iframe');
        frame.title = 'Kpop Defenders';
        frame.allow = 'autoplay';
        if (window.STAGE_PAGE) frame.srcdoc = STAGE_PAGE;
        else frame.src = 'stage/index.9e7e96da.html';
        box.append(frame);
      }
      was = bag.pk;
      box.hidden = false;
      music('');
      $('menu').inert = true;
      frame.focus();
      changed();
    }
    // A running show waits on its map, so the page can always go
    function close() {
      if (box.hidden) return;
      try {
        if (frame.contentWindow.GAME.S) frame.contentWindow.GAME.leave();
      } catch {}
      box.hidden = true;
      $('menu').inert = false;
      changed();
      frame.remove();
      frame = null;
      collect();
      badge();
      music('main');
      $('goside').focus({preventScroll: true});
      if (bag.pk > was) {
        play('gift');
        $('gopacks').animate?.([{scale: 1}, {scale: 1.08}, {scale: 1}], {duration: 420, iterations: 2});
      }
    }
    // one step out inside the game first: a window, then the show, then the maps. Only then the start page
    leaveSide = () => attempt(() => frame.contentWindow.LINK.step()) || close();
    // the player's account, for the side game's own save
    let acc;
    const account = () =>
      (acc ||= (async () => {
        try {
          const u = window.claude?.use;
          if (!u) return null;
          const [db, user] = await Promise.all([u('db'), u('user')]),
            id = db && user && (await user.id());
          return id ? {db, id} : null;
        } catch {
          return null;
        }
      })());
    const who = async () => (await account())?.id || null,
      read = async p => {
        const s = await (await account()).db.doc(p).get();
        return {exists: s.exists, old: !!s.metadata?.fromCache, text: s.exists ? JSON.stringify(s.data()) : ''};
      },
      write = async (p, t) => {
        await (await account()).db.doc(p).set(JSON.parse(t));
      };
    window.RIFT = {
      who,
      read,
      write,
      packs(n) {
        bag.pk += n;
        keep();
      },
      close: () => close()
    };
    $('goside').onclick = () => enter(1, open);
    collect();
  })();
  window.__t = {
    get tale() {
      return tale;
    },
    win(w = 0) {
      G.win = w;
      finish();
    },
    get bag() {
      return bag;
    },
    set bag(v) {
      bag = StoryRules.mend(v);
      badge();
    },
    ripPack,
    rollPack,
    openPacks,
    openAlbum,
    entrance,
    cheer,
    music,
    play,
    get au() {
      return {ac, now_, sheet_: !!sheet_, sheetAt, src: !!src};
    },
    get fast() {
      return fast;
    },
    step,
    get G() {
      return G;
    },
    get E() {
      return E;
    },
    get hold() {
      return hold;
    },
    get busy() {
      return busy;
    },
    get ph() {
      return ph;
    },
    get pick() {
      return pick;
    },
    get bd() {
      return ROOM.bd;
    }
  };
}
