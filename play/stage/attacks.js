/* THE ATTACKS.
   Every fighter throws one solid thing. It leaves their hand, flies, and lands with one small pop.
   Upgrades bought in the show change the thing itself. The highest step decides (HOW GROWN below): it grows, the picture changes at
   step 2 and 3, the edge gets the color of the branch, and step 5 has a thick white edge. The branch also decides the trail.
   A second branch hangs one or two beads on it. Fire, frost, sparks and curses are carried along.

   Pictures: art/attack-NAME.webp, one file per fighter, 4 boxes across and 2 down, everything points to the right.
     1 to step 1      2 step 2         3 from step 3    4 the hit
     5 demon form     6 robot form     7 god form       8 the piece that lies on the ground
   art/marks.webp has the marks demons wear, same grid:
     1 burning  2 frozen  3 chilled  4 shocked  5 cursed  6 stunned  7 gone  8 star
   How each thing flies and how big it is: the "throws" line of each fighter in cast.js.
   If a picture is missing, a plain colored token is drawn, so the game always works. */
(() => {
  const {show, shake, sin, cos, TAU, clamp, shots, events} = FX,
    C = CAST,
    INK = '#160722',
    HIT = 3,
    GROUND = 7;
  const M = {burn: 0, ice: 1, chill: 2, shock: 3, curse: 4, stun: 5, gone: 6, star: 7};
  const WHO = Object.fromEntries(C.fighters.map(w => [w.id, w])),
    old = {...shots},
    oldEv = {...events};
  const PATH = {demon: 4, robot: 5, god: 6},
    PCOL = {demon: '#ff4a2f', robot: '#38e8ff', god: '#ffd75a'};

  /* ---- pictures ---- */
  const files = {},
    made = {};
  const sheet = n =>
    files[n] ||
    (files[n] = (() => {
      const i = new Image(),
        f = 'art/' + (C.pictures?.[n] || n + '.webp');
      i.onload = () => {
        i.ok = true;
      };
      ART(i, f);
      return i;
    })());
  // one box of a sheet, ready to draw. rim: the color of the line around upgraded things, edge: how thick it is, as a part of the whole
  const EDGE = 0.035,
    room = (rim, edge) => 0.045 + (rim ? edge + (rim === '#ffffff' ? 0.02 : 0) : 0);
  function cut(n, k, rim, big, edge) {
    const id = n + k + rim + big + edge;
    if (made[id]) return made[id];
    const im = sheet(n);
    if (!im.ok) return null;
    const S = big ? 256 : 128,
      e = document.createElement('canvas');
    e.width = e.height = S;
    const z = e.getContext('2d'),
      own = n.startsWith('throw-'), // 5 steps across, 3 branches down
      cols = own ? 5 : 4,
      w = im.naturalWidth / cols,
      h = im.naturalHeight / (own ? 3 : 2),
      m = S * room(rim, edge),
      put = (a, b) => z.drawImage(im, (k % cols) * w, ((k / cols) | 0) * h, w, h, m + a, m + b, S - 2 * m, S - 2 * m);
    z.imageSmoothingQuality = 'high';
    if (rim) {
      // a white edge gets a thin dark line around it, so it stands out on the pale road
      for (const [r, c] of rim === '#ffffff'
        ? [
            [edge + 0.02, INK],
            [edge, rim]
          ]
        : [[edge, rim]]) {
        const q = document.createElement('canvas');
        q.width = q.height = S;
        const y = q.getContext('2d');
        y.imageSmoothingQuality = 'high';
        for (let i = 0; i < 20; i++)
          y.drawImage(
            im,
            (k % cols) * w,
            ((k / cols) | 0) * h,
            w,
            h,
            m + cos((i * TAU) / 20) * r * S,
            m + sin((i * TAU) / 20) * r * S,
            S - 2 * m,
            S - 2 * m
          );
        y.globalCompositeOperation = 'source-in';
        y.fillStyle = c;
        y.fillRect(0, 0, S, S);
        z.drawImage(q, 0, 0);
      }
    }
    put(0, 0);
    return (made[id] = e);
  }
  // s: how wide the thing is on the field
  function draw(g, n, k, x, y, s, o = {}) {
    const rim = o.rim || '',
      edge = o.edge || EDGE,
      p = cut(n, k, rim, s > 50 ? 1 : 0, edge),
      a = o.a ?? 1;
    if (a <= 0 || s <= 0) return;
    g.save();
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = a;
    g.translate(x, y);
    if (o.sq) g.scale(1, o.sq);
    if (o.r) g.rotate(o.r);
    if (o.fx < 0) g.scale(-1, 1);
    if (o.fy < 0) g.scale(1, -1);
    if (p) {
      const z = (s * 1.02) / (1 - 2 * room(rim, edge));
      g.drawImage(p, -z / 2, -z / 2, z, z);
    } else token(g, s, o.c || '#ffd75a', k);
    g.restore();
  }
  function token(g, s, c, k) {
    g.lineWidth = s * 0.14;
    g.strokeStyle = INK;
    g.fillStyle = c;
    g.beginPath();
    if (k === HIT)
      for (let i = 0; i < 16; i++) {
        const a = (i * TAU) / 16,
          r = i % 2 ? s * 0.26 : s * 0.48;
        g.lineTo(cos(a) * r, sin(a) * r);
      }
    else if (k === GROUND) g.ellipse(0, 0, s * 0.46, s * 0.28, 0, 0, TAU);
    else g.arc(0, 0, s * 0.4, 0, TAU);
    g.closePath();
    g.stroke();
    g.fill();
  }
  FX.pict = draw;
  FX.boxOf = (id, f) => PATH[f] ?? clamp((f || 1) - 1, 0, 2);
  FX.picOf = id => WHO[id]?.throws?.picture || 'attack-' + id;
  FX.spins = id => (WHO[id]?.throws?.fly || 'spin') === 'spin';
  const mark = (g, k, x, y, s, o) =>
    draw(g, 'marks', M[k], x, y, s, {
      c: {burn: '#ff8a2a', ice: '#bfefff', chill: '#8fe0ff', shock: '#ffe14d', curse: '#9a5aff', stun: '#ffe14d', gone: '#cbb8ff', star: '#fff2a8'}[
        k
      ],
      ...o
    });

  /* ---- who throws what ---- */
  const W = c => WHO[c?.id],
    T = c => W(c)?.throws || {fly: 'spin', size: 30},
    pic = c => T(c).picture || 'attack-' + c.id,
    box = c => (c.form > 3 ? PATH[c.path] : (c.A?.g || 1) - 1),
    col = c => (c.form > 3 ? PCOL[c.path] : W(c)?.colors?.[0] || '#ffd75a');
  /* ---- HOW GROWN: step 0 to 5 in this show, and 6 for a final form ---- */
  const SIZE = [0.86, 1, 1.12, 1.27, 1.42, 1.6, 1.42],
    RIM = [0, 0.03, 0.036, 0.044, 0.056, 0.06, 0.04];
  const up = c => FX.skinOf(c),
    top = c => (c.form > 3 ? 6 : up(c)?.n || 0),
    tone = c => (c.form > 3 ? PCOL[c.path] : up(c)?.c[0] || col(c)), // the color of its rings and trails
    rim = c => (c.form > 3 ? PCOL[c.path] : up(c) ? (up(c).n > 4 ? '#ffffff' : up(c).c[0]) : ''),
    grow = c => SIZE[top(c)];
  // what the thing carries: only what the upgrades or the final form added, one at a time
  const LOAD = c => {
    const f = c.A?.fx || {},
      k = c.kind;
    return f.curse
      ? 'curse'
      : f.burn && k !== 'flame'
        ? 'burn'
        : f.shock && k !== 'bolt'
          ? 'shock'
          : (f.ice || f.chill) && k !== 'frost'
            ? 'chill'
            : '';
  };
  // art/throw-ID.webp has a thing of its own for every step of every branch. Until it is there, or loaded, the thing of the evolution
  const what = c => {
    const n = 'throw-' + c.id,
      u = c.form > 3 ? null : up(c);
    return u?.n && LOOKS.throws(c.id) && sheet(n).ok ? [n, u.b * 5 + u.n - 1] : [pic(c), box(c)];
  };
  const thing = (g, c, x, y, s, o = {}) => draw(g, ...what(c), x, y, s, {rim: rim(c), edge: RIM[top(c)], c: col(c), ...o});
  FX.weapon = thing;
  FX.toneOf = tone;
  // it starts in the fighter's hand and settles a little above the road
  const hand = (q, x, y, sc) => {
    const c = q.c,
      k = clamp(1 - Math.hypot(x - c.x, y - c.y) / 46);
    return [x + (c.face || 1) * 14 * sc * k, y - (18 + 18 * k) * sc];
  };
  // the trail. b: the branch. One wedge, two thin ones, or a row of dots. n: the step
  function streak(g, x, y, a, s, L, c = '#ffffff', b = 0, n = 0) {
    g.save();
    g.globalAlpha = n ? 0.6 : 0.4;
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = c;
    g.beginPath();
    if (b === 2)
      for (let i = 1; i < 5; i++) {
        const r = s * (0.15 - i * 0.024),
          X = -s * 0.3 - L * i * 0.24;
        g.moveTo(X + r, 0);
        g.arc(X, 0, r, 0, TAU);
      }
    else
      for (const o of b ? [-0.24, 0.24] : [0]) {
        g.moveTo(-L, o * s * 0.7);
        g.lineTo(0, (o - (b ? 0.1 : 0.24)) * s);
        g.lineTo(0, (o + (b ? 0.1 : 0.24)) * s);
      }
    g.fill();
    g.restore();
  }
  // a second branch: one or two beads in its color, right behind the thing
  function beads(g, u, x, y, a, s) {
    if (!u?.n2) return;
    g.lineWidth = 1.8;
    g.strokeStyle = INK;
    g.fillStyle = u.c2[0];
    for (let i = 0; i < u.n2; i++) {
      const d = s * (0.62 + i * 0.26);
      g.beginPath();
      g.arc(x - cos(a) * d, y - sin(a) * d, clamp(s * 0.09, 2.4, 3.6), 0, TAU);
      g.stroke();
      g.fill();
    }
  }
  function carry(g, c, x, y, a, s, t) {
    const k = LOAD(c);
    if (!k) return;
    const d = s * 0.52,
      X = x - cos(a) * d,
      Y = y - sin(a) * d;
    if (k === 'burn') mark(g, 'burn', X, Y, s * (0.8 + 0.1 * sin(t * 26)), {r: a - Math.PI / 2});
    else mark(g, k, X, Y, s * 0.5, {r: k === 'chill' ? t * 5 : sin(t * 14) * 0.3});
  }
  // one thing in the air, going in direction a
  function fly(g, c, x, y, a, s, t, L = 1.2) {
    s = Math.min(s, 48);
    const f = T(c).fly,
      left = cos(a) < 0,
      u = up(c),
      n = top(c),
      way = f === 'spin' ? {r: t * 15 * (left ? -1 : 1)} : f === 'point' ? {r: a, fy: left ? -1 : 1} : {r: sin(t * 11) * 0.22, fx: left ? -1 : 1};
    if (L) {
      streak(g, x, y, a, s, s * L * (1 + 0.07 * n), n ? tone(c) : '#ffffff', u?.b, n);
      // from step 4 on a copy of it follows close behind
      if (n > 3) thing(g, c, x - cos(a) * s * 0.42, y - sin(a) * s * 0.42, s * 0.86, {...way, a: 0.4, rim: ''});
      beads(g, u, x, y, a, s);
    }
    carry(g, c, x, y, a, s, t);
    thing(g, c, x, y, s, way);
  }
  // a pop: grows fast, holds, and is gone
  const pop = (n, k, x, y, s, D = 0.2, o = {}) =>
    show(
      D,
      (g, u) => draw(g, n, k, x, y, s * (u < 0.3 ? 0.5 + (u / 0.3) * 0.5 : 1 + (u - 0.3) * 0.12), {...o, a: u > 0.75 ? (1 - u) * 4 : 1}),
      o.under ? 0 : 1
    );
  // the things on the map a player can tap have no picture of their own, they get the star
  const hit = (c, x, y, s, D, o) => (W(c) ? pop(pic(c), HIT, x, y, s, D, {c: col(c), ...o}) : pop('marks', M.star, x, y, s, D, o));
  // with very much going on, small things are left out
  const busy = () => FX.shows() > 60;
  // something bursts: the picture never gets bigger than a demon and a half, a thin ring shows how far it reaches
  const boom = (c, x, y, r, D = 0.2, o = {}) => {
    hit(c, x, y - 12, Math.min(r * 1.6, 40 + 4 * top(c)), D, o);
    if (!busy()) line(x, y, r, tone(c), 2.2, 0.22);
  };
  // solid lines: dark edge, color, light middle
  const wire = (g, p, w, c) => {
    g.lineCap = g.lineJoin = 'round';
    for (const [z, k] of [
      [w + 3.4, INK],
      [w, c],
      [w * 0.36, '#ffffff']
    ]) {
      g.lineWidth = z;
      g.strokeStyle = k;
      g.stroke(p);
    }
  };
  const zigzag = (x0, y0, x1, y1) => {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 20)),
      p = new Path2D(),
      l = Math.hypot(x1 - x0, y1 - y0) || 1,
      nx = -(y1 - y0) / l,
      ny = (x1 - x0) / l;
    p.moveTo(x0, y0);
    for (let i = 1; i < n; i++) {
      const o = (i % 2 ? 1 : -1) * (4 + Math.random() * 5),
        u = i / n;
      p.lineTo(x0 + (x1 - x0) * u + nx * o, y0 + (y1 - y0) * u + ny * o);
    }
    p.lineTo(x1, y1);
    return p;
  };
  const bolt = (x0, y0, x1, y1, w, c, D = 0.17) => {
    const a = zigzag(x0, y0, x1, y1),
      b = zigzag(x0, y0, x1, y1);
    show(D, (g, u) => wire(g, u < 0.5 ? a : b, u > 0.8 ? w * 0.6 : w, c));
  };
  const line = (x, y, r, c, w = 4, D = 0.3, sq = 1 / Sim.FLAT) =>
    show(
      D,
      (g, u) => {
        const k = 1 - (1 - u) ** 2,
          p = new Path2D();
        p.ellipse(x, y, r * k, r * k * sq, 0, 0, TAU);
        g.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1;
        for (const [z, q] of [
          [w + 3, INK],
          [w, c]
        ]) {
          g.lineWidth = z;
          g.strokeStyle = q;
          g.stroke(p);
        }
      },
      0
    );
  const wavy = (x, y, r, c, D, w = 4) =>
    show(
      D,
      (g, u) => {
        const k = 1 - (1 - u) ** 2,
          p = new Path2D();
        for (let i = 0; i <= 64; i++) {
          const a = (i * TAU) / 64,
            z = r * k * (1 + 0.055 * sin(a * 8));
          p.lineTo(x + cos(a) * z, y + (sin(a) * z) / Sim.FLAT);
        }
        p.closePath();
        g.lineJoin = 'round';
        g.globalAlpha = u > 0.65 ? (1 - u) / 0.35 : 1;
        g.lineWidth = w + 3;
        g.strokeStyle = INK;
        g.stroke(p);
        g.lineWidth = w;
        g.strokeStyle = c;
        g.stroke(p);
      },
      0
    );
  const chips = (x, y, n, c, v = 60) => {
    if (busy() || FX.calm) return;
    const A = Array.from({length: n}, (_, i) => [(i * TAU) / n + Math.random(), v * (0.6 + Math.random() * 0.5)]);
    show(0.34, (g, u) => {
      g.fillStyle = c;
      g.strokeStyle = INK;
      g.lineWidth = 1.6;
      for (const [a, d] of A) {
        g.beginPath();
        g.arc(x + cos(a) * d * u, y + sin(a) * d * u * 0.8 - 26 * u * (1 - u) * 4, 3.4 * (1 - u * 0.6), 0, TAU);
        g.stroke();
        g.fill();
      }
    });
  };

  /* ---- in the air ---- */
  const own = (k, f) => {
    shots[k] = (g, q, cs, sc, t) => (W(q.c) ? f(g, q, sc, t, cs) : old[k]?.(g, q, cs, sc, t));
  };
  own('blade', (g, q, sc, t) => {
    const [x, y] = hand(q, q.x, q.y, sc);
    fly(g, q.c, x, y, q.a, Math.max(T(q.c).size, q.w * 1.7) * grow(q.c) * sc * clamp(q.go / 26, 0.3, 1), t);
  });
  own('ring', (g, q, sc, t) => {
    const [x, y] = hand(q, q.x, q.y, sc),
      a = q.u < 0.5 ? q.a : q.a + Math.PI;
    fly(g, q.c, x, y, a, Math.max(T(q.c).size, q.w * 1.8) * grow(q.c) * sc, t, q.hang > 0 ? 0 : 1);
  });
  own('stick', (g, q, sc, t) => {
    const [x, y] = hand(q, q.x, q.y, sc);
    fly(g, q.c, x, y, Math.atan2(q.vy, q.vx), T(q.c).size * (q.c.A.sticks > 6 ? 0.68 : 0.8) * grow(q.c) * sc, t);
  });
  own('missile', (g, q, sc, t) => {
    if (q.late > 0) return;
    const [x, y] = hand(q, q.x, q.y, sc);
    fly(g, q.c, x, y, q.a, T(q.c).size * grow(q.c) * sc * ((q.A.n || 1) > 4 ? 0.82 : 1), t);
  });
  own('lob', (g, q, sc, t) => {
    if (q.u < 0) return;
    const u = clamp(q.u),
      h = sin(u * Math.PI) * (q.mini ? 24 : 54) + (1 - u) * 34 * sc,
      x = q.x + (1 - u) * (q.c.face || 1) * 12 * sc,
      y = q.y - h - 4;
    g.save();
    g.fillStyle = 'rgba(16,4,46,.38)';
    g.beginPath();
    g.ellipse(q.x, q.y, 10 * sc * (0.5 + u * 0.5), 4.4 * sc * (0.5 + u * 0.5), 0, 0, TAU);
    g.fill();
    g.restore();
    if (q.mini) return mark(g, 'star', x, y, 15 * sc, {r: t * 10});
    const a = Math.atan2(y - (q.py ?? y - 1), x - (q.px ?? x - (q.c.face || 1)));
    q.px = x;
    q.py = y;
    fly(g, q.c, x, y, a, T(q.c).size * grow(q.c) * sc, t * 0.6, 0.9);
  });
  own('run', (g, q, sc, t, cs) => {
    const c = q.c,
      A = q.A;
    if (q.look === 'case') return old.run(g, q, cs, sc, t);
    const k = c.kind,
      face = q.lx === undefined ? c.face || 1 : q.x - q.lx > 0.15 ? 1 : q.x - q.lx < -0.15 ? -1 : q.fc || 1;
    q.lx = q.x;
    q.fc = face;
    q.gone = (q.gone || 0) + 1;
    if (k === 'slam' || q.look === 'quake') {
      if (q.sx === undefined || Math.hypot(q.x - q.sx, q.y - q.sy) > 19) {
        q.sx = q.x;
        q.sy = q.y;
        spike(c, q.x, q.y, (A.w || 30) * 1.35 * sc, 0.5);
      }
      return;
    }
    // it jumps down from the fighter onto the road, then runs
    q.in = Math.min(1, (q.in || 0) + 0.09);
    const j = 1 - q.in,
      x = q.x + (c.x - q.x) * j,
      y = q.y + (c.y - 26 * sc - q.y) * j - sin(q.in * Math.PI) * 26,
      s = Math.min(54, Math.max(T(c).size, (A.w || 24) * 2.05) * grow(c) * sc),
      n = top(c);
    g.save();
    g.fillStyle = 'rgba(16,4,46,.4)';
    g.beginPath();
    g.ellipse(x, q.y + 2, s * 0.36, s * 0.13, 0, 0, TAU);
    g.fill();
    g.restore();
    if (k === 'charge') {
      const hop = Math.abs(sin(t * 15)) * 5 * sc;
      const a = face > 0 ? 0 : Math.PI;
      streak(g, x, y - s * 0.36, a, s * 0.7, s * 0.95, n ? tone(c) : '#ffffff', up(c)?.b, n);
      if (q.in >= 1 && q.gone % 9 === 0 && !busy()) pop('marks', M.gone, q.x - face * s * 0.36, q.y - 4, 12 * sc, 0.2, {c: '#cbbfe6'});
      // from step 3 on young ones run after it, one more with every step
      q.tr ||= [];
      q.tr.unshift([q.x, q.y, face]);
      const far = Math.round((s * 0.6) / Math.max(1.5, Math.hypot(q.x - (q.tr[1]?.[0] ?? q.x), q.y - (q.tr[1]?.[1] ?? q.y))));
      if (n > 2 && n < 6)
        for (let i = n - 2; i; i--) {
          const p = q.tr[Math.min(40, far * i)];
          if (p) thing(g, c, p[0], p[1] - s * 0.2 - Math.abs(sin(t * 15 + i)) * 4 * sc, s * 0.52, {fx: p[2]});
        }
      if (q.tr.length > 44) q.tr.pop();
      beads(g, up(c), x, y - s * 0.36, a, s);
      if (LOAD(c) === 'burn') mark(g, 'burn', x - face * s * 0.42, y - s * 0.4, s * 0.5, {r: face * -1.2});
      thing(g, c, x, y - s * 0.36 - hop, s, {fx: face, r: sin(t * 15) * 0.07});
    } else fly(g, c, x, y - s * 0.38, face > 0 ? 0 : Math.PI, s, t * 0.7, 0.9);
  });
  // a thing that drops out of the sky onto a marked spot
  own('sky', (g, q, sc, t) => {
    const u = clamp(1 - q.t / q.T),
      c = q.c,
      r = q.A.r,
      s = clamp(r * 1.3, 38, 76) * sc,
      Y = q.y - 14 * sc - (1 - u * u) * 250,
      p = new Path2D();
    p.ellipse(q.x, q.y, r * (1.25 - u * 0.35) * 0.8, r * (1.25 - u * 0.35) * 0.56, 0, 0, TAU);
    g.save();
    g.fillStyle = 'rgba(16,4,46,.28)';
    g.fill(p);
    g.setLineDash([9, 6]);
    g.lineDashOffset = -t * 50;
    for (const [w, k] of [
      [5, INK],
      [2.4, PCOL.god]
    ]) {
      g.lineWidth = w;
      g.strokeStyle = k;
      g.stroke(p);
    }
    g.restore();
    streak(g, q.x, Y, Math.PI / 2, s * 0.9, s * 1.5, PCOL.god, 0, 1);
    thing(
      g,
      c,
      q.x,
      Y,
      s,
      T(c).fly === 'up'
        ? {r: Math.PI}
        : T(c).fly === 'spin'
          ? {r: t * 12}
          : T(c).fly === 'point' && c.kind !== 'charge'
            ? {r: Math.PI / 2}
            : {r: sin(t * 9) * 0.15}
    );
  });
  own('beam', (g, q, sc, t) => {
    const f = Math.min(1, q.t * 7, (q.T - q.t) * 9 + 0.2),
      x0 = q.x + (q.c.face || 1) * 14 * sc,
      y0 = q.y - 30 * sc,
      x1 = q.x + cos(q.a) * q.A.len,
      y1 = q.y - 16 * sc + sin(q.a) * q.A.len,
      w = 10 * f * (1 + sin(t * 36) * 0.1),
      c = col(q.c),
      p = new Path2D();
    p.moveTo(x0, y0);
    p.lineTo(x1, y1);
    g.save();
    wire(g, p, w, c);
    g.restore();
    for (let i = 0; i < 3; i++) {
      const u = (i / 3 + t * 1.5) % 1;
      thing(g, q.c, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 22 * sc * f, {r: Math.atan2(y1 - y0, x1 - x0), fy: x1 < x0 ? -1 : 1});
    }
    draw(g, pic(q.c), HIT, x1, y1, 30 * sc * f, {r: t * 9, c});
  });
  own('hole', (g, q, sc, t) => {
    const cold = q.c.kind === 'frost',
      r = q.A.r * Math.min(1, (q.T - q.t) * 5, q.t * 6),
      a = cold ? '#7fd8ff' : '#c05aff',
      b = cold ? '#1c3f8a' : '#3a1070';
    g.save();
    g.translate(q.x, q.y - 4);
    g.scale(1, 0.66);
    g.lineCap = 'round';
    const E = (R, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(0, 0, Math.max(0, R), 0, TAU);
      g.fill();
    };
    // see-through, so the demons it swallows stay in view
    g.globalAlpha = 0.42;
    E(r, b);
    g.globalAlpha = 1;
    for (const [w, c] of [
      [6, INK],
      [3, a]
    ]) {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.beginPath();
      g.arc(0, 0, Math.max(0, r - 3), 0, TAU);
      g.stroke();
    }
    g.rotate(t * 5);
    for (let i = 0; i < 4; i++) {
      g.rotate(TAU / 4);
      g.strokeStyle = a;
      g.lineWidth = r * 0.07;
      g.beginPath();
      for (let k = 0; k <= 10; k++) {
        const z = r * (0.86 - k * 0.055),
          w = k * 0.17;
        g[k ? 'lineTo' : 'moveTo'](cos(w) * z, sin(w) * z);
      }
      g.stroke();
    }
    E(r * 0.24, INK);
    g.restore();
    thing(g, q.c, q.x, q.y - 20 * sc - 5 * sin(t * 4), 34 * sc, {r: t * 6});
  });
  own('work', (g, q, sc, t, cs) => {
    if (q.big) return old.work(g, q, cs, sc, t);
    if (q.u < 0) return;
    const u = clamp(q.u),
      y = q.y - sin(u * Math.PI) * 46 - 18 * sc;
    fly(g, q.c, q.x, y, Math.atan2(q.y1 - q.y0, q.x1 - q.x0), 24 * sc, t * 0.6, 0.8);
  });
  // hoops that stay around a fighter
  FX.orbit = (g, c, cs, sc, t) => {
    const n = c.n || 3,
      R = c.r || 74,
      w = C.fighters.find(f => f.attack === 'ring');
    for (let i = 0; i < n; i++) {
      const a = (c.orb || 0) + (i * TAU) / n;
      draw(g, w?.throws?.picture || 'attack-' + w?.id, 1, c.x + cos(a) * R, c.y + (sin(a) * R) / Sim.FLAT - 14 * sc, 32 * sc, {
        sq: 0.74,
        c: '#ff9af2'
      });
    }
  };
  // rocks that burst out of the ground
  const spike = (c, x, y, s, D, wait = 0) =>
    show(D + wait, (g, u, now) => {
      const k = clamp((now - wait) / D);
      if (now < wait) return;
      const h = k < 0.16 ? k / 0.16 : k > 0.7 ? (1 - k) / 0.3 : 1;
      g.save();
      g.beginPath();
      g.rect(x - s, y - s * 2, s * 2, s * 2 + 5);
      g.clip();
      thing(g, c, x, y - s * 0.4 + (1 - h) * s * 0.95, s, {});
      g.restore();
    });

  /* ---- landing ---- */
  Object.assign(events, {
    drum(e) {
      const c = e.c;
      const n = top(c);
      pop(pic(c), GROUND, e.x, e.y, 40 + 5 * n, 0.24, {c: col(c), under: 1, rim: rim(c), edge: RIM[n]});
      wavy(e.x, e.y, e.r, tone(c), 0.28, 1.6 + 0.3 * n);
      if (n > 3) wavy(e.x, e.y, e.r * 0.7, n === 5 ? '#ffffff' : tone(c), 0.28, 1.8);
    },
    slam(e, cs, sc) {
      const c = e.c,
        k = top(c),
        n = 4 + k,
        R = e.r * 0.66;
      show(
        0.6,
        (g, u) =>
          draw(g, pic(c), GROUND, e.x, e.y, Math.min(76, e.r * 0.8) * (u < 0.15 ? 0.5 + u / 0.3 : 1), {
            a: u > 0.6 ? (1 - u) / 0.4 : 1,
            c: col(c)
          }),
        0
      );
      line(e.x, e.y, e.r, tone(c), 2.4 + 0.4 * k, 0.28);
      if (c.kind === 'slam')
        for (let i = 0; i < n; i++) {
          const a = (i * TAU) / n + 0.3;
          spike(c, e.x + cos(a) * R, e.y + (sin(a) * R) / Sim.FLAT, 36 * grow(c) * (sc || 1), 0.42, (i % 3) * 0.03);
        }
      else pop(pic(c), box(c), e.x, e.y - 30, 50, 0.3, {rim: rim(c), edge: RIM[k]});
      if (k > 3) shake(1.5);
    },
    flame(e) {
      boom(e.c, e.x, e.y, e.r);
    },
    burst(e) {
      if (e.r < 20) return hit(e.c, e.x, e.y - 10, 20, 0.14);
      boom(e.c, e.x, e.y, e.r);
      chips(e.x, e.y - 10, 2 + top(e.c), '#ffd35a', Math.min(60, e.r * 1.4));
    },
    boom(e) {
      if (e.r < 12) hit(e.c, e.x, e.y - 16, 16 + 2 * top(e.c), 0.13, {r: Math.random() * 6});
      else boom(e.c, e.x, e.y, e.r, 0.2, {r: Math.random() * 6});
    },
    strike(e) {
      hit(e.c, e.x, e.y - 12, Math.min(82, e.r * 1.7), 0.24);
      line(e.x, e.y, e.r, PCOL.god, 3, 0.28);
      if (e.r > 60) shake(2.5);
    },
    pop(e) {
      hit(e.c, e.x, e.y - 8, Math.min(82, e.r * 1.6), 0.24);
      line(e.x, e.y, e.r, tone(e.c), 3, 0.28);
    },
    plant() {},
    punch(e) {
      pop('marks', M.star, e.x, e.y - 24, 34, 0.2);
    },
    fresh(e) {
      pop('marks', M.star, e.c.x, e.c.y - 74, 26, 0.3);
    },
    hype(e) {
      const q = e.e;
      line(q.x, q.y - 6, 60, '#ffd35a', 3, 0.4);
    },
    jig(e) {
      line(e.x, e.y, e.r, '#ff7ad9', 3, 0.35);
      for (let i = 0; i < 3; i++)
        FX.add('note', e.x + (i - 1) * 30, e.y - 40, {c: ['#ffc23a', '#ff7ad9', '#7fe9ff'][i], s: 10, vy: -36, T: 0.8, r: 0});
    },
    bolt(e, cs, sc) {
      const c = e.c,
        n = top(c),
        w = 2 + 0.42 * n,
        P = e.pts.map(p => (p[2] ? [p[2].x, p[2].y] : p)),
        k = c.form > 3 || n ? tone(c) : '#ffe14d',
        u = up(c);
      let x = c.x + (c.face || 1) * 27,
        y = c.y - 38;
      const X = x,
        Y = y;
      show(0.18, g => thing(g, c, X, Y, T(c).size * 0.72 * grow(c)));
      for (const [a, b] of P.slice(1)) {
        bolt(x, y, a, b - 14, w, k);
        // step 4 and 5 are two bolts at once, and a second branch adds a thin one in its own color
        if (n > 3) bolt(x, y, a, b - 14, w * 0.6, n === 5 ? '#ffffff' : k);
        if (u?.n2) bolt(x, y, a, b - 14, 0.7 + 0.5 * u.n2, u.c2[0]);
        hit(c, a, b - 14, 17 + 2 * n, 0.16);
        x = a;
        y = b - 14;
      }
    },
    zap(e) {
      bolt(e.x, e.y - 74, e.x1, e.y1 - 8, 4, '#ffe14d', 0.2);
      hit(e.c, e.x1, e.y1 - 10, 32, 0.22);
    },
    blackout(e) {
      for (const q of e.list) {
        bolt(e.c.x, e.c.y - 50, q.x, q.y - 16, 3, '#ffe14d', 0.24);
        hit(e.c, q.x, q.y - 16, 28, 0.22);
      }
    },
    gust(e) {
      const c = e.c;
      show(0.4, (g, u) => {
        const x = c.x + (e.x - c.x) * Math.min(1, u * 1.5),
          y = c.y + (e.y - c.y) * Math.min(1, u * 1.5) - 16;
        draw(g, pic(c), GROUND, x, y, 30 + u * 22, {r: u * 5, a: u > 0.7 ? (1 - u) / 0.3 : 1, c: '#bff4ff'});
      });
    },
    spill(e) {
      const a = Math.atan2(e.y1 - e.y, e.x1 - e.x);
      show(0.13, (g, u) => fly(g, e.c, e.x + (e.x1 - e.x) * u, e.y - 16 + (e.y1 - e.y) * u, a, 20, u * 3, 1.2));
    },
    reverb(e) {
      wavy(e.x, e.y, e.r, '#fff2c8', 0.4, 2.6);
    },
    again(e) {
      const c = e.c;
      pop('marks', M.star, c.x, c.y - 74, 20, 0.24);
    },
    hush(e) {
      line(e.x, e.y, e.r, '#ffffff', 3, 0.35);
    },
    curse(e) {
      show(0.5, (g, u) => mark(g, 'curse', e.x, e.y - 24 - u * 20, 24 + u * 16, {a: u > 0.5 ? (1 - u) * 2 : 1}));
    },
    melt(e) {
      pop('marks', M.star, e.x, e.y - 14, 46, 0.22);
      chips(e.x, e.y - 14, 7, '#dff7ff', 50);
    },
    ice() {},
    burn() {},
    thaw(e) {
      chips(e.e.x, e.e.y - 14, 5, '#bfefff', 34);
    },
    dizzy() {},
    shards(e) {
      const c = e.c;
      pop(pic(c), HIT, e.x, e.y - 12, 54, 0.22);
      chips(e.x, e.y - 12, 8, '#bfefff', 60);
    },
    flash(e) {
      hit(e.c, e.x, e.y - 8, Math.min(60, e.r * 1.5), 0.22);
    },
    work(e, cs, sc, S) {
      if (e.big) return oldEv.work(e, cs, sc, S);
      boom(e.c, e.x, e.y, e.r);
    }
  });
  // every hit on a demon gives one small pop, never more than one at a time on the same demon
  FX.hitArt = (e, c, sc) => {
    const q = e.e,
      n = FX.now();
    if (!W(c) || busy() || (q.popAt || 0) > n || q.hp <= 0 || (q.burn > 0 && e.d < q.burnP * 0.8)) return;
    q.popAt = n + 0.18;
    hit(c, e.x + (Math.random() - 0.5) * 8, e.y - (18 + Math.random() * 6) * sc, (20 + 2.4 * top(c)) * sc, 0.12, {r: Math.random() * 6});
  };
  // one small cloud, for pops nobody has time to look at
  FX.puff = (x, y, s, D = 0.13) => pop('marks', M.gone, x, y, s, D, {c: '#cbb8ff'});

  /* ---- things on the road ---- */
  const life = p => {
    p.age = Math.min(1, (p.age || 0) + 0.1);
    return Math.min(p.age, p.t * 4, 1);
  };
  FX.pool = (g, p, cs, sc, t) => {
    const k = life(p),
      f = 1 + sin(t * 13 + p.x) * 0.05;
    if (p.c?.kind === 'flame')
      draw(g, pic(p.c), GROUND, p.x, p.y - 5 * sc, Math.min(p.r * 2.1, 64) * sc * k, {
        sq: f,
        c: '#ff8a2a',
        rim: rim(p.c),
        edge: RIM[top(p.c)] * 0.6
      });
    else mark(g, 'burn', p.x, p.y - 9 * sc, p.r * 1.5 * sc * k, {sq: f});
  };
  FX.thicket = (g, p, cs, sc) => {
    const k = life(p);
    draw(g, pic(p.c), GROUND, p.x, p.y - 3 * sc, Math.min(p.r * 2.2, 58) * sc * k, {c: '#3fa04a', rim: rim(p.c), edge: RIM[top(p.c)]});
  };

  /* ---- what a demon wears ---- */
  FX.tint = e =>
    e.ice > 0 ? ['#a8ecff', 0.38] : e.burn > 0 ? ['#ff7a1a', 0.3] : e.curse > 0 ? ['#8a2aff', 0.34] : e.chill > 0 ? ['#5fc0ff', 0.36] : null;
  FX.wear = (g, e, s, h, t) => {
    const z = e.size || 1,
      x = e.x,
      top = e.y - h * 0.72 - 9 * s;
    if (e.ice > 0) mark(g, 'ice', x, e.y - h * 0.3, h * 0.86);
    if (e.burn > 0 && !(e.ice > 0)) mark(g, 'burn', x, e.y - 9 * s, 27 * s * z, {sq: 1 + sin(t * 17 + e.id) * 0.09});
    const L = [];
    if (e.chill > 0 && !(e.ice > 0)) L.push('chill');
    if (e.shock > 0) L.push('shock');
    if (e.curse > 0) L.push('curse');
    L.forEach((k, i) => mark(g, k, x + (i - (L.length - 1) / 2) * 15 * s, top + sin(t * 5 + i) * 1.5, 14.5 * s, {r: k === 'chill' ? t : 0}));
  };
  const wear2 = FX.wear2;
  FX.wear2 = (g, e, s, h, t) => {
    const d = e.dizzy;
    if (d > 0 || (e.stun > 0 && !(e.ice > 0) && !e.boss)) mark(g, 'stun', e.x, e.y - h * 0.7, 25 * s * (e.size || 1), {r: sin(t * 8) * 0.16});
    e.dizzy = 0;
    wear2(g, e, s, h, t);
    e.dizzy = d;
  };

  /* ---- the floor under a fighter: one ring in the color of the branch. Gold with five dots for a step 5 ---- */
  const ring = (g, x, y, r, s, c, w = 2.4) => {
    const p = new Path2D();
    p.ellipse(x, y, r * s, r * s * 0.5, 0, 0, TAU);
    g.lineWidth = w + 2.4;
    g.strokeStyle = 'rgba(22,7,34,.75)';
    g.stroke(p);
    g.lineWidth = w;
    g.strokeStyle = c;
    g.stroke(p);
  };
  FX.floor = (g, c, s, t, k) => {
    const n = up(c)?.n || 0;
    g.save();
    if (n > 4) {
      ring(g, c.x, c.y, 29, s, '#ffd75a', 3);
      g.lineWidth = 1.8;
      g.strokeStyle = INK;
      g.fillStyle = '#ffd75a';
      for (let i = 0; i < 5; i++) {
        const a = Math.PI / 2 + (i - 2) * 0.42;
        g.beginPath();
        g.arc(c.x + cos(a) * 29 * s, c.y + sin(a) * 14.5 * s, 3.2 * s, 0, TAU);
        g.stroke();
        g.fill();
      }
    } else ring(g, c.x, c.y, 25, s, k, 1.6 + 0.25 * n);
    g.restore();
  };
  FX.aura = (g, c, s) => {
    g.save();
    ring(g, c.x, c.y, 28, s, PCOL[c.path], 3.2);
    g.restore();
  };
  FX.gearBack = FX.gearFront = () => {};
  // load the pictures of everyone early
  FX.loadAttacks = () => {
    sheet('marks');
    for (const w of C.fighters) sheet(w.throws?.picture || 'attack-' + w.id);
  };
  FX.loadAttacks();
  FX.attackSheet = sheet;
})();
