// Rift Summoners: screen, touch controls, animations and computer turns. The rules live in engine.js.
{
  const $ = i => document.getElementById(i),
    wait = ms => new Promise(r => setTimeout(r, fast ? ms * 0.3 : ms));
  let fast = false; // the player pressed Speed up during the rival's turn
  const anim = Element.prototype.animate;
  Element.prototype.animate = function (k, o) {
    const a = anim.call(this, k, o);
    if (fast) a.playbackRate = 3;
    return a;
  };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const FX = cardfx({calm, rate: () => (fast ? 3 : 1)}); // one animation for each kind of effect
  const KIND = {ST: 'Striker', GU: 'Guardian', EN: 'Enchanter', UM: 'Umbral', RI: 'Rite', CE: 'Rift card', TK: 'Token'},
    MK = {rite: 'Normal Rite', stage: 'Stage Rite', cont: 'Continuous Rite', equip: 'Equip Rite'},
    kindOf = c => (c.c === 'RI' ? MK[c.kind] : KIND[c.c]);
  const STN = ['Strike', 'Balance', 'Guard'],
    STX = ['Full power, but can’t block', 'Half power, blocks direct attacks', 'Can’t attack. Blocks, takes half damage and hits back'],
    HOME = {ST: 0, EN: 1, GU: 2};
  const RARE = ['', 'Demo Tape', 'First Spin', 'Double Track', 'Breakout Single', 'Midnight Encore', 'Lost Master'];
  const IMG = id => `art/s/${id}.webp`,
    BIG = id => `art/c/${id}.webp`,
    BACK = 'art/m/back.webp';
  const pic = id => `<img src="art/${id}.jpg" alt="" draggable="false">`,
    small = id => `<img class="sc" src="${IMG(id)}" alt="" draggable="false">`,
    ico = s => `<svg class="i" aria-hidden="true"><use href="#s${s}"/></svg>`,
    posIcon = s => `<i class="ps s${s}" aria-hidden="true"></i>`;
  const store = {
    get(k, d) {
      try {
        return JSON.parse(localStorage.getItem('stolen-chorus-' + k)) ?? d;
      } catch {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem('stolen-chorus-' + k, JSON.stringify(v));
      } catch {}
    }
  };
  const SAVE = 10;
  // A match saved when there were still three shields goes on with two. An open Rift stays open.
  const carry = s => {
    if (!s?.G?.p) return null;
    if (s.v === 8) {
      for (const q of s.G.p) q.nb = q.hp <= LIMITS[0] ? 0 : q.hp <= LIMITS[1] || q.nb < 3 ? 1 : 2;
      s = {...s, v: 9};
    }
    return StoryRules.carryTale(s); // a chapter of the old story becomes a stop on the road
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
    sound = store.get('sound', true);
  const me = () => G.p[0],
    foe = () => G.p[1],
    esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const find = id => {
    for (const q of G.p) for (const u of [...q.f, ...q.m]) if (u.uid === id) return u;
    return null;
  };
  const mine = () => !!G && G.cur === 0 && !busy && G.win < 0;

  /* ---- the board: every card is one element that moves, turns and flips ---- */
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
    const want = wide ? 5 : Math.max(3, n);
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
  function dress(e, d) {
    Object.assign((e.d = e.d || {}), d);
    d = e.d;
    const im = e.querySelector('.fc'),
      bk = e.querySelector('.bk'),
      pk = d.fd && !d.p ? d.id : '';
    if (bk.dataset.i !== pk) {
      bk.dataset.i = pk;
      bk.innerHTML = pk ? pic(pk) : '';
    }
    if (im.dataset.i !== d.id && (!d.fd || !d.p)) {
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
    const mk = d.fd || d.ct ? '' : (d.neg ? '<i class="mute"></i>' : '') + (d.zz ? '<i class="zz">Z<b>z</b></i>' : '');
    const mq = e.querySelector('.mk');
    if (mq.dataset.k !== mk) {
      mq.dataset.k = mk;
      mq.innerHTML = mk;
    }
    e.querySelector('.ah').innerHTML =
      d.fd || d.ct || d.a == null
        ? ''
        : `<b class="${d.a > d.a0 ? 'up' : d.a < d.a0 ? 'down' : ''}">${d.a}</b><b class="${d.h < d.h0 ? 'down' : d.h > d.h0 ? 'up' : ''}">${Math.max(0, d.h)}</b>`;
  }
  const asleep = u => !u.fd && u.st === 2 && (u.nap || 0) >= G.t;
  const facts = u => {
    const c = CARDS[u.id];
    return {
      uid: u.uid,
      id: u.id,
      p: u.p,
      st: u.st,
      fd: u.fd,
      ct: !!u.ct,
      eq: u.eq,
      a: c.a != null ? atkOf(G, u) : null,
      h: c.a != null ? hpOf(G, u) - u.dmg : null,
      a0: c.a,
      h0: c.h,
      neg: !!u.neg,
      zz: asleep(u)
    };
  };
  const state = (e, x = '') => {
    const d = e.d;
    e.className = `u ${CARDS[d.id].c} ${d.fd || d.ct ? 'back s0' : 's' + (d.up ? 0 : d.st)}${d.fd ? ' fd' : ''}${d.fd && !d.p ? ' own' : ''}${d.neg && !d.fd ? ' neg' : ''}${d.zz && !d.fd ? ' nap' : ''} ${x}`;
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
    FX.clear();
    for (const k in E) {
      E[k].remove();
      delete E[k];
    }
    pos = [
      [null, null, null],
      [null, null, null]
    ];
    mag = [Array(5).fill(null), Array(5).fill(null)];
    stg = [null, null];
    $('fx').innerHTML = '';
  }
  function setStage(p, id) {
    stg[p] = id;
    const e = $('stage' + p);
    e.innerHTML = id ? `<img src="${IMG(skin(id, p))}" alt="" draggable="false">` : '<i>Stage</i>';
    e.setAttribute('aria-label', id ? `${p ? 'Rival’s' : 'Your'} Stage: ${CARDS[id].n}` : 'No Stage');
    $('bg' + p).style.backgroundImage = id ? `url(art/${id}.jpg)` : 'none';
  }
  function drawPile(p) {
    const g = G.p[p].grave,
      e = $('pile' + p);
    e.innerHTML = g.length ? `<img src="${IMG(g[g.length - 1])}" alt="" draggable="false"><b>${g.length}</b>` : '<i>Discard</i>';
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
    return `<span class="av">${pic(q.face)}</span><div><div class="nm"><span>${esc(q.n)}</span><span>${p ? `${q.hand.length} in hand, ` : ''}${q.deck.length} in deck</span></div><div class="hp">${segs}</div></div><output aria-label="HP">${hp}</output>`;
  }
  function hintText() {
    if (pick) return pick.text;
    if (G.win >= 0) return '';
    if (G.cur === 1) return note || 'Your rival is thinking.';
    if (note && busy) return note;
    if (ph === 'battle') {
      if (sel) {
        const x = find(sel);
        return (
          (foe().bd
            ? 'Their HP is safe this turn. Pick a unit'
            : foe().f.some(wall)
              ? 'You can only attack the unit guarding them'
              : blocks(foe())
                ? `Choose what ${C(x).n} attacks`
                : 'Tap your rival’s HP to attack directly, or pick a unit') +
          (canBoost(G, x) && me().f.some(u => u !== x && canAttack(G, u)) ? ', or a teammate to boost.' : '.')
        );
      }
      return me().f.some(u => canAttack(G, u)) ? 'Tap a lit unit to attack.' : 'No attacks left.';
    }
    const a = actions(G, ph === 'main1');
    if (!LES && a.some(x => x.k === 'rift')) return 'You can Rift Summon. Tap Rift.';
    if (a.some(x => ['summon', 'hss', 'set', 'rite'].includes(x.k))) return 'Tap a raised card to play it.';
    if (a.some(x => x.k === 'ig')) return 'A glowing unit has an effect ready.';
    if (a.some(x => x.k === 'gy')) return 'Your discard pile has an effect ready.';
    if (ph === 'main2' && !me().hand.length) return 'Attacks done. End your turn.';
    return ph === 'main1' && G.t > 1 && me().f.some(u => u.st < 2) ? 'Go to battle when you’re ready.' : 'Nothing left to play. End your turn.';
  }
  let callT = 0,
    callAt = 0;
  function hint() {
    clearTimeout(callT);
    callT = 0;
    if (G) $('hint').innerHTML = `${hintText()}<small>Turn ${G.t}, ${G.cur ? 'rival’s turn' : ph === 'battle' ? 'your battle' : 'your turn'}</small>`;
  }
  // Big words go in the strip between the two sides, where no card ever sits.
  function call(t, c) {
    const h = $('hint');
    clearTimeout(callT);
    callAt = performance.now();
    h.innerHTML = `<b class="cl${t.length > 24 ? ' ln' : ''}" style="color:${c || '#fff'}">${t}</b>`;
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
      igs = new Set(acts.filter(a => a.k === 'ig').map(a => a.uid)),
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
        const t = keys ? keys.has('u' + u.uid) : x && front && (own ? u !== x && canBoost(G, x) && canAttack(G, u) : legalTarget(G, u, x)),
          pv = t && x && !keys && !own ? preview(G, x.uid, u.uid) : null,
          ready = own && front && !keys && G.cur === 0 && ph === 'battle' && !busy && canAttack(G, u);
        state(
          e,
          `${u.atkd && G.cur === p && front ? 'spent ' : ''}${ready && !x ? 'ready ' : ''}${sel === u.uid ? 'sel ' : ''}${t ? 'target ' : (keys || x) && sel !== u.uid ? 'dim ' : ''}${igs.has(u.uid) ? 'fxr ' : ''}`
        );
        e.querySelector('.pv')?.remove();
        if (pv) {
          const s = document.createElement('span');
          s.className = 'pv';
          s.innerHTML = pv.unknown
            ? '?'
            : `<b>${pv.kill ? 'KO' : '−' + pv.dmg}</b>${pv.wins ? '<i>You win</i>' : pv.foe ? `<i>−${pv.foe} HP</i>${pv.shield ? '<i>Breaks a shield</i>' : ''}` : ''}${pv.lost ? '<i>You lose it</i>' : pv.back ? `<i>Takes ${pv.back}</i>` : ''}`;
          e.append(s);
        }
        e.setAttribute(
          'aria-label',
          u.fd
            ? own
              ? `Your hidden ${C(u).n}`
              : 'Hidden card'
            : `${C(u).n}, ${u.ct ? 'Continuous' : `${atkOf(G, u)} attack, ${hpOf(G, u) - u.dmg} HP, ${STN[u.st]}${u.neg ? ', Silenced' : ''}${asleep(u) ? ', asleep' : ''}`}`
        );
      }
    $('p0').className = 'who';
    $('stage1').classList.toggle('target', !!keys?.has('stage1'));
    $('pile0').classList.toggle(
      'on',
      acts.some(a => a.k === 'gy')
    );
    const direct = sel && !pick && legalTarget(G, null, find(sel));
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
      hw = H.clientHeight / 1.4 - 8,
      stp = Math.min(hw + 6, (H.clientWidth - hw - 8) / Math.max(1, n - 1)),
      was = H._ids || [];
    H.innerHTML = me()
      .hand.map(
        (id, i) =>
          `<button class="hc${can.has(id) ? ' can' : ''}" data-h="${id}" aria-label="${CARDS[id].n}, ${kindOf(CARDS[id])}" style="width:${hw}px;left:${H.clientWidth / 2 + (i - (n - 1) / 2) * stp - hw / 2}px"><img src="${IMG(skin(id, 0))}" alt="" draggable="false">${shiny(id, 0) ? '<i class="fo"></i>' : ''}</button>`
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
  function bar() {
    const b = $('bar'),
      B = (t, f, go, any) => {
        const e = document.createElement('button');
        e.className = 'btn' + (go ? ' go' : '');
        e.textContent = t;
        e.onclick = () => {
          if (shut || (busy && !pick && !any)) return;
          play('tap');
          f();
        };
        e.disabled = !f || (busy && !pick && !any);
        b.append(e);
      };
    b.innerHTML = '';
    if (pick) {
      if (pick.cancel) B('Cancel', () => pick.done(null));
      else B('Choose a lit card', null);
      return;
    }
    if (G.win >= 0) {
      B('Game over', null);
      return;
    }
    if (G.cur) {
      B(
        fast ? 'Speeding through' : 'Speed up their turn',
        fast
          ? null
          : () => {
              fast = true;
              document.getAnimations().forEach(a => {
                try {
                  if (a.effect.getComputedTiming().iterations !== Infinity) a.playbackRate = 3;
                } catch {}
              });
              bar();
            },
        false,
        true
      );
      return;
    }
    // While your cards are still moving the same buttons stay put, switched off.
    if (ph === 'main1') {
      B('End turn', endEarly, G.t === 1);
      if (G.t > 1)
        B(
          'Go to battle',
          () => {
            ph = 'battle';
            sel = null;
            note = '';
            save();
            render();
          },
          true
        );
    } else if (ph === 'battle') {
      if (sel) {
        B('Cancel', () => {
          sel = null;
          render();
        });
        if (legalTarget(G, null, find(sel))) {
          const v = preview(G, sel, null);
          B(`Attack directly: ${v.wins ? 'you win' : v.foe + (v.shield ? ', breaks a shield' : '')}`, () => doAttack(find(sel), null), true);
        }
      } else
        B('Stop attacking', () => {
          sel = null;
          ph = 'main2';
          save();
          render();
        });
    } else B('End turn', finishTurn, true);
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
  const done = a => a.finished.catch(() => {});
  let ghost = null; // the big card in the middle of the screen
  function spawn(id, from, back, p) {
    const g = document.createElement('div');
    g.className = 'gh';
    g.innerHTML = `<span class="flip${back ? ' down' : ''}"><img src="${BIG(skin(id, p))}" alt=""><i class="bk"></i></span>`;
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
  // The colour of a cut: the attacker's kind. Rift cards are nearly white, so theirs is a deeper violet.
  const inkOf = id => (CARDS[id].c === 'CE' ? '#b98aff' : HUE[CARDS[id].c]);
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
  async function land(r, e, d, k, c) {
    const stop = HEFT[k].stop;
    FX.strike(r, d, k, c, stop / 1000);
    thud(k);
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
    await wait(o.hold || 750);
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
      FX.raise(boxOf(from));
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
      FX.call(from);
      setTimeout(() => g.querySelector('.flip').classList.remove('down'), calm ? 0 : fast ? 50 : 150);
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
      FX.pop(boxOf(q));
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
  function rip(m, [c, c2]) {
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
      .join('')}</svg>`;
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
      await Promise.race([Promise.all([FX.rift(from, {...m, h: m.w * 1.4, slit: riftH(m) / 2}, pal, e.p), ready]), sk.tap]);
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
        FX.clear();
        out.skip = true;
        out.boss = false;
        return out;
      }
      const k = (out.k = rip(m, pal));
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
    FX.slam(boxOf(q), R.pal);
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
    await wait(p ? 620 : 480);
    await fly(g, to, 260, 0.6, 'ease-in');
    g.remove();
  }

  const say = t => {
      log.push(`Turn ${G.t}: ${t}`);
      if (log.length > 60) log.shift();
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
    chain: '#ffd98a'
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
      await wait(p ? 760 : 600);
      await fly(g, handAt(p), 260, 0.6, 'ease-in');
      g.remove();
    } else await peek(p, id, handAt(p), 'Added from the deck', FXC.find);
  }
  // Return a card from the discard pile: it rises out of the pile. A Rite that Niko sings too comes out of the other player's.
  async function backCard(p, id, theirs) {
    const a = pileSpot(theirs ? 1 - p : p),
      m = showAt(p);
    play('fxraise');
    FX.raise(boxOf(a));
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
    await wait(p ? 680 : 520);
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
    await wait(260);
    g.style.opacity = 0;
    FX.scraps(m.x, m.y, 14);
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
    await wait(p ? 760 : 620);
    play('fxmill', 0.6);
    FX.trail(m, to, '#a78bfa', 0.24);
    await fly(g, to, 240, 0.6, 'ease-in');
    g.remove();
  }
  const FROM = {
    hand: 'Summoned from the hand',
    deck: 'Summoned from the deck',
    grave: 'Summoned from the discard pile',
    theirs: 'Summoned from the other discard pile'
  };
  async function show(ev, r, more = '', keep = false) {
    hold = true;
    let ss = '',
      rift = false,
      hurtAt = null,
      blow = null; // the attack that is being played: who, to whom, which way, how heavy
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
      const P = e.p != null ? $('p' + e.p) : null,
        n = e.id && CARDS[e.id]?.n,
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
        FX.silence(stand());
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
          FX.silence(boxOf(rect(x)));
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
          FX.sleep(boxOf(rect(x)));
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
          FX.chain(e.link);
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
        setTimeout(() => FX.trap(stand()), fast ? 90 : 300);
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
      } else if (e.k === 'flip') {
        if (x) {
          const p = x.d.p,
            o = ghost,
            kept = o?._k;
          mag[p] = mag[p].map(i => (i === e.uid ? null : i));
          dress(x, {fd: false, st: 2});
          const s = find(e.uid);
          if (s) dress(x, {...facts(s), st: 2, neg: false, zz: false, h: hpOf(G, s)});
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
        say(
          `${whoN(e.p, 'summon', 'summons')} ${n} from ${{hand: e.p ? 'their hand' : 'your hand', deck: e.p ? 'their deck' : 'your deck', grave: e.p ? 'their discard pile' : 'your discard pile', theirs: e.p ? 'your discard pile' : 'the rival’s discard pile'}[ss]}`
        );
      } else if (e.k === 'rift') {
        say(`${whoN(e.p, 'Rift Summon', 'Rift Summons')} ${n}`);
        rift = await riftShow(e);
      } else if (e.k === 'enter') {
        const u = find(e.uid),
          d = u
            ? {...facts(u), h: K.a != null ? hpOf(G, u) : null, neg: false, zz: false, st: e.st, fd: e.fd, p: e.p}
            : {uid: e.uid, id: e.id, p: e.p, st: e.st, fd: !!e.fd, ct: !!e.ct, a: K.a, h: K.h, a0: K.a, h0: K.h};
        const y = make(d);
        y.style.transition = 'none';
        y.style.opacity = 0;
        void y.offsetWidth;
        dress(y, {...d, eq: null});
        if (e.fd || e.ct) {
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
            FX.raise(boxOf(pileSpot(e.p)));
          }
          if (!g) {
            g = spawn(e.p && e.fd ? 'WISP_f' : e.id, pile ? pileSpot(e.p) : cameFrom(e.p, e.p && e.fd ? null : e.id), e.fd, e.p);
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
              ? srcAt(e) || {...barOf(e.p), w: 40}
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
        FX.use(boxOf(q), HUE[K.c] || '#ffffff');
        if (y && !calm) y.animate([{scale: 1}, {scale: 1.14}, {scale: 1}], {duration: 380});
        await wait(330);
      } else if (e.k === 'stagefx') {
        say(`${n}’s effect`);
        const y = $('stage' + e.p);
        play('fxuse');
        call(n, HUE.RI);
        FX.use(boxOf(rect(y)), HUE.RI);
        if (!calm) y.firstChild?.animate([{scale: 1}, {scale: 1.2}, {scale: 1}], {duration: 380});
        await wait(330);
      } else if (e.k === 'cont') {
        const hot = e.id === 'SAUCE';
        for (const y of mag[e.p].map(i => E[i]).filter(z => z && z.d.ct && z.d.id === e.id)) {
          if (!hot) {
            play('fxuse');
            FX.use(boxOf(rect(y)), HUE.RI);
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
          blow = {to: e.to, by: e.uid, d, k, c, late};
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
              const lean = {translate: T(-d.x * a.h * Q.back, -d.y * a.h * Q.back), scale: Q.up, rotate: tilt + 'deg'};
              await done(x.animate([home, lean], {duration: Q.wind, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards'}));
              await done(x.animate([lean, there], {duration: Q.run, easing: 'cubic-bezier(.7,0,1,.7)', fill: 'forwards'}));
            }
          }
          // the Guardian is faster: the attacker runs into the blow, and the next event shows it
          if (!late && !e.first) await land({x: b.x, y: b.y, w: a.h / 1.4, h: a.h}, e.to ? t : null, d, k, c);
          if (!calm) {
            done(x.animate([there, home], {duration: 260, easing: 'cubic-bezier(.3,0,.2,1)'})).then(() => (x.style.zIndex = ''));
            x.getAnimations().forEach(a => a.effect.getTiming().fill === 'forwards' && a.playState === 'finished' && a.cancel());
          }
        }
      }
      // an attack is stopped: the attacker runs into a shield
      else if (e.k === 'stop') {
        say('The attack is stopped');
        if (x) {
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
          await FX.shield(a.x + dx * 1.45, a.y + dy * 1.45, Math.min(60, a.h * 0.6));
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
          all.forEach(z => (z.fly = FX.hit(z.src.uid === z.uid ? null : from, boxOf(rect(E[z.uid])), z.n)));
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
          if (by === 1 && blow.late) await land(boxOf(rect(x)), x, d, k, c);
          if (by === 2) {
            const r = rect(x);
            push(o, d, r.h * 0.16);
            FX.strike(boxOf(r), d, k, c);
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
          await FX.doom(boxOf(rect(t)));
          shake(zone, 6);
        }
      } else if (e.k === 'die') {
        if (x) {
          if (x.gone || (x.d.fd && e.why === 'grave')) drop(e.uid);
          else if (e.why === 'die') {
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
          say(`${x.d.fd && x.d.p ? 'A hidden card' : n} ${top ? 'goes on top of the deck' : 'returns to the hand'}`);
          call(top ? 'On top of the deck' : 'Back to the hand', FXC.gust);
          play('fxgust');
          FX.gust(boxOf(a));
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
          say(`${whoN(e.p, 'take', 'takes')} control of ${C(find(e.uid) || {id: x.d.id}).n}`);
          play('fxsteal');
          await FX.strings(srcAt(e) || barOf(e.p), boxOf(rect(x)));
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
          await Promise.all([FX.strings(boxOf(rect(y)), boxOf(rect(x))), FX.strings(boxOf(rect(x)), boxOf(rect(y)))]);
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
          FX.shield(rect(x).x, rect(x).y, Math.min(44, rect(x).h * 0.42), '#ffcf3f');
          if (!calm) x.animate([{scale: 1}, {scale: 1.18}, {scale: 1}], {duration: 360});
        }
        await wait(420);
      } else if (e.k === 'note') {
        if (e.b && x) {
          const q = rect(x);
          if (e.t === 'Burn blocked') {
            call('Burn blocked', FXC.stop);
            play('fxburn');
            await FX.burn(srcAt(e) || mid(), boxOf(q), 30, true);
            play('fxblock');
          } else {
            call('Burn halved', HUE.GU);
            play('fxguard');
          }
          FX.shield(q.x, q.y, Math.min(50, q.h * 0.5), '#ffcf3f');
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
                z.up = FX.up(boxOf(rect(y)));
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
            m.forEach(z => (z.mend = E[z.uid] ? FX.mend(boxOf(rect(E[z.uid]))) : 1));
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
          if (e.src) FX.trail(a, t, FXC.draw, 0.26);
          fly(g, t, 240).then(() => g.remove());
          await wait(e.src ? 230 : 130);
        }
      } else if (e.k === 'search') {
        say(`${whoN(e.p, 'add', 'adds')} ${n} to ${e.p ? 'their' : 'your'} hand`);
        await (e.from ? backCard(e.p, e.id, e.from === 'theirs') : findCard(e.p, e.id));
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
        await wait(420);
        play('fxvanish');
        FX.vanish({x: m.x, y: m.y, w: m.w, h: m.w * 1.4});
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
          await FX.burn(srcAt(e) || mid(), hpAt(e.p), e.n);
        } else if (e.why === 'Extra') {
          if (calm) await wait(400);
          // the card is already broken, so the blow can be seen going on to its owner
          if (!calm && ev[i - 1]?.k === 'hit') await wait(90);
          blow?.tag?.getAnimations().forEach(a => (a.playbackRate *= 3));
          call('Extra damage goes through', '#ff9fc8');
          play('fxpierce');
          await FX.pierce(hurtAt || mid(), hpAt(e.p), blow?.c, heft(e.n));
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
          FX.strike({x: r.x, y: r.y, w: 60, h: [84, 100, 120][k]}, d, Math.min(k, 1), blow?.c || '#ff5fa8');
          thud(Math.min(k, 1), 0.7);
        }
        // the number and the breaking shield stand next to the panel, so the bar can be read
        const m = HEFT[e.broke ? 2 : k].num,
          s = Math.min(190, innerHeight * 0.3),
          by = q => ({x: b.x, y: b.y + (e.p ? 1 : -1) * (b.h / 2 + q)}),
          at = by(e.broke ? s * 0.55 : e.p ? m * 0.7 : m * 0.55);
        floatAt(at, '−' + e.n, null, m);
        if (e.broke) {
          FX.crest(at, s, '#ffcf3f', d.cut, e.p ? 0.34 : -0.75); // your halves fly up, away from your HP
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
        play('open');
        hush(0.2, 1.6);
        say(`${e.p ? 'Rival’s' : 'Your'} Rift opens`);
        await banner(
          `<svg class="bigcrk" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${CRACK}" class="a"/><path d="${CRACK}" class="b"/></svg><h2>${e.p ? 'Your rival’s' : 'Your'} Rift<br>cracks open</h2><p>${e.p ? 'They' : 'You'} can now Rift Summon once per turn.</p>`,
          1500
        );
      } else if (e.k === 'deckout') say(e.p ? 'Rival’s deck ran out' : 'Your deck ran out');
    }
    const stay = keep && ghost;
    if (ghost && !stay) await burn();
    if (!stay) {
      dim(false);
      title('');
    }
    hold = false;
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
    THEME = {k: 'skylark', n: 'nightglass', g: 'tour', f: 'front', b: 'sleep', h: 'diner2'};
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
      h: ['#ff6fa8', '#ff4538', '#ffe2ae']
    },
    SIDE = {combo: 'k', umbral: 'n', guard: 'g', swarm: 'f', baby: 'b', burn: 'h'};
  const crewOf = k => {
    if (SIDE[k] || DECKS[k]?.crew) return SIDE[k] || DECKS[k].crew;
    const c = {};
    for (const i of [...(DECKS[k]?.list || []), ...(DECKS[k]?.rifts || [])]) {
      const t = tagOf(i);
      if (t) c[t] = (c[t] || 0) + 1;
    }
    return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || 'k';
  };
  let house = ['k', 'n'];
  function setHouse() {
    G.p.forEach((q, p) => {
      for (const i of q.rifts) if (STAR[i]) new Image().src = `art/star/${big(i, p)}.webp`;
    });
    house = [crewOf(me().d), crewOf(foe().d)];
    for (const p of [0, 1]) {
      $('v' + p).style.backgroundImage = `url(art/bg/${house[p]}.webp)`;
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
  const BIT = {k: 'feather', n: 'shard', g: 'spark', f: 'paper', b: 'star', h: 'fry'};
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
    o.innerHTML = `<div class="sbg" style="background-image:url(${u})"></div><div class="sart">${full ? SLICE.map((s, i) => `<img src="${u}" alt="" style="clip-path:polygon(${s})">`).join('') : `<img src="${u}" alt="">`}</div><div class="sdk"></div><div class="snm"><small>${p ? 'Your rival’s Rift Summon' : 'Rift Summon'}</small><h2>${c.n
      .split(' ')
      .map(w => `<span>${w}</span>`)
      .join(' ')}</h2></div><em>Tap to skip</em>`;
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
    play('star_' + id);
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
    A(art, [{scale: 1.2}, {scale: 1.1}], {duration: S.b, easing: 'cubic-bezier(.1,.7,.3,1)'});
    A(nm, [{opacity: 0}, {opacity: 0}], {duration: S.b});
    if (!(await nap(S.a))) {
      flash(pal[0], 0.42, 340);
      bitsFrom(bit, pal, 26, {x: innerWidth / 2, y: innerHeight * 0.45, v: 760, life: 2});
      if (!(await nap(S.b - S.a))) {
        flash('#fff', 0.38, 280);
        A(
          art,
          [
            {scale: 1.16, translate: '0 0'},
            {scale: 1, translate: '0 0'}
          ],
          {duration: 260, easing: 'cubic-bezier(.1,.9,.2,1)'}
        );
        shake(o, 9);
        A(
          nm,
          [
            {opacity: 0, transform: 'translateX(-16%) scale(1.25)'},
            {opacity: 1, transform: 'none'}
          ],
          {duration: 220, easing: 'cubic-bezier(.1,.9,.2,1)'}
        );
        nm.querySelectorAll('span').forEach((s, i) =>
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
        A(art, [{scale: 1}, {scale: 1.045}], {duration: S.end - S.b, delay: 260});
        await nap(S.end - S.b);
      }
    }
    if (r === run) {
      flash('#fff', 0.6, 420);
    }
    all.forEach(a => a.cancel());
    o.hidden = true;
    o.innerHTML = '';
    return true;
  }

  /* ---- sheets ---- */
  let shut = null;
  function sheet(html, wire, dismiss = true) {
    $('sheet').innerHTML = html;
    $('sheet').hidden = $('veil').hidden = false;
    $('sheet').scrollTop = 0;
    return new Promise(res => {
      shut = v => {
        shut = null;
        $('sheet').hidden = $('veil').hidden = true;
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
    if (e.key === 'Escape' && shut && !$('sheet').querySelector('[data-must]')) shut(null);
  });
  const cls = c => `<i class="ty" aria-hidden="true" style="--m:url(art/m/${c}.webp)"></i>`;
  const CREW = {k: 'Skylark', n: 'Nightglass', g: 'Tour Crew', f: 'Front Row', b: 'Sleepover', h: 'Night Shift'},
    ONE = {
      ST: 'a Striker',
      EN: 'an Enchanter',
      GU: 'a Guardian',
      UM: 'an Umbral',
      TK: 'a token',
      any: 'another unit (no tokens)',
      unit: 'any other unit'
    },
    MANY = {ST: 'Strikers', EN: 'Enchanters', GU: 'Guardians', UM: 'Umbrals', TK: 'tokens'};
  // What a Rift card costs, in words: "Hana + any other unit", "2 Umbrals", "3 tokens".
  const costOf = c =>
    [...new Set(c)]
      .map(k => {
        const n = c.filter(x => x === k).length;
        return k[0] === '^'
          ? `a ${k.slice(1)} Rift card`
          : k[0] === '~'
            ? n > 1
              ? `${n} other ${k.slice(1)} units`
              : `${/^[AEIOU]/.test(k[1]) ? 'an' : 'a'} ${k.slice(1)} unit`
            : k[0] === '@'
              ? `${n} ${CREW[k[1]]} units`
              : n > 1
                ? `${n} ${MANY[k] || (k === 'any' ? 'units (no tokens)' : 'units')}`
                : ONE[k];
      })
      .join(' + ');
  const POWER = {
      ST: 'In Strike: attacks once more if it destroys a unit.',
      GU: 'In Guard: once per turn, takes a hit for a teammate. Burns on you are halved.',
      EN: 'In Balance: give a teammate 40 ATK instead of attacking.'
    },
    powerOf = id =>
      (POWER[isGu({id}) ? 'GU' : CARDS[id].c] || '').replace(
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
    [/When Rift Summon/, 'Rift Summon', 'Bringing a card out of your Rift deck.'],
    [/extra damage/, 'Extra damage', 'What is left of a hit after it destroys a unit. This card sends it through Guard and tokens too.'],
    [/extra summon/, 'Extra summon', 'It doesn’t use up your one Normal Summon for the turn.'],
    [/past blockers/, 'Past blockers', 'It can attack the rival directly even if units are in the way.'],
    [/When Normal Summoned/, 'Normal Summon', 'The one unit you can play from your hand each turn.']
  ];
  const kwOf = id => {
    const L = KW.filter(k => k[0].test(CARDS[id].x + ' ' + powerOf(id)));
    return L.length ? `<div class="kw">${L.map(k => `<p><b>${k[1]}</b> ${k[2]}</p>`).join('')}</div>` : '';
  };
  // In a lesson the coach has just one thing to say about the card, so nothing else explains itself.
  const words = id => (LES && cStep()?.do ? '' : kwOf(id));
  const cardView = (id, u, own = !!u && u.p === 0) => {
    const c = CARDS[id],
      a = u && c.a != null ? atkOf(G, u) : 0,
      h = u && c.a != null ? hpOf(G, u) - u.dmg : 0;
    return `<img class="big" src="${BIG(skin(id, own ? 0 : 1))}" alt="${esc(says(id))}" draggable="false">${words(id)}${u && !u.fd && !u.ct ? `<div class="now"><span>${posIcon(u.st)}${STN[u.st]}</span><span>ATK <b class="${a > c.a ? 'up' : a < c.a ? 'down' : ''}">${a}</b></span><span>HP <b class="${h < c.h ? 'down' : h > c.h ? 'up' : ''}">${h}</b></span></div>${u.neg ? '<p><b>Silenced.</b> Its effects are switched off.</p>' : ''}${asleep(u) ? `<p><b>Asleep.</b> It stays in Guard and can’t attack until the end of ${u.nap > G.t ? (G.cur ? 'your' : 'your rival’s') + ' next turn' : 'this turn'}.</p>` : ''}${c.weak && u.p === G.cur && WEAK[id](G.p[u.p], u) ? `<p class="wk">Its weak spot is showing: it’s destroyed when ${u.p ? 'your rival’s' : 'your'} turn ends.</p>` : ''}${u.eq ? `<div class="eqn">${small(u.eq)}<p><b>${CARDS[u.eq].n}</b><br>${CARDS[u.eq].x}</p></div>` : ''}` : ''}`;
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
  const chooseCard = (ids, head, must, full, no = 'Close') =>
    sheet(
      `<h2>${head}</h2><div class="tiles${full ? ' wide' : ''}"${must ? ' data-must' : ''}>${ids.map(id => tile(id, {s: full ? CARDS[id].x : ''})).join('')}</div>${must ? '' : `<button class="opt sub" data-v="">${no}</button>`}`,
      null,
      !must
    );
  const grid = (ids, o = () => ({})) => `<div class="tiles">${ids.map(i => tile(i, o(i))).join('')}</div>`;
  // Choose something on the board. Options: a card's number, 'stage' (their Stage), or 'e:' + a number (the Equip on that unit).
  function pickOn(opts, text, cancel = true) {
    const keys = new Map(opts.map(o => [o === 'stage' ? 'stage1' : 'u' + (typeof o === 'string' ? o.slice(2) : o), o]));
    return new Promise(r => {
      pick = {
        keys,
        text,
        cancel,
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
      return FX[id].hand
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
        STITCH: 'You need a unit to give up, and a match in your deck.',
        AGAIN: 'You need a free space and a unit in your discard pile.',
        SMASH: 'Your rival has nothing in the Rite zone, no Stage and no Equips.',
        CHECK: 'Your deck is too small.',
        STEAL: 'Your rival has no Rank 1 or 2 unit to take control of.',
        TORCH: 'Your unit zone is full.',
        NAP: 'Your rival has no unit awake with 100 or more ATK.',
        PLAY: 'You need a free space and a Rank 1 Sleepover unit in your discard pile.',
        MEAL: 'Your unit zone is full.',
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
    const st = homeId(id);
    if (!(has('summon') && has('hss'))) {
      const v = await sheet(
        cardView(id, null, true) +
          `<div class="opts">${opt('go', k === 'hss' ? 'Extra summon' : 'Normal Summon', (k === 'summon' && c.r === 2 ? 'It costs one of your units as a tribute. ' : '') + STANDS[st], posIcon(st), 'go')}${closeBtn}</div>`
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
          `<div class="opts">${ok.has(id) ? '<p><b>Rift Summon in which position?</b> It keeps the one you pick.</p>' + stOpts([0, 1, 2], id) : ''}<button class="opt sub" data-v="">Back</button></div>`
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
        if (!own && legalTarget(G, u, x)) return doAttack(x, u);
        if (!own) return;
        if (canBoost(G, x) && canAttack(G, u)) {
          const v = await sheet(
            `<h2>${C(x).n}</h2><div class="opts">${opt('b', `Give ${C(u).n} +40 ATK this turn`, 'Uses this unit’s attack.', '', 'go')}${opt('s', `Attack with ${C(u).n} instead`)}${closeBtn}</div>`
          );
          if (v === 'b') {
            went('boost');
            const x = sel;
            sel = null;
            say(`${C(find(x)).n} boosts ${C(u).n}`);
            return step(z => boost(z, x, id)).then(render);
          }
          if (v === 's') {
            sel = id;
            render();
          }
          return;
        }
        if (canAttack(G, u)) {
          sel = id;
          return render();
        }
      } else if (own && canAttack(G, u)) {
        play('tap');
        sel = id;
        return render();
      }
    }
    if (u.fd && !own) {
      await sheet(`<h2>Hidden card</h2><p>This is an Umbral. It could flip up and answer what you do.</p><div class="opts">${closeBtn}</div>`);
      return;
    }
    if (u.ct) {
      await sheet(cardView(u.id) + `<div class="opts"><p>This card stays out until something breaks it.</p>${closeBtn}</div>`);
      return;
    }
    const as = own && mine() && ph !== 'battle' ? actions(G, ph === 'main1').filter(a => a.uid === id) : [];
    let body = as
      .map(a =>
        a.k === 'ig'
          ? opt('ig', FX[u.id].ig.t, 'Once per turn', '', 'go')
          : opt('f', 'Flip it face-up', 'It moves to your unit zone in Guard, without using its effect.')
      )
      .join('');
    if (u.fd && !as.length) body += '<p>It can trigger from your rival’s next turn.</p>';
    if (front && !u.fd) body += `<p>${stays(u)}</p>`;
    const v = await sheet(cardView(u.id, u) + `<div class="opts">${body}${closeBtn}</div>`);
    if (!v || !as.length) return;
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
      const v = preview(G, x.uid, y?.uid || null);
      return `${C(x).n} attacks ${y ? C(y).n : 'you directly'} for ${y ? v.dmg : v.foe} damage${v.kill ? `, enough to destroy it${v.wins ? ' and win' : v.foe ? `. ${v.foe} extra damage goes through${v.shield ? ' and breaks a shield' : ''}` : ''}` : v.shield ? ', enough to break a shield' : v.wins ? ', enough to win' : ''}.`;
    };
    if (a.kind === 'trap' || a.kind === 'cover') {
      const t = a.kind === 'trap';
      const v = await sheet(
        `<h2>${t ? (i.chain ? `Chain ${i.chain}: answer back?` : 'Respond?') : 'Step in?'}</h2><p>${t && !i.x ? a.text : line()}</p><div class="opts" data-must>${T.map(u => opt(u.uid, t ? C(u).n : `${C(u).n} takes the hit`, t ? C(u).x : '', small(u.id), 'card')).join('')}<button class="opt sub" data-v="">${t ? 'Don’t respond' : 'Let it happen'}</button></div>`,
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
    if (a.kind === 'stance') {
      const v = await sheet(
        `<h2>${a.text}</h2><div class="opts"${free ? '' : ' data-must'}>${stOpts(a.opts)}${free ? closeBtn : ''}</div>`,
        null,
        free
      );
      return v ? +v : undefined;
    }
    if (a.opts.every(o => (typeof o === 'number' ? find(o) : o === 'stage' || /^e:/.test(o))))
      return (await pickOn(a.opts, a.text, free)) || undefined;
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
        if (u.fd && u.p !== a.p) return opt(o, 'Hidden card');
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
  const AIM = new Set(['foe', 'give', 'buff', 'turn', 'equip', 'slam']);
  async function step(fn) {
    const r = run,
      ans = [],
      from = G;
    busy = true;
    let w,
      seen = 0;
    const part = async (more, keep) => {
      PG = G;
      G = w.z;
      const ev = w.ev.slice(seen);
      seen = w.ev.length;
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
      c = a.id && CARDS[a.id].n;
    return a.k === 'summon'
      ? `${n} ${v('summon', 'summons')} ${c}`
      : a.k === 'set'
        ? `${n} ${v('set', 'sets')} a hidden card`
        : a.k === 'rite'
          ? `${n} ${v('play', 'plays')} ${c}`
          : a.k === 'rift'
            ? `${n} Rift ${v('Summon', 'Summons')} ${c}`
            : a.k === 'flip'
              ? `${n} ${v('flip', 'flips')} a card face-up`
              : a.k === 'hss'
                ? `${n} ${v('summon', 'summons')} ${c}`
                : a.k === 'ig' || a.k === 'gy'
                  ? `${n} ${v('use', 'uses')} ${c}’s effect`
                  : `${n} ${v('turn', 'turns')} ${C(find(a.uid)).n} to ${STN[a.st]}`;
  }
  async function doAct(a) {
    if (!G.cur) went(a.k);
    note = tell(a);
    say(note);
    busy = true;
    render();
    return step(z => apply(z, a));
  }
  async function doAttack(x, t) {
    went('attack');
    const xi = x.uid,
      ti = t ? t.uid : null;
    sel = null;
    busy = true;
    note = t ? `${C(x).n} attacks ${C(t).n}` : `${C(x).n} attacks directly`;
    say(`Your ${C(x).n} attacks ${t ? C(t).n : 'directly'}`);
    render();
    if (!(await step(z => attack(z, xi, ti)))) return;
    if (!me().f.some(u => canAttack(G, u))) {
      ph = 'main2';
      save();
    }
    render();
  }

  /* ---- turns ---- */
  // Divine cards whose weak spot is showing. They are destroyed when the turn ends, so you get a warning first.
  const frail = p => G.p[p].f.filter(u => WEAK[u.id] && !u.fd && WEAK[u.id](G.p[p], u)),
    FIX = {DIVS_k: 'She needs another unit beside her.', DIVH_k: 'She can’t be in Guard.', DIVB_k: 'You need a card in your hand.'};
  async function fades() {
    return !frail(G.cur).length || (await step(z => fade(z)));
  }
  async function endEarly() {
    if (LES?.L.end === G.t) return finishTurn(); // it asks on its own
    if (me().f.some(u => canAttack(G, u))) {
      const v = await sheet(
        `<h2>End without attacking?</h2><p>You still have units that can attack this turn.</p><div class="opts">${opt('b', 'Go to battle', '', '', 'go')}${opt('e', 'End turn anyway')}</div>`
      );
      if (v === 'b') {
        ph = 'battle';
        save();
        return render();
      }
      if (v !== 'e' || !G) return;
    }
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
    fast = false;
    ph = 'main1';
    note = '';
    busy = true;
    const r = run;
    await turnCard('Your turn', 0);
    if (r !== run) return;
    stack();
    if (!(await step(z => startTurn(z)))) return;
    if (r !== run) return;
    busy = false;
    render();
    save();
  }
  async function rival() {
    const r = run,
      ok = () => r === run && G.win < 0,
      noise = tale != null ? StoryRules.slips(bag, tale) : lvl === 'easy' ? 600 : 0;
    busy = true;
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
            note = `${C(x).n} boosts ${C(find(b.emp)).n}`;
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
          if (!(await step(z => attack(z, b.x, b.t || null)))) return;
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
    fast = false;
    cue(w ? 'win' : 'lose', 'main');
    const gift = earned(w, gave);
    render();
    if (w) {
      const m = mid(),
        k = house[0];
      call('You win the night', col.gold);
      sparks(m, '#ffd25e', 40, 300);
      rings(m, '#ffd25e', 3, 1.6);
      cheer(0, 1);
      bitsFrom('paper', [...HOUSE[k], '#fff'], 90, {life: 4.5});
      bitsFrom(BIT[k], HOUSE[k], 40, {x: innerWidth / 2, y: innerHeight * 0.6, v: 900, up: 420, life: 3});
    } else call('Your rival takes the night', col.bad);
    await wait(w ? 1500 : 1000);
    if (r !== run) return;
    if (tale != null) return chapterEnd(w, gift, r);
    const v = await sheet(
      `<h2>${w ? 'You win the night' : 'Your rival takes it'}</h2><p>${w ? `${esc(me().n)} beat ${esc(foe().n)} with ${me().hp} HP left, in ${G.t} turns.` : `${esc(foe().n)} had ${foe().hp} HP left after ${G.t} turns.`} You’ve won ${rec.w} and lost ${rec.l}.</p>${gift}<div class="opts" data-must>${bag.pk ? opt('packs', bag.pk > 1 ? `Open your ${bag.pk} packs` : 'Open your pack', '', '', 'go') : ''}${opt('again', 'Play again', 'Same crews', '', bag.pk ? '' : 'go')}<button class="opt sub" data-v="menu">Change crews</button></div>`,
      null,
      false
    );
    if (r !== run) return;
    const a = me().d,
      b = foe().d;
    if (v === 'packs') {
      menu();
      return openPacks(menu);
    }
    v === 'again' && full(DECKS[a]) && full(DECKS[b]) ? begin(a, b) : menu();
  }
  function wipe() {
    clearBoard();
    fx.innerHTML = '';
    ghost = null;
    hold = false;
    dim(false);
    title('');
    $('ban').hidden = $('turn').hidden = true;
    $('hand')._ids = null;
    fast = false;
  }
  function open_() {
    wipe();
    screen('game');
    setHouse();
    music(matchSong(), '', songPick === 'auto' ? [THEME[house[1]]] : []);
    crowd(true);
  }
  async function begin(a, b, ch = null) {
    LES = null;
    taught = false;
    tale = ch;
    run++;
    pick = sel = null;
    log = [];
    note = '';
    const f = Math.random() < 0.5 ? 0 : 1;
    G = newGame(a, b, f);
    if (DECKS[b].foe) G.p[1].face = DECKS[b].face;
    if (ch != null) {
      Object.assign(G.p[1], {n: STORY[ch].foe, face: STORY[ch].face});
      G.p[0].face = 'CHIM_k';
      StoryRules.wear(bag, ch, G.p[1]); // lost here twice? Then they start tired
    }
    ph = 'main1';
    busy = true;
    open_();
    render();
    const r = run;
    await banner(
      `<div class="vs">${G.p.map((q, p) => `<img src="${BIG(skin(q.face, p))}" alt="">`).join('<b>vs</b>')}</div><h2>${esc(me().n)} vs ${esc(foe().n)}</h2><p>${f ? 'Your rival goes first.' : 'You go first. No attacks on turn 1.'}</p>`,
      1900
    );
    if (r !== run) return;
    f ? rival() : beginMine();
  }
  function save() {
    if (LES) return;
    if (G && G.cur === 0 && G.win < 0)
      store.set('save', {v: SAVE, G: JSON.parse(JSON.stringify(G, (q, v) => (q === 'k' ? undefined : v))), ph, lvl, log, tale});
  }
  function load(s) {
    run++;
    ({G, ph, lvl, log} = s);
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
    $('resume').hidden = carry(store.get('save', null))?.v !== SAVE;
    const r = store.get('rec', {w: 0, l: 0});
    $('rec').textContent = r.w + r.l ? `Your record: ${r.w} won, ${r.l} lost` : '';
  }

  const RULES = () => `<h2>How to play</h2><div class="rules">
<div><h3>Goal</h3><p>Take your rival’s 400 HP. Two shields stand in the way.</p></div>
<div><h3>Shields</h3><p>Your <b>first shield</b> breaks at 320 HP and opens your Rift. It doesn’t stop the attacks. Your <b>last shield</b> breaks at 80 HP. It stops the hit, you draw 2 cards, and you can’t lose any more HP that turn. From the next turn on, nothing protects you.</p></div>
<div><h3>Your turn</h3><p>Draw 2 cards. Play cards, battle, then play more cards. Each turn you get one Normal Summon and can set up to two Umbrals. Two-star units cost one of your units. Extra summons, the ones that come from card effects, have no limit. You can also play as many Rites as you like, even several copies of the same one, unless a card says “Once per turn”. Summon effects and “when destroyed” effects work once per turn per card name. Damage stays on a unit until it leaves the field. If you can’t draw, you lose.</p></div>
<div><h3>The board</h3><p>The front row is your <b>unit zone</b>, with five spaces. The row behind it is your <b>Rite zone</b>, also with five. Hidden Umbrals and Continuous Rites live there. Nothing in the Rite zone can be attacked.</p></div>
<div><h3>Positions</h3><div>${posIcon(0)}<p><b>Strike, standing straight.</b> Attacks at full power but can’t block direct attacks.</p></div><div>${posIcon(1)}<p><b>Balance, diagonal.</b> Attacks at half power and blocks direct attacks.</p></div><div>${posIcon(2)}<p><b>Guard, sideways.</b> Can’t attack. It blocks direct attacks, takes half damage and hits back with its full ATK, even if it’s destroyed. It’s the only position that hits back.</p></div><p>A unit’s type decides its position: <b>Strikers</b> stand in Strike, <b>Enchanters</b> and tokens in Balance, <b>Guardians</b> and Umbrals in Guard. You pick a position for a <b>Rift card</b> when you summon it, and it keeps that one. Only card effects can switch a unit, and it goes back at the end of the turn unless the card says otherwise. Halved numbers round up to the next 10.</p></div>
<div><h3>Attacking</h3><p>When you destroy a unit, the <b>extra damage</b> hits your rival’s HP: 100 ATK against 40 HP costs them 60. Units in Guard and tokens soak it all up. Your own HP is safe when you attack, though a unit in Guard can destroy your attacker when it hits back. You can also attack your rival directly or Burn them. You can attack directly if none of their units is in Balance or Guard. Some units can sneak past blockers.</p></div>
<div><h3>The order things happen</h3><p>A unit always lands and locks into place first. Then your rival can answer with a hidden Umbral. Only after that does the unit’s own effect go off. A card finishes everything it says before the next effect starts, so units it brought out wait their turn.</p></div>
<div><h3>Chains</h3><p>An answer can be answered. When an Umbral triggers, the other player may answer it with <b>News Anchor Eunbi</b>, and that answer can be answered too. When nobody adds another card, the chain goes off from the last card back to the first. So if your rival stops your attack and you Silence that card, your attack goes through. You need to have set yours on an earlier turn.</p></div>
<div><h3>Four words to know</h3><p><b>Burn</b> is damage straight to a player’s HP, with no attack and no blocking. “Burn 40” takes 40 HP. It can break a shield like any other hit. While you have a <b>Guardian</b> in Guard, Burns on you are halved. With <b>Pillow Fort General Sori</b> in Guard, you can’t be Burned at all.</p><p><b>Silence</b> switches off a card’s effects. A Silenced unit stays Silenced while it’s on the field. A Silenced Rite does nothing.</p><p><b>Sleep</b> puts a unit in Guard. It can’t attack until it wakes up.</p><p><b>Rift Summon</b> brings a card out of your Rift deck.</p></div>
<div><h3>What effects look like</h3><p><b class="k1">Burn</b>: a fireball to the HP bar. <b class="k2">Damage to a unit</b>: a blade of light. <b class="k3">Destroy</b>: two red cuts. <b class="k4">Silence</b>: a sound wave goes flat. <b class="k5">Sleep</b>: a moon and Zs. <b class="k6">Draw</b>: a card slides over. <b class="k7">Add from the deck</b>: the deck fans out. <b class="k3">Discard</b>: the card is torn. <b class="k8">From the discard pile</b>: green spirits lift it. <b class="k6">Back to the hand</b>: a gust of wind. <b class="k7">More ATK</b>: golden arrows. <b class="k9">Take control</b>: pink strings. ${SOON.has('SUNL_g') ? '' : '<b class="k7">Damage removed</b>: golden thread. '}<b class="k5">Attack stopped</b>: a round shield.</p></div>
<div><h3>Black cards: units</h3><p><b>Strikers</b> in Strike can attack again after they destroy a unit, once per turn. <b>Enchanters</b> in Balance can give a teammate 40 ATK instead of attacking. <b>Guardians</b> in Guard can each take one hit per turn for a teammate, and Burns on you are halved.</p></div>
<div><h3>White cards: Rites</h3><p>There are four kinds. A <b>Normal Rite</b> is used once. A <b>Continuous Rite</b> stays in your Rite zone, and copies of the same one add up. An <b>Equip Rite</b> attaches to a unit, one per unit. A <b>Stage Rite</b> stays on the field. Each player can have one Stage out, and playing a new one replaces your own.</p></div>
<div><h3>Torn cards: Umbrals</h3><p>Half unit, half Rite. Set one face-down in your Rite zone. From your rival’s next turn it can answer an attack, a summon, a Rite or a Rift Summon. Then it flips up and jumps into your unit zone. It has almost no ATK or HP, so its effect is what counts.</p></div>
<div><h3>Discard pile</h3><p>Some cards work from your discard pile. Tap the pile to look through it. Cards removed from it are gone for the rest of the game.</p></div>
<div><h3>The Rift</h3><p>Your Rift deck sits beside your main deck. Once your Rift is open, you can give up the units a Rift card asks for and bring it out, once per turn. Umbrals that answer a summon can answer a Rift Summon too.</p></div>
<div><h3>Divine cards</h3><p>River Dragon Sori, Eclipse Hana and Thunder Drum Bom are the strongest Rift cards, and the hardest to call. Each costs one of her Rift cards plus two more of her units. The two can be Rift cards too, but not tokens. Each card also prints a <b>weak spot</b>. If it’s true at the end of its owner’s turn, the card is destroyed, even if it’s Silenced.</p></div>
<div><h3>Archetypes</h3><p>Look just under the name for a card’s archetypes, like Skylark / Girl Group / Hana. The character is always last. When an effect or a Rift cost names an archetype, every card with that archetype on this line counts. The title never counts, so Sori’s Mother Ara is not a Sori unit.</p></div><div><h3>Packs and your collection</h3><p>In a match from the menu, every card is free to play with. In the story you play with the cards you own. Every match pays tickets, and ${tickets(NUM.pack)} buy a pack of any crew. Foils and rare versions you find show up on your cards in matches.</p></div><div><h3>Story</h3><p>Sixteen stops, and the first four teach you the game. After that you bring your own deck. Beating a rival for the first time brings a pack and some of their cards. After every win, even a rematch, you also pick one card from their deck.</p></div><div><h3>Decks</h3><p>At least 40 cards with up to 3 copies of each, plus up to 6 different Rift cards. Build your own from the menu, with cards from any crew.</p></div></div>`;
  const ready = Object.keys(CARDS).filter(i => !SOON.has(i)); // cards whose picture is finished
  const FULLA = typeof FULLART === 'undefined' ? [] : FULLART,
    rarOf = id => RARITY[id] || 1;
  $('cast').onclick = async () => {
    let y = 0;
    for (;;) {
      const p = sheet(
        `<h2>All cards</h2><h3>Rare versions</h3><div class="tiles">${FULLA.map(([i, R, f]) => tile(i, {v: 'full:' + f, src: `art/s/${f}.webp`, s: RARE[R]})).join('')}</div>${Object.keys(
          LINEUP
        )
          .map(a => `<h3>${a}</h3>${grid(ready.filter(i => CARDS[i].t.includes(a)))}`)
          .join('')}<h3>No archetype</h3>${grid(ready.filter(i => !CARDS[i].t.length))}${closeBtn}`
      );
      $('sheet').scrollTop = y;
      const v = await (async () => {
        const q = p,
          s = () => {
            y = $('sheet').scrollTop;
          };
        $('sheet').addEventListener('scroll', s);
        const z = await q;
        $('sheet').removeEventListener('scroll', s);
        return z;
      })();
      if (!v) return;
      const F = v.startsWith('full:') && FULLA.find(x => x[2] === v.slice(5));
      await sheet(
        (F ? `<img class="big" src="art/c/${F[2]}.webp" alt="${esc(says(F[0]))}" draggable="false">${rare(F[1])}` : cardView(v) + rare(rarOf(v))) +
          '<div class="opts"><button class="opt sub" data-v="">Back to all cards</button></div>'
      );
    }
  };
  $('how').onclick = () => sheet(RULES() + closeBtn);
  $('more').onclick = async () => {
    if (shut || pick) return;
    const v = await sheet(
      `<h2>Paused</h2><div class="opts">${opt('rules', 'How to play')}${opt('log', 'What happened')}${opt('snd', 'Sound and music')}${mine() ? opt('give', 'Give up', LES || G.t >= StoryRules.NUM.quit ? 'Counts as a loss' : 'Counts as a loss. No tickets this early') : ''}${opt('quit', LES ? 'Leave the lesson' : 'Leave this game', LES ? 'It starts over next time.' : 'You can continue it from the menu.')}${closeBtn}</div>`
    );
    if (v === 'rules') sheet(RULES() + closeBtn);
    if (v === 'log')
      sheet(
        `<h2>What happened</h2><ol id="log">${
          log
            .slice()
            .reverse()
            .map(l => `<li>${l}</li>`)
            .join('') || '<li>Nothing yet.</li>'
        }</ol>${closeBtn}`
      );
    if (v === 'snd') settings();
    if (v === 'quit') menu();
    if (
      v === 'give' &&
      mine() &&
      (await sheet(`<h2>Give up this match?</h2><div class="opts">${opt('yes', 'Yes, give up')}${closeBtn}</div>`)) === 'yes' &&
      mine()
    ) {
      busy = true;
      G.win = 1;
      await finish(true);
    }
  };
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
    if (sel && mine() && !pick && legalTarget(G, null, find(sel))) return doAttack(find(sel), null);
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
        `<h2>Sound and music</h2><div class="opts">${on('m', musicOn, 'Music')}${on('s', sound, 'Sound effects')}${on('e', stars, 'Star entrances', 'Full-screen moments when a crew’s boss arrives')}</div><p id="np" role="status">${npText()}</p><h3>Battle songs</h3><div class="opts songs">${[['auto', {n: 'Mix', s: 'Starts with your crew’s song, then keeps changing'}], ...BATTLE.map(k => [k, SONGS[k]])].map(([k, x]) => `<button class="opt${songPick === k ? ' go' : ''}" data-v="song:${k}"${songPick === k ? ' aria-current="true"' : ''}><span>${x.n}<small>${x.s}</small></span></button>`).join('')}</div>${closeBtn}`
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
    ].map(v => ({...v, sets: Object.keys(CREW).filter(k => CARDS[v.id].t.includes(CREW[k]))})), // whose packs it comes in. None: everybody's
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
  const kept = store.get('bag', null);
  let bag = StoryRules.mend(kept ?? {pk: visited() ? 3 : 0}),
    cloud = null,
    sending = false;
  if (kept && !kept.road) store.set('bag-before-story', kept); // the last copy from before the new story, just in case
  store.set('bag', bag);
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
  function keep() {
    bag.n++;
    store.set('bag', bag);
    badge();
    send();
  }
  // The game is open in a second tab: what was won there counts here too, or the next save would undo it.
  addEventListener('storage', e => {
    if (e.key !== 'stolen-chorus-bag' || !e.newValue) return;
    try {
      bag = StoryRules.join(bag, JSON.parse(e.newValue));
    } catch {
      return;
    }
    badge();
    if (!$('story').hidden) drawRoad();
    if (!$('packs').hidden) pkText();
  });
  function badge() {
    const b = $('gopacks');
    b.querySelector('i').textContent = bag.pk;
    b.querySelector('i').hidden = !bag.pk;
    b.classList.toggle('some', bag.pk > 0);
    b.querySelector('small').textContent = bag.pk ? (bag.pk > 1 ? 'Open them' : 'Open it') : tickets(bag.echo);
    for (const e of document.querySelectorAll('.tix')) {
      e.innerHTML = TIX + bag.echo;
      e.setAttribute('aria-label', `You have ${tickets(bag.echo)}. Go to the packs`);
    }
    $('gostory').querySelector('small').textContent = StoryRules.ended(bag)
      ? 'Every voice is home'
      : StoryRules.furthest(bag) < 0
        ? 'New here? Start here and learn to play'
        : 'Next: ' + STORY[StoryRules.next(bag)].t;
    $('goalbum').querySelector('small').textContent = `${VERS.filter(v => owned(v.key)).length} of ${VERS.length} cards`;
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
        const j = StoryRules.join(bag, was);
        if (JSON.stringify(j) !== JSON.stringify(bag)) {
          bag = j;
          store.set('bag', bag);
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
    if (w)
      try {
        localStorage.setItem('rift-echoes', (+localStorage.getItem('rift-echoes') || 0) + (lvl === 'normal' ? 90 : 50)); // for Hold the Stage
      } catch {}
    const o = tale == null ? StoryRules.freePlay(bag, w, lvl, G.t, gave) : w ? StoryRules.win(bag, tale) : StoryRules.lose(bag, tale, G.t, gave);
    keep();
    if (w && tale == null) setTimeout(() => play('gift'), 2600);
    return tale == null ? paid(o.tickets, w && lvl === 'easy' ? `A win on Normal pays ${NUM.free.normal}.` : '') : o;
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
  const way = {packs: menu, album: menu, story: menu, mydeck: () => openStory()};
  function screen(id) {
    for (const k of ['menu', 'game', 'build', 'packs', 'album', 'story', 'mydeck']) $(k).hidden = k !== id;
    badge();
  }
  const ofCrew = k => VERS.filter(v => v.sets.includes(k)),
    // Three crews have a wrapper of their own. The others get the same foil in their colors with their star on it.
    WRAP = {k: 1, b: 2, h: 3},
    COVER = {n: 'FIVE_n', g: 'TITAN_g', f: 'RIDE_f'},
    wrapOf = k =>
      WRAP[k]
        ? `<span class="wr"><img src="art/pack/${WRAP[k]}.webp" alt="" draggable="false"></span>`
        : `<span class="wr own w${k}" style="--a:${HOUSE[k][0]};--b:${HOUSE[k][1]}"><img class="wf" src="art/pack/1.webp" alt="" draggable="false"><span class="wp"><img src="art/${COVER[k]}.jpg" alt="" draggable="false"></span><em>${CREW[k]}</em><strong>Rift<br>Summoners</strong><small>5 cards, 1 always foil</small></span>`;
  let pkAt = 'k', // the pack in the middle
    pkFirst = false; // the first pack after the lessons: the road comes next
  function openPacks(back, first) {
    if (back) way.packs = back;
    pkFirst = !!first;
    pkAt = bag.fav || 'k';
    screen('packs');
    music('main');
    drawPacks();
  }
  function drawPacks() {
    $('pks').innerHTML = Object.keys(CREW)
      .map(k => `<button class="pk" type="button" data-k="${k}" aria-label="${CREW[k]} pack">${wrapOf(k)}</button>`)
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
  function pkText() {
    const n = bag.pk,
      l = ofCrew(pkAt),
      have = l.filter(v => owned(v.key)).length,
      ks = Object.keys(CREW),
      at = ks.indexOf(pkAt),
      short = NUM.pack - bag.echo;
    $('pks')
      .querySelectorAll('.pk')
      .forEach(b => b.classList.toggle('on', b.dataset.k === pkAt));
    $('packs').style.setProperty('--c1', HOUSE[pkAt][0]);
    $('pkgift').innerHTML = !bag.fav
      ? bag.opened
        ? 'Your next pack picks your crew'
        : 'Your first pack picks your crew'
      : n
        ? `${n} ${n > 1 ? 'packs are' : 'pack is'} waiting for you`
        : 'Pick a crew';
    $('pkgift').classList.toggle('some', n > 0);
    $('pkn').innerHTML = `<b>${CREW[pkAt]}</b><i><u style="width:${(have / l.length) * 100}%"></u></i><span>${have} of ${l.length} cards</span>`;
    $('pkgo').innerHTML = n ? 'Open it' : `Buy for ${TIX}${NUM.pack}`;
    $('pkgo').disabled = !n && short > 0;
    $('pkhow').textContent = !n && short > 0 ? `${tickets(short)} to go. Every match pays some.` : '';
    $('pkl').disabled = at < 1;
    $('pkr').disabled = at >= ks.length - 1;
  }
  for (const [b, d] of [
    ['pkl', -1],
    ['pkr', 1]
  ])
    $(b).onclick = () => {
      const ks = Object.keys(CREW);
      play('tap');
      toPack(ks[ks.indexOf(pkAt) + d], true);
    };
  // Packs that are waiting go first. After that one costs tickets.
  function buyOpen() {
    if (!$('rip').hidden) return; // one is being opened: Enter still points at the button behind it
    if (!bag.pk && !StoryRules.buyPack(bag)) return play('no');
    ripPack(pkAt);
  }
  $('pkgo').onclick = buyOpen;
  $('pkodds').onclick = () =>
    sheet(
      `<h2>What’s in a pack</h2><div class="rules"><div><p>Five cards. You pick the crew. The third card is always a foil.</p></div><div><h3>First three cards</h3><p>Cards of that crew.</p></div><div><h3>Fourth card</h3><p>A card that fits every deck.</p></div><div><h3>Last card</h3><p>The big one: about one in three is a Rift card. ${Math.round((NUM.five + NUM.six) * 100)}% are special pictures you don’t have yet, a Midnight Encore or a Lost Master.</p></div><div><h3>No wasted cards</h3><p>You never get a card you have enough of while that crew still has one for you. Enough is 3 copies, or 1 of a Rift card. After that, extra cards turn into tickets.</p></div><div><h3>No long dry spells</h3><p>You’ll see a Midnight Encore or better at least once every ${NUM.dry5} packs, and a Lost Master at least once every ${NUM.dry6}, as long as that crew has one left.</p></div><div><h3>Divine cards</h3><p>River Dragon Sori, Eclipse Hana and Thunder Drum Bom only come as Lost Masters, in Skylark packs. Each has a second picture to find. Tap it in your collection to play with it.</p></div></div>${closeBtn}`
    );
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
      if (id !== 'packs') openPacks(id === 'album' ? () => openAlbum() : id === 'mydeck' ? openDeck : () => openStory());
    };
  for (const b of document.querySelectorAll('[data-home]'))
    b.onclick = () => {
      play('tap');
      way[b.closest('section').id]();
    };
  $('pkalbum').onclick = () => {
    play('tap');
    openAlbum(() => openPacks());
  };

  /* ---- opening one ---- */
  async function ripPack(set) {
    const o = $('rip'),
      newCrew = !bag.fav,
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
      lab.innerHTML = `<b>${CARDS[x.v.id].n}</b>${rare(R, x.foil ? ', foil' : '')}<em class="${x.isNew || x.newFoil ? 'nw' : ''}">${x.isNew ? 'New' : x.newFoil ? 'New foil' : x.extra ? `You have ${owned(x.v.key)}. +${tickets(x.tickets)}` : `You have ${owned(x.v.key)} now`}</em>`;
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
    end.innerHTML = `<h2>${newCrew ? `Your crew: ${CREW[set]}` : fresh ? `${fresh} new for your collection` : best >= 5 ? 'What a pull' : 'Five more voices'}</h2><div class="tiles">${cards.map((x, i) => tile(x.v.id, {v: i, src: `art/s/${x.v.key}.webp`, s: `<span class="rn">${RARE[x.v.R]}${x.foil ? ', foil' : ''}</span>` + (x.isNew ? '<b class="nw">New</b>' : x.newFoil ? '<b class="nw">New foil</b>' : '')})).join('')}</div><div class="opts"></div>`;
    o.append(end);
    end.querySelectorAll('.tl').forEach(
      b =>
        (b.onclick = () => {
          play('tap');
          showVer(cards[+b.dataset.v].v);
        })
    );
    // the story deck first, then the next pack
    let into = '';
    const buttons = () => {
      const fit = StoryRules.furthest(bag) >= 0 && !into ? fitIn(cards.map(x => x.id)) : {n: 0},
        next = bag.pk
          ? `Open another<small>${bag.pk} left</small>`
          : bag.echo >= NUM.pack
            ? `Another one for ${tickets(NUM.pack)}<small>You have ${bag.echo}</small>`
            : '',
        b = (d, t, c = '') => `<button class="opt ${c}" type="button" data-d="${d}"><span>${t}</span></button>`;
      end.querySelector('.opts').innerHTML =
        (into ? `<p class="into">${into}</p>` : '') +
        (fit.n ? b('fit', `Put ${fit.n} in your story deck`, 'go') : '') +
        (next && !toRoad ? b('again', next, fit.n || !bag.pk ? '' : 'go') : '') +
        b('', toRoad ? 'To the road' : 'Done', toRoad && !fit.n ? 'go' : 'sub');
      end.querySelectorAll('[data-d]').forEach(
        e =>
          (e.onclick = () => {
            const d = e.dataset.d;
            play('tap');
            if (d === 'fit') {
              bag.deck = fit.deck;
              into = `${fit.n} ${fit.n > 1 ? 'cards are' : 'card is'} in your story deck`;
              keep();
              play('lock');
              return buttons();
            }
            o.hidden = true;
            o.innerHTML = '';
            if (d === 'again' && (bag.pk || StoryRules.buyPack(bag))) return ripPack(set);
            if (!toRoad) return openPacks();
            pkFirst = false;
            openStory(StoryRules.next(bag));
          })
      );
    };
    buttons();
  }

  /* ---- the collection ---- */
  let af = 'all';
  const AF = [
    ['all', 'All'],
    ['miss', 'Missing'],
    ['foil', 'Foils'],
    ['6', 'Lost Master'],
    ['5', 'Midnight Encore'],
    ['4', 'Breakout Single'],
    ['3', 'Double Track'],
    ['2', 'First Spin'],
    ['1', 'Demo Tape'],
    ...Object.keys(CREW).map(k => ['s' + k, CREW[k]])
  ];
  function openAlbum(back) {
    if (back) way.album = back;
    screen('album');
    music('main');
    drawAlbum(true);
  }
  function drawAlbum(top) {
    const n = VERS.filter(v => owned(v.key)).length;
    $('aln').innerHTML = `<b>${n} of ${VERS.length}</b><i><u style="width:${(n / VERS.length) * 100}%"></u></i>`;
    const ch = $('alc'),
      x = ch.scrollLeft;
    ch.innerHTML = AF.map(
      ([k, t]) =>
        `<button class="chip${af === k ? ' on' : ''}" aria-pressed="${af === k}" data-c="${k}">${+k ? `<img src="art/m/r${k}.webp" alt="">` : ''}${t}</button>`
    ).join('');
    ch.scrollLeft = x;
    ch.querySelectorAll('button').forEach(
      b =>
        (b.onclick = () => {
          af = b.dataset.c;
          play('tap');
          drawAlbum(true);
        })
    );
    const l = VERS.filter(
        v => af === 'all' || (af === 'miss' ? !owned(v.key) : af === 'foil' ? bag.foil[v.key] : af[0] === 's' ? v.sets.includes(af[1]) : v.R === +af)
      ),
      y = $('all_').scrollTop;
    $('all_').innerHTML = l.length
      ? `<div class="tiles">${l
          .map(v => {
            const k = owned(v.key);
            return `<button class="tl${k ? '' : ' un'}" data-v="${v.key}" aria-label="${k ? '' : 'Missing: '}${esc(CARDS[v.id].n)}, ${RARE[v.R]}"><span class="im"><img src="art/s/${v.key}.webp" alt="" loading="lazy" draggable="false">${k && bag.foil[v.key] ? '<i class="fo"></i>' : ''}${k > 1 ? `<b class="ct">×${k}</b>` : ''}<img class="rs" src="art/m/r${v.R}.webp" alt=""></span><small>${CARDS[v.id].w}</small></button>`;
          })
          .join('')}</div>`
      : `<p class="none">${af === 'miss' ? 'You have every card. Amazing.' : 'None yet. Open some packs.'}</p>`;
    $('all_').scrollTop = top ? 0 : y;
    $('all_')
      .querySelectorAll('.tl')
      .forEach(
        b =>
          (b.onclick = () => {
            play('tap');
            showVer(VER[b.dataset.v], true);
          })
      );
  }
  async function showVer(v, al) {
    for (;;) {
      const k = owned(v.key),
        alt = v.key.endsWith('_ka') || VERS.some(z => z.id === v.id && z !== v && owned(z.key)),
        using = skin(v.id, 0) === v.key,
        cost = StoryRules.cost(v.key),
        want = al && StoryRules.wanted(bag, v.key);
      const r = await sheet(
        `<div class="hv${k ? '' : ' un'}">${holo(v, !!bag.foil[v.key])}</div>${rare(v.R, bag.foil[v.key] ? ', foil' : '')}<p class="ownt">${k ? `You own ${k}.${alt ? (using ? ' Your deck uses this version.' : '') : ''}` : 'You don’t have this one yet.'} It comes in ${v.sets.length ? v.sets.map(k => CREW[k]).join(' and ') : 'all'} packs.</p><div class="opts">${(k || v.key === v.id) && alt && !using ? opt('use', 'Use this version in matches', '', '', 'go') : ''}${want ? (bag.echo >= cost ? opt('get', `${k ? 'Get one more' : 'Get it'} for ${tickets(cost)}`, `You have ${bag.echo}`, '', k ? '' : 'go') : `<p class="ownt">${k ? 'One more costs' : 'Or get it for'} ${tickets(cost)}. You have ${bag.echo}.</p>`) : ''}${closeBtn}</div>`,
        () => holdable($('sheet').querySelector('.hold'))
      );
      if (r === 'use') {
        bag.use[v.id] = v.key;
        keep();
      } else if (r === 'get') {
        if (!StoryRules.buyCard(bag, v.key)) continue;
        keep();
        play('r' + v.R);
        if (v.R >= 4) hush(0.2, 1.4);
        bitsFrom('star', ['#ffe39a', '#fff', '#b9a6ff'], 40, {x: innerWidth / 2, y: innerHeight * 0.35, v: 700});
      } else return;
      if (al) drawAlbum();
    }
  }

  /* ---- story mode: the screens. The road, the scenes, the rivals and every reward are in story.js ---- */
  const STORY = StoryRules.STOPS;
  let tale = null; // the stop being played (its place in STORY), or null in an ordinary match
  // Who has a talking picture of their own. Everybody else talks from the picture on their card.
  const TALKS = new Set('ARCH_g CAPT_f CIND_f CIND_g COUR_k COUR_n DREAM_b GATE_g HOLL_g LANCE_n NEED_f PIKE_k PIKE_n READ_k'.split(' '));
  const talk = i => (STAR[i] ? `art/star/${i}.webp` : TALKS.has(i) ? `art/t/${i}.webp` : `art/${i}.jpg`),
    first = i => (CARDS[i].t.includes('Sleepover') ? 'Little ' : '') + CARDS[i].t[CARDS[i].t.length - 1];
  // The story deck: only cards you own. In the story you always are Skylark.
  function myDeck() {
    DECKS['s:me'] = {n: 'Skylark', crew: bag.fav || 'k', ...StoryRules.deckOf(bag)};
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
    CHEF_h: [0.5, 0.3, 2.1]
  };
  const faceBg = id => {
    const [x, y, z] = FACE[id] || [0.5, 0.3, 1.6],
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
    LOCKI =
      '<svg class="bdg lk" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#fff4e4" stroke-width="2.600"/><rect x="4" y="10.500" width="16" height="11" rx="3" fill="#fff4e4"/></svg>',
    ticket = n => `<i class="tik"><b>${n}</b></i>`,
    // a big concert ticket. The number counts up
    bigTicket = `<div class="tkt"><small>Skylark, live in Seoul</small><b class="cnt">0</b><span>tickets</span></div>`,
    pile_ = `<span class="pile"><img src="art/m/back.webp" alt=""><img src="art/m/back.webp" alt=""><img src="art/m/back.webp" alt=""></span>`;
  const LESSONS_DONE = STORY.filter(s => s.lesson).length - 1, // the place of the last lesson
    atSchool = () => StoryRules.furthest(bag) < LESSONS_DONE;
  let stop_ = -1, // the stop in the panel
    newly = -1, // just beaten: its thread turns gold when the road opens
    placed = '',
    front = 0,
    roadY = [];
  function openStory(i) {
    if (!deckSeen && !atSchool() && !bag.fav && bag.pk) return firstDeck(); // the page was closed before the first deck
    screen('story');
    music('main');
    stop_ = i ?? (newly >= 0 || stop_ < 0 ? StoryRules.next(bag) : stop_);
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
      T = top + low + step * (STORY.length - 1),
      P = STORY.map((s, i) => [W / 2 + (i === STORY.length - 1 ? 0 : amp * sway[i % 8]), T - low - i * step]),
      now = StoryRules.next(bag);
    roadY = P.map(p => p[1]);
    const all = [[W * 0.5, T + 60], ...P],
      seg = (a, b) =>
        `M${all[a].map(v => v.toFixed(1)).join(' ')}` +
        all
          .slice(a, b)
          .map((p, k) => linkOf(all, a + k))
          .join(''),
      gold = seg(0, now + 1);
    box.innerHTML = `<div class="way" style="height:${T}px;--d:${d}px"><svg width="${W}" height="${T}" aria-hidden="true"><path class="w1" d="${gold}"/><path class="w2" d="${gold}"/>${now < STORY.length - 1 ? `<path class="w3" d="${seg(now + 1, STORY.length)}"/>` : ''}${newly >= 0 && newly < STORY.length - 1 && newly + 1 <= now ? `<path class="w4" pathLength="1" d="${seg(newly + 1, newly + 2)}"/>` : ''}</svg>${STORY.map(
      (c, i) => {
        const s = StoryRules.beaten(bag, i) ? 'done' : StoryRules.open(bag, i) ? 'open' : 'lock';
        return `<button class="spot ${s}" type="button" data-i="${i}" style="left:${P[i][0].toFixed(1)}px;top:${P[i][1]}px" aria-label="${esc(`Stop ${i + 1}: ${c.t}, against ${c.foe}. ${s === 'done' ? 'Beaten' : s === 'open' ? 'Open' : 'Locked'}`)}"><i class="fa" style="${faceBg(c.face)}"></i>${s === 'done' ? STARI : s === 'lock' ? LOCKI : StoryRules.isNew(bag, i) ? '<em class="bdg nw_">New</em>' : ''}</button>`;
      }
    ).join('')}</div>`;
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
      .forEach((b, i) => {
        b.classList.toggle('on', i === stop_);
        i === stop_ ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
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
  const restAt = i => Math.max(0, Math.min($('road').scrollHeight - $('road').clientHeight, roadY[i] - $('road').clientHeight * 0.62));
  // The place behind the road is that of the nearest stop, so it changes as you scroll up.
  let seeing = 0;
  function seePlace() {
    const up = $('road').scrollTop,
      far = i => Math.abs(restAt(i) - up) - (i === stop_ ? 1 : 0); // near the ends several stops share one position: the chosen one goes first
    let k = 0;
    roadY.forEach((v, i) => far(i) <= far(k) && (k = i));
    const [bg, x, own] = PLACE[STORY[k].id],
      wide = $('road').clientWidth > 620,
      corner = CORNER[STORY[k].id] && cornerOf(STORY[k].id, $('road').clientWidth, $('road').clientHeight),
      f = corner ? corner[0] : own && !wide ? `art/${own}.jpg` : `art/bg/${bg}.webp`,
      key = f + x;
    if (key === placed) return;
    const fresh = !placed,
      n = ++seeing,
      im = new Image();
    placed = key;
    im.src = f;
    im.decode()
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
      c = STORY[i],
      L = c.lesson && LESSONS[i],
      won = StoryRules.beaten(bag, i),
      can = StoryRules.open(bag, i),
      p = StoryRules.prize(i),
      weak = StoryRules.tired(bag, i);
    const pack = `<img src="art/pack/1.webp" alt="A pack">`,
      cards = p.cards.map(k => `<img src="art/s/${k}.webp" alt="${esc(CARDS[VER[k].id].n)}">`).join('');
    let pics, say;
    if (won && c.lesson) {
      pics = '';
      say = `Freed: ${c.free}`;
    } else if (won) {
      pics = ticket(StoryRules.pays(i)) + `<img src="art/m/back.webp" alt="">`;
      say = 'and a card from their deck';
    } else if (c.lesson) {
      pics = ticket(p.tickets) + (p.packs ? pack : '') + (i === LESSONS_DONE && !bag.fav ? pile_ : '');
      say = i === LESSONS_DONE && !bag.fav ? 'and your own deck' : 'for finishing';
    } else {
      pics = ticket(p.tickets) + (p.packs > 1 ? `<span class="many">${pack}<b>×${p.packs}</b></span>` : pack) + `<span class="cds">${cards}</span>`;
      say = 'for your first win';
    }
    const know = atSchool() && c.lesson && !won,
      learn = know || (atSchool() && !bag.fav); // nothing to do with a deck or packs yet
    $('panel').innerHTML = `<div class="pt_"><small class="plc">${c.place}</small><h1>${c.t}</h1><p>${
      !can ? `Beat ${STORY[i - 1].foe} first` : L ? `Lesson ${i + 1}: ${L.about.split(':')[0]}` : `Against ${c.foe}`
    }</p>${can && !won && weak ? '<p class="weak">They’re getting tired</p>' : ''}</div><div class="win_">${pics}<span>${say}</span></div><div class="acts${learn ? ' few' : ''}${know ? '' : ' solo'}">${
      learn
        ? know
          ? '<button class="btn" type="button" data-p="know">I know how to play</button>'
          : ''
        : `<button class="btn" type="button" data-p="deck">Deck</button><button class="btn" type="button" data-p="packs">Packs${bag.pk ? `<b>${bag.pk}</b>` : ''}</button>`
    }<button class="btn go" type="button" data-p="play"${can ? '' : ' disabled'}>${!can ? 'Locked' : won ? (c.lesson ? 'Play again' : 'Rematch') : 'Play'}</button></div>`;
    $('panel')
      .querySelectorAll('[data-p]')
      .forEach(
        b =>
          (b.onclick = () => {
            const v = b.dataset.p;
            play('tap');
            if (v === 'play') playStop(stop_);
            else if (v === 'deck') openDeck();
            else if (v === 'packs') openPacks(() => openStory());
            else knowIt();
          })
      );
  }
  // A thread of the Honmoon turns gold: the star lands on the rival you beat, the line runs on to the next one.
  function turnGold(i) {
    const at = k => $('road').querySelector(`.spot[data-i="${k}"]`),
      a = at(i),
      b = at(StoryRules.next(bag)),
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
      if ($('story').hidden || !b.isConnected) return;
      play('gift', 0.7);
      const r = rect(b);
      rings(r, col.gold, 2, 1.5);
      sparks(r, '#ffd25e', 18, 130);
      if (bag.pk)
        $('panel')
          .querySelector('[data-p=packs]')
          ?.animate([{scale: 1}, {scale: 1.14}, {scale: 1}], {duration: 360, iterations: 2});
    }, 1480);
  }
  async function playStop(i) {
    const c = STORY[i];
    if (!StoryRules.open(bag, i)) return play('no');
    // a rematch goes straight to the stage
    if (c.lesson || !StoryRules.beaten(bag, i)) await scene(c.pre, c, c.bg === 'n' ? 'mirrors' : 'story');
    toStage(i);
  }
  function toStage(i) {
    if (STORY[i].lesson) return teach(i);
    lvl = StoryRules.slips(bag, i) >= NUM.slips ? 'easy' : 'normal';
    begin(myDeck(), STORY[i].d, i);
  }
  // "I know how to play": all the lessons are done and pay what they would have paid.
  async function knowIt() {
    const v = await sheet(
      `<h2>Skip the lessons?</h2><p>You still get everything they pay: tickets, your own deck and a pack.</p><div class="opts">${opt('y', 'Yes, I know how to play', '', '', 'go')}${opt('', 'Not yet', '', '', 'sub')}</div>`
    );
    if (!v) return;
    const o = StoryRules.skipLessons(bag);
    keep();
    newly = LESSONS_DONE;
    await gains('Straight to the stage', '', o);
    await firstDeck();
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
            if (performance.now() - t0 < 400) return; // the second half of a double tap on the moment before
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
  function gains(head, text, o, more = '', btn = 'Continue') {
    const n = o.tickets + (o.cards || []).reduce((a, x) => a + x.tickets, 0),
      l = [...Array(o.packs || 0)]
        .map(() => `<img src="art/pack/1.webp" alt="A pack">`)
        .concat((o.cards || []).map(x => `<img class="cd" src="art/c/${x.key}.webp" alt="${esc(CARDS[x.id].n)}">`)),
      names_ = [...new Set((o.cards || []).map(x => x.id))].map(k => CARDS[k].n + ((o.cards || []).filter(x => x.id === k).length > 1 ? ' ×2' : ''));
    if (o.packs) names_.unshift(o.packs > 1 ? `${o.packs} packs` : 'A pack');
    return moment(
      `<h2>${head}</h2>${text ? `<p>${text}</p>` : ''}${bigTicket}${l.length ? `<div class="got">${l.join('')}</div><p class="gn">${names_.join(', ')}</p>` : ''}${more}<button class="btn go" type="button" data-g="1">${btn}</button>`,
      'gain',
      e => {
        play('gift');
        countUp(e, n);
        pop_(e.querySelector('.tkt'));
        e.querySelectorAll('.got img').forEach((x, i) => pop_(x, i + 4));
      }
    );
  }
  // After a story win: three cards from the rival's deck turn over, you keep one, and it goes into your deck if it helps.
  async function choice(n = 0) {
    if (bag.due) await threeCards(n);
    if (bag.ask) await putIn(bag.ask);
  }
  async function threeCards(n) {
    const l = bag.due.cards.slice(),
      c = STORY[StoryRules.AT[bag.due.stop]],
      few = l.length;
    const id = await moment(
      `<h2>${few > 1 ? 'Pick a card to keep' : 'A card for you'}</h2><p>${n ? `${TIX}<b class="cnt">+${n}</b> tickets, and a card from their deck` : `From the deck of ${esc(c.foe)}`}</p><div class="trio">${l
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
        if (n) {
          play('gift');
          countUp(o, n);
        }
        b.forEach((x, i) => {
          setTimeout(
            () => {
              if (!x.isConnected) return;
              x.querySelector('.turn').classList.add('up');
              play('r' + Math.min(3, RARITY[x.dataset.k] || 1), 0.7);
              if (few === 1) mark(x.dataset.k);
            },
            calm ? 0 : (n ? 700 : 350) + i * 260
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
  // After the lessons: your own deck, and the first pack picks your crew.
  let deckSeen = false;
  async function firstDeck() {
    deckSeen = true;
    if (bag.far) {
      // came in with the old story: they have a deck
      momentOff();
      return openStory(StoryRules.next(bag));
    }
    bag.deck ||= StoryRules.deckOf(bag);
    keep();
    await moment(
      `<h2>Your first deck</h2>${fan(['COUR_k', 'READ_k', 'CHIM_k', 'SORI_k', 'PIKE_k'])}<p>Sori, Hana, Bom, and whoever could still help. It isn’t much yet. Every rival you beat makes it better.</p><button class="btn go" type="button" data-g="1">${bag.fav ? 'To the road' : 'Open your first pack'}</button>`,
      'gain',
      o => {
        play('open', 0.6);
        o.querySelectorAll('.fan img').forEach((x, i) => pop_(x.parentNode, i));
      }
    );
    momentOff();
    if (bag.fav) return openStory(StoryRules.next(bag)); // a pack from Hold the Stage picked the crew already
    openPacks(() => openStory(), true);
  }
  const fan = l =>
    `<div class="fan" style="--n:${l.length}">${l.map((k, i) => `<span style="--i:${i - (l.length - 1) / 2}"><img src="art/c/${k}.webp" alt=""></span>`).join('')}</div>`;
  // The end of the story: every thread of the Honmoon lights up over Seoul, and everybody you freed is there.
  function theEnd() {
    const th = [];
    for (let i = 0; i < 9; i++) {
      const y = 60 + i * 46,
        b = 90 - i * 9;
      th.push(`M-20 ${y}Q200 ${y + b} 420 ${y}`, `M${-60 + i * 62} -20Q${90 + i * 28} 250 ${-20 + i * 55} 520`);
    }
    return moment(
      `<svg class="hon" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">${th.map((d, i) => `<path d="${d}" style="animation-delay:${i * 90}ms"/>`).join('')}</svg><h2>Every voice is home</h2><p>The Honmoon closes over Seoul, gold from edge to edge. Can you hear them singing?</p><div class="crowd">${STORY.slice(
        0,
        -1
      )
        .map(c => `<i style="${faceBg(c.face)}"></i>`)
        .join('')}<i class="us" style="${faceBg('TRIO_k')}"></i></div><button class="btn go" type="button" data-g="1">One more song</button>`,
      'end',
      o => {
        play('star_CHIM_k', 0.6);
        o.querySelectorAll('.crowd i').forEach((x, i) => pop_(x, i * 0.7 + 5));
        bitsFrom('paper', ['#ffd25e', '#ff9ecb', '#7de8d2', '#fff'], 110, {life: 5});
        setTimeout(() => play('cheer', 0.5), 1500);
      }
    );
  }
  // After a story match: the closing scene and the rewards, then back to the road, where the next stop waits. o is what StoryRules gave.
  async function chapterEnd(w, o, r) {
    const i = tale,
      c = STORY[i],
      L = taught && LESSONS[i],
      gone = () => r !== run;
    crowd(false);
    if (!w) return lostTo(i, o, r);
    if (o.first || L) await scene(c.post, c);
    if (gone()) return;
    if (o.end) await theEnd();
    if (gone()) return;
    if (o.first || L) {
      const book = L ? `<div class="learned"><h3>What you learned</h3><ul>${L.got.map(t => `<li>${t}</li>`).join('')}</ul></div>` : '';
      if (o.first)
        await gains(
          o.end ? 'Demon King Muyeol is yours' : 'Another thread turns gold',
          o.end ? 'His Lost Master card, and packs for the whole crew.' : `Freed: ${c.free}`,
          o,
          book
        );
      else await moment(`<h2>You still have it</h2>${book}<button class="btn go" type="button" data-g="1">Continue</button>`, 'gain');
      if (gone()) return;
    } else if (!o.pick.length) await gains('You win the rematch', 'You have every card they play.', o);
    await choice(o.first ? 0 : o.tickets);
    if (gone()) return;
    if (o.first) newly = i;
    menu();
    if (o.first && i === LESSONS_DONE) return firstDeck();
    momentOff();
    openStory(o.first ? StoryRules.next(bag) : i);
  }
  async function lostTo(i, o, r) {
    const c = STORY[i],
      worn = StoryRules.worn(bag, i),
      weak = StoryRules.tired(bag, i),
      other = STORY.reduce((m, s, k) => (!s.lesson && k !== i && StoryRules.beaten(bag, k) ? k : m), -1);
    const v = await moment(
      `<i class="who_" style="${faceBg(c.face)}"></i><h2>${esc(c.foe)} wins this one</h2>${o.tickets ? bigTicket : ''}<p>${weak ? '<b class="weak">They’re getting tired.</b> They’ll start with ' + (worn.hp ? worn.hp + ' HP and no shields' : 'only one shield') + ' until you win.' : o.tickets ? 'You keep the tickets. The voices are still out there.' : 'The voices are still out there.'}</p><button class="btn go" type="button" data-g="again">Try again</button><button class="btn" type="button" data-g="other">${other < 0 ? 'Back to the road' : 'Rematch someone else'}</button>`,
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
    openStory(other < 0 ? i : other);
  }
  $('gostory').onclick = () => {
    play('tap');
    stop_ = -1;
    openStory();
  };

  /* ---- your story deck ---- */
  const LEAD = {k: 'TRIO_k', n: 'LANCE_n', g: 'TITAN_g', f: 'CAPT_f', b: 'DREAM_b', h: 'CHEF_h'}, // the face of each crew
    more_ = (a, b) => {
      // the cards deck b has and deck a doesn't
      const l = [...a.list, ...a.rifts];
      return [...b.rifts, ...b.list].filter(i => {
        const k = l.indexOf(i);
        if (k >= 0) l.splice(k, 1);
        return k < 0;
      });
    };
  let undo = null;
  function openDeck() {
    undo = null;
    screen('mydeck');
    drawDeck();
  }
  function drawDeck(fresh) {
    const d = StoryRules.deckOf(bag),
      k = bag.fav,
      b = k && StoryRules.better(bag, k),
      can = b ? more_(d, b).length : 0,
      star = i => (CARDS[i].c === 'CE' ? 100 : 0) + (RARITY[i] || 1) * 10 + (CARDS[i].a || 0) / 100,
      show = [...new Set(fresh?.length ? fresh : [...d.rifts, ...d.list])].sort((x, y) => star(y) - star(x));
    $('mdb').innerHTML =
      `${fan([3, 1, 0, 2, 4].map(n => show[n]).filter(Boolean))}<div class="mdi"><h3>${fresh ? `${fresh.length} new ${fresh.length > 1 ? 'cards' : 'card'} in your deck` : k ? `Your ${CREW[k]} deck` : 'Three voices'}</h3><p>${d.list.length} cards and ${d.rifts.length} Rift ${d.rifts.length === 1 ? 'card' : 'cards'}</p></div><div class="six" role="radiogroup" aria-label="Which crew do you want to build?">${Object.keys(
        CREW
      )
        .map(
          c =>
            `<button type="button" role="radio" aria-checked="${c === k}" class="${c === k ? 'on' : ''}" data-c="${c}"><i style="${faceBg(LEAD[c])}"></i><span><b>${CREW[c]}</b><small>${StoryRules.progress(bag, c).cards} of 40</small></span></button>`
        )
        .join(
          ''
        )}</div><div class="mda"><button class="btn go" type="button" id="mdbest"${can ? '' : ' disabled'}>${!k ? 'Pick a crew to build' : can ? 'Make it better' : 'Best deck for now'}</button>${undo ? '<button class="btn" type="button" id="mdundo">Undo</button>' : ''}<button class="btn" type="button" id="mdown">Change it myself</button></div>`;
    $('mdb')
      .querySelectorAll('[data-c]')
      .forEach(
        e =>
          (e.onclick = () => {
            play('tap');
            bag.deck ||= d; // picking a crew changes nothing yet
            bag.fav = e.dataset.c;
            undo = null;
            keep();
            drawDeck();
          })
      );
    // every card you own from that crew's own deck, then your best other cards
    $('mdbest').onclick = () => {
      undo = d;
      bag.deck = b;
      keep();
      play('gift');
      drawDeck(more_(d, b));
      $('mdb')
        .querySelectorAll('.fan span')
        .forEach((e, i) => pop_(e.firstChild, i));
    };
    if ($('mdundo'))
      $('mdundo').onclick = () => {
        play('tap');
        bag.deck = undo;
        undo = null;
        keep();
        drawDeck();
      };
    $('mdown').onclick = () => {
      play('tap');
      openBuild('s:me');
    };
  }
  // Which of these cards make the story deck better: the deck with them in it, and how many got in.
  function fitIn(ids) {
    const was = StoryRules.deckOf(bag),
      b = {...bag, deck: was};
    for (const id of ids) {
      const d = StoryRules.swapIn(b, id);
      if (d) b.deck = {list: d.list, rifts: d.rifts};
    }
    return {deck: b.deck, n: more_(was, b.deck).length};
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
        {who: 'COUR_k', say: 'Three flags to hide behind. Every Striker goes again, so bring me in too. Finish it!', free: 1}
      ],
      last: [
        [['summon', 'COUR_k'], 'COUR_k', 'Bring me in too!'],
        [['battle'], 'PIKE_k', 'Go to battle.'],
        [['attack', 'PIKE_k', 'FLARE_f'], 'PIKE_k', 'Tap me, then a flag.'],
        [['attack', 'COUR_k', 'FLARE_f'], 'COUR_k', 'My turn! Tap me, then the last flag.'],
        [['attack', 'COUR_k', null], 'COUR_k', 'The way is clear. Tap me, then their HP!'],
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
        'Enchanters can give a teammate 40 ATK instead of attacking.'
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
          free: 1
        }
      ],
      last: [
        [['summon', 'SORI_k'], 'CHIM_k', 'Summon me first.'],
        [['battle'], 'CHIM_k', 'Go to battle.'],
        [['boost', 'SORI_k', 'PIKE_k'], 'CHIM_k', 'Tap me, then Hana. I’ll give her 40 ATK.'],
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
        [['boost', 'SORI_k', 'PIKE_k'], 'CHIM_k', 'Tap me, then Hana. I’ll give her 40 ATK.'],
        [['attack', 'PIKE_k', 'SPARK_f'], 'PIKE_k', 'Tap me, then the plushie.'],
        [['attack', 'PIKE_k', null], 'PIKE_k', 'Again! Tap me, then her HP.']
      ]
      // This rival is new in the story, so the lesson brings her scene along.
    }
  ];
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
      if (k === 'boost') return [cIn('[data-v="b"]'), 3];
      if (k === 'rift') return cIn('.stn') ? [cIn(`.stn [data-v="${b}"]`), 3] : [cIn(`.tl[data-v="${a}"]`), 2];
      if (k === 'pick') {
        const u = cAt(a) || cAt(a, 1);
        return [cIn(`[data-v="${a}"]`) || (u && cIn(`[data-v="${u.uid}"]`)), 1];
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
    if (k === 'battle') return [cBtn('Go to battle'), 1];
    if (k === 'end') return cBtn('Stop attacking') ? [cBtn('Stop attacking'), 1] : [cBtn('End turn'), LES.half ? 2 : 1];
    if (k === 'attack' || k === 'boost') {
      const x = cAt(a, 0, u => canAttack(G, u));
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
      cTick();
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
  function cTick() {
    const s = cStep(),
      quiet = !!G && !shut && !busy && !G.cur && $('ban').hidden && $('turn').hidden;
    if (LES && LES.run === run && quiet && G.win < 0) keepTurn(s);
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
    const can = (k, id) => ph !== 'battle' && actions(G, ph === 'main1').some(a => a.k === k && a.id === id),
      unit = id => ph === 'battle' && me().f.find(u => u.id === id && canAttack(G, u));
    return (
      LES.L.last.find(([[k, a, b]]) => {
        if (k === 'battle') return ph === 'main1' && me().f.some(u => canAttack(G, u));
        if (k === 'boost') {
          const x = unit(a);
          return x && canBoost(G, x) && unit(b);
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
    const L = LESSONS[i];
    tale = i;
    taught = true;
    lvl = 'easy';
    run++;
    pick = sel = null;
    log = [];
    note = '';
    G = newGame('combo', L.rival.d, L.cur, 4242);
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
    G.t = L.t;
    L.field.forEach((f, p) => f.forEach(id => (put(G, p, id, null, {}).arr = false)));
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
    rite: [e => e.k === 'rite' && !e.p, 'White cards are Rites. Play as many as you like.']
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
  async function tips(ev) {
    const seen = store.get('tips', {}),
      k = tipBox.hidden && G && G.win < 0 && Object.keys(TIPS).find(k => !seen[k] && ev.some(TIPS[k][0]));
    if (!k) return;
    seen[k] = 1;
    store.set('tips', seen);
    tipBox.querySelector('p').textContent = TIPS[k][1];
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
  /* ---- crews on the menu, and the deck builder ---- */
  const PRE = Object.keys(DECKS).filter(k => !k.startsWith('s:')), // the six crews. s: is the story's: its rivals, and the deck you take on the road
    SIZE = 40, // the smallest deck. Bigger ones are fine
    RIFTS = 6,
    full = d => !!d && listLen(d) >= SIZE,
    listLen = d => (d.list ? d.list.length : SIZE);
  let mineD = store.get('decks', []).filter(d => d && d.id && Array.isArray(d.list) && Array.isArray(d.rifts));
  const known = i => CARDS[i] && CARDS[i].c !== 'TK' && !SOON.has(i);
  function reg() {
    for (const k in DECKS) if (!PRE.includes(k) && !k.startsWith('s:')) delete DECKS[k];
    for (const d of mineD) {
      d.list = d.list.filter(i => known(i) && CARDS[i].c !== 'CE');
      d.rifts = d.rifts.filter(i => known(i) && CARDS[i].c === 'CE').slice(0, RIFTS);
      DECKS[d.id] = {n: d.n, list: d.list, rifts: d.rifts, own: true};
    }
    store.set('decks', mineD);
  }
  const pref = store.get('pref', {d: 'combo', o: 'any', l: 'easy'});
  function crews() {
    const ks = Object.keys(DECKS).filter(k => !k.startsWith('s:')),
      ok = ks.filter(k => full(DECKS[k]));
    if (!ok.includes(pref.d)) pref.d = 'combo';
    $('crews').innerHTML = ks
      .map(k => {
        const d = DECKS[k],
          i = PRE.indexOf(k),
          f = full(d);
        return `<div class="crew ${i < 0 ? 'CE' : ['RI', 'UM', 'GU', 'ST', 'EN', 'ST'][i]}${f ? '' : ' part'}"><label><input type="radio" name="crew" id="crew-${k}" value="${k}"${f ? '' : ' disabled'}${k === pref.d ? ' checked' : ''}>${pic(d.rifts[0] || d.list?.[0] || 'POSTER')}<span><b>${esc(d.n)}</b><small>${d.own ? (f ? 'Your own deck.' : `${d.list.length} of ${SIZE} cards. Finish it to play it.`) : d.plan}</small></span></label>${d.own ? `<button type="button" class="btn ed" data-ed="${k}">Edit</button>` : ''}</div>`;
      })
      .join('');
    $('crews')
      .querySelectorAll('[data-ed]')
      .forEach(b => (b.onclick = () => openBuild(b.dataset.ed)));
    rivals();
    $('lvl').value = pref.l;
  }
  // Who you can play against: every full deck, and the story rivals you have beaten
  function rivals() {
    const o = (k, n) => `<option value="${k}">${esc(n)}</option>`,
      met = STORY.filter((c, i) => !c.lesson && StoryRules.beaten(bag, i));
    $('opp').innerHTML =
      o('any', 'Surprise me') +
      Object.keys(DECKS)
        .filter(k => !k.startsWith('s:') && full(DECKS[k]))
        .map(k => o(k, DECKS[k].n))
        .join('') +
      (met.length ? `<optgroup label="From the story">${met.map(c => o(c.d, c.foe)).join('')}</optgroup>` : '');
    $('opp').value = pref.o;
    if ($('opp').selectedIndex < 0) $('opp').value = pref.o = 'any';
  }
  $('setup').onchange = e => {
    if (e.target.name === 'crew') pref.d = e.target.value;
    pref.o = $('opp').value;
    pref.l = $('lvl').value;
    store.set('pref', pref);
  };
  $('setup').onsubmit = e => {
    e.preventDefault();
    const d = pref.d,
      o = $('opp').value,
      ks = PRE.filter(k => k !== d);
    lvl = $('lvl').value;
    store.set('pref', pref);
    begin(d, o === 'any' ? ks[Math.floor(Math.random() * ks.length)] : o);
  };
  $('resume').onclick = () => {
    const s = carry(store.get('save', null));
    if (s?.v === SAVE) load(s);
  };
  $('newdeck').onclick = async () => {
    const v = await sheet(
      `<h2>Build a deck</h2><p>Pick at least 40 cards from any crew, up to 3 of each. Start from a copy of a crew, or from nothing.</p><div class="opts">${PRE.map(k => opt(k, `Start from ${DECKS[k].n}`, DECKS[k].plan, pic(DECKS[k].rifts[0]))).join('')}${opt('div', 'Start from Divine Girls', 'Skylark and Sleepover together, with all three divine cards ready to call.', pic('DIVS_k'))}${opt('new', 'Start from nothing')}${closeBtn}</div>`
    );
    if (!v) return;
    const id = 'u' + Date.now().toString(36),
      names = new Set(mineD.map(d => d.n));
    const base = v === 'div' ? 'Divine Girls' : 'My deck';
    let n = base,
      k = 2;
    while (names.has(n)) n = base + ' ' + k++;
    mineD.push({
      id,
      n,
      list: v === 'new' ? [] : v === 'div' ? DIVINE.list.slice() : listOf(v),
      rifts: v === 'new' ? [] : v === 'div' ? DIVINE.rifts.slice() : DECKS[v].rifts.slice()
    });
    reg();
    openBuild(id);
  };

  let bd = null,
    bf = 'all';
  const MAKES = /^(COUR|BROOD|NEED)_f$|^BROOD_h$|^MEAL$|^TORCH$|^SHOW$|^TOWEL$|^LINE$/,
    isBody = i => !['RI', 'CE'].includes(CARDS[i].c);
  const POOL = Object.keys(CARDS).filter(known),
    tagOf = i => (i.includes('_') ? i.slice(-1) : '');
  // What a deck is missing before it could ever pay for a Rift card.
  function lacks(id, l, R = bd?.rifts || []) {
    for (const k of new Set(CARDS[id].cost)) {
      const n = CARDS[id].cost.filter(x => x === k).length,
        w = k.slice(1);
      if (k[0] === '^') {
        if (!R.some(i => i !== id && !CARDS[i].weak && CARDS[i].t.includes(w))) return `another ${w} Rift card`;
      } else if (k[0] === '~') {
        if (l.filter(i => isBody(i) && CARDS[i].t.includes(w)).length < n)
          return n > 1 ? `${n} ${w} units` : `${/^[AEIOU]/.test(w) ? 'an' : 'a'} ${w} unit`;
      } else if (k[0] === '@') {
        if (l.filter(i => isBody(i) && CARDS[i].t.includes(CREW[k[1]])).length < n) return `${n} ${CREW[k[1]]} units`;
      } else if (k === 'TK') {
        if (!l.some(i => MAKES.test(i))) return 'cards that make tokens';
      } else if (MANY[k] && l.filter(i => CARDS[i].c === k).length < n) return n > 1 ? `${n} ${MANY[k]}` : ONE[k];
    }
    return '';
  }
  const CHIPS = [
    ['all', 'All'],
    ['in', 'In deck'],
    ['CE', 'Rift'],
    ['ST', 'Strikers'],
    ['GU', 'Guardians'],
    ['EN', 'Enchanters'],
    ['UM', 'Umbrals'],
    ['RI', 'Rites'],
    ...Object.keys(LINEUP).map(a => ['#' + a, a])
  ];
  function openBuild(id) {
    // the story deck takes only copies you own, and has no name to change
    bd = id === 's:me' ? {story: true, n: 'Your story deck', ...StoryRules.deckOf(bag)} : mineD.find(d => d.id === id);
    if (!bd) return;
    bf = bd.list.length ? 'in' : 'all';
    screen('build');
    $('dn').value = bd.n;
    $('dn').readOnly = !!bd.story;
    $('bdel').hidden = !!bd.story;
    drawBuild(true);
  }
  const countOf = i => (CARDS[i].c === 'CE' ? bd.rifts : bd.list).filter(x => x === i).length;
  function drawBuild(top) {
    const L = bd.list,
      n = L.length,
      ch = $('chips');
    $('bcount').innerHTML =
      `<b class="${n >= SIZE ? 'ok' : ''}">${n >= SIZE ? n + ' cards' : `${n} of ${SIZE} cards`}</b><span>${L.filter(i => isBody(i) && CARDS[i].c !== 'UM').length} units, ${L.filter(i => CARDS[i].c === 'UM').length} Umbrals, ${L.filter(i => CARDS[i].c === 'RI').length} Rites</span><b class="${bd.rifts.length ? 'ok' : ''}">${bd.rifts.length} of ${RIFTS} Rift</b>`;
    ch.innerHTML = CHIPS.map(
      ([k, t]) =>
        `<button class="chip${bf === k ? ' on' : ''}" aria-pressed="${bf === k}" data-c="${k}">${k.length === 2 && CARDS_C.has(k) ? cls(k) : ''}${t}</button>`
    ).join('');
    ch.querySelectorAll('button').forEach(
      b =>
        (b.onclick = () => {
          bf = b.dataset.c;
          play('tap');
          const x = ch.scrollLeft;
          drawBuild(true);
          ch.scrollLeft = x;
        })
    );
    const y = $('blist').scrollTop,
      most = i => (bd.story ? StoryRules.usable(bag, i) : 3),
      show = POOL.filter(i => !bd.story || most(i)).filter(
        i => bf === 'all' || (bf === 'in' ? countOf(i) : bf[0] === '#' ? CARDS[i].t.includes(bf.slice(1)) : CARDS[i].c === bf)
      );
    const row = i => {
      const c = CARDS[i],
        k = countOf(i),
        ce = c.c === 'CE',
        no = ce ? k || bd.rifts.length >= RIFTS : k >= most(i),
        m = ce ? lacks(i, L) : '';
      return `<div class="brow ${c.c}${k ? ' has' : ''}"><button class="bi" data-i="${i}">${small(i)}<span><b>${c.w}${c.v ? ` <em>${c.v}</em>` : ''}</b><small class="bk">${kindOf(c)}${c.r === 2 ? ' ★★' : ''}${c.a != null ? ` ${c.a}/${c.h}` : ''}</small>${c.t.length ? `<small class="ba">${c.t.join(' / ')}</small>` : ''}<small>${ce ? 'Costs ' + costOf(c.cost) + '. ' : ''}${c.x}${c.weak ? ` <b>Weak spot:</b> ${c.weak}` : ''}</small>${bd.story && !ce ? `<small class="own">You own ${StoryRules.copies(bag, i)}</small>` : ''}${m && k ? `<small class="bw">Your deck needs ${m} to summon this.</small>` : ''}</span></button><div class="stp"><button data-a="${i}" aria-label="Add ${c.n}"${no ? ' disabled' : ''}>+</button><output>${k}</output><button data-r="${i}" aria-label="Remove ${c.n}"${k ? '' : ' disabled'}>−</button></div></div>`;
    };
    $('blist').innerHTML =
      (bf[0] === '#' ? [bf.slice(1)] : [...Object.keys(LINEUP), ''])
        .map(t => {
          const ids = show.filter(i => bf[0] === '#' || (CARDS[i].t[0] || '') === t).sort((a, b) => (CARDS[b].c === 'CE') - (CARDS[a].c === 'CE'));
          return ids.length ? `<h3>${t || 'No archetype'}</h3>` + ids.map(row).join('') : '';
        })
        .join('') || '<p class="none">No cards here yet. Tap All to see everything.</p>';
    $('blist').scrollTop = top ? 0 : y;
    $('blist')
      .querySelectorAll('.bi')
      .forEach(b => (b.onclick = () => sheet(cardView(b.dataset.i) + rare(rarOf(b.dataset.i)) + closeBtn)));
    $('blist')
      .querySelectorAll('[data-a]')
      .forEach(
        b =>
          (b.onclick = () => {
            const i = b.dataset.a;
            (CARDS[i].c === 'CE' ? bd.rifts : bd.list).push(i);
            saveBuild();
          })
      );
    $('blist')
      .querySelectorAll('[data-r]')
      .forEach(
        b =>
          (b.onclick = () => {
            const i = b.dataset.r,
              l = CARDS[i].c === 'CE' ? bd.rifts : bd.list;
            l.splice(l.lastIndexOf(i), 1);
            saveBuild();
          })
      );
    $('bfill').disabled = n >= SIZE && (bd.story || bd.rifts.length >= RIFTS);
  }
  const CARDS_C = new Set(['ST', 'GU', 'EN', 'UM', 'RI', 'CE']);
  function saveBuild(top) {
    play('tap');
    if (bd.story) {
      bag.deck = {list: bd.list.slice(), rifts: bd.rifts.slice()};
      keep();
    } else reg();
    drawBuild(top);
  }
  // Finish the deck: named characters the Rift cards ask for first, then cards that match the crews already in it.
  function fillDeck() {
    const L = bd.list,
      cnt = i => L.filter(x => x === i).length,
      cls_ = c => L.filter(i => CARDS[i].c === c).length,
      add = i => {
        if (L.length < SIZE && cnt(i) < 3) L.push(i);
      };
    for (const r of bd.rifts)
      for (const k of CARDS[r].cost)
        if (k[0] === '~') {
          const o = POOL.filter(i => isBody(i) && CARDS[i].t.includes(k.slice(1))),
            i = o.find(i => cnt(i)) || o[Math.floor(Math.random() * o.length)];
          while (i && cnt(i) < 3 && L.length < SIZE) add(i);
        }
    const tags = {};
    for (const i of [...L, ...bd.rifts]) tags[tagOf(i)] = (tags[tagOf(i)] || 0) + 1;
    if (!Object.keys(tags).some(t => t)) tags['kngfbh'[Math.floor(Math.random() * 6)]] = 6;
    let guard = 0;
    while (L.length < SIZE && guard++ < 6000) {
      const i = POOL[Math.floor(Math.random() * POOL.length)],
        c = CARDS[i];
      if (c.c === 'CE' || cnt(i) >= 3) continue;
      if ((c.c === 'UM' && cls_('UM') >= 7) || (c.c === 'RI' && cls_('RI') >= 17) || (c.r === 2 && L.filter(x => CARDS[x].r === 2).length >= 4))
        continue;
      if (Math.random() < (c.c === 'RI' ? 0.5 : 0.04 + (1.6 * (tags[tagOf(i)] || 0)) / (L.length + bd.rifts.length + 1))) add(i);
    }
    const fit = POOL.filter(i => CARDS[i].c === 'CE' && !bd.rifts.includes(i) && !lacks(i, L)).sort(() => Math.random() - 0.5);
    while (bd.rifts.length < RIFTS && fit.length) bd.rifts.push(fit.pop());
  }
  $('bfill').onclick = () => {
    if (bd.story) Object.assign(bd, StoryRules.deckOf({...bag, deck: {list: bd.list, rifts: bd.rifts}}));
    else fillDeck();
    bf = 'in';
    saveBuild(true);
  };
  $('dn').oninput = () => {
    if (bd.story) return;
    bd.n = $('dn').value.trim().slice(0, 22) || 'My deck';
    reg();
  };
  $('bdone').onclick = async () => {
    play('tap');
    if (bd?.story) {
      if (bd.list.length < SIZE) {
        const v = await sheet(
          `<h2>${bd.list.length} of ${SIZE} cards</h2><p>A deck needs at least ${SIZE}. Your best other cards can fill it up.</p><div class="opts">${opt('y', 'Fill the rest for me', '', '', 'go')}${opt('', 'Keep building', '', '', 'sub')}</div>`
        );
        if (!v) return;
        $('bfill').onclick();
      }
      bd = null;
      return openDeck();
    }
    if (bd && full(DECKS[bd.id])) {
      pref.d = bd.id;
      store.set('pref', pref);
    }
    bd = null;
    crews();
    menu();
  };
  $('bdel').onclick = async () => {
    const v = await sheet(
      `<h2>Delete ${esc(bd.n)}?</h2><p>This can’t be undone.</p><div class="opts">${opt('y', 'Delete this deck')}${opt('', 'Keep it', '', '', 'go')}</div>`
    );
    if (v !== 'y') return;
    mineD = mineD.filter(d => d !== bd);
    bd = null;
    reg();
    crews();
    menu();
  };
  reg();
  myDeck();
  crews();
  badge();
  menu();
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => (G && G.cur === 0 && !busy ? {v: SAVE, G, ph, lvl, log, tale} : {}));
  hot?.ready?.(d => {
    if (d?.G && d.v === SAVE) load(d);
  });
  // The side game: Hold the Stage opens on top of the card game and hands back packs.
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
    const best = () => {
      const s = get('hold-the-stage', null);
      return s && s.best | 0;
    };
    function label() {
      const b = best();
      $('goside').querySelector('small').textContent = b ? `Best: wave ${b}. Beat Muyeol to earn packs` : 'Side game: stop the demons, earn packs';
    }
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
        frame.title = 'Hold the Stage';
        frame.allow = 'autoplay';
        if (window.STAGE_PAGE) frame.srcdoc = STAGE_PAGE;
        else frame.src = 'stage/index.html';
        box.append(frame);
      } else
        try {
          frame.contentWindow.LINK.wake();
        } catch {}
      was = bag.pk;
      box.hidden = false;
      music('');
      $('menu').inert = true;
      frame.focus();
      try {
        history.pushState({side: 1}, '');
      } catch {}
    }
    // stay: the show isn't over yet, so keep it waiting for the next visit
    function close(stay, back) {
      if (box.hidden) return;
      box.hidden = true;
      $('menu').inert = false;
      if (!back)
        try {
          if (history.state?.side) history.back();
        } catch {}
      if (stay)
        try {
          frame.contentWindow.LINK.sleep();
        } catch {}
      else if (frame) {
        frame.remove();
        frame = null;
      }
      collect();
      label();
      badge();
      music('main');
      $('goside').focus({preventScroll: true});
      if (bag.pk > was) {
        play('gift');
        $('gopacks').animate?.([{scale: 1}, {scale: 1.08}, {scale: 1}], {duration: 420, iterations: 2});
      }
    }
    addEventListener('popstate', () => {
      if (!box.hidden) {
        let stay = false;
        try {
          stay = frame.contentWindow.LINK.busy();
        } catch {}
        close(stay, true);
      }
    });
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
      close
    };
    $('goside').onclick = () => {
      play('tap');
      open();
    };
    collect();
    label();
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
      return bd;
    }
  };
}
