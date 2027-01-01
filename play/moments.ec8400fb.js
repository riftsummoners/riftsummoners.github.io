/* The biggest moments of a match, each over the whole screen: the Rift tears open, and the light sticks that rise when a star steps on stage.
   No rules in here. d is what the match lends: calm, play, flash, shake, bits, wait, skipper, bar(p) and door() (where your Rift button is). */
window.bigMoments = d => {
  const INK = '#0b0822',
    // what shines behind the Rift: the world of the Honmoon for you, Gwi-Ma's fire for your rival
    WORLD = [
      {img: 'art/rift/gold.webp', c: '#ffe39a', c2: '#7de8d2', bits: ['#ffe39a', '#c9a6ff', '#fff'], kind: 'shard'},
      {img: 'art/rift/red.webp', c: '#ff8fc4', c2: '#ff2f6a', bits: ['#ff5fa8', '#ffb45a', '#ff2f6a'], kind: 'ember'}
    ];
  // The tear: how far the edge is from the middle at each height, right and left, 0 to 50. The same jagged line as the small crack behind a Rift card.
  const EDGE = [
    [-2, 0, 0],
    [7, 8, 5],
    [13, 7, 14],
    [22, 25, 13],
    [29, 20, 31],
    [39, 44, 27],
    [46, 38, 48],
    [54, 50, 40],
    [61, 35, 49],
    [70, 39, 24],
    [78, 17, 28],
    [87, 20, 8],
    [93, 6, 11],
    [102, 0, 0]
  ];
  // wide: half the width of the tear in % of the screen, more: a border around it in px
  const tear = (wide, more = 0, high = 1) => {
    const at = (y, k, s) =>
      `calc(50% + ${(s * (k / 50) * wide).toFixed(2)}% + ${(s * more * Math.min(1, k / 9)).toFixed(1)}px) ${(50 + (y - 50) * high).toFixed(1)}%`;
    return `polygon(${[...EDGE.map(([y, r]) => at(y, r, 1)), ...[...EDGE].reverse().map(([y, , l]) => at(y, l, -1))].join(',')})`;
  };
  // Every step of the tear: [when, half width, height]
  const steps = (l, more) => l.map(([offset, w, h = 1, easing = 'ease-out']) => ({offset, clipPath: tear(w, more, h), easing}));

  /* The Rift opens, once in a match for each side: a thread of light, a crack, and the world behind it bursts through.
     Yours then flies into the Rift button, so everybody sees where to tap. */
  async function opens(p, fast) {
    const o = document.getElementById('ban'),
      W = WORLD[p],
      q = fast ? 0.6 : 1,
      T = 2300 * q,
      half = Math.min(40, (330 / innerWidth) * 100),
      im = new Image();
    im.src = W.img;
    await Promise.race([im.decode().catch(() => {}), new Promise(r => setTimeout(r, 1200))]);
    o.className = 'ro' + (p ? ' foe' : '');
    o.style.setProperty('--c', W.c);
    o.style.setProperty('--c2', W.c2);
    o.innerHTML = `<i class="ro-g"></i><div class="ro-w"><i class="ro-e2"></i><i class="ro-e"></i><div class="ro-v"><img src="${W.img}" alt=""></div></div><div class="ro-t"><h2>${
      p ? 'Your rival’s' : 'Your'
    } Rift<br>is open</h2><p>${p ? 'They' : 'You'} can now Rift Summon</p></div>`;
    o.hidden = false;
    const $ = s => o.querySelector(s),
      end = () => {
        o.hidden = true;
        o.className = '';
        o.innerHTML = '';
      };
    d.play('open');
    if (d.calm) {
      for (const [s, m] of [
        ['.ro-v', 0],
        ['.ro-e', 5],
        ['.ro-e2', 11]
      ])
        $(s).style.clipPath = tear(half, m);
      await d.wait(1700);
      return end();
    }
    const all = [],
      A = (e, k, t) => {
        const a = e.animate(k, {fill: 'both', ...t, duration: t.duration * q, delay: (t.delay || 0) * q});
        all.push(a);
        return a;
      },
      sk = d.skipper(),
      // a thread, a crack that waits for a breath, then it bursts
      way = [
        [0, 0.15, 0, 'cubic-bezier(.5,0,.2,1)'],
        [0.1, 0.35, 1, 'ease-in-out'],
        [0.2, 1.4, 1, 'ease-in-out'],
        [0.25, 1, 1, 'cubic-bezier(.2,.9,.2,1)'],
        [0.34, half * 1.16, 1.06, 'ease-in-out'],
        [0.45, half * 0.95, 1, 'ease-in-out'],
        [1, half * 1.05, 1.02]
      ];
    A(o, [{opacity: 0}, {opacity: 1}], {duration: 140});
    A($('.ro-v'), steps(way, 0), {duration: 2300});
    A($('.ro-e'), steps(way, 5), {duration: 2300});
    A($('.ro-e2'), steps(way, 12), {duration: 2300});
    // we fall into it a little
    A(
      $('.ro-v img'),
      // (Gwi-Ma's grin has to stay in sight, so his comes closer only a little)
      [{scale: 1}, {scale: 1.06, offset: 0.25}, {scale: p ? 1.1 : 1.24, offset: 0.4, easing: 'ease-out'}, {scale: p ? 1.2 : 1.5}],
      {duration: 2300}
    );
    A($('.ro-g'), [{opacity: 0}, {opacity: 0.35, offset: 0.22}, {opacity: 1, offset: 0.34}, {opacity: 0.75}], {duration: 2300});
    A(
      $('.ro-t'),
      [
        {opacity: 0, scale: 1.7},
        {opacity: 1, scale: 0.96, offset: 0.7},
        {opacity: 1, scale: 1}
      ],
      {duration: 260, delay: 820, easing: 'cubic-bezier(.2,.8,.3,1)'}
    );
    try {
      await sk.nap(620);
      if (!sk.on) {
        d.flash(W.c, 0.62, 420);
        d.shake(o, 13);
        d.bits(W.kind, W.bits, 46, {x: innerWidth / 2, y: innerHeight * 0.48, v: 980, up: 60, life: 2.1});
        d.bits('spark', W.bits, 26, {x: innerWidth / 2, y: innerHeight * 0.48, v: 760, life: 1.1});
        await sk.nap(T / q - 640);
      }
      // and it folds up: yours into the button that brings Rift cards, your rival's into nothing
      const to = !p && d.door(),
        w = $('.ro-w');
      A($('.ro-t'), [{opacity: 1}, {opacity: 0}], {duration: 120});
      A(o, [{backgroundColor: getComputedStyle(o).backgroundColor}, {backgroundColor: '#0b082200'}], {duration: 330});
      A($('.ro-g'), [{opacity: 0.75}, {opacity: 0}], {duration: 200});
      await Promise.race([
        A(
          w,
          to
            ? [
                {transform: 'none', easing: 'cubic-bezier(.5,0,.9,.5)'},
                {transform: `translate(${to.x - innerWidth / 2}px,${to.y - innerHeight / 2}px) scale(.06)`, opacity: 1, offset: 0.92},
                {transform: `translate(${to.x - innerWidth / 2}px,${to.y - innerHeight / 2}px) scale(.02)`, opacity: 0}
              ]
            : [{transform: 'none'}, {transform: 'scale(0,1.08)'}],
          {duration: to ? 360 : 200, easing: 'cubic-bezier(.5,0,.9,.6)'}
        ).finished.catch(() => {}),
        new Promise(r => setTimeout(r, 700))
      ]);
      if (to) {
        d.play('magic', 0.45, 1.3);
        d.bits('spark', W.bits, 18, {x: to.x, y: to.y, v: 300, life: 0.8});
        to.e.animate(
          [
            {scale: 1, filter: 'none'},
            {scale: 1.35, filter: 'brightness(1.9)', offset: 0.35},
            {scale: 1, filter: 'none'}
          ],
          {duration: 460, easing: 'ease-out'}
        );
      }
    } finally {
      sk.end();
      all.forEach(a => a.cancel());
      end();
    }
  }

  /* Light sticks along the lower edge, in the colours of whoever is on stage. They come up, and sway until the scene ends. */
  function sticks(o, pal, n = 0) {
    const w = document.createElement('div');
    w.className = 'lsk';
    n = n || Math.max(11, Math.min(26, Math.round(innerWidth / 46)));
    w.innerHTML = Array.from({length: n}, (_, i) => {
      const back = i % 2,
        h = (back ? 11 : 8.5) + Math.random() * 3.5;
      return `<i class="${back ? 'b' : ''}" style="left:${(((i + 0.5) / n) * 104 - 2 + (Math.random() - 0.5) * 3).toFixed(1)}%;height:${h.toFixed(1)}vh;--k:${pal[i % pal.length]};--t:${(-Math.random() * 1.1).toFixed(2)}s"><b></b></i>`;
    }).join('');
    o.append(w);
    return w;
  }

  return {opens, sticks, tear, WORLD, INK};
};
