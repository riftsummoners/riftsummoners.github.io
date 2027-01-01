// The deck room: the deck builder, your story deck with its three set lists, and the collection. Only the screens.
// Search, filters, the deck check, filling up and codes are in decks.js, set lists and what you own in story.js. game.js opens it and lends it what it needs (kit).
/* global CARDS, CREW, TAG, DECKS, DIVINE, RARITY, listOf, StoryRules, DeckRules */
const deckRoom = kit => {
  const {
      $,
      sheet,
      play,
      opt,
      closeBtn,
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
      STORY,
      VERS,
      VER,
      RARE,
      CREWS,
      SIZE,
      RIFTS,
      calm
    } = kit,
    D = DeckRules,
    R = StoryRules,
    named = t => (window.fanName ? window.fanName(t) : t), // the names as they stand on the page. Search and deck names need them, everything else is swapped by names.js
    mine = t => esc(window.ownName ? window.ownName(t) : t), // a name the player typed, shown exactly like that
    icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`,
    I = {
      look: icon(
        'M10.500 3a7.500 7.500 0 1 1 0 15 7.500 7.500 0 0 1 0-15zm0 2.600a4.900 4.900 0 1 0 0 9.800 4.900 4.900 0 0 0 0-9.800zM16 17.800l1.800-1.800 4.200 4.200-1.800 1.800z'
      ),
      down: icon('M4.500 8.500l1.900-1.900 5.600 5.600 5.600-5.600 1.900 1.900-7.500 7.500z'),
      more: icon(
        'M5 9.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zm7 0a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zm7 0a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z'
      ),
      fave: icon(
        'M12 21C5.500 16 2 12.700 2 8.600 2 5.500 4.400 3.200 7.300 3.200c1.900 0 3.600 1 4.700 2.600 1.100-1.600 2.800-2.600 4.700-2.600C19.600 3.200 22 5.500 22 8.600c0 4.100-3.500 7.400-10 12.400z'
      ),
      wish: icon('M12 1.800l3.100 6.500 7.100.9-5.200 4.900 1.300 7.100L12 17.700l-6.300 3.500L7 14.100 1.800 9.200l7.100-.9z'),
      x: icon(
        'M5.600 3.700L12 10.100l6.400-6.400 1.900 1.900-6.400 6.400 6.400 6.400-1.900 1.900-6.400-6.400-6.400 6.400-1.900-1.900 6.400-6.400-6.400-6.400z'
      )
    },
    rarOf = id => RARITY[id] || 1,
    s_ = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`,
    inStory = () => !R.choosing(kit.bag()), // there is a story deck
    low = matchMedia('(min-width: 560px) and (max-height: 560px)'); // a phone held sideways. The same line stands in deckroom.css

  /* ---- the browser has no room left to save: say so where you are, until it works again ---- */
  let full_ = false;
  const FULL = 'This browser has no room to save. Your changes are gone when you close the page.';
  function saved(ok) {
    full_ = !ok;
    for (const q of ['#aln', '#mdb .dk-sets', '#sheet .dk-marks']) {
      const e = document.querySelector(q),
        p = e?.nextElementSibling;
      if (!e) continue;
      if (p?.className === 'dk-full') full_ || p.remove();
      else if (full_) e.insertAdjacentHTML('afterend', `<p class="dk-full" role="alert">${FULL}</p>`);
    }
    return ok;
  }
  const keep = () => saved(kit.keep()),
    saveDeck = d => saved(kit.saveDeck(d));

  /* ---- finding cards: one search field, and buttons that open a row of choices. The builder and the collection both use it ----
     st holds what is chosen: {q, by, and one entry for each part}. parts: [name in st, the word on the button, [value, text, icon][]]. The first value is "everything". */
  const hint = () => (low.matches ? 'Search' : 'Search name or text'); // a phone held sideways has room for one word
  low.addEventListener('change', () => document.querySelectorAll('.dk-find input').forEach(e => (e.placeholder = hint())));
  function finder(box, st, parts, redraw) {
    let open_ = '';
    box.innerHTML = `<div class="dk-bar_"><label class="dk-find">${I.look}<input type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Search names and card text" placeholder="${hint()}"><button type="button" class="dk-clear" aria-label="Clear the search and all filters" hidden>${I.x}</button></label><div class="dk-picks"></div></div><div class="dk-pop" hidden></div>`;
    const q = box.querySelector('input'),
      picks = box.querySelector('.dk-picks'),
      pop = box.querySelector('.dk-pop'),
      x_ = box.querySelector('.dk-clear'),
      basic = p => p[2][0][0];
    q.value = st.q;
    let wait_ = 0;
    q.oninput = () => {
      st.q = q.value;
      clearTimeout(wait_);
      wait_ = setTimeout(() => (buttons(), redraw(true)), 90);
    };
    q.onkeydown = e => {
      if (e.key === 'Enter') q.blur(); // the keyboard of a phone makes room
    };
    function buttons() {
      x_.hidden = !st.q && parts.every(p => st[p[0]] === basic(p));
      picks.innerHTML = parts
        .map(p => {
          const [k, t, l] = p,
            on = st[k] !== basic(p);
          return `<button type="button" class="chip dk-pick${on ? ' on' : ''}" data-f="${k}" aria-expanded="${open_ === k}">${on ? l.find(x => x[0] === st[k])[1] : t}${I.down}</button>`;
        })
        .join('');
      picks.querySelectorAll('button').forEach(
        b =>
          (b.onclick = () => {
            play('tap');
            open_ = open_ === b.dataset.f ? '' : b.dataset.f;
            buttons();
            choices();
          })
      );
    }
    function clear() {
      st.q = q.value = '';
      for (const p of parts) st[p[0]] = basic(p);
      open_ = '';
      buttons();
      choices();
      redraw(true);
    }
    function choices() {
      const p = parts.find(x => x[0] === open_);
      pop.hidden = !p;
      if (!p) return;
      pop.innerHTML = p[2]
        .map(
          ([v, t, i = '']) =>
            `<button type="button" class="chip${st[open_] === v ? ' on' : ''}" aria-pressed="${st[open_] === v}" data-c="${v || 'all'}">${i}${t}</button>`
        )
        .join('');
      pop.querySelectorAll('button').forEach(
        b =>
          (b.onclick = () => {
            const k = open_;
            play('tap');
            st[k] = b.dataset.c === 'all' ? '' : b.dataset.c;
            open_ = '';
            buttons();
            choices();
            redraw(true);
            picks.querySelector(`[data-f="${k}"]`)?.focus({preventScroll: true});
          })
      );
    }
    x_.onclick = () => (play('tap'), clear(), q.focus({preventScroll: true}), low.matches && q.blur()); // sideways the keyboard would cover everything
    box.onkeydown = e => {
      if (e.key !== 'Escape' || !open_) return;
      e.stopPropagation();
      open_ = '';
      buttons();
      choices();
    };
    buttons();
    return {clear, buttons};
  }
  const dot = k => (['ST', 'EN', 'GU', 'UM', 'RI', 'CE'].includes(k) ? kit.cls(k) : ''),
    CREW_ = ['crew', 'Crew', [['', 'Every crew'], ...D.GROUPS.map(g => [g, g === '-' ? 'No crew' : g])]],
    KIND_ = ['kind', 'Kind', [['', 'Every kind'], ...D.KINDS.map(([k, t]) => [k, t, dot(k)])]],
    RARE_ = ['rare', 'Rarity', [['', 'Every rarity'], ...[1, 2, 3, 4, 5, 6].map(r => [String(r), RARE[r], `<img src="art/m/r${r}.webp" alt="">`])]],
    SORT_ = ['by', 'Sort', [['', 'By crew'], ...D.SORTS.slice(1).map(([k, t]) => [k, k === 'new' ? 'Newest first' : `By ${t}`])]],
    // the cards that fit the search and the filters, in order. show(key) is the part each screen decides by itself. id: which card a picture belongs to
    pickOut = (keys, st, show, id = k => k, rarity = rarOf) => {
      const hit = {},
        l = keys.filter(k => {
          const i = id(k);
          return (
            show(k) && D.inGroup(i, st.crew) && D.ofKind(i, st.kind) && (!st.rare || rarity(k) === +st.rare) && (hit[k] = D.found(i, st.q, named))
          );
        }),
        got = D.sort(l, st.by || 'crew', kit.bag().got, rarity, id);
      return st.q.trim() && !st.by ? got.sort((a, b) => hit[b] - hit[a]) : got; // whoever has it in the name comes first
    },
    nothing = (t = 'No card fits all of that.') =>
      `<div class="dk-none"><p>${t}</p><button type="button" class="btn" data-clear>Show everything</button></div>`,
    // cards by crew, under headings. head(crew, keys) is the heading, first the crew that goes before the others
    byCrew = (l, id, head, body, first = '') => {
      const m = new Map();
      for (const k of l) {
        const g = CARDS[id(k)].t[0] || '';
        m.set(g, [...(m.get(g) || []), k]);
      }
      return [...m]
        .sort((a, b) => (first ? (b[0] === first) - (a[0] === first) : 0))
        .map(([g, ks]) => head(g || 'No crew', ks) + body(ks))
        .join('');
    };

  /* ---- marks: favourites and the wish list. One tap, everywhere ---- */
  function mark(k, key) {
    const bag = kit.bag();
    if (bag[k][key]) delete bag[k][key];
    else bag[k][key] = 1;
    play(bag[k][key] ? 'lock' : 'tap', 0.6);
    keep();
    return !!bag[k][key];
  }
  const enough = key => !R.wanted(kit.bag(), key),
    marks = (key, fave = true) => {
      const bag = kit.bag(),
        b = (k, t) => `<button type="button" class="dk-m ${k}" data-mark="${k}" aria-pressed="${!!bag[k][key]}">${I[k]}${t}</button>`;
      return `<div class="dk-marks">${fave || bag.fave[key] ? b('fave', 'Favourite') : ''}${enough(key) && !bag.wish[key] ? '' : b('wish', 'Wish list')}</div>`;
    },
    wireMarks = key =>
      $('sheet')
        .querySelectorAll('[data-mark]')
        .forEach(b => (b.onclick = () => b.setAttribute('aria-pressed', mark(b.dataset.mark, key))));

  /* ---- how many you have in this story, and how to get another one ---- */
  const have = i => `In this story: ${R.usable(kit.bag(), i)} of ${R.need(i)}`;
  function ways(key) {
    const bag = kit.bag(),
      id = VER[key]?.id || key,
      l = Object.keys(CREWS).filter(k => CARDS[id].t.includes(CREW[k])),
      open_ = l.filter(k => R.packs(bag, k)),
      foes = STORY.filter((s, i) => !s.lesson && key === id && R.beaten(bag, i) && [...s.list, ...s.rifts].includes(id)).map(s => s.foe),
      again = !foes.length && R.ENCORE.find((s, i) => s && R.open(bag, R.ENC + i) && key === id && [...s.list, ...s.rifts].includes(id)),
      names_ = (open_.length ? open_ : l).map(k => CREW[k]).join(' or ');
    return `${l.length ? `It comes in ${names_} packs. ${open_.length ? '' : kit.opensAt(l[0])}` : 'It comes in all packs.'}${foes.length ? ` Or win a rematch against ${esc(foes[0])} and pick it.` : again ? ` Or win the Encore against ${esc(again.foe)} and pick it.` : ''}`;
  }
  // one of the three cards the night store has for less tonight? Then it costs the same here
  const tonight = (bag, key) => inStory() && R.tonight(bag).cards.includes(key) && !R.tonight(bag).sold.includes(key);
  const get = key => {
    const bag = kit.bag(),
      less = tonight(bag, key),
      cost = less ? R.priceTonight(key) : R.cost(key);
    if (!R.wanted(bag, key) || !R.onSale(bag, key)) return '';
    return bag.echo >= cost
      ? opt('get', `Get ${kit.owned(key) ? 'one more' : 'it'} for ${tickets(cost)}`, `${less ? 'Only tonight. ' : ''}You have ${bag.echo}`)
      : `<p class="ownt">Or get it for ${tickets(cost)}${less ? ', only tonight' : ''}. You have ${bag.echo}.</p>`;
  };
  function buy(key) {
    if (!(tonight(kit.bag(), key) ? R.buyTonight(kit.bag(), key) : R.buyCard(kit.bag(), key))) return false;
    rows_.delete(VER[key].id); // how many you have stands on it
    keep();
    kit.cheer(VER[key].R);
    return true;
  }

  /* ==== the deck builder ==== */
  let bd = null, // the deck that is open: {id, n, list, rifts}, and for a set list of the story {story, set, hand}
    past = [], // what it was before each change
    st = null, // what is searched and filtered
    find = null,
    tab = 'cards', // upright phones show one side at a time
    rows_ = new Map(), // the cards on the list, made once each time the builder opens
    came = new Set(), // cards that were just put in by "Fill the rest"
    seti = 0; // the set list you are looking at
  const count = i => D.count(D.isR(i) ? bd.rifts : bd.list, i),
    most = i => (bd.story ? R.usable(kit.bag(), i) : D.most(i)),
    canAdd = i => count(i) < most(i) && (!D.isR(i) || bd.rifts.length < RIFTS),
    empty = () => !bd.list.length && !bd.rifts.length,
    // in the story only what you have can go in, so it may be full with fewer Rift cards
    isFull = () =>
      bd.list.length >= SIZE && (bd.rifts.length >= RIFTS || (!!bd.story && R.fill(kit.bag(), bd, kit.bag().fav).rifts.length === bd.rifts.length));
  const sign = d => JSON.stringify([d.n, d.list, d.rifts]);
  let seen = '', // the deck as it is on the screen
    run_ = ''; // the story it belongs to
  const story_ = bag => bag.hero + bag.run;
  /* Another window has saved. What is open here follows it, or the next tap would write the old list over the new one.
     gone: the deck was deleted there, or the story began anew. Then the builder closes */
  function outside() {
    if (!bd) return;
    const bag = kit.bag(),
      set = bd.story && (R.deckIn(bag, bd.set) || {list: [], rifts: []}),
      d = bd.story
        ? story_(bag) === run_ && {...bd, n: R.setName(bag, bd.set), hand: bag.sets[bd.set].hand, list: set.list.slice(), rifts: set.rifts.slice()}
        : kit.decks().find(d => d.id === bd.id);
    if (!d) {
      const story = bd.story;
      kit.shut();
      bd = null;
      kit.pill(story ? 'The story began anew in another window.' : 'This deck was deleted in another window.');
      if (story) return ((seti = bag.at), openDeck());
      kit.crews();
      return kit.way.build();
    }
    bd = d;
    if (sign(bd) === seen) return;
    past = [];
    came.clear();
    $('dn').value = bd.n;
    drawBuild();
    kit.pill('This deck was changed in another window.');
  }
  function openBuild(id, back = kit.menu) {
    kit.way.build = back;
    run_ = story_(kit.bag());
    if (id === 's:me') {
      const bag = kit.bag(),
        d = R.deckIn(bag, seti) || {list: [], rifts: []};
      bd = {story: true, set: seti, n: R.setName(bag, seti), hand: bag.sets[seti].hand, list: d.list.slice(), rifts: d.rifts.slice()};
    } else bd = kit.decks().find(d => d.id === id);
    if (!bd) return;
    past = [];
    came = new Set();
    rows_ = new Map();
    if (bd.story) fresh_ = {...fresh_, ...kit.bag().news};
    st = {q: '', crew: '', kind: '', show: bd.story ? 'story' : '', by: ''};
    tab = empty() ? 'cards' : 'deck';
    kit.screen('build');
    $('dn').value = bd.n;
    $('build').classList.toggle('dk-story', !!bd.story);
    // in the story only its own cards are on the list, unless you ask for all of them
    const show = bd.story
      ? [
          ['story', 'In my story'],
          ['all_', 'All cards'],
          ['in', 'In this deck'],
          ['fits', 'Fits this deck'],
          ['fave', 'Favourites'],
          ['wish', 'Wish list'],
          ['new', 'New']
        ]
      : [
          ['', 'All cards'],
          ['in', 'In this deck'],
          ['fits', 'Fits this deck'],
          ['fave', 'Favourites'],
          ['wish', 'Wish list']
        ];
    find = finder($('chips'), st, [CREW_, KIND_, ['show', 'Show', show], SORT_], drawList);
    drawBuild(true);
  }
  function drawBuild(top) {
    drawState();
    drawDeck_();
    drawList(top);
  }
  // Everything that counts: the line at the top, the tabs and the buttons at the bottom
  function drawState() {
    if (!bd) return;
    seen = sign(bd);
    const c = D.check(bd),
      n = bd.list.length,
      first = full_ ? {bad: true, t: 'No room to save in this browser. Tap here.'} : c.say[0];
    $('bcount').innerHTML =
      `<span class="dk-nums"><b class="${c.ok ? 'ok' : ''}">${n < SIZE ? `${n} of ${SIZE} cards` : `${n} cards`}</b><b class="${bd.rifts.length ? 'ok' : ''}">${bd.rifts.length} of ${RIFTS} Rift cards</b></span><i class="dk-line"><u style="width:${Math.min(100, (n / SIZE) * 100)}%"></u></i><span class="dk-say ${first ? (first.bad ? 'bad' : 'hm') : 'ok'}">${first ? first.t : 'Ready to play.'}${c.say.length > 1 ? ` <em>${c.say.length - 1} more</em>` : ''}</span>${I.down}`;
    $('btabs').innerHTML = [
      ['cards', 'Cards'],
      ['deck', `This deck <b>${n + bd.rifts.length}</b>`]
    ]
      .map(([k, t]) => `<button type="button" role="tab" data-t="${k}" aria-selected="${tab === k}">${t}</button>`)
      .join('');
    $('btabs')
      .querySelectorAll('button')
      .forEach(b => (b.onclick = () => (play('tap'), toTab(b.dataset.t))));
    $('build').dataset.tab = tab;
    $('bundo').disabled = !past.length;
    $('bundo').setAttribute('aria-label', past.length ? `Undo: ${past.at(-1).t}` : 'Undo');
    $('bhand').disabled = n < 5;
    $('bfill').disabled = isFull();
  }
  function toTab(t) {
    tab = t;
    drawState();
  }
  // The whole deck at a glance: small cards, one group for each kind. A tap opens one
  const PARTS = [
    ['Strikers', i => CARDS[i].c === 'ST'],
    ['Enchanters', i => CARDS[i].c === 'EN'],
    ['Guardians', i => CARDS[i].c === 'GU'],
    ['Umbrals', i => CARDS[i].c === 'UM'],
    ['Rites', i => CARDS[i].c === 'RI']
  ];
  function drawDeck_() {
    const y = $('bdeck').scrollTop,
      group = (t, l, n) =>
        l.length
          ? `<h3>${t} <b>${n}</b></h3><div class="dk-grid">${D.sort([...new Set(l)])
              .map(i => {
                const no = D.isR(i) && D.lacks(i, bd.list, bd.rifts);
                return `<button type="button" class="dk-t${came.has(i) ? ' came' : ''}${no ? ' no' : ''}" data-i="${i}" aria-label="${esc(CARDS[i].n)}, ${D.count(l, i)}${no ? ', can’t be summoned with this deck' : ''}"><img src="art/s/${i}.webp" alt="" loading="lazy" draggable="false">${D.count(l, i) > 1 ? `<b>×${D.count(l, i)}</b>` : ''}</button>`;
              })
              .join('')}</div>`
          : '';
    $('bdeck').innerHTML = empty()
      ? `<div class="dk-none"><p>Nothing in here yet. Tap + on a card, or let us fill the deck for you.</p><button type="button" class="btn" data-go>Show me the cards</button></div>`
      : group('Rift cards', bd.rifts, `${bd.rifts.length} of ${RIFTS}`) +
        PARTS.map(([t, f]) => {
          const l = bd.list.filter(f);
          return group(t, l, l.length);
        }).join('');
    $('bdeck').scrollTop = y;
    const go = $('bdeck').querySelector('[data-go]');
    if (go) go.onclick = () => (play('tap'), toTab('cards'));
    $('bdeck')
      .querySelectorAll('[data-i]')
      .forEach(b => (b.onclick = () => (play('tap'), openCard(b.dataset.i))));
  }
  function shows() {
    const bag = kit.bag(),
      two =
        st.show === 'fits'
          ? D.crewsIn(bd)
              .slice(0, 2)
              .map(x => CREW[TAG[x[0]]])
          : [];
    return {
      '': () => true,
      'all_': () => true,
      'story': i => R.usable(bag, i),
      'in': count,
      'fave': i => bag.fave[i],
      'wish': i => bag.wish[i],
      'new': i => fresh_[i],
      // the crews in this deck and the cards that need no crew. In the story only the ones you have
      'fits': i =>
        (!bd.story || R.usable(bag, i)) && (!CARDS[i].t.some(t => Object.values(CREW).includes(t)) || CARDS[i].t.some(t => two.includes(t)))
    }[st.show];
  }
  const row = i => {
    const c = CARDS[i],
      out = bd.story && !most(i);
    return `<div class="brow ${c.c}${out ? ' out' : ''}" data-row="${i}"><button class="bi" type="button" data-i="${i}"><img class="sc" src="art/s/${i}.webp" alt="" loading="lazy" draggable="false"><span><b>${c.w}${c.v ? ` <em>${c.v}</em>` : ''}${fresh_[i] ? ' <i class="dk-new">New</i>' : ''}</b><small class="bk">${kindOf(c)}${c.r === 2 ? ' ★★' : ''}${c.a != null ? ` ${c.a}/${c.h}` : ''}</small>${c.t.length ? `<small class="ba">${c.t.join(' / ')}</small>` : ''}<small>${D.isR(i) ? 'Costs ' + costOf(c.cost) + '. ' : ''}${c.x}${c.weak ? ` <b>Weak spot:</b> ${c.weak}` : ''}</small>${bd.story ? `<small class="own">${out ? 'Not in this story yet' : have(i)}</small>` : ''}<small class="bw" hidden></small></span></button><div class="stp"><button type="button" data-a="${i}" aria-label="Add ${esc(c.n)}">+</button><output></output><button type="button" data-r="${i}" aria-label="Remove ${esc(c.n)}">−</button></div></div>`;
  };
  function rowOf(i) {
    let e = rows_.get(i);
    if (!e) {
      const t = document.createElement('template');
      t.innerHTML = row(i);
      rows_.set(i, (e = t.content.firstChild));
    }
    return e;
  }
  function drawList(top) {
    const l = pickOut(D.ALL, st, shows()),
      box = low.matches ? $('bpool') : $('blist'), // sideways the search scrolls away with the cards
      y = box.scrollTop,
      heads = !st.by && !st.q.trim() && !st.crew,
      place = i => `<i data-at="${i}"></i>`;
    $('blist').innerHTML =
      `<p class="dk-n" role="status">${s_(l.length, 'card')}</p>` +
      (l.length
        ? heads
          ? byCrew(
              l,
              i => i,
              g => `<h3>${g}</h3>`,
              ks => ks.map(place).join(''),
              bd.story ? CREW[kit.bag().fav] : ''
            )
          : l.map(place).join('')
        : nothing(
            st.show === 'fave'
              ? 'No favourites here yet. Open a card and tap the heart.'
              : st.show === 'wish'
                ? 'Nothing on your wish list here. Open a card and tap the star.'
                : st.show === 'fits' && !D.crewsIn(bd).length
                  ? 'Put a few cards of a crew in first.'
                  : undefined
          ));
    for (const e of $('blist').querySelectorAll('[data-at]')) e.replaceWith(rowOf(e.dataset.at));
    box.scrollTop = top ? 0 : y;
    const all = $('blist').querySelector('[data-clear]');
    if (all) all.onclick = () => (play('tap'), find.clear());
    sync();
  }
  // The numbers and the + and − of the cards on the list. The list itself stands still, so nothing jumps under your finger
  function sync() {
    for (const e of $('blist').querySelectorAll('[data-row]')) {
      const i = e.dataset.row,
        k = count(i),
        m = D.isR(i) && k ? D.lacks(i, bd.list, bd.rifts) : '',
        w = e.querySelector('.bw');
      e.classList.toggle('has', k > 0);
      e.querySelector('output').textContent = `${k}/${most(i) || D.most(i)}`;
      e.querySelector('[data-a]').disabled = !canAdd(i);
      e.querySelector('[data-r]').disabled = !k;
      w.hidden = !m;
      w.textContent = m ? `This deck needs ${m} to summon it.` : '';
    }
  }
  $('blist').onclick = e => {
    const b = e.target.closest('button');
    if (!b || !bd) return;
    const {a, r, i} = b.dataset;
    if (i) return (play('tap'), openCard(i));
    if (a || r) step(a || r, a ? 1 : -1);
  };
  // Changes the deck: remembers how it was, saves, and shows it. t: what happened, for the Undo button
  // wished: cards that went on the wish list with it
  function change(t, d, wished = []) {
    past.push({t, list: bd.list.slice(), rifts: bd.rifts.slice(), hand: bd.hand, wished});
    if (past.length > 60) past.shift();
    put(d, 1);
  }
  function put(d, hand) {
    bd.list = d.list.slice();
    bd.rifts = d.rifts.slice();
    if (bd.story) {
      bd.hand = hand;
      R.putDeck(kit.bag(), bd.set, bd, hand);
      keep();
    } else saveDeck(bd);
  }
  function step(i, n) {
    const k = D.isR(i) ? 'rifts' : 'list',
      d = {list: bd.list.slice(), rifts: bd.rifts.slice()};
    if (n > 0 ? !canAdd(i) : !count(i)) return play('no');
    if (n > 0) d[k].push(i);
    else d[k].splice(d[k].lastIndexOf(i), 1);
    came.clear();
    change(`${n > 0 ? 'put in' : 'took out'} ${CARDS[i].n}`, d);
    play('tap');
    drawState();
    drawDeck_();
    sync();
    const o = $('blist').querySelector(`[data-row="${i}"] output`);
    if (o && !calm) o.animate([{transform: 'scale(1.5)'}, {transform: 'none'}], {duration: 180, easing: 'ease-out'});
  }
  $('bundo').onclick = () => {
    const p = past.pop();
    if (!p) return;
    play('tap');
    came.clear();
    for (const i of p.wished) delete kit.bag().wish[i];
    put(p, p.hand);
    drawBuild();
  };
  $('bcount').onclick = () => (play('tap'), checkUp());

  /* one card: its picture, how many are in the deck, and in the story how to get more */
  async function openCard(i) {
    for (;;) {
      const bag = kit.bag(),
        own = bd.story,
        r = await sheet(
          `${cardView(i, null, true)}${rare(rarOf(i))}<div class="dk-step"><button type="button" class="btn" data-s="-1" aria-label="Take one out">−</button><p role="status"></p><button type="button" class="btn" data-s="1" aria-label="Put one in">+</button></div>${own ? `<p class="ownt"><b>${R.usable(bag, i) ? have(i) : 'Not in this story yet'}.</b> ${R.usable(bag, i) < R.need(i) ? ways(i) : ''}</p>` : ''}${marks(i)}<div class="opts">${own ? get(i) : ''}${closeBtn}</div>`,
          () => {
            const e = $('sheet').querySelector('.dk-step'),
              say = () => {
                const m = D.isR(i) && count(i) ? D.lacks(i, bd.list, bd.rifts) : '';
                e.querySelector('p').innerHTML =
                  `<b>${count(i)} of ${most(i) || D.most(i)}</b> in this deck${m ? `<small>It needs ${m}.</small>` : !canAdd(i) && !count(i) && D.isR(i) && bd.rifts.length >= RIFTS ? `<small>You already have ${RIFTS} Rift cards.</small>` : ''}`;
                e.querySelector('[data-s="1"]').disabled = !canAdd(i);
                e.querySelector('[data-s="-1"]').disabled = !count(i);
              };
            e.querySelectorAll('button').forEach(b => (b.onclick = () => (step(i, +b.dataset.s), say())));
            say();
            wireMarks(i);
          }
        );
      if (r !== 'get' || !buy(i)) return;
      drawBuild();
    }
  }

  /* the deck check */
  async function checkUp(d = bd, builder = true) {
    const c = D.check(d),
      bar = (t, n, k = '') =>
        `<div class="dk-b ${k}"><span>${t}</span><i><u style="width:${(n / Math.max(1, Math.max(...Object.values(c.kinds)))) * 100}%"></u></i><b>${n}</b></div>`,
      r = await sheet(
        `<h2>Deck check</h2>${full_ && builder ? `<ul class="dk-tips"><li class="bad">${FULL} Copy your deck as a code to keep it.</li></ul>` : ''}${c.say.length ? `<ul class="dk-tips">${c.say.map(x => `<li class="${x.bad ? 'bad' : ''}">${x.t}</li>`).join('')}</ul>` : '<p class="dk-fine">This deck is ready to play.</p>'}${
          c.dead.length ? `<ul class="dk-dead">${c.dead.map(([i, m]) => `<li><b>${CARDS[i].n}</b> needs ${m}.</li>`).join('')}</ul>` : ''
        }<div class="dk-bars">${bar('Strikers', c.kinds.ST, 'ST')}${bar('Enchanters', c.kinds.EN, 'EN')}${bar('Guardians', c.kinds.GU, 'GU')}${bar('Umbrals', c.kinds.UM, 'UM')}${bar('Rites', c.kinds.RI, 'RI')}</div><p class="dk-facts"><span><b>${c.ranks[0]}</b> Rank 1</span><span><b>${c.ranks[1]}</b> Rank 2</span><span><b>${d.rifts.length} of ${RIFTS}</b> Rift cards</span></p>${
          c.size >= 5
            ? `<p>${Math.round(c.start * 100)} of 100 first hands have a unit you can summon right away. Our tested decks have 80 to 95.</p>`
            : ''
        }<div class="opts">${full_ && builder ? opt('code', 'Copy it as a code') : ''}${builder && c.dead.length ? opt('out', `Take out the ${s_(c.dead.length, 'Rift card')} that can’t be summoned`) : ''}${closeBtn}</div>`
      );
    if (r === 'code') return share(bd);
    if (r !== 'out') return;
    // taking one out can leave another one without its Rift card, so again until all that is left can be summoned
    let l = d.rifts;
    for (let n = 0; n < RIFTS; n++) l = l.filter(i => !D.lacks(i, d.list, l));
    change('took out Rift cards', {list: d.list, rifts: l});
    drawBuild();
  }

  /* a test hand */
  async function testHand(d = bd) {
    let h = D.deal(d.list);
    for (;;) {
      const u = h.hand.filter(D.starter).length,
        r = await sheet(
          `<h2>Test hand</h2><p>${h.turn > 1 ? `Turn ${h.turn}. ` : 'Your first five cards. '}${u ? `${s_(u, 'unit')} you can summon.` : 'No unit you can summon.'} ${s_(h.deck.length, 'card')} left in the deck.</p><div class="tiles dk-hand">${h.hand
            .map(
              (i, n) =>
                `<button type="button" class="tl" data-h="${n}" aria-label="${esc(says(i))}"><img class="sc" src="art/s/${i}.webp" alt="" draggable="false"><b>${CARDS[i].w}</b>${h.turn > 1 && n >= h.hand.length - h.fresh.length ? '<small class="dk-new">New</small>' : ''}</button>`
            )
            .join(
              ''
            )}</div><div class="foot"><p class="ftx">Tap a card to read it.</p><div><button type="button" class="opt go" data-v="draw"${h.deck.length ? '' : ' disabled'}>Draw ${DRAWS}</button><button type="button" class="opt" data-v="again">New hand</button><button type="button" class="opt sub" data-v="">Close</button></div></div>`,
          () => {
            const l = [...$('sheet').querySelectorAll('[data-h]')];
            l.forEach(
              (b, n) =>
                (b.onclick = () => {
                  const c = CARDS[h.hand[n]];
                  play('tap');
                  l.forEach(x => x.classList.toggle('on', x === b));
                  $('sheet').querySelector('.ftx').innerHTML = `<b>${c.w}</b> ${c.x}`;
                })
            );
            if (!calm)
              l.slice(h.turn > 1 ? -h.fresh.length : 0).forEach((b, n) =>
                b.animate(
                  [
                    {opacity: 0, transform: 'translateY(16px)'},
                    {opacity: 1, transform: 'none'}
                  ],
                  {duration: 220, delay: n * 50, fill: 'backwards', easing: 'ease-out'}
                )
              );
          }
        );
      if (r === 'draw' && h.deck.length) D.drawTwo(h);
      else if (r === 'again') h = D.deal(d.list);
      else return;
    }
  }
  $('bhand').onclick = () => (play('tap'), testHand());

  /* "Fill the rest": which crews? One or two. Gives back their decks, or null */
  function whichCrews(head, text, go, on = []) {
    return new Promise(res => {
      const l = on.slice();
      sheet(
        `<h2>${head}</h2><p>${text}</p><div class="dk-crews" role="group" aria-label="Crews">${kit.PRE.map(
          k => `<button type="button" data-k="${k}"><i style="${faceBg(kit.LEAD[TAG[k]])}"></i><b>${DECKS[k].n}</b></button>`
        ).join('')}</div><div class="opts"><button class="opt go dk-mid" data-v="y"></button>${closeBtn}</div>`,
        () => {
          const say = () => {
            for (const b of $('sheet').querySelectorAll('[data-k]')) b.setAttribute('aria-pressed', l.includes(b.dataset.k));
            const y = $('sheet').querySelector('[data-v=y]');
            y.disabled = !l.length;
            y.textContent = l.length ? go : 'Pick one or two crews';
          };
          for (const b of $('sheet').querySelectorAll('[data-k]'))
            b.onclick = () => {
              const k = b.dataset.k;
              play('tap');
              if (l.includes(k)) l.splice(l.indexOf(k), 1);
              else {
                if (l.length === 2) l.shift();
                l.push(k);
              }
              say();
            };
          say();
        }
      ).then(v => res(v === 'y' && l.length ? l : null));
    });
  }
  async function fillUp() {
    const left = SIZE - bd.list.length;
    let d;
    if (bd.story) d = R.fill(kit.bag(), bd, kit.bag().fav);
    else {
      const on = D.follow(bd),
        l = await whichCrews(
          'Fill the rest',
          `${left > 0 ? `${s_(left, 'card')} to go.` : 'Only Rift cards are missing.'} Whose tested deck should we follow? With two crews the first one leads, and the second sends a few guests. Every card you picked stays.`,
          'Fill it up',
          on
        );
      if (!l) return false;
      d = D.fill(bd, l);
    }
    const was = [...bd.list, ...bd.rifts];
    came = new Set([...d.list, ...d.rifts].filter(i => D.count(was, i) < D.count([...d.list, ...d.rifts], i)));
    if (d.list.length === bd.list.length && d.rifts.length === bd.rifts.length) {
      await sheet(`<h2>Nothing to add</h2><p>You have no other cards in this story that fit. New ones come from wins and packs.</p>${closeBtn}`);
      return false;
    }
    change('filled the rest', d);
    play('gift');
    tab = 'deck';
    drawBuild(true);
    $('bdeck').scrollTop = 0;
    return true;
  }
  $('bfill').onclick = () => (play('tap'), fillUp());

  /* the name */
  $('dn').oninput = () => {
    const t = $('dn').value.trim().slice(0, 22);
    if (bd.story) {
      kit.bag().sets[bd.set].n = t;
      bd.n = R.setName(kit.bag(), bd.set);
      keep();
    } else {
      bd.n = t || 'My deck';
      saveDeck(bd);
    }
    if (full_) drawState();
  };
  $('dn').onkeydown = e => {
    if (e.key === 'Enter') $('dn').blur();
  };
  const freeName = base => {
    const names = new Set(kit.decks().map(d => d.n)),
      cut = base.slice(0, 19).trim();
    let n = base.slice(0, 22),
      k = 2;
    while (names.has(n)) n = cut + ' ' + k++;
    return n;
  };
  // A new deck of your own. n: its name as it stands on the page. Gives back its id
  function make(n, d) {
    const id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    saveDeck({id, n: freeName(n), list: d.list.slice(), rifts: d.rifts.slice()});
    return id;
  }

  /* everything else you can do with a deck */
  const row_ = (v, t, s) => opt(v, t, s);
  $('bmore').onclick = async () => {
    play('tap');
    const v = await sheet(
      `<h2>${mine(bd.n)}</h2><div class="opts h-rows">${row_('name', 'Rename')}${
        bd.story
          ? row_('set', 'Copy to another set list') + row_('copy', 'Copy for free matches', 'A deck of your own, outside the story')
          : row_('copy', 'Copy this deck')
      }${empty() ? '' : row_('share', 'Share as a code', 'Send it to a friend')}${row_('code', 'Paste a code', bd.story ? 'Puts in what you have of that deck' : 'Another deck takes the place of this one')}${
        empty() ? '' : row_('clear', 'Take everything out', 'You can undo it')
      }${bd.story ? '' : row_('del', 'Delete this deck')}</div>${closeBtn}`
    );
    if (v === 'name') {
      $('dn').focus();
      $('dn').select();
    } else if (v === 'set') await copySet(bd.set, bd);
    else if (v === 'copy') await copyDeck();
    else if (v === 'share') await share(bd);
    else if (v === 'code') await pasteHere();
    else if (v === 'clear') {
      came.clear();
      change('took everything out', {list: [], rifts: []});
      drawBuild(true);
    } else if (v === 'del') await remove();
  };
  async function copyDeck() {
    const id = make(bd.story ? 'My story deck' : bd.n, bd);
    const n = kit.decks().find(d => d.id === id).n;
    if (
      (await sheet(
        `<h2>Copied</h2><p>Your new deck is called “${mine(n)}”. This one stays as it is.</p><div class="opts">${opt('y', 'Open the copy', '', '', 'go')}${opt('', 'Stay here', '', '', 'sub')}</div>`
      )) !== 'y'
    )
      return;
    kit.crews();
    openBuild(id, bd.story ? () => openDeck() : kit.way.build);
  }
  async function remove() {
    const v = await sheet(
      `<h2>Delete ${mine(bd.n)}?</h2><p>This can’t be undone.</p><div class="opts">${opt('y', 'Delete this deck')}${opt('', 'Keep it', '', '', 'go')}</div>`
    );
    if (v !== 'y') return;
    kit.dropDeck(bd.id);
    bd = null;
    kit.crews();
    kit.way.build();
  }

  /* codes */
  async function share(d) {
    const code = D.toCode(d);
    await sheet(
      `<h2>Your deck as a code</h2><p>Send this to a friend. In Rift Summoners they tap Decks, Build a deck, Paste a code.</p><textarea class="dk-code" readonly rows="4" aria-label="Deck code"></textarea><div class="opts"><button class="opt go dk-mid" type="button" data-copy>Copy the code</button>${navigator.share ? '<button class="opt dk-mid" type="button" data-send>Send it</button>' : ''}${closeBtn}</div>`,
      () => {
        const box = $('sheet').querySelector('.dk-code'),
          b = $('sheet').querySelector('[data-copy]');
        box.value = code;
        box.onclick = () => box.select();
        b.onclick = async () => {
          let ok = false;
          try {
            await navigator.clipboard.writeText(code);
            ok = true;
          } catch {
            box.select();
            try {
              ok = document.execCommand('copy'); // a game opened from a file may not use the clipboard directly
            } catch {}
          }
          play(ok ? 'lock' : 'no');
          b.textContent = ok ? 'Copied' : 'Hold a finger on the code to copy it';
        };
        const s = $('sheet').querySelector('[data-send]');
        if (s) s.onclick = () => navigator.share({text: code}).catch(() => {});
      }
    );
  }
  // Asks for a code and shows what is in it. Gives back the deck, or null
  async function askCode(use, note = () => '') {
    let text = '',
      why = '';
    for (;;) {
      let typed = '';
      const v = await sheet(
        `<h2>Paste a code</h2><p>It starts with RIFT. You can paste a whole message, the code is found by itself.</p><textarea class="dk-code" rows="4" aria-label="Deck code" autocapitalize="characters" spellcheck="false"></textarea><p class="dk-why" role="alert">${why}</p><div class="opts">${opt('y', 'Show me the deck', '', '', 'go dk-mid')}${closeBtn}</div>`,
        () => {
          const b = $('sheet').querySelector('.dk-code');
          b.value = typed = text;
          b.oninput = () => {
            typed = b.value;
            $('sheet').querySelector('.dk-why').textContent = '';
          };
          b.focus({preventScroll: true});
        }
      );
      if (v !== 'y') return null;
      text = typed;
      const d = D.fromCode(text);
      if (d.why) {
        why = d.why;
        play('no');
        continue;
      }
      const l = D.crewsIn(d).slice(0, 2),
        best = [...new Set([...d.rifts, ...d.list])].slice(0, 5),
        ok = await sheet(
          `<h2>Here it is</h2><div class="dk-fan">${fan(best)}</div><p class="ownt">${s_(d.list.length, 'card')} and ${s_(d.rifts.length, 'Rift card')}.${l.length ? ` Mostly ${l.map(x => DECKS[x[0]].n).join(' and ')}.` : ''} ${note(d)}</p><div class="opts">${opt('y', use, '', '', 'go dk-mid')}${opt('', 'No, go back', '', '', 'sub')}</div>`
        );
      if (ok === 'y') return d;
      why = '';
    }
  }
  const mineOf = d => R.legal(kit.bag(), d); // what you have of it in this story
  async function pasteHere() {
    const part = d => mineOf(d).list.length + mineOf(d).rifts.length,
      d = await askCode(
        bd.story ? 'Put in what I have' : 'Use this deck',
        bd.story
          ? d => `You have <b>${part(d)} of these ${d.list.length + d.rifts.length} cards</b> in this story. The others go on your wish list.`
          : undefined
      );
    if (!d) return;
    const bag = kit.bag(),
      all = [...d.list, ...d.rifts],
      wished = bd.story ? [...new Set(all)].filter(i => R.usable(bag, i) < D.count(all, i) && !bag.wish[i]) : [];
    for (const i of wished) bag.wish[i] = 1;
    came.clear();
    change('pasted a code', bd.story ? mineOf(d) : d, wished);
    play('lock');
    tab = 'deck';
    drawBuild(true);
  }

  /* leaving */
  $('bdone').onclick = async () => {
    play('tap');
    if (!bd) return;
    if (full_) {
      const v = await sheet(
        `<h2>This deck is not saved</h2><p>${FULL} As a code you can keep it and paste it later.</p><div class="opts">${opt('code', 'Copy it as a code', '', '', 'go')}${opt('y', 'Leave anyway')}${opt('', 'Keep building', '', '', 'sub')}</div>`
      );
      if (v === 'code') await share(bd);
      if (v !== 'y') return;
    }
    if (bd.story) {
      const road = bd.set === kit.bag().at;
      let before = null;
      if (bd.list.length < SIZE && (road || !empty())) {
        const v = await sheet(
          `<h2>${bd.list.length} of ${SIZE} cards</h2><p>A deck needs at least ${SIZE}. Your best other cards can fill it up.${road ? ' If you leave it like this, we add the missing cards for each match.' : ''}</p><div class="opts">${opt('y', 'Fill the rest for me', '', '', 'go')}${opt('later', 'Leave it unfinished', road ? 'It stays your deck on the road' : 'You can’t take it on the road yet')}${opt('', 'Keep building', '', '', 'sub')}</div>`
        );
        if (!v) return;
        if (v === 'y') {
          before = {i: bd.set, deck: {list: bd.list.slice(), rifts: bd.rifts.slice()}, hand: 1};
          if (!(await fillUp())) return;
        }
      }
      if (empty() && !road) {
        R.putDeck(kit.bag(), bd.set, null, 0); // nothing on it: an empty list again
        keep();
      }
      bd = null;
      return openDeck(null, before);
    }
    if (bd.list.length >= SIZE) kit.choose(bd.id);
    bd = null;
    kit.crews();
    kit.way.build();
  };

  /* ---- a new deck: from a crew, from your story deck, from a code, filled by us, or from nothing ---- */
  // back: the screen that comes after the deck builder
  async function newDeck(back) {
    const pic = i => `<img src="art/${i}.jpg" alt="" draggable="false">`,
      ic = p => `<i class="h-ic">${p}</i>`,
      me = inStory() && R.deckIn(kit.bag(), kit.bag().at),
      v = await sheet(
        `<h2>Build a deck</h2><p>At least ${SIZE} cards from any crew, up to 3 of each, and up to ${RIFTS} Rift cards.</p><div class="opts h-rows">${opt('fill', 'Build one for me', 'Pick one or two crews, then change what you like', ic(I.wish))}${me && me.list.length ? opt('me', 'Start from your story deck', `${me.list.length + me.rifts.length} cards`, pic(me.rifts[0] || me.list[0])) : ''}${opt('code', 'Paste a code', 'A deck from a friend', ic(I.down))}${opt('new', 'Start from nothing', `All ${D.ALL.length} cards are yours to use`, ic(I.look))}</div><h3>Start from a crew</h3><div class="opts h-rows">${kit.PRE.map(k => opt(k, DECKS[k].n, DECKS[k].plan, pic(DECKS[k].rifts[0]))).join('')}${opt('div', 'Divine Girls', 'Skylark and Sleepover together, with all three divine cards ready to call.', pic('DIVS_k'))}</div>${closeBtn}`
      );
    if (!v) return;
    let n = 'My deck',
      d = {list: [], rifts: []};
    if (v === 'fill') {
      const l = await whichCrews('Build one for me', 'Pick the crew you like best. A second one can send a few guests.', 'Build it');
      if (!l) return newDeck(back);
      d = D.fill(d, l);
      n = l.length > 1 ? 'My mix' : `My ${DECKS[l[0]].n}`;
    } else if (v === 'code') {
      const c = await askCode('Add it to my decks');
      if (!c) return newDeck(back);
      d = c;
      n = 'From a friend';
    } else if (v === 'me') {
      d = me;
      n = 'My story deck';
    } else if (v === 'div') {
      d = DIVINE;
      n = 'Divine Girls';
    } else if (v !== 'new') {
      d = {list: listOf(v), rifts: DECKS[v].rifts};
      n = `My ${DECKS[v].n}`;
    }
    openBuild(make(named(n), d), back);
  }

  /* ==== your story deck: three set lists, one of them on the road ==== */
  let undo = null; // {i, deck, hand}: a set list before "Make it better"
  const more_ = kit.more_;
  // before: the list as it was before we filled it up on the way out, for Undo
  function openDeck(back, before) {
    if (back) kit.way.mydeck = back;
    if (back) seti = kit.bag().at;
    undo = before || null;
    kit.screen('mydeck');
    drawDeck();
    $('mydeck').scrollTop = 0;
  }
  function drawDeck(news) {
    const bag = kit.bag(),
      i = seti,
      d = R.deckIn(bag, i),
      road = i === bag.at,
      none = !d || !(d.list.length + d.rifts.length),
      k = bag.fav,
      hero = kit.hero(),
      b = k && R.better(bag, k),
      can = b && !none ? more_(d, b).length : 0,
      star = x => (CARDS[x].c === 'CE' ? 100 : 0) + rarOf(x) * 10 + (CARDS[x].a || 0) / 100,
      show = none ? [] : [...new Set(news?.length ? news : [...d.rifts, ...d.list])].sort((x, y) => star(y) - star(x)),
      c = none ? null : D.check(d),
      size = x => {
        const y = R.deckIn(bag, x);
        return y && y.list.length + y.rifts.length ? (y.list.length < SIZE ? `${y.list.length} of ${SIZE}` : s_(y.list.length, 'card')) : 'Empty';
      };
    const crews_ = `<div class="six" role="radiogroup" aria-label="Which crew do you want to build?">${Object.keys(CREWS)
      .map(
        c =>
          `<button type="button" role="radio" aria-checked="${c === k}" class="${c === k ? 'on' : ''}" data-c="${c}"><i style="${faceBg(kit.LEAD[c])}"></i><span><b>${CREW[c]}</b><small>${R.progress(bag, c).cards} of 40</small></span></button>`
      )
      .join('')}</div>`;
    const buttons = `<div class="mda">${
      none
        ? ''
        : `${road ? '' : '<button class="btn go" type="button" id="mdroad">Take it on the road</button>'}<button class="btn${road ? ' go' : ''}" type="button" id="mdbest"${can ? '' : ' disabled'}>${!k ? 'Pick a crew to build' : can ? 'Make it better' : 'Best deck for now'}</button>${undo?.i === i ? '<button class="btn" type="button" id="mdundo">Undo</button>' : ''}<button class="btn" type="button" id="mdown">Change it myself</button><button class="btn" type="button" id="mdhand">Test hand</button>`
    }</div>`;
    $('mdb').innerHTML =
      `<div class="dk-sets" role="tablist" aria-label="Your set lists">${[0, 1, 2]
        .map(
          x =>
            `<button type="button" role="tab" data-s="${x}" aria-selected="${x === i}" class="${x === bag.at ? 'road' : ''}"><b>${mine(R.setName(bag, x))}</b><small>${x === bag.at ? 'On the road' : size(x)}</small></button>`
        )
        .join('')}</div>` +
      (none
        ? `<div class="dk-empty"><h3>Nothing on this list yet</h3><p>${road ? 'It is on the road. Until you put cards in, we pick your best ones for each match.' : 'Keep a second deck here and switch before a match.'}</p><div class="opts">${road ? '' : opt('copy', `Copy ${mine(R.setName(bag, bag.at))}`, 'Then change what you like')}${b ? opt('best', 'The best deck from your cards') : ''}${hero ? opt('start', `${hero.w}’s starter deck`) : ''}${opt('new', 'Start from nothing')}</div></div>`
        : `${fan([3, 1, 0, 2, 4].map(n => show[n]).filter(Boolean))}<div class="mdi"><h3>${news ? `${news.length} new ${news.length > 1 ? 'cards' : 'card'} in your deck` : hero ? `${hero.w}: ${CREW[k]}` : k ? `Your ${CREW[k]} deck` : 'Three voices'}</h3><p>${d.list.length} cards and ${s_(d.rifts.length, 'Rift card')}</p><button type="button" class="dk-check ${c.say.length ? (c.say[0].bad ? 'bad' : 'hm') : 'ok'}" id="mdcheck">${c.say.length ? c.say[0].t : 'Ready for the road.'}${road && !c.ok ? ' Until then we add the missing cards for each match.' : ''}</button></div>`) +
      // a story from before the heroes still picks a crew. That long list goes last, or it would push the buttons off the screen
      (hero ? grown(k) + buttons : buttons + crews_) +
      (Object.keys(R.HEROES).length ? `<button class="btn quiet" type="button" id="mdnew">${kit.startWords()}</button>` : '');
    const on = (id, f) => $(id) && ($(id).onclick = () => (play('tap'), f()));
    $('mdb')
      .querySelectorAll('[data-s]')
      .forEach(
        e =>
          (e.onclick = () => {
            play('tap');
            seti = +e.dataset.s;
            drawDeck();
          })
      );
    $('mdb')
      .querySelectorAll('.dk-empty [data-v]')
      .forEach(e => (e.onclick = () => (play('tap'), startSet(e.dataset.v))));
    $('mdb')
      .querySelectorAll('[data-c]')
      .forEach(
        e =>
          (e.onclick = () => {
            play('tap');
            const bag = kit.bag();
            bag.deck ||= R.deckOf(bag); // picking a crew changes nothing yet
            bag.fav = e.dataset.c;
            undo = null;
            keep();
            drawDeck();
          })
      );
    $('mdb')
      .querySelectorAll('[data-up]')
      .forEach(e => (e.onclick = () => (play('tap'), oneCard(e.dataset.up))));
    on('mdcheck', () => checkUp(d, false));
    on('mdhand', () => testHand(d));
    on('mdown', () => openBuild('s:me'));
    on('mdnew', kit.startOver);
    on('mdbest', improve);
    on('mdroad', async () => {
      if (!c.ok) {
        const v = await sheet(
          `<h2>${d.list.length} of ${SIZE} cards</h2><p>A deck on the road needs at least ${SIZE}. Your best other cards can fill it up.</p><div class="opts">${opt('y', 'Fill it up and take it', '', '', 'go')}${opt('own', 'Finish it myself')}${opt('', 'Not now', '', '', 'sub')}</div>`
        );
        if (v === 'own') return openBuild('s:me');
        if (v !== 'y') return;
        R.putDeck(kit.bag(), i, R.fill(kit.bag(), R.deckIn(kit.bag(), i) || d, kit.bag().fav), 1);
      }
      if (!R.toRoad(kit.bag(), i)) return drawDeck();
      undo = null;
      keep();
      play('gift');
      drawDeck();
    });
    on('mdundo', () => {
      R.putDeck(kit.bag(), undo.i, undo.deck, undo.hand);
      undo = null;
      keep();
      drawDeck();
    });
    if (full_) saved(false);
  }
  function startSet(v) {
    const bag = kit.bag(),
      H = R.HEROES[bag.hero];
    if (v === 'copy') R.putDeck(bag, seti, R.deckIn(bag, bag.at), bag.sets[bag.at].hand);
    else if (v === 'best') R.putDeck(bag, seti, R.better(bag, bag.fav), 0);
    else if (v === 'start') R.putDeck(bag, seti, H, 0);
    else return openBuild('s:me');
    keep();
    play('lock');
    drawDeck();
  }
  // Every card you own from that crew's own deck, then your best other cards. What you changed by hand is only touched if you say so
  async function improve() {
    let bag = kit.bag(),
      at = seti;
    if (bag.sets[seti].hand) {
      const free = [0, 1, 2].find(x => x !== bag.at && x !== seti && !on_(bag, x)),
        name = mine(R.setName(bag, seti)),
        v = await sheet(
          `<h2>This deck has cards you chose</h2><p>“Make it better” builds it from scratch, with every card you have for the crew’s own deck. Your own choices would be gone.</p><div class="opts">${free == null ? '' : opt('new', `Put the better one on ${mine(R.setName(bag, free))}`, `${name} stays as it is`, '', 'go')}${opt('here', `Change ${name}`, 'You can undo it right after')}${opt('', 'Keep it', '', '', 'sub')}</div>`
        );
      if (!v) return;
      if (v === 'new') at = free;
      bag = kit.bag();
    }
    const d = R.deckIn(bag, seti) || {list: [], rifts: []},
      b = R.better(bag, bag.fav);
    undo = at === seti ? {i: at, deck: d, hand: bag.sets[at].hand} : null;
    R.putDeck(bag, at, b, 0);
    seti = at;
    keep();
    play('gift');
    drawDeck(undo ? more_(d, b) : null);
    $('mdb')
      .querySelectorAll('.fan span')
      .forEach((e, i) => kit.pop_(e.firstChild, i));
  }
  // what is on a set list, or null if it has no cards
  function on_(bag, x) {
    const d = R.deckIn(bag, x);
    return d && d.list.length + d.rifts.length ? d : null;
  }
  async function copySet(from, d) {
    const bag = kit.bag(),
      v = await sheet(
        `<h2>Copy to which list?</h2><div class="opts">${[0, 1, 2]
          .filter(x => x !== from)
          .map(x => {
            const y = on_(bag, x);
            return opt(
              's' + x,
              mine(R.setName(bag, x)),
              y ? `Takes the place of ${s_(y.list.length, 'card')}${x === bag.at ? ', on the road now' : ''}` : 'Empty'
            );
          })
          .join('')}${closeBtn}</div>`
      );
    if (!v) return;
    R.putDeck(kit.bag(), +v[1], d, kit.bag().sets[from].hand);
    keep();
    play('lock');
    await sheet(
      `<h2>Copied</h2><p>${mine(R.setName(bag, +v[1]))} now has the same cards. You are still changing ${mine(R.setName(bag, from))}.</p>${closeBtn}`
    );
  }
  // The set lists that would be lost when the story starts over: every one that isn't just the starter deck, and isn't among your own decks already
  const cards_ = d => [...d.list, ...d.rifts].sort().join(),
    made = () => {
      const bag = kit.bag(),
        known = new Set([R.HEROES[bag.hero] || R.START, ...kit.decks()].map(cards_));
      return [0, 1, 2].filter(i => on_(bag, i) && !known.has(cards_(R.deckIn(bag, i))));
    };
  // Copies them to your own decks. Gives back how many, or -1 if the browser has no room
  function keepSets() {
    const bag = kit.bag(),
      l = made();
    for (const i of l)
      make(bag.sets[i].n || (i === bag.at && kit.hero() ? `${named(kit.hero().w)}’s story deck` : `Story list ${i + 1}`), R.deckIn(bag, i));
    return full_ ? -1 : l.length;
  }
  // What still makes her deck better: every card the full deck has and the starter doesn't. The dark ones are still out there
  function grown(k) {
    const H = R.HEROES[k],
      full = DECKS[H.d],
      l = more_(H, {list: listOf(H.d), rifts: full.rifts}),
      kinds = [...new Set(l)],
      base = i => D.count([...H.list, ...H.rifts], i),
      got = i => Math.max(0, Math.min(D.count(l, i), R.usable(kit.bag(), i) - base(i)));
    return `<div class="grown"><p><b>${kinds.reduce((a, i) => a + got(i), 0)} of ${l.length}</b> upgrades found</p><div>${kinds
      .map(
        i =>
          `<button type="button" data-up="${i}" class="${got(i) ? 'got_' : ''}" aria-label="${esc(says(i))}, ${got(i)} of ${D.count(l, i)} found"><img src="art/s/${i}.webp" alt="">${D.count(l, i) > 1 ? `<b>${got(i)}/${D.count(l, i)}</b>` : ''}</button>`
      )
      .join('')}</div></div>`;
  }
  // One card on the story deck screen: what it does, how many you have, how to get it
  async function oneCard(i) {
    for (;;) {
      const bag = kit.bag(),
        r = await sheet(
          `${cardView(i, null, true)}<p class="ownt"><b>${R.usable(bag, i) ? have(i) : 'Not in this story yet'}.</b> ${R.usable(bag, i) < R.need(i) ? ways(i) : ''}</p>${marks(i)}<div class="opts">${get(i)}${closeBtn}</div>`,
          () => wireMarks(i)
        );
      if (r !== 'get' || !buy(i)) return;
      drawDeck();
    }
  }

  /* ==== the collection ==== */
  const al = {q: '', crew: '', kind: '', show: '', rare: '', by: ''};
  let fresh_ = {}, // cards that were new when you came in. They keep their mark until you leave
    albumFind = null,
    shown = []; // what the filters let through, for the arrows on an open card
  function openAlbum(back) {
    const bag = kit.bag();
    if (back) {
      kit.way.album = back;
      fresh_ = {};
      Object.assign(al, {q: '', crew: '', kind: '', show: '', rare: '', by: ''});
    }
    if (Object.keys(bag.news).length) {
      fresh_ = {...fresh_, ...bag.news};
      bag.news = {};
      keep();
    }
    kit.screen('album');
    kit.music('main');
    drawFinder();
    drawAlbum(true);
  }
  const SHOWS = () => [
    ['', 'All cards'],
    ['have', 'Yours'],
    ['miss', 'Missing'],
    ...(inStory() ? [['story', 'In my story']] : []),
    ['new', 'New'],
    ['fave', 'Favourites'],
    ['wish', 'Wish list'],
    ['foil', 'Foils']
  ];
  const drawFinder = () => (albumFind = finder($('alc'), al, [['show', 'Show', SHOWS()], CREW_, KIND_, RARE_, SORT_], drawAlbum));
  const idOf = key => VER[key].id;
  function drawAlbum(top) {
    const bag = kit.bag(),
      owned = kit.owned,
      n = VERS.filter(v => owned(v.key)).length,
      test = {
        '': () => true,
        'have': owned,
        'miss': k => !owned(k),
        'story': k => k === idOf(k) && R.usable(bag, k),
        'new': k => fresh_[k],
        'fave': k => bag.fave[k],
        'wish': k => bag.wish[k],
        'foil': k => bag.foil[k]
      }[al.show],
      tile = key => {
        const v = VER[key],
          k = owned(key),
          m = k ? 'fave' : 'wish';
        return `<div class="tl dk-card${k ? '' : ' un'}"><button type="button" class="dk-open" data-v="${key}" aria-label="${k ? '' : 'Missing: '}${esc(CARDS[v.id].n)}, ${RARE[v.R]}"><span class="im"><img src="art/s/${key}.webp" alt="" loading="lazy" draggable="false">${k && bag.foil[key] ? '<i class="fo"></i>' : ''}${k > 1 ? `<b class="ct">×${k}</b>` : ''}${fresh_[key] ? '<i class="dk-new">New</i>' : ''}<img class="rs" src="art/m/r${v.R}.webp" alt=""></span><small>${CARDS[v.id].w}</small></button><button type="button" class="dk-star ${m}" data-m="${m}" data-k="${key}" aria-pressed="${!!bag[m][key]}" aria-label="${m === 'fave' ? 'Favourite' : 'Wish list'}: ${esc(CARDS[v.id].n)}">${I[m]}</button></div>`;
      },
      grid = l => `<div class="tiles">${l.map(tile).join('')}</div>`,
      y = $('all_').scrollTop;
    $('aln').innerHTML = `<b>${n} of ${VERS.length}</b><i><u style="width:${(n / VERS.length) * 100}%"></u></i>`;
    shown = pickOut(
      VERS.map(v => v.key),
      al,
      test,
      idOf,
      k => VER[k].R
    );
    const any = al.q.trim() || al.crew || al.kind || al.rare || al.show;
    $('all_').innerHTML = !shown.length
      ? nothing(
          {
            miss: 'You have every one of these. Amazing.',
            new: 'Nothing new since your last visit.',
            fave: 'No favourites yet. Tap the heart on a card.',
            wish: 'Your wish list is empty. Tap the star on a card you miss.',
            foil: 'No foils here yet. The third card of every pack is one.',
            have: 'You have none of these yet. Packs and wins bring new ones.'
          }[al.q.trim() || al.crew || al.kind || al.rare ? '' : al.show]
        )
      : al.by || al.q.trim() || al.crew
        ? `<p class="dk-n" role="status">${s_(shown.length, 'card')}</p>` + grid(shown)
        : byCrew(shown, idOf, (g, l) => `<h3>${g} <b>${any ? l.length : `${l.filter(k => owned(k)).length} of ${l.length}`}</b></h3>`, grid);
    if (!al.by && !al.q.trim() && !al.crew) shown = [...$('all_').querySelectorAll('.dk-open')].map(e => e.dataset.v); // in the order on the page
    $('all_').scrollTop = top ? 0 : y;
  }
  $('all_').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.clear != null) return (play('tap'), albumFind.clear());
    if (b.dataset.m) return b.setAttribute('aria-pressed', mark(b.dataset.m, b.dataset.k));
    play('tap');
    showVer(VER[b.dataset.v], true);
  };
  // One card, held in your hand. al_: opened from the collection, with arrows to the next one
  async function showVer(v, al_) {
    for (;;) {
      const bag = kit.bag(),
        k = kit.owned(v.key),
        plain = v.key === v.id,
        alt = v.key.endsWith('_ka') || VERS.some(z => z.id === v.id && z !== v && kit.owned(z.key)),
        using = kit.skin(v.id, 0) === v.key,
        c = CARDS[v.id],
        at = al_ ? shown.indexOf(v.key) : -1,
        arrow = (d, t) =>
          `<button type="button" class="dk-go ${d < 0 ? 'l' : 'r'}" data-v="${d < 0 ? 'prev' : 'next'}" aria-label="${t}"${shown[at + d] ? '' : ' disabled'}>${I.down}</button>`,
        r = await sheet(
          `<div class="hv${k ? '' : ' un'}">${holo(v, !!bag.foil[v.key])}${at >= 0 ? arrow(-1, 'The card before') + arrow(1, 'The next card') : ''}</div>${rare(v.R, bag.foil[v.key] ? ', foil' : '')}<p class="ctx"><b>${c.n}</b>${c.cost ? `<i>Cost: ${costOf(c.cost)}.</i>` : ''}${c.x}${c.weak ? ` Weak spot: ${c.weak}` : ''}</p><p class="ownt">${k ? `<b>You own ${k}.</b>${alt && using ? ' Your deck uses this version.' : ''}` : '<b>You don’t have this one yet.</b>'}${inStory() && plain ? ` ${R.usable(bag, v.id) ? have(v.id) + '.' : k ? 'Not in this story yet.' : ''}` : ''} ${k && (enough(v.key) || !plain) ? '' : ways(v.key)}</p>${marks(v.key, k > 0)}<div class="opts">${(k || plain) && alt && !using ? opt('use', 'Use this version in matches', '', '', 'go') : ''}${al_ ? get(v.key) : ''}${closeBtn}</div>`,
          () => {
            const box = $('sheet').querySelector('.hold');
            holdable(box);
            wireMarks(v.key);
            $('sheet').onkeydown = e => {
              const b = at >= 0 && $('sheet').querySelector(e.key === 'ArrowLeft' ? '.dk-go.l' : e.key === 'ArrowRight' ? '.dk-go.r' : 'nope');
              if (b && !b.disabled) b.click();
            };
          }
        );
      $('sheet').onkeydown = null;
      if (r === 'prev' || r === 'next') {
        v = VER[shown[at + (r === 'next' ? 1 : -1)]] || v;
        continue;
      }
      if (r === 'use') {
        bag.use[v.id] = v.key;
        keep();
      } else if (r !== 'get') {
        if (al_) drawAlbum();
        return;
      } else if (!buy(v.key)) continue;
      if (al_) drawAlbum();
    }
  }

  return {
    openBuild,
    openDeck,
    drawDeck,
    openAlbum,
    drawAlbum,
    showVer,
    newDeck,
    ways,
    setsMade: () => made().map(i => mine(R.setName(kit.bag(), i))), // their names
    outside,
    keepSets,
    get bd() {
      return bd;
    }
  };
};
