// The night store: Granny's stand on the story road. Packs, three cards of the night, and she buys your extra cards.
// Every rule, price and promise is in story.js ("the night store"). This is only the screen. game.js opens it and lends it what it needs (kit).
/* global StoryRules, CARDS, CREW */
const nightStore = kit => {
  const {$, sheet, play, opt, closeBtn, esc, says, cardView, wrapOf, tickets, TIX, LOCKI, RARE, STORY} = kit,
    R = StoryRules,
    NUM = R.NUM;
  let shown = -1, // the number of tickets on the big ticket right now
    counting = 0;

  /* ---- what she says. The first line that fits ---- */
  // [when it fits, what she says]. The last ones take turns from night to night.
  const WORDS = [
      'Fresh cards on the table. They’re gone after your next win.',
      'Demons pay double here. You don’t look like one.',
      'Lanterns up, cards out, no haggling.',
      'I heard you up on that stage. The whole street did.'
    ],
    talk = (bag, all) => {
      const fits = R.tonight(bag).cards.some(i => all.has(i) && !R.tonight(bag).sold.includes(i) && bag.echo >= R.priceTonight(i));
      return kit.once('nightstore')
        ? 'By day I run the laundromat. By night, this stand. Look around!'
        : R.onHouse(bag)
          ? 'Rough night? This one is on the house. Go and get them.'
          : bag.pk
            ? `${bag.pk > 1 ? `${bag.pk} packs are` : 'A pack is'} waiting for you. Pick a crew and open it.`
            : fits
              ? 'See the card with the gold ribbon? It fits your deck.'
              : bag.echo < NUM.pack && !R.extras(bag).tickets
                ? `Every match pays some tickets. ${R.nextPacks(bag) ? 'Win one and come back!' : 'I’ll be here.'}`
                : WORDS[R.night(bag) % WORDS.length];
    };

  /* ---- the screen ---- */
  const ribbon = '<em class="ns-rib">For your deck</em>',
    price = (n, was) => `<span class="ns-pr">${was ? `<s aria-label="instead of ${was}">${was}</s>` : ''}${TIX}<b>${n}</b></span>`,
    // The crews whose packs are open, with how many cards in there would make your deck better. Most crew cards for your deck first,
    // and your hero's own crew before all of them, as long as it still has one
    shelf = (bag, all) =>
      Object.keys(kit.CREWS)
        .filter(k => R.packs(bag, k))
        .map(k => {
          const p = R.inPack(bag, k, [...all]),
            own = p.good.filter(i => p.crew.includes(i)).length;
          return {k, n: p.good.length, rank: own && k === bag.hero ? 99 : own};
        })
        .sort((a, b) => b.rank - a.rank);
  function draw() {
    const bag = kit.bag(),
      all = new Set(R.useful(bag)),
      day = bag.stall?.day,
      t = R.tonight(bag),
      x = R.extras(bag),
      soon = R.nextPacks(bag),
      house = R.onHouse(bag),
      more = Object.keys(kit.CREWS).filter(k => !R.packs(bag, k)).length - (soon ? soon.crews.length : 0),
      at = $('ns-packs')?.scrollLeft || 0;
    if (day !== t.day) kit.keep(); // the cards of a new night: they stay the same until the next win
    $('ns-say').innerHTML =
      `<small>Granny</small><p>${talk(bag, all)}</p>${house ? '<button class="btn go" type="button" data-n="house">Take the pack</button>' : ''}`;
    $('ns-shop').innerHTML =
      `<section><h3>Packs</h3><p class="ns-sub">Five cards of one crew. ${bag.pk ? `<b>${bag.pk} waiting for you</b>` : 'Tap one to look inside.'}</p><div id="ns-packs">${shelf(
        bag,
        all
      )
        .map(
          ({k, n}) =>
            `<button class="ns-pack" type="button" data-pack="${k}" aria-label="${CREW[k]} pack, ${bag.pk ? 'one is waiting' : tickets(NUM.pack)}${n ? `, ${n} cards for your deck` : ''}">${wrapOf(k)}<b>${CREW[k]}</b>${bag.pk ? '<span class="ns-pr free">Open one</span>' : price(NUM.pack)}${n ? `<em class="ns-rib">${n} for your deck</em>` : ''}</button>`
        )
        .join('')}${
        soon
          ? soon.crews
              .map(
                k =>
                  `<button class="ns-pack shut" type="button" data-soon="${k}" aria-label="${CREW[k]} pack, locked"><span class="ns-dim">${wrapOf(k)}${LOCKI}</span><b>${CREW[k]}</b><small>${k in R.HEROES ? 'After the last stop' : `Beat ${STORY[soon.stop].foe}`}</small></button>`
              )
              .join('') + (more > 0 ? `<p class="ns-more">${more} more ${more > 1 ? 'crews wait' : 'crew waits'} further up the road.</p>` : '')
          : ''
      }</div></section>` +
      `<section><h3>Only tonight</h3><p class="ns-sub">Three single cards for less. New ones after every story win.</p>${
        t.cards.length
          ? `<div class="ns-night">${t.cards
              .map(i => {
                const off = t.sold.includes(i) ? 'Yours' : R.lacksCopy(bag, i) ? '' : 'You have all you need'; // the last one may have come out of a pack
                return `<button class="ns-card${off ? ' sold' : ''}" type="button" data-card="${i}" aria-label="${esc(says(i))} ${off ? off + '.' : tickets(R.priceTonight(i))}"><img src="art/c/${i}.webp" alt="" draggable="false">${all.has(i) && !off ? ribbon : ''}<b>${CARDS[i].w}</b>${off ? `<span class="ns-pr yours">${off}</span>` : price(R.priceTonight(i), R.cost(i))}</button>`;
              })
              .join('')}</div>`
          : '<p class="ns-none">You have every card I could get. Well done!</p>'
      }</section>` +
      `<section><h3>Sell extra cards</h3>${
        x.n
          ? `<p class="ns-sub">New copies past the third of a card land here, and past the first of a Rift card.</p><div class="ns-sell"><div class="ns-pile" aria-hidden="true">${x.cards
              .slice(0, 5)
              .map(c => `<img src="art/s/${c[0]}.webp" alt="">`)
              .join(
                ''
              )}</div><button class="btn" type="button" data-n="sell">Sell ${x.n > 1 ? `all ${x.n}` : 'it'} for ${TIX}${x.tickets}</button></div>`
          : '<p class="ns-sub">Nothing to sell yet. Copies you can’t use any more land here.</p>'
      }</section>`;
    $('ns-packs').scrollLeft = at;
    money(bag.echo);
    const box = $('nstore');
    for (const b of box.querySelectorAll('[data-pack]')) b.onclick = () => (play('tap'), inside(b.dataset.pack));
    for (const b of box.querySelectorAll('[data-soon]')) b.onclick = () => (play('no'), wiggle(b));
    for (const b of box.querySelectorAll('[data-card]')) b.onclick = () => (play('tap'), look(b.dataset.card));
    for (const b of box.querySelectorAll('[data-n]')) b.onclick = () => (b.dataset.n === 'sell' ? sell(b) : takeHouse(b));
  }
  // The big ticket. The number runs from what it was to what it is.
  function money(n) {
    const e = $('ns-money'),
      from = shown,
      id = ++counting;
    e.setAttribute('aria-label', `You have ${tickets(n)}`);
    shown = n;
    const set = v => (e.innerHTML = `${TIX}<b>${v}</b><small>${v === 1 ? 'ticket' : 'tickets'}</small>`);
    if (from < 0 || from === n || kit.calm) return set(n);
    const t0 = performance.now(),
      step = t => {
        if (id !== counting) return;
        const k = Math.min(1, Math.max(0, (t - t0) / 500));
        set(Math.round(from + (n - from) * k));
        if (k < 1) requestAnimationFrame(step);
      };
    step(t0);
    if (n > from) e.animate([{scale: 1}, {scale: 1.12}, {scale: 1}], {duration: 380, easing: 'ease-out'});
  }
  const wiggle = e =>
    !kit.calm &&
    e.animate([{translate: 0}, {translate: '-6px'}, {translate: '6px'}, {translate: '-3px'}, {translate: 0}], {duration: 260, easing: 'ease-out'});

  /* ---- a pack: what is inside, what it could do for your deck, and the button to buy or open it ---- */
  // While a sheet is open, the same story can go on in a second tab. So every tap reads the bag again, and if it doesn't work any more,
  // the sheet comes back with what is true now and says so.
  const MOVED = '<p class="ns-moved" role="alert">Nothing was bought. Something changed while you were looking.</p>';
  // What this pack brings, in words. p is what inPack() says, vow in how many packs a card for the deck comes
  function brings(k, p, vow) {
    const c = CREW[k],
      left = p.crewLeft + p.wildLeft,
      pic = p.special.length ? ' The last card can also be a special picture.' : '';
    if (!left)
      return `You have every ${c} card, and every card that fits all decks. ${p.special.length ? 'Only the last card can still be new, a special picture.' : 'All five would be extra copies.'}`;
    if (!p.crewLeft)
      return `You have all ${c} cards you can use. This pack brings ${left < 5 ? `the last ${left > 1 ? left : 'one'}` : 'five'} that ${left > 1 ? 'fit' : 'fits'} every deck${left < 5 ? ', then extra copies' : ''}.${pic}`;
    if (p.crewLeft < 3)
      return `Only ${p.crewLeft} ${c} ${p.crewLeft > 1 ? 'cards are' : 'card is'} left for you. ${p.wildLeft ? `The rest ${left < 5 ? 'are cards that fit every deck, then extra copies' : 'of the pack fits every deck'}.` : 'The rest are extra copies.'}${pic}`;
    if (!p.wildLeft) return `Only cards of the crew${left < 5 ? ', and the last ones are extra copies' : ''}. The third is always a foil.${pic}`;
    return `Three cards of the crew, one that fits every deck${vow === 1 ? ' or just yours' : ''}, and one big one. The third is always a foil.`;
  }
  async function inside(k) {
    let top = 0,
      note = '';
    for (;;) {
      const bag = kit.bag(),
        p = R.inPack(bag, k),
        vow = p.good.length ? R.promised(bag) : 0,
        free = bag.pk > 0,
        short = NUM.pack - bag.echo,
        n = v => (v.key === v.id ? R.stock(bag, v.id) : bag.own[v.key] || 0),
        tile = v =>
          `<button class="tl ns-tl" type="button" data-v="c:${v.key}" aria-label="${esc(CARDS[v.id].n)}, ${RARE[v.R]}${n(v) ? `, you have ${n(v)}` : ', new for you'}"><span class="im"><img src="art/s/${v.key}.webp" alt="" loading="lazy" draggable="false">${n(v) ? `<b class="ct">×${n(v)}</b>` : ''}<img class="rs" src="art/m/r${v.R}.webp" alt=""></span><small>${CARDS[v.id].w}</small></button>`,
        part = (t, keys, c = '') =>
          keys.length
            ? `<h3>${t}</h3><div class="tiles ${c}">${keys
                .map(key => kit.VER[key])
                .sort((a, b) => b.R - a.R)
                .map(tile)
                .join('')}</div>`
            : '',
        rest = l => l.filter(i => !p.good.includes(i)),
        v = await sheet(
          `<h2>${CREW[k]} pack</h2>${note}<div class="ns-in"><div>${wrapOf(k)}</div><div><p>${brings(k, p, vow)}</p>${
            vow
              ? `<p class="ns-vow">${vow > 1 ? `A card for your deck in one of your next ${vow} packs.` : 'This pack has a card for your deck.'} That’s a promise.</p>`
              : '<p>Nothing in this pack would make your deck better right now.</p>'
          }</div></div>${part('For your deck', p.good, 'ns-mine')}${part(CREW[k], [...p.special, ...rest(p.crew)])}${part('Fits every deck', rest(p.wild))}${part(
            'Extra copies',
            p.extra.filter(i => !p.crew.includes(i))
          )}<button class="opt sub" type="button" data-v="odds">How packs work</button><div class="foot"><div><button class="opt sub" type="button" data-v="">Close</button><button class="opt go" type="button" data-v="buy"${!free && short > 0 ? ' disabled' : ''}>${
            free
              ? `<span>Open it<small>${bag.pk} waiting</small></span>`
              : short > 0
                ? `${tickets(short)} to go`
                : `<span>Buy it for ${NUM.pack}</span>${TIX}`
          }</button></div></div>`,
          () => ($('sheet').scrollTop = top)
        );
      note = '';
      if (!v) return;
      top = $('sheet').scrollTop;
      if (v === 'odds') await kit.odds(k);
      else if (v === 'buy') {
        const now = kit.bag();
        // never tickets for a pack that was shown as a gift
        if (R.packs(now, k) && (now.pk || (!free && R.buyPack(now)))) return kit.rip(k, draw); // it saves, and Done comes back to the store
        note = MOVED;
        top = 0;
        draw();
      } else {
        const x = kit.VER[v.slice(2)];
        await sheet(
          `${x.key === x.id ? cardView(x.id) : `<img class="big" src="art/c/${x.key}.webp" alt="${esc(says(x.id))}" draggable="false">`}<p class="ownt">${RARE[x.R]}. ${have(n(x))}${p.good.includes(x.key) ? ' <b class="ns-yes">It would make your deck better.</b>' : ''}</p><div class="opts">${closeBtn}</div>`
        );
      }
    }
  }
  const have = n => (n ? `You have ${n} in this story.` : 'You don’t have this one yet.');

  /* ---- one of the three cards of the night ---- */
  async function look(i) {
    let x = null;
    for (let note = ''; !x; note = MOVED) {
      const bag = kit.bag(),
        n = R.priceTonight(i),
        t = R.tonight(bag),
        sold = t.sold.includes(i),
        gone = !t.cards.includes(i),
        full = !R.lacksCopy(bag, i),
        v = await sheet(
          `${note}${cardView(i)}<p class="ownt">${sold ? 'You bought this one tonight.' : gone ? 'This card is gone. A new night has begun.' : full ? `You have ${R.stock(bag, i)} in this story. That’s all you need.` : `${have(R.stock(bag, i))}${R.helps(bag, i) ? ' <b class="ns-yes">It would make your deck better.</b>' : ''}`}</p><div class="opts">${
            sold || gone || full
              ? ''
              : bag.echo >= n
                ? opt('buy', `Buy it for ${tickets(n)}`, `You have ${bag.echo}`, '', 'go')
                : `<p class="ownt">It costs ${tickets(n)}. You have ${bag.echo}. Every match pays some.</p>`
          }${closeBtn}</div>`
        );
      if (v !== 'buy') return;
      x = R.buyTonight(kit.bag(), i);
      if (!x) draw();
    }
    kit.keep();
    draw();
    play('r' + x.R);
    kit.stars();
    await sheet(`<h2>${CARDS[i].w} is yours</h2><div id="ns-fit"></div>`, () => {
      const root = $('ns-fit'),
        put = deckBox([i]);
      const show = () => {
        const s = put.state();
        root.innerHTML = `${
          s.into || !s.pairs.length
            ? `<img class="ns-new" src="art/c/${i}.webp" alt="${esc(CARDS[i].n)}">`
            : `<div class="swap"><img src="art/c/${i}.webp" alt="${esc(CARDS[i].n)}">${s.pairs[0][1] ? `<span><small>It takes the place of</small><img src="art/s/${s.pairs[0][1]}.webp" alt=""><small>${CARDS[s.pairs[0][1]].n}</small></span>` : ''}</div>`
        }<p class="into">${s.into || (s.pairs.length ? 'It makes your deck better.' : 'It waits in your cards until your deck needs it.')}</p><div class="opts">${s.pairs.length && !s.into ? opt('put', 'Put it in your deck', '', '', 'go') : ''}${s.into ? opt('undo', 'Undo') : ''}<button class="opt ${s.into || !s.pairs.length ? 'go' : 'sub'}" data-v=""><span>${s.pairs.length && !s.into ? 'Not now' : 'Done'}</span></button></div>`;
        root.querySelectorAll('[data-v]').forEach(
          b =>
            (b.onclick = () => {
              if (b.dataset.v === 'put') put.put();
              else if (b.dataset.v === 'undo') put.undo();
              else return (play('tap'), kit.shut());
              show();
            })
        );
      };
      show();
    });
    draw();
  }

  /* ---- into the deck, and out again. Used here and after a pack ---- */
  // Which of these cards make the story deck better, what goes out for them, and a way back.
  function deckBox(ids) {
    let was = null;
    const names = l =>
        [...new Set(l)].map(i => CARDS[i].w + (l.filter(x => x === i).length > 1 ? ` ×${l.filter(x => x === i).length}` : '')).join(', '),
      plan = () => R.fit(kit.bag(), ids);
    return {
      // pairs: [the card that goes in, the one that goes out, if one has to]. into: what to say once they are in
      state() {
        const p = was ? {pairs: was.pairs} : plan(),
          n = p.pairs.length;
        return {
          pairs: p.pairs,
          out: names(p.pairs.map(x => x[1]).filter(Boolean)),
          gone: p.pairs.filter(x => x[1]).length,
          into: was ? `${n > 1 ? `${n} cards are` : 'It’s'} in your deck now.` : ''
        };
      },
      put() {
        const bag = kit.bag(),
          p = plan();
        if (!p.pairs.length) return;
        was = {deck: R.deckIn(bag, bag.at), pairs: p.pairs};
        bag.deck = p.deck;
        kit.keep();
        play('lock');
      },
      undo() {
        if (!was) return;
        kit.bag().deck = was.deck;
        was = null;
        kit.keep();
        play('tap');
      }
    };
  }

  function sell(b) {
    const r = kit.rect(b),
      o = R.sellExtras(kit.bag());
    if (!o.n) return draw();
    kit.keep();
    play('gift');
    kit.sparks(r, '#ffd25e', 20, 150);
    draw();
    $('ns-say').querySelector('p').textContent = `${o.n > 1 ? `${o.n} cards` : 'One card'} for ${tickets(o.tickets)}. A fair trade.`;
  }
  function takeHouse(b) {
    if (!R.takeHouse(kit.bag())) return draw();
    kit.keep();
    play('gift');
    kit.sparks(kit.rect(b), '#ffd25e', 20, 150);
    draw();
  }

  return {
    open() {
      kit.screen('nstore');
      kit.music('sleep');
      shown = -1;
      const box = $('nstore');
      box.scrollTop = $('ns-shop').scrollTop = 0;
      box.classList.remove('down');
      box.onscroll = () => box.classList.toggle('down', box.scrollTop > 40);
      draw();
      $('ns-packs').scrollLeft = 0;
      const g = $('ns-granny');
      if (!kit.calm) g.animate([{translate: '0 40%'}, {translate: '0 -3%', offset: 0.75}, {translate: '0 0'}], {duration: 420, easing: 'ease-out'});
    },
    draw,
    deckBox,
    brings: k => brings(k, R.inPack(kit.bag(), k), 0),
    // Is there something to do here? For the button on the road and after a loss
    ready: bag => !R.choosing(bag) && (bag.pk > 0 || bag.echo >= NUM.pack || R.onHouse(bag))
  };
};
