// The words and boxes of the map select and of the windows around a show: continue, how hard, pause, sound, how to play,
// the two questions, lost and won. Plain data in, HTML out: nothing here knows the save or the running show.
//
// The game puts a window on the screen with sheet(HOME.wait({...}), HOME.cls.wait) and fills these in afterwards:
//   canvas[data-crew]                  the fighters of a waiting show, see-through, over the picture of the map (720 x 405 is the map)
//   canvas[data-demon][data-tall]      a demon who walks on the spot, data-tall high, feet data-feet above the lower edge
//   canvas[data-face]                  the portrait on the button Fighters
// Buttons carry data-do, tiles data-map, difficulties data-t, pages of How to play data-p.
//
// Two things do touch the page, because they are only looks: HOME.curtain(build) and HOME.plus(text).
window.HOME = (() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
  // "wave 14" stands out in every line
  const line = t => esc(t).replace(/\bwave \d+/i, '<b>$&</b>');
  const svg = (d, cls = '') => `<svg viewBox="0 0 24 24"${cls && ` class="${cls}"`} aria-hidden="true">${d}</svg>`;
  const PLAY = svg('<path d="M7.500 4.200v15.600L20 12z"/>', 'solid'),
    X = svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    LOCK = svg('<rect x="5" y="11" width="14" height="9.500" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    MAPS = svg('<path d="M3 6l6-2.500 6 2.500 6-2.500v14.500l-6 2.500-6-2.500-6 2.500zM9 3.500v14.500M15 6v14.500"/>'),
    AGAIN = svg('<path d="M4.600 9.500A8 8 0 1 1 4 13.400"/><path d="M4 4.200v5.300h5.300"/>');
  // painted icons: places on art/icons.webp
  const at = {
    sticks: 33,
    letter: 31,
    curtain: 39,
    hand: 40,
    up: 41,
    mics: 45,
    spot: 46,
    crown: 47,
    shoe: 49,
    cards: 52,
    pig: 54,
    disc: 56,
    echo: 57,
    hype: 58,
    soul: 59
  };
  const pi = k => `<i class="pi" style="background-position:${((at[k] % 10) / 9) * 100}% ${(((at[k] / 10) | 0) / 6) * 100}%" aria-hidden="true"></i>`;
  const gift = '<i class="gft" aria-hidden="true"></i>',
    gem =
      '<svg class="crys" viewBox="0 0 24 24" aria-hidden="true"><path fill="#b46bff" d="M12 1.500l6.500 7L12 22.500 5.500 8.500z"/><path fill="#ff9bea" stroke="none" d="M12 3.200l-5 5.500 5 1.600z"/><path fill="#e7d0ff" stroke="none" d="M12 3.200l5 5.500-5 1.600z"/><path d="M12 1.500l6.500 7L12 22.500 5.500 8.500z"/></svg>';
  const x = (to = 'close', word = 'Close') => `<button class="x" data-do="${to}" aria-label="${word}">${X}</button>`;

  // ---- light sticks: one for each difficulty that was won
  const stick = (i, on, cls = '') =>
    `<svg class="wand w${i + 1}${on ? ' on' : ''}${cls}" viewBox="0 0 16 34" aria-hidden="true"><rect class="tube" x="2" y="1.600" width="12" height="19" rx="6"/><rect class="hot" x="5" y="4.600" width="3" height="11.500" rx="1.500"/><path class="grip" d="M4.300 20.600h7.400l-.8 9.800a2 2 0 0 1-2 1.900H7.100a2 2 0 0 1-2-1.900z"/></svg>`;
  // fresh: the one that was won just now drops onto its place
  const sticks = (n, fresh = 0) =>
    `<i class="wands" role="img" aria-label="${n} of 3 light sticks">${[0, 1, 2].map(i => stick(i, i < n, fresh && i < n && i >= fresh - 1 ? ' lands' : '')).join('')}</i>`;

  // ---- the crowd in front of a picture: heads and light sticks, lit or dark
  const crowd = lit => {
    const C = ['#ff7ad9', '#5fe6ff', '#ffd75a'];
    let a = '',
      b = '';
    for (let i = 0; i < 9; i++) {
      const cx = 12 + i * 24 + ((i * 37) % 11) - 5,
        y = 44 + ((i * 53) % 13),
        on = lit === 'all' || (lit === 'one' && i === 6),
        c = C[(i * 2) % 3],
        r = ((i * 29) % 31) - 15;
      a += `<g transform="translate(${cx + 8} ${y - 6}) rotate(${r})">${on ? `<rect x="-6" y="-34" width="12" height="27" rx="6" fill="${c}" opacity=".32"/>` : ''}<rect x="-2.600" y="-30" width="5.200" height="19" rx="2.600" fill="${on ? c : '#3a2a6e'}"/>${on ? '<rect x="-1" y="-27" width="2" height="13" rx="1" fill="#fff"/>' : ''}<rect x="-2" y="-11" width="4" height="15" rx="1.500" fill="#0d0624"/></g>`;
      b += `<circle cx="${cx}" cy="${y + 8}" r="11"/><rect x="${cx - 17}" y="${y + 17}" width="34" height="40" rx="14"/>`;
    }
    return `<svg class="crowd" viewBox="0 0 210 70" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${a}<g fill="#0d0624">${b}</g></svg>`;
  };

  // ---- the six maps
  const kinds = {new: '', first: PLAY, wait: PLAY, won: ''};
  const maps = L =>
    L.map((m, i) => {
      const cls = ['poster', !m.open && 'shut', m.open && m.lit === 3 && 'gold', m.ribbon && 'is-' + m.kind, m.opens && 'opens']
          .filter(Boolean)
          .join(' '),
        say = m.open
          ? [m.name, m.ribbon && (m.kind === 'wait' ? `your show waits, ${m.ribbon}` : m.ribbon)].filter(Boolean).join(', ')
          : `${m.name}, locked`;
      return `<button class="${cls}" data-do="map" data-map="${i}" style="--n:${i}" aria-label="${esc(say)}"><span class="pic"><img src="${esc(m.pic)}" alt="" draggable="false">${m.open ? (m.kind === 'first' ? '' : sticks(m.lit, m.fresh)) : ''}${!m.open || m.opens ? `<i class="lk">${LOCK}</i>` : ''}</span><b><span class="long">${esc(m.name)}</span><span class="shrt">${esc(m.short || m.name)}</span></b>${m.ribbon ? `<span class="rib">${kinds[m.kind] || ''}${esc(m.ribbon)}</span>` : ''}</button>`;
    }).join('');
  // what is yours for good. due: rewards that wait, news: something can be bought
  const menu = ({due, news}) =>
    `${due ? `<button class="door gift" id="dues" data-do="dues" aria-label="${due} rewards">${gift}<span>Rewards</span><em>${due}</em></button>` : ''}<button class="door" id="roster"><canvas data-face></canvas><span>Fighters</span></button><button class="door${news ? ' news' : ''}" id="ups" data-do="ups">${pi('up')}<span>Upgrades</span></button>`;

  // ---- continue or start over. Without souls (after a loss) the two numbers stay away: the green button says what you get
  const wait = d =>
    `${x()}<div class="l"><div class="shot"><img src="${esc(d.pic)}" alt=""><canvas data-crew aria-hidden="true"></canvas></div>${d.souls === undefined ? '' : `<div class="nums"><span aria-label="${esc(d.souls)} souls">${pi('soul')}${esc(d.souls)}</span><span aria-label="${esc(d.hype)} hype">${pi('hype')}${esc(d.hype)}</span></div>`}</div><div class="r"><h2>${esc(d.name)}</h2><p class="line">${stick(d.tier, 1)}${line(d.line)}</p><button class="yes" data-do="continue">${PLAY}<span>${esc(d.big || 'Continue')}${d.small ? `<small>${esc(d.small)}</small>` : ''}</span></button><button class="alt" data-do="over">Start over</button></div>`;

  // ---- how hard. The bigger the crowd, the harder the show
  const LIGHTS = [4, 16, 44];
  const glow = n => {
    let h = '';
    for (let i = 0; i < n; i++) {
      // rows of seats: the back row is higher, smaller and fainter
      const row = i % 4,
        u = (Math.floor(i / 4) * 0.618 + row * 0.21 + 0.09) % 1;
      h += `<circle cx="${(u * 182 + 4).toFixed(1)}" cy="${(78 - row * 9 + ((i * 7) % 5)).toFixed(1)}" r="${(3 - row * 0.45).toFixed(1)}" opacity="${(0.62 - row * 0.12).toFixed(2)}"/>`;
    }
    return `<svg class="far" viewBox="0 0 190 96" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${h}</svg>`;
  };
  const tiers = d =>
    `${x(d.back || 'close', d.back ? 'Back' : 'Close')}<h2>${esc(d.title)}</h2>${d.note ? `<p class="pinkline">${line(d.note)}</p>` : ''}<div class="cards3">${d.cards
      .map(
        (c, i) =>
          `<button class="night n${i + 1}" data-do="tier" data-t="${i}" aria-label="${esc(`${c.name}, ${c.word}. ${c.souls} souls, ${c.echoes} echoes for a win`)}"><span class="scene">${glow(LIGHTS[i])}<canvas data-demon="${esc(c.demon)}" data-tall="${(d.note ? [52, 70, 68] : [56, 76, 78])[i]}" data-feet="8" aria-hidden="true"></canvas></span>${stick(i, c.lit)}<b>${esc(c.name)}</b><small>${esc(c.word)}</small><span class="f"><span>${pi('soul')}${esc(c.souls)}</span><span>${pi('echo')}${esc(c.echoes)}</span></span><span class="p">${PLAY}</span></button>`
      )
      .join('')}</div><p class="line mid">The stage starts empty. Your fighters keep their evolutions and training.</p>`;

  // ---- pause
  const pause = d =>
    `<h2>Paused</h2><p class="line mid">${line(d.line)}</p><div class="row3"><button class="alt" data-do="leave">${MAPS}Maps</button><button class="alt" data-do="over">${AGAIN}Start over</button><button class="yes" data-do="close">${PLAY}Continue</button></div>${d.keep ? `<p class="line mid">${line(d.keep)}</p>` : ''}<div class="lil"><button data-do="sound">Sound</button><button data-do="howto">How to play</button><button data-do="book">Demon book</button><button data-do="giveup" class="end">${esc(d.give || 'Give up')}</button></div>`;

  // ---- sound, or Settings when it opens from the maps. vols and flips are the rows the game makes
  const sound = d =>
    `${x(d.back || 'close', d.back ? 'Back' : 'Close')}<h2>${esc(d.title || 'Sound')}</h2><div class="vols">${d.vols}</div><div class="side2">${d.flips}${d.more ? `<div class="lil two"><button data-do="howto">How to play</button><button data-do="book">Demon book</button></div>` : ''}</div>`;

  // ---- how to play: one page at a time
  const HOW = n => [
    [
      'The show',
      [
        [
          'soul',
          'Keep the demons off the stage.',
          'Each one that gets there steals souls, big ones steal many. No souls left ends the show. Clear wave ' + n.goal + ' to win the map.'
        ],
        ['hype', 'Earn hype.', 'Every demon you stop and every cleared wave pays.'],
        [
          'crown',
          `Every 10 waves ${n.boss} comes.`,
          `When he raises his shield, tap a move to break it. The first time you beat him on a map, the next one opens.`
        ],
        ['shoe', 'In a hurry?', 'The small button beside the speed calls the next wave early.']
      ]
    ],
    [
      'Fighters',
      [
        [
          'mics',
          'Buy them with hype.',
          'Drag one from the right onto the map, or tap one and then the map. The white circle is how far they reach. Up to three of the same, each a little dearer.'
        ],
        ['up', 'Tap a fighter for upgrades.', 'One branch can go to the end, a second one to step 2. Hold a finger on an upgrade to read about it.'],
        ['spot', 'Everybody is good at something.', 'Tap a card to read what. The Demon book tells you what every demon does.'],
        ['pig', 'Sell', 'gives back 70%.']
      ]
    ],
    [
      'Big moves',
      [
        [
          'sticks',
          'Make the fans sing.',
          'When all three sections sing, Encore glows. Tap it: the fans storm up the road, bowl the demons over and shut the Rift for a while.'
        ],
        ['mics', 'Fight together.', `With ${n.trio} on the map, ${n.crew} can attack as one. So can three ${n.boys}.`],
        ['hand', 'Tap moves.', 'The second step of the first branch gives a fighter a move. Its button is at the bottom left.'],
        ['spot', 'Tap the thing on the map', 'when it glows, like the drum or the road cases.']
      ]
    ],
    [
      'What stays',
      [
        ['curtain', 'Only for one show:', 'fighters on the stage, their upgrades, hype and souls. Every new show starts empty.'],
        ['crown', 'Yours for good:', 'evolutions, training, final forms, echoes and light sticks.'],
        ['letter', 'Leave whenever you like.', 'Your show waits on its map. Continue it, or start over.']
      ]
    ],
    [
      'Rewards',
      [
        ['gift', 'After a show', 'you pick a new fighter, an evolution or a crew move. The gift on the maps keeps them until you choose.'],
        ['echo', 'Echoes', 'buy training and boosts. Gold records buy perks, and you can use four at a time.'],
        ['gem', 'Final forms', 'are Demon, Robot and God. Awaken one with soul crystals, then buy it in a show after a step 3.'],
        ['cards', 'Card packs', `come from beating ${n.boss}. Every card battle you win sends echoes back here.`]
      ]
    ]
  ];
  // d: {page, back, wipe, boss, goal, trio, crew, boys}
  const howto = d => {
    const L = HOW(d),
      p = Math.min(L.length - 1, d.page | 0);
    return `${x(d.back || 'settings', 'Back')}<h2>How to play</h2><div class="tabs5" role="tablist">${L.map((q, i) => `<button role="tab" aria-selected="${i === p}" data-do="howto" data-p="${i}">${q[0]}</button>`).join('')}</div><div class="page">${L[p][1].map(([k, b, t]) => `<p>${k === 'gift' ? gift : k === 'gem' ? gem : pi(k)}<span><b>${esc(b)}</b> ${esc(t)}</span></p>`).join('')}${d.wipe && p === 3 ? '<button class="quiet" data-do="wipe">Erase everything</button>' : ''}</div>`;
  };

  // ---- the two questions. Green is always the one that loses nothing
  const ask = d =>
    `${pi('curtain')}<h2>${esc(d.title)}</h2><p class="line mid">${line(d.text)}</p><div class="two"><button class="alt${d.red ? ' red' : ''}" data-do="${d.doit || (d.red ? 'giveup-now' : 'over-now')}">${esc(d.yes)}</button><button class="yes" data-do="${d.back || 'pause'}"${d.page ? ` data-p="${d.page}"` : ''}>${esc(d.no || 'Keep playing')}</button></div>`;

  // ---- what a show paid. {e, due, packs, gems, discs, pack: the picture of a card pack}: texts or numbers, whatever is empty stays away
  // words: 1 names a reward, 2 puts the name of everything under it
  const pays = (p, words) => {
    if (!p) return '';
    const L = [
      [p.e, pi('echo'), '+' + p.e, 'echoes'],
      [p.due, gift, p.due, p.due > 1 ? 'rewards' : 'reward'],
      [p.packs, `<img class="pck" src="${esc(p.pack)}" alt="">`, p.packs, p.packs > 1 ? 'card packs' : 'card pack'],
      [p.gems, gem, p.gems, p.gems > 1 ? 'soul crystals' : 'soul crystal'],
      [p.discs, pi('disc'), p.discs, p.discs > 1 ? 'gold records' : 'gold record']
    ].filter(q => +q[0] || (typeof q[0] === 'string' && q[0] !== '0'));
    return !L.length
      ? ''
      : `<div class="pays">${L.map(([, i, n, w]) => `<span aria-label="${esc(n)} ${w}">${i}${words === 2 ? `<b>${esc(n)}<small>${w}</small></b>` : esc(n) + (words && L.length < 4 && w.startsWith('reward') ? ' ' + w : '')}</span>`).join('')}</div>`;
  };

  // ---- lost. n: how many demons stand in the light, up to three (nothing for the boss, who is big). where: "Backstage, wave 14." again: "Try wave 14 again", or nothing when the chance is used. fig: a figure instead of the demon, for a good endless show
  const lost = d =>
    `<div class="pict${d.fig ? ' warm' : ''}">${d.fig || `<i class="beam"></i><canvas data-demon="${esc(d.demon)}" data-tall="${d.n ? (d.n > 1 ? 100 : 124) : 178}" data-n="${d.n || 1}" data-feet="${d.n ? 72 : 58}" aria-hidden="true"></canvas>`}${crowd(d.fig ? 'all' : d.again ? 'one' : '')}</div><div class="r"><h2>${esc(d.title)}</h2><p class="line">${d.best ? '<b class="best">New best!</b> ' : ''}<b>${esc(d.where)}</b> ${esc(d.text)}</p>${pays(d.pay, 1)}${d.tip ? `<p class="line tip">${gift}<span>${line(d.tip)}</span></p>` : ''}${d.again ? `<button class="yes" data-do="again">${PLAY}<span>${esc(d.again)}${d.small ? `<small>${esc(d.small)}</small>` : ''}</span></button>` : ''}<div class="two"><button class="alt" data-do="maps">Maps</button><button class="${d.again ? 'alt' : 'yes'}" data-do="over-now">Start over</button></div></div>`;

  // ---- won. star: {name, n}, next: {name, pic}, fresh: the light stick that is new
  const won = d =>
    `<div class="pict warm"><i class="rays"></i>${d.fig || ''}${crowd('all')}</div><div class="r"><div class="head"><h2>You won!</h2>${sticks(d.lit, d.fresh)}</div><p class="line">${line(d.text)}</p>${d.star && !d.next ? `<p class="line">Star of the show: <b class="best">${esc(d.star.name)}</b>, ${esc(d.star.n)} demons</p>` : ''}${pays(d.pay, 2)}${d.next ? `<p class="newmap2"><img src="${esc(d.next.pic)}" alt=""><span>New map<b>${esc(d.next.name)}</b></span></p>` : ''}<div class="two"><button class="alt" data-do="maps">Maps</button><button class="yes" data-do="onward">${PLAY}<span>Keep going<small>Endless waves for a record</small></span></button></div></div>`;

  // ---- the curtain of light: closes, build() runs behind it, opens. build always runs, also when the page is hidden
  let todo = null,
    timer = 0;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // wait: gives a promise. The curtain stays shut until it is kept, but never longer than a second
  function curtain(build, wait) {
    const e = $('cur');
    if (!e) return build();
    if (todo) {
      todo.push(build);
      return;
    }
    todo = [build];
    clearTimeout(timer);
    e.className = 'shut' + (still() ? ' plain' : '');
    timer = setTimeout(
      () => {
        const L = todo;
        todo = null;
        try {
          for (const f of L) f();
        } finally {
          // two pictures later the new screen is really there
          let gone = 0;
          const open = () => {
            if (gone++ || todo) return;
            e.classList.replace('shut', 'open');
            timer = setTimeout(() => (e.className = ''), 320);
          };
          Promise.race([wait && wait(), new Promise(ok => setTimeout(ok, wait ? 1000 : 0))]).then(() => {
            requestAnimationFrame(() => requestAnimationFrame(open));
            setTimeout(open, 250);
          });
        }
      },
      still() ? 150 : 200
    );
  }

  // ---- one golden line beside the echoes: "+340 while you were away". Several come one after the other
  // now: an answer to a tap, it does not wait for its turn
  const said = [];
  let busy = 0;
  function plus(text, now) {
    const e = $('plus');
    if (now && e) {
      clearTimeout(busy);
      busy = 0;
      said.length = 0;
    }
    if (text && !said.includes(text)) said.push(text);
    if (busy || !e || !said.length) return;
    e.textContent = said.shift();
    e.className = 'on';
    busy = setTimeout(() => {
      e.className = '';
      busy = setTimeout(() => {
        busy = 0;
        plus();
      }, 350);
    }, 4000);
  }

  // the class of each window, for sheet(html, cls)
  const cls = {
    wait: 'gig g-wait',
    tiers: 'gig g-tiers',
    pause: 'gig g-pause',
    sound: 'gig g-sound',
    howto: 'gig g-how',
    book: 'gig g-big g-book',
    fighters: 'gig g-big g-fighters',
    ups: 'gig g-big ups',
    picks: 'gig g-big g-picks',
    done: 'gig g-ask',
    ask: 'gig g-ask',
    lost: 'gig g-lost',
    won: 'gig g-won'
  };
  return {maps, menu, wait, tiers, pause, sound, howto, ask, lost, won, curtain, plus, cls};
})();
