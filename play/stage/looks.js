/* What the upgrades of a show do to the FIGURE itself. (What it throws is in attacks.js.)

   The main branch, the one with the most steps, changes the clothes: art/look-ID-B.webp, one row of six poses for each step.
     1 stands  2 winds up  3 strikes  4 follows through  5 cheers  6 jumps
     tools/looks.mjs makes these files and writes looks-list.js. A look that is not in that list, or not loaded yet, falls back to
     today's sheet, and a piece in the color of the branch grows on the back instead (PIECE below). So every step shows, with or without the new pictures.
   The second branch is a sash in its own color: one end for step 1, two for step 2. On a painted look only the ends show, behind the figure.
   Two branches with the same number of steps: the one that led first stays the main one (top), so nobody changes clothes back and forth.
   Evolution 2 keeps its own figure with the piece for steps 1 and 2, evolution 3 for steps 1 to 3. Then they change into the painted look, with a line around it:
   the fighter's own color for the second, gold for the third.
   A final form keeps its own sheet and wears the pieces.

   Everything is put together once for each pose and kept (KEEP), so drawing a fighter stays one picture. */
(() => {
  const {sin, cos, PI, max, min, round} = Math,
    TAU = PI * 2,
    INK = '#1c0a2e',
    LIST = window.LOOKS_LIST || {},
    BODY = window.LOOKS_BODY || {},
    COLORS = Object.fromEntries(CAST.fighters.map(w => [w.id, w.colors])),
    KIND = Object.fromEntries(CAST.fighters.map(w => [w.id, w.attack])),
    EVO = [null, null, 0, '#ffd75a'], // the line for evolutions 1 to 3. 0: the fighter's own color
    KEEP = 200,
    TALL = 146, // a body is about this high in the pictures that are kept
    // poses painted a little too high because of a long weapon: fighter, branch, step, pose, and how many dots down they go
    DROP = {'yul-1-5-3': 11, 'niko-0-5-3': 5};
  let base = null; // (id, form) => today's sheet, given by game.js

  /* ---- which looks somebody has ---- */
  // of: {id, form, path, t, top}. b, n: main branch and its step, b2, n2: the second
  const steps = c => {
    const t = c.t || [0, 0, 0];
    let b = c.top | 0,
      d = -1;
    for (let i = 0; i < 3; i++) if (t[i] > t[b]) b = i;
    for (let i = 0; i < 3; i++) if (i !== b && t[i] && (d < 0 || t[i] > t[d])) d = i;
    return {b, n: t[b], b2: d, n2: d < 0 ? 0 : t[d]};
  };
  // the painted look somebody wears, if there is one. Evolutions 2 and 3 are already dressed better than its first two or three steps
  const worn = (c, k) => (k.n && c.form < 4 && (c.form < 2 || k.n > c.form) ? need(c.id, k.b) : null);
  const tones = (id, b) => FX.skinOf({kind: KIND[id], t: [0, 1, 2].map(i => +(i === b))}).c;

  /* ---- the painted looks. Loaded when somebody may need them, forgotten when nobody does ---- */
  const files = {};
  const name = (id, b) => `look-${id}-${b + 1}`;
  function need(id, b) {
    const n = name(id, b);
    if (!LIST[n]) return null;
    if (files[n]) return files[n];
    const i = new Image();
    i.room = LIST[n];
    i.ok = false;
    i.ready = new Promise(r => {
      // it is used only when it is ready to draw, so nothing stutters
      i.onload = () =>
        (i.decode?.() || Promise.resolve())
          .catch(() => 0)
          .then(() => {
            i.ok = true;
            r(i);
          });
      i.onerror = () => {
        i.bad = true;
        r(i);
      };
    });
    ART(i, 'art/' + n + '.webp');
    return (files[n] = i);
  }
  // everybody on the stage, and the three ways somebody who is being looked at could go
  function load(crew, sel) {
    const use = new Set();
    for (const c of crew) {
      const k = steps(c);
      if (k.n && c.form < 4) (use.add(name(c.id, k.b)), need(c.id, k.b));
    }
    if (sel && sel.form < 4) for (let b = 0; b < 3; b++) if (sel.t[b] || !sel.t.some(n => n > 2)) (use.add(name(sel.id, b)), need(sel.id, b));
    return use;
  }
  function tidy(crew, sel) {
    const use = load(crew, sel);
    for (const n in files) if ((files[n].ok || files[n].bad) && !use.has(n)) delete files[n]; // one that failed is asked for again in the next show
  }

  /* ---- pieces, drawn small and without soft edges, so they look like the figures: one dot here is one dot there. A body is 59 dots high ---- */
  const DOTS = 59,
    SIZE = 150, // the paper a piece is drawn on
    MID = SIZE / 2;
  const poly = (g, c, ...p) => {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.fill();
  };
  const oval = (g, c, x, y, rx, ry = rx) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, TAU);
    g.fill();
  };
  // single things, tip to the right, l long. c: main, light, deep
  const THING = {
    sword(g, l, c) {
      poly(g, c[0], 5, -2.2, l - 4, -2.2, l, 0, l - 4, 2.2, 5, 2.2);
      poly(g, c[1], 5, -2.2, l - 4, -2.2, l, 0, 5, 0);
      poly(g, '#ffd75a', 3, -4, 5.4, -4, 5.4, 4, 3, 4);
      poly(g, c[2], -1, -1.2, 3, -1.2, 3, 1.2, -1, 1.2);
    },
    dagger(g, l, c) {
      poly(g, c[0], 4, -3, l * 0.6, -3, l, 0, l * 0.6, 3, 4, 3);
      poly(g, c[1], 4, -3, l * 0.6, -3, l, 0, 4, 0);
      poly(g, c[2], 0, -1.6, 4, -1.6, 4, 1.6, 0, 1.6);
    },
    shard(g, l, c) {
      poly(g, c[0], 1, 0, l * 0.45, -4, l, -1, l * 0.6, 3.4);
      poly(g, c[1], 1, 0, l * 0.45, -4, l, -1);
      poly(g, c[2], 1, 0, l * 0.6, 3.4, l * 0.62, 0.6);
    },
    ice(g, l, c) {
      poly(g, c[0], 0, -3.4, l, 0, 0, 3.4);
      poly(g, c[1], 0, -3.4, l, 0, 0, -0.8);
    },
    rock(g, l, c) {
      poly(g, c[2], 0, -5, l * 0.7, -4, l, -1, l * 0.9, 3, 0, 5);
      poly(g, c[0], 0, -5, l * 0.7, -4, l, -1, 0, 0);
    },
    feather(g, l, c) {
      oval(g, c[0], l * 0.55, 0, l * 0.46, 3.6);
      oval(g, c[1], l * 0.55, -1.2, l * 0.4, 1.8);
      poly(g, c[2], 0, -0.7, l * 0.8, -0.7, l * 0.8, 0.7, 0, 0.7);
    },
    petal(g, l, c) {
      oval(g, c[2], l * 0.6, 0, l * 0.42, 5.2);
      oval(g, c[0], l * 0.62, -0.8, l * 0.36, 3.8);
      oval(g, c[1], l * 0.74, -1.4, l * 0.16, 1.6);
    },
    bolt(g, l, c) {
      poly(g, c[0], 0, -2, l * 0.5, -4.6, l * 0.44, -1, l, -1.6, l * 0.4, 4, l * 0.48, 1, 0, 2);
      poly(g, c[1], 2, -1, l * 0.44, -3, l * 0.4, 0, l * 0.8, -0.8, l * 0.44, 1);
    },
    rocket(g, l, c) {
      poly(g, c[0], 2, -2.6, l - 5, -2.6, l - 5, 2.6, 2, 2.6);
      poly(g, c[1], l * 0.4, -2.6, l * 0.55, -2.6, l * 0.55, 2.6, l * 0.4, 2.6);
      poly(g, c[2], l - 5, -3.6, l, 0, l - 5, 3.6);
      poly(g, c[2], 0, -4.4, 5, -2, 5, 2, 0, 4.4);
    },
    card(g, l, c) {
      poly(g, c[0], l - 13, -5, l, -5, l, 5, l - 13, 5);
      poly(g, c[1], l - 13, -5, l - 6, 0.6, l, -5);
      poly(g, c[2], l - 7.5, -1, l - 4.5, -1, l - 4.5, 2, l - 7.5, 2);
      poly(g, c[2], 0, -0.8, l - 13, -0.8, l - 13, 0.8, 0, 0.8);
    },
    // a crescent, open side to the back
    moon(g, l, c) {
      const x = l - 8;
      poly(g, c[2], 0, -1, x, -1, x, 1, 0, 1);
      for (const [col, r, y] of [
        [c[2], 9, 0],
        [c[0], 7.8, -0.8]
      ]) {
        g.fillStyle = col;
        g.beginPath();
        g.arc(x, y, r, -2, 2);
        g.arc(x - 5, y, r * 0.93, 1.35, -1.35, true);
        g.fill();
      }
      g.strokeStyle = c[1];
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(x, 0, 7, -1.5, 0.2);
      g.stroke();
    }
  };
  // the builders. n: step 1 to 5, w: 0 to 2, the moment of a wave. The middle of the paper is the back, between the shoulders. Forward is right
  const fan = thing => (g, n, c) => {
    const k = [1, 2, 3, 5, 7][n - 1],
      l = [27, 27, 28, 30, 33][n - 1] - (thing === 'card' || thing === 'moon' ? 3 : 0),
      from = [2.05, 2.4, 2.85, 3.15, 3.4][n - 1],
      to = [2.05, 1, 0.85, 0.3, -0.26][n - 1];
    for (let i = 0; i < k; i++) {
      const a = k > 1 ? from + ((to - from) * i) / (k - 1) : from;
      g.save();
      g.rotate(-a);
      g.translate(4, 0);
      THING[thing](g, l, c);
      g.restore();
    }
  };
  const ribbon = (g, n, c, w) => {
    const k = [1, 2, 2, 3, 4][n - 1],
      L = [27, 30, 34, 38, 42][n - 1];
    for (let i = 0; i < k; i++) {
      const up = -5 - i * (n > 3 ? 8 : 6) + (k > 2 ? 9 : 4),
        l = L * (1 - 0.1 * (i % 2)),
        wave = x => sin((x / l) * 4.4 - (w * TAU) / 3 + i) * 4 * (x / l),
        y = x => -7 + (up * x) / l + wave(x),
        z = x => (2 + 2.6 * (x / l)) * (n > 2 ? 1.15 : 1);
      for (const [col, a, b] of [
        [i % 2 ? c[2] : c[0], -1, 1],
        [i % 2 ? c[0] : c[1], -1, -0.25]
      ]) {
        const p = [];
        for (let x = 0; x <= l; x += 2) p.push(-x, y(x) + z(x) * a);
        p.push(-l + 4, y(l) + z(l) * (a + b) * 0.5);
        for (let x = l; x >= 0; x -= 2) p.push(-x, y(x) + z(x) * b);
        poly(g, col, ...p);
      }
    }
  };
  const cape = (g, n, c, w) => {
    const l = [23, 26, 30, 33, 34][n - 1],
      b = [16, 18, 21, 25, 30][n - 1],
      s = (w - 1) * 1.4;
    poly(g, c[2], 5, -8, -6, -8, -b + s, l * 0.55, -b - 3 + s, l, -b * 0.5, l - 3, -b * 0.2 + s, l, 5, l - 4);
    poly(g, c[0], 4, -8, -5, -8, -b * 0.8 + s, l * 0.6, -b * 0.84 + s, l - 3, -b * 0.45, l - 5, -3, l - 4, 3, l * 0.4);
    poly(g, c[1], -5, -8, -7, -6, -b + s, l * 0.55, -b - 3 + s, l, -b + 1 + s, l - 2, -b + 3 + s, l * 0.55);
    // the shoulders
    for (let i = 0; i < min(3, n - 1); i++) poly(g, i % 2 ? c[1] : c[0], -4, -4 - i * 2, -9 - i * 4 - n, -9 - i * 4, -2, -10 - i);
  };
  const flags = (g, n, c, w) => {
    const k = [1, 2, 3, 4, 5][n - 1],
      l = [25, 27, 30, 34, 38][n - 1];
    for (let i = 0; i < k; i++) {
      const a = k > 1 ? 2.55 - (1.75 * i) / (k - 1) : 2.2,
        x = cos(a) * l,
        y = -sin(a) * l,
        f = 13 + n;
      g.strokeStyle = '#ffd75a';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(x, y);
      g.stroke();
      const q = sin((w * TAU) / 3 + i) * 1.4;
      poly(g, i % 2 ? c[2] : c[0], x, y, x - f, y + 1 + q, x - f + 4, y + 5 + q, x - f, y + 9 + q, x * 0.76, y * 0.76 + 1);
      poly(g, i % 2 ? c[0] : c[1], x, y, x - f, y + 1 + q, x - f + 1.4, y + 3 + q, x * 0.94, y * 0.94);
    }
  };
  const wings = (g, n, c, w) => {
    const k = [2, 3, 4, 5, 6][n - 1],
      l = [22, 25, 29, 33, 38][n - 1];
    for (const d of n > 2 ? [1, -1] : [-1])
      for (let i = k - 1; i >= 0; i--) {
        const a = 0.95 - i * 0.36 + (w - 1) * 0.05,
          z = l * (1 - i * 0.1) * (d > 0 ? 0.72 : 1);
        g.save();
        g.translate(d * 3, -3 + i);
        g.scale(d, 1);
        g.rotate(-a);
        poly(g, i % 2 ? c[2] : c[0], 0, -2.4, z * 0.7, -4.4, z, 0.6, z * 0.6, 3, 0, 2.4);
        poly(g, i % 2 ? c[0] : c[1], 2, -1.8, z * 0.7, -3.8, z * 0.9, -0.4, 2, -0.2);
        g.restore();
      }
  };
  const halo = how => (g, n, c, w) => {
    const r = [14, 16, 19, 22, 26][n - 1],
      y = -11;
    g.translate(-2, y);
    if (how === 'cloud') {
      const k = 4 + n;
      for (const [col, z, up] of [
        [c[2], 1, 0],
        [c[0], 0.78, -1],
        [c[1], 0.36, -3]
      ])
        for (let i = 0; i < k; i++) {
          const a = 3.5 - (3.9 * i) / (k - 1);
          oval(g, col, cos(a) * r, -sin(a) * r * 0.72 + up, (5 + n) * z, (4.4 + n * 0.8) * z);
        }
      return;
    }
    if (how === 'sun' || how === 'moon') {
      const k = how === 'sun' ? 6 + n * 2 : 1 + n * 2;
      for (let i = 0; i < k; i++) {
        const a = how === 'sun' ? (i * TAU) / k + 0.2 : PI * 1.12 - (PI * 1.24 * i) / (k - 1);
        g.save();
        g.rotate(-a);
        if (how === 'sun') poly(g, i % 2 ? c[2] : c[0], r - 1, -2.6, r + 4 + n * 1.4, 0, r - 1, 2.6);
        else oval(g, i % 2 ? c[1] : c[2], r + 3 + (i % 2), 0, 2 + n * 0.2);
        g.restore();
      }
    }
    if (how === 'disc') {
      oval(g, c[2], 0, 0, r);
      oval(g, INK, 0, 0, r * 0.84);
      g.strokeStyle = c[0];
      for (let i = 1; i < 2 + n / 2; i++) {
        g.lineWidth = 1;
        g.beginPath();
        g.arc(0, 0, r * 0.84 - i * 3, w * 0.7 + i, w * 0.7 + i + 4.2);
        g.stroke();
      }
      g.strokeStyle = c[0];
      g.lineWidth = 2 + n * 0.3;
      g.beginPath();
      g.arc(0, 0, r - 1, 0, TAU);
      g.stroke();
      return;
    }
    // rope: a coil. The others: a ring with a light upper edge
    g.strokeStyle = c[2];
    g.lineWidth = 3.4 + n * 0.5;
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.stroke();
    g.strokeStyle = c[0];
    g.lineWidth = 2 + n * 0.4;
    if (how === 'rope') g.setLineDash([4, 2.4]);
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.stroke();
    if (how === 'rope') {
      if (n > 2) {
        g.beginPath();
        g.arc(-3, 3, r * 0.68, 0, TAU);
        g.stroke();
      }
      return;
    }
    g.strokeStyle = c[1];
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(0, 0, r, PI * 1.05, PI * 1.75);
    g.stroke();
  };
  const horns = (g, n, c) => {
    const l = [16, 19, 23, 27, 32][n - 1];
    for (const d of [-1, 1]) {
      const z = d > 0 ? 0.8 : 1;
      g.save();
      g.translate(d * 4, -5);
      g.scale(d * z, z);
      for (const [col, a] of [
        [c[2], 1],
        [c[0], 0.72],
        [c[1], 0.3]
      ]) {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(0, 4 * a);
        g.quadraticCurveTo(l * 1.05, 5 * a, l, -l * 0.95);
        g.quadraticCurveTo(l * 0.7, -4 * a, 0, -4 * a - 1);
        g.fill();
      }
      g.restore();
    }
  };
  // one builder for each branch. The three of one fighter never have the same outline
  const PIECE = {
    sori: [fan('sword'), ribbon, cape],
    hana: [halo('moon'), ribbon, fan('moon')],
    bom: [halo('disc'), ribbon, fan('dagger')],
    taeon: [fan('shard'), cape, wings],
    roan: [ribbon, fan('petal'), wings],
    geon: [flags, halo('rope'), horns],
    yul: [cape, fan('ice'), wings],
    niko: [halo('disc'), flags, ribbon],
    jun: [fan('rock'), halo('rope'), cape],
    biseul: [halo('cloud'), fan('bolt'), wings],
    tiger: [flags, wings, fan('feather')],
    siwan: [fan('rocket'), fan('card'), halo('sun')]
  };
  // the second branch: a band around the waist, tied behind, with one or two ends that blow back
  const sash = (g, n, c, w) => {
    for (let i = n - 1; i >= 0; i--) {
      const l = [11, 19][n - 1] - i * 4,
        s = sin((w * TAU) / 3 + i) * 1.3;
      poly(g, i ? c[2] : c[0], -4, -1, -4 - l * 0.6, 3 + i * 5 + s, -5 - l, 8 + i * 5 + s, -3 - l, 12 + i * 4 + s, -4 - l * 0.4, 7 + i * 4, -3, 2);
      poly(g, i ? c[0] : c[1], -4, -1, -4 - l * 0.6, 3 + i * 5 + s, -5 - l, 8 + i * 5 + s, -4 - l * 0.55, 4.6 + i * 5 + s);
    }
    poly(g, c[0], -5, -1.6, 2, -1.6, 2, 1.6, -5, 1.6);
    poly(g, c[2], -5, 0.6, 2, 0.6, 2, 1.6, -5, 1.6);
    oval(g, c[0], -5, 0, 3);
    oval(g, c[1], -5, -0.6, 1.5);
  };
  // the tiger wears it as a blanket on his back, with a tassel for each step
  const blanket = (g, n, c, w) => {
    const b = [8, 11][n - 1],
      l = [9, 13][n - 1],
      cloth = (col, i, y) => {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(-b + i, -3);
        g.quadraticCurveTo(0, -9, b - i, -5);
        g.lineTo(b - i, l - y);
        g.quadraticCurveTo(0, l - y + 3, -b + i, l - y);
        g.fill();
      };
    cloth('#ffd75a', 0, 0);
    cloth(c[0], 1.4, 2);
    cloth(c[2], 4, 5);
    for (let i = 0; i <= n + 1; i++) oval(g, '#ffd75a', -b + 1 + ((2 * b - 2) * i) / (n + 1), l + 2.4 + ((w + i) % 2), 1.4, 2.2);
  };

  // hard dots in the colors of the piece, and a dark line around everything
  const pieces = {};
  function piece(id, b, n, w, front) {
    const key = `${id}${b}${n}${w}${front ? 'f' : ''}`;
    if (pieces[key]) return pieces[key];
    const c = tones(id, b),
      e = Object.assign(document.createElement('canvas'), {width: SIZE, height: SIZE}),
      g = e.getContext('2d', {willReadFrequently: true});
    g.save();
    g.translate(MID, MID);
    (front ? (id === 'tiger' ? blanket : sash) : PIECE[id][b])(g, n, c, w);
    g.restore();
    const D = g.getImageData(0, 0, SIZE, SIZE),
      d = D.data,
      rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
      pal = [...c, '#ffd75a', INK].map(rgb),
      on = new Uint8Array(SIZE * SIZE);
    for (let i = 0; i < on.length; i++) {
      on[i] = d[i * 4 + 3] > 120 ? 1 : 0;
      if (!on[i]) continue;
      const far = q => (q[0] - d[i * 4]) ** 2 + (q[1] - d[i * 4 + 1]) ** 2 + (q[2] - d[i * 4 + 2]) ** 2,
        q = pal.reduce((a, b) => (far(b) < far(a) ? b : a));
      d.set([...q, 255], i * 4);
    }
    const ink = rgb(INK);
    for (let i = 0; i < on.length; i++)
      if (!on[i]) d.set(on[i - 1] || on[i + 1] || on[i - SIZE] || on[i + SIZE] ? [...ink, 255] : [0, 0, 0, 0], i * 4);
    g.putImageData(D, 0, 0);
    return (pieces[key] = e);
  }

  // the same on a painted look: soft ribbons from the belt, behind the figure, so only the ends show
  const tails = (g, [x, y], dot, n, c, w) => {
    g.save();
    g.globalCompositeOperation = 'destination-over'; // what is drawn first lies on top
    g.translate(x - dot * 2, y);
    g.scale(dot, dot);
    g.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const l = [29, 31][n - 1] - i * 5,
        s = sin((w * TAU) / 3 + i * 2) * 1.2,
        y1 = 5 + i * 9 + s,
        p = new Path2D(
          `M0,-2C${-l * 0.35},${-5 + i * 3} ${-l * 0.6},${y1 + 3} ${-l},${y1 - 3}L${-l + 3.5},${y1 + 1}L${-l - 1},${y1 + 4.5}C${-l * 0.6},${y1 + 9} ${-l * 0.3},${4 + i * 4} 0,2.5Z`
        ),
        G = g.createLinearGradient(-l, 0, 0, 0);
      G.addColorStop(0, c[0]);
      G.addColorStop(1, c[2]);
      g.fillStyle = G;
      g.fill(p);
      g.strokeStyle = INK;
      g.lineWidth = 2;
      g.stroke(p);
    }
    g.restore();
  };

  /* ---- one pose, put together ---- */
  const made = new Map(),
    num = (s, i) => parseInt(s.slice(i * 2, i * 2 + 2), 36) / 1000;
  // which of the six poses fits what today's sheet would show: row 0 stands, 1 attacks (six frames in half a second), 2 cheers, 3 is silenced
  const pose = (row, fr) => (row === 1 ? (fr < 2.3 ? 1 : fr < 3.6 ? 2 : fr < 5.1 ? 3 : 0) : row === 2 ? (fr >= 2 && fr < 5 ? 5 : 4) : 0);
  // the picture of somebody with everything they wear, or null if they wear nothing yet. w: the moment of a wave
  function dressed(c, row, fr, w = 0) {
    const k = steps(c);
    if (!k.n) return null;
    const f = c.form > 3 ? c.path : c.form,
      look = worn(c, k),
      on = !!look?.ok,
      im = on ? look : base(c.id, f);
    if (!im.ok) return null;
    const r = on ? k.n - 1 : row,
      p0 = on ? pose(row, fr) : (fr % 6) | 0,
      // Rumi's sword is missing in the painted wind-up, so she stands with it until she strikes. When that pose is painted again, this line can go
      q = on && c.id === 'sori' && p0 === 1 && !(k.b === 1 && k.n === 5) ? 0 : p0,
      cat = c.id === 'tiger';
    if ((on && !k.n2) || row === 1) w = 0; // nothing waves during an attack: too short to see, and three times as many pictures
    // a face without a second picture of its own: the form is part of the name because of the line around it
    const key = `${c.id}${f}${on ? 'L' : ''}${k.b}${k.n}${k.b2}${k.n2}/${r}${q}${w}`;
    let e = made.get(key);
    if (e) {
      made.delete(key);
      made.set(key, e);
      return e;
    }
    const cols = im.room.cols || 6,
      rows = im.room.rows || 4,
      body = on ? im.room : BODY[`${c.id}-${f}`],
      cw = im.naturalWidth / cols,
      ch = im.naturalHeight / rows,
      tall = (body?.tall || 0.58) * ch,
      z = min(1, TALL / tall),
      dot = (tall * z) / DOTS,
      // today's boxes have a lot of air around the figure, the new ones have none
      cut = on ? [-0.02, -0.04, 1.02, 1.08] : cat ? [-0.28, -0.34, 1.22, 0.88] : [-0.06, -0.1, 1, 0.88],
      drop = (on && DROP[`${c.id}-${k.b}-${k.n}-${q}`]) || 0,
      X = cut[0] * cw,
      Y = cut[1] * ch,
      W = (cut[2] - cut[0]) * cw,
      H = (cut[3] - cut[1]) * ch;
    e = document.createElement('canvas');
    e.width = round(W * z);
    e.height = round(H * z);
    const g = e.getContext('2d'),
      at = i => {
        const p = body?.at ? (r * cols + q) * 4 + i * 2 : -1;
        return p < 0
          ? [((i ? 0.5 : 0.47) * cw - X) * z, (((im.room.feet || 0.82) - (i ? 0.42 : 0.6) * (tall / ch)) * ch - Y) * z]
          : [(num(body.at, p) * cw - X) * z, (num(body.at, p + 1) * ch - Y + drop) * z];
      },
      put = (p, [x, y], s = 1) => {
        g.imageSmoothingEnabled = false;
        const S = SIZE * dot * s;
        g.drawImage(p, round(x - S / 2), round(y - S / 2), S, S);
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
      },
      self = () => g.drawImage(im, q * cw, r * ch, cw, ch, -X * z, (drop - Y) * z, cw * z, ch * z);
    const there = !body?.at || num(body.at, (r * cols + q) * 4 + 1) > 0;
    if (!on && there) {
      const [x, y] = at(0);
      put(piece(c.id, k.b, k.n, w), cat ? [x - dot * 4, y - dot * 3] : [x, y], cat ? 1.15 : 1);
    }
    const rim = on && (EVO[c.form] === 0 ? COLORS[c.id][0] : EVO[c.form]);
    g.imageSmoothingQuality = 'high';
    self();
    if (rim) {
      // the outline of the figure in one color, a little bigger, behind it
      const s = document.createElement('canvas');
      s.width = e.width;
      s.height = e.height;
      const y = s.getContext('2d'),
        d = max(1.6, dot);
      for (let i = 0; i < 8; i++) y.drawImage(e, cos((i * TAU) / 8) * d, sin((i * TAU) / 8) * d);
      y.globalCompositeOperation = 'source-in';
      y.fillStyle = rim;
      y.fillRect(0, 0, s.width, s.height);
      g.globalCompositeOperation = 'destination-over';
      g.drawImage(s, 0, 0);
      g.globalCompositeOperation = 'source-over';
    }
    if (k.n2 && there && on) tails(g, at(1), dot, k.n2, tones(c.id, k.b2), w);
    else if (k.n2 && there) put(piece(c.id, k.b2, k.n2, w, true), cat ? [at(1)[0] - dot * 9, at(1)[1] - dot * 1] : at(1));
    // it answers like one of the loaded sheets, with a single box
    const face = on ? im.room.face?.[k.n - 1] : im.room.face,
      feet = im.room.feet * ch - Y;
    e.ok = true;
    e.naturalWidth = e.width;
    e.naturalHeight = e.height;
    e.still = on;
    e.room = {
      cols: 1,
      rows: 1,
      feet: feet / H,
      size: (im.room.size * ch) / H,
      tall: tall / H,
      face: face && [(face[0] * cw - X) / W, (face[1] * ch - Y) / H]
    };
    if (made.size >= KEEP) made.delete(made.keys().next().value);
    made.set(key, e);
    return e;
  }

  /* ---- for the map ---- */
  const last = new WeakMap(),
    was = new WeakMap();
  // instead of (im, row, fr) of today's sheet. t: the clock
  function frame(c, im, row, fr, t) {
    const e = dressed(c, row, fr, FX.calm ? 0 : ((t * 4 + (c.uid || 0) * 1.7) | 0) % 3),
      r = e ? [e, 0, 0] : [im, row, fr];
    last.set(c, r);
    return r;
  }
  // an upgrade was bought: remember how they looked, for the moment of the change
  const change = c => was.set(c, last.get(c));
  // that moment, u seconds after buying: they duck in the old clothes, stand up tall and white for a blink, and spring back in the new ones
  function snap(c, u, big) {
    const A = 0.075,
      Z = A + (big ? 0.1 : 0.055),
      s = {sx: 1, sy: 1, white: 0, old: null};
    if (!(u >= 0) || u > 0.75) return s;
    if (FX.calm) {
      s.white = max(0, 0.35 * (1 - u / 0.2));
      return s;
    }
    if (u < A) {
      const k = 1 - (1 - u / A) ** 2;
      s.sy = 1 - 0.2 * k;
      s.sx = 1 + 0.14 * k;
      s.old = was.get(c) || null;
    } else if (u < Z) {
      s.white = 1;
      s.sy = 1.17;
      s.sx = 0.88;
    } else {
      const q = u - Z,
        k = Math.exp(-q * 8) * cos(q * 21);
      s.sy = 1 + 0.17 * k;
      s.sx = 1 - 0.12 * k;
    }
    return s;
  }

  /* ---- for the panel ---- */
  // a still picture on a small canvas. how: 'bust', or 'next' for the buttons, down to the knees. It paints itself again when a picture arrives
  function paint(cv, c, how, d = 2) {
    const k = steps(c),
      f = c.form > 3 ? c.path : c.form,
      look = worn(c, k),
      sheet = base(c.id, f),
      key = [c.id, f, c.t, k.b, how, !!look?.ok, !!sheet.ok, cv.clientWidth].join();
    if (cv.dataset.look === key) return;
    cv.dataset.look = key;
    for (const i of [look, sheet]) if (i && !i.ok && !i.bad) i.ready?.then(() => cv.dataset.look === key && paint(cv, c, how, d));
    const w = (cv.width = round(cv.clientWidth * d) || 80),
      h = (cv.height = round(cv.clientHeight * d) || 80),
      g = cv.getContext('2d'),
      e = dressed(c, 0, 0) || sheet;
    g.clearRect(0, 0, w, h);
    if (!e.ok) return;
    const R = e.room,
      cw = e.naturalWidth / (R.cols || 6),
      ch = e.naturalHeight / (R.rows || 4),
      tall = (R.tall || BODY[`${c.id}-${f}`]?.tall || 0.58) * ch,
      cat = c.id === 'tiger',
      face = R.face || [0.5, R.feet - (0.8 * tall) / ch],
      // how much of the figure is in the picture, in bodies
      see = how === 'bust' ? (cat ? 1.05 : 0.74) : cat ? 1.5 : 1.1,
      z = min(h / (tall * see), (w / (tall * see)) * (how === 'bust' ? 1 : 1.06)),
      x = how === 'bust' ? face[0] * cw - tall * 0.04 : cw / 2;
    let zz = z,
      y = how === 'bust' ? face[1] * ch + tall * (cat ? 0.02 : 0.1) : R.feet * ch - tall * (cat ? 0.72 : 0.68);
    if (how === 'next' && e !== sheet) {
      // big hats, wings and lions have to fit on the button too
      const d = e.getContext('2d').getImageData(0, 0, cw, ch).data,
        end = R.feet * ch - tall * 0.13;
      let top = ch,
        wide = 1;
      for (let j = 0; j < end; j++)
        for (let i = 0; i < cw; i++)
          if (d[(j * cw + i) * 4 + 3] > 120) {
            top = min(top, j);
            wide = max(wide, Math.abs(i - x));
          }
      const fit = min(h / (end - top + 2), w / 2 / wide);
      if (fit < z) {
        zz = max(fit, z * 0.62);
        y = end - h / 2 / zz;
      }
    }
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(e, 0, 0, cw, ch, w / 2 - x * zz, h / 2 - y * zz, cw * zz, ch * zz);
  }

  // how somebody would look with one more step in branch b
  const after = (c, b) => ({id: c.id, form: c.form, path: c.path, top: c.top, t: c.t.map((n, i) => n + (i === b))});

  window.LOOKS = {
    after,
    use: f => (base = f),
    steps,
    frame,
    change,
    snap,
    paint,
    load,
    tidy,
    dressed,
    has: (id, b) => !!LIST[name(id, b)],
    throws: id => !!LIST['throw-' + id],
    // for the tests
    files,
    made,
    PIECE
  };
})();
