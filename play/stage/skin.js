/* Upgrades you can see. From the first step on, what a fighter throws, the trail and the floor follow the branch they went for.
   b: branch 0, 1 or 2. n: its step, 1 to 5. c: its colors. n2, c2: the same for a second branch. How they are drawn is in attacks.js. */
(() => {
  const {
      add,
      burst,
      show,
      ringWave,
      blob,
      crescent,
      flame,
      zig,
      hoop,
      hexA,
      rnd,
      sin,
      cos,
      TAU,
      clamp,
      shots,
      events,
      starAt,
      column,
      outline,
      lit,
      norm,
      flake
    } = FX,
    {ell, box, P, out, fl, ln} = STAGE,
    INK = '#160722';
  // colors of every branch, and what flies around the fighter
  const SKIN = {
    blade: [
      [['#b98aff', '#f4eaff', '#5a2ad8'], 'spark'],
      [['#9ff6ff', '#ffffff', '#2fb8d8'], 'feather'],
      [['#ffd75a', '#fffbe0', '#e0761a'], 'shard']
    ],
    ring: [
      [['#ff8af0', '#fff2a8', '#8d6bff'], 'star'],
      [['#c98aff', '#f0ffe0', '#3fd0a0'], 'swirl'],
      [['#ff6a8a', '#ffffff', '#c0205a'], 'spark']
    ],
    drum: [
      [['#ff5a3a', '#fff0b0', '#a0204a'], 'spark'],
      [['#ff7ad9', '#c9fff4', '#4a6aff'], 'note'],
      [['#ffb02a', '#ffffff', '#c0501a'], 'shard']
    ],
    flame: [
      [['#ff4a5a', '#fff3a0', '#a01060'], 'ember'],
      [['#ff9a1a', '#ffe9a0', '#7a2a10'], 'drip'],
      [['#4fb8ff', '#ffffff', '#5a3aff'], 'ember']
    ],
    thorn: [
      [['#ff5a8a', '#ffe0ea', '#a00f4a'], 'heart'],
      [['#ffd75a', '#f0ffd0', '#3fa04a'], 'petal'],
      [['#b06aff', '#e0ffb0', '#4a1a7a'], 'petal']
    ],
    charge: [
      [['#ffc23a', '#fff6d0', '#b8501a'], 'spark'],
      [['#5affc0', '#f0fff8', '#1a8a7a'], 'feather'],
      [['#ff7a4a', '#ffe9d0', '#8a2a1a'], 'shard']
    ],
    frost: [
      [['#a8f0ff', '#ffffff', '#2a6aff'], 'flake'],
      [['#c0d0ff', '#ffffff', '#5a4aff'], 'shard'],
      [['#8affd8', '#fff0ff', '#a06aff'], 'note']
    ],
    words: [
      [['#7fe9ff', '#ffffff', '#4a4aff'], 'swirl'],
      [['#ff4a5a', '#ffe0d0', '#8a0f2a'], 'mark'],
      [['#ffc93f', '#ffffff', '#ff5a1a'], 'spark']
    ],
    slam: [
      [['#e0a05a', '#fff0d0', '#7a4a1a'], 'rock'],
      [['#5fc0ff', '#ffffff', '#1a4ad8'], 'badge'],
      [['#ffd23f', '#ffffff', '#e0601a'], 'star']
    ],
    bolt: [
      [['#9a7aff', '#ffffff', '#3a1ad0'], 'cloud'],
      [['#ffe14d', '#ffffff', '#e08a1a'], 'spark'],
      [['#7ffcff', '#ffffff', '#1a8aff'], 'bolt']
    ],
    pounce: [
      [['#4aa8ff', '#ffffff', '#1a3ad8'], 'spark'],
      [['#8a6aff', '#e8dcff', '#2a1070'], 'swirl'],
      [['#ffd75a', '#ffffff', '#3a6aff'], 'feather']
    ],
    burst: [
      [['#ff7ad9', '#fff6a8', '#7a5aff'], 'star'],
      [['#ffd23f', '#fffbe0', '#2fae6a'], 'coin'],
      [['#fff0c0', '#ffffff', '#ffb02a'], 'star']
    ]
  };
  const of = c => {
    if (!c?.t) return null;
    let b = c.top | 0, // with the same number of steps the branch that led first stays the main one, as in looks.js
      d = -1;
    for (let i = 0; i < 3; i++) if (c.t[i] > c.t[b]) b = i;
    for (let i = 0; i < 3; i++) if (i !== b && c.t[i] && (d < 0 || c.t[i] > c.t[d])) d = i;
    const n = c.t[b],
      K = SKIN[c.kind];
    return n && K ? {b, n, c: K[b][0], k: K[b][1], n2: d < 0 ? 0 : c.t[d], c2: d < 0 ? null : K[d][0]} : null;
  };
  const at4 = (g, x, y, r, s, f) => {
    g.save();
    g.translate(x, y);
    g.rotate(r || 0);
    g.scale(s, s);
    f();
    g.restore();
  };
  // one small thing: feather, note, coin and so on
  const item = (g, k, x, y, s, c, t) =>
    at4(g, x, y, 0, s, () => {
      if (k === 'feather') {
        g.rotate(sin(t * 3) * 0.5 - 0.7);
        out(g, P('M-11,3Q-2,-9 12,-4Q4,5 -11,3Z'), c[1], 1.5);
        ln(g, P('M-9,2L9,-3'), 1.2, c[2]);
      } else if (k === 'note') {
        out(g, P('M-6,6a4,3.200 0 1 0 4,-3V-9l8,3v5l-5.500,-2V6a4,3.200 0 0 1 -6.500,0Z'), c[0], 1.5);
      } else if (k === 'coin') {
        g.scale(Math.abs(cos(t * 4)) * 0.8 + 0.2, 1);
        out(g, ell(0, 0, 7.5), c[0], 1.6);
        ln(g, P('M0,-4V4'), 2, c[2]);
      } else if (k === 'heart') out(g, P('M0,8C-14,-2 -9,-13 0,-6C9,-13 14,-2 0,8Z'), c[0], 1.6);
      else if (k === 'petal') {
        g.rotate(t * 2);
        for (let i = 0; i < 5; i++) {
          g.rotate(TAU / 5);
          out(g, ell(0, -5, 3, 4.6), i % 2 ? c[0] : c[1], 1);
        }
        fl(g, ell(0, 0, 2.4), c[2]);
      } else if (k === 'flake') {
        flake(g, 0, 0, 9.5, INK, 4);
        flake(g, 0, 0, 8.5, c[1], 2);
      } else if (k === 'swirl') {
        const p = new Path2D();
        for (let a = 0; a < 9; a += 0.4) {
          const r = a * 0.95;
          p.lineTo(cos(a - t * 6) * r, sin(a - t * 6) * r);
        }
        ln(g, p, 5, INK);
        ln(g, p, 2.4, c[0]);
      } else if (k === 'mark') {
        ln(g, P('M-7,-7L7,7M7,-7L-7,7'), 7, INK);
        ln(g, P('M-7,-7L7,7M7,-7L-7,7'), 3.6, c[0]);
      } else if (k === 'rock') out(g, P('M-8,3L-5,-7L4,-8L9,0L4,7L-5,7Z'), c[0], 1.6);
      else if (k === 'badge') {
        out(g, P('M0,-9L8,-6V1Q7,7 0,10Q-7,7 -8,1V-6Z'), c[0], 1.6);
        starAt(g, 0, 0, 4, -1.57, c[1]);
      } else if (k === 'cloud') {
        for (const [a, b, r] of [
          [-6, 1, 5],
          [0, -3, 6.5],
          [6, 1, 5]
        ])
          out(g, ell(a, b, r), INK, 0.9);
        for (const [a, b, r] of [
          [-6, 1, 5],
          [0, -3, 6.5],
          [6, 1, 5]
        ])
          fl(g, ell(a, b, r), c[0]);
      } else if (k === 'bolt') out(g, P('M3,-11L-6,1H0L-3,11L7,-3H1Z'), c[0], 1.6);
      else if (k === 'ember' || k === 'drip') flame(g, 0, 7, 17, 5.5, c, t * 11, 1);
      else if (k === 'shard') {
        g.rotate(t * 1.6);
        out(g, P('M0,-10L4.500,0L0,10L-4.500,0Z'), c[0], 1.6);
        fl(g, P('M0,-10L0,10L-4.500,0Z'), c[1]);
      } else {
        starAt(g, 0, 0, 9.5, t * 2, INK);
        starAt(g, 0, 0, 7, t * 2, k === 'spark' ? c[1] : c[0]);
      }
    });

  /* ---- gear: a lit emblem on the floor, things in orbit, and at step 5 a big crest behind them ---- */
  FX.gearBack = (g, c, s, t) => {
    const k = of(c);
    if (!k) return;
    const C = k.c,
      y0 = c.y;
    g.save();
    g.translate(c.x, y0);
    g.scale(s, s * 0.46);
    lit(g);
    blob(g, C[2], 0, 0, 40 + k.n * 8, 0.34 + 0.1 * sin(t * 4));
    g.strokeStyle = C[0];
    g.lineWidth = 2.6;
    g.globalAlpha = 0.7;
    g.beginPath();
    g.arc(0, 0, 38, 0, TAU);
    g.stroke();
    g.rotate(t * 0.8);
    const n = k.n + 1;
    g.strokeStyle = C[0];
    g.globalAlpha = 0.55;
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = ((i * TAU) / n) * 2;
      g[i ? 'lineTo' : 'moveTo'](cos(a) * 36, sin(a) * 36);
    }
    g.stroke();
    if (k.n > 3) {
      g.rotate(-t * 1.7);
      g.setLineDash([12, 8]);
      g.strokeStyle = C[2];
      g.lineWidth = 3.4;
      g.beginPath();
      g.arc(0, 0, 47, 0, TAU);
      g.stroke();
      g.setLineDash([]);
    }
    g.restore();
    if (k.n > 4) {
      g.save();
      g.translate(c.x, c.y - 44 * s);
      g.scale(0.82, 0.82);
      lit(g);
      blob(g, C[2], 0, 0, 70 * s, 0.4 + 0.08 * sin(t * 3));
      norm(g);
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12 + t * 0.35,
          r = (54 + (i % 2) * 14 + sin(t * 4 + i) * 3) * s;
        g.strokeStyle = i % 2 ? C[0] : C[2];
        g.globalAlpha = 0.6;
        g.lineWidth = 3.4 * s;
        g.beginPath();
        g.moveTo(cos(a) * 40 * s, sin(a) * 40 * s);
        g.lineTo(cos(a) * r, sin(a) * r);
        g.stroke();
      }
      norm(g);
      ln(g, ell(0, 0, 42 * s), 6 * s, INK);
      ln(g, ell(0, 0, 42 * s), 3 * s, C[0]);
      g.restore();
    }
    orbit(g, c, s, t, k, 0);
  };
  FX.gearFront = (g, c, s, t) => {
    const k = of(c);
    if (k) orbit(g, c, s, t, k, 1);
  };
  function orbit(g, c, s, t, k, front) {
    const n = k.n - 1;
    for (let i = 0; i < n; i++) {
      const a = t * 1.5 + (i * TAU) / n;
      if (sin(a) > 0 !== !!front) continue;
      g.save();
      item(
        g,
        k.k,
        c.x + cos(a) * 36 * s,
        c.y - 34 * s + sin(a) * 11 * s + sin(t * 3 + i) * 3,
        (0.62 + 0.16 * sin(a) + (k.n - 3) * 0.1) * s,
        k.c,
        t + i
      );
      g.restore();
    }
  }

  /* ---- attacks ---- */
  const wrap = (kind, before, after) => {
    const old = shots[kind];
    shots[kind] = (g, q, cs, sc, t) => {
      const k = of(q.c);
      if (k && before && before(g, q, k, sc, t) === true) return;
      g.save();
      old(g, q, cs, sc, t);
      g.restore();
      if (k && after) {
        g.save();
        after(g, q, k, sc, t);
        g.restore();
      }
    };
  };
  const trail = (g, q, sc, C, w, len = 9, dy = 20) => {
    const T = q.rib || (q.rib = []);
    T.push([q.x, q.y - dy * sc]);
    if (T.length > len) T.shift();
    if (T.length < 3) return;
    lit(g);
    g.lineCap = g.lineJoin = 'round';
    for (const [z, c, a] of [
      [1, C[2], 0.4],
      [0.6, C[0], 0.7],
      [0.24, C[1], 0.95]
    ]) {
      for (let i = 1; i < T.length; i++) {
        g.globalAlpha = (a * i) / T.length;
        g.strokeStyle = c;
        g.lineWidth = (w * z * i) / T.length;
        g.beginPath();
        g.moveTo(...T[i - 1]);
        g.lineTo(...T[i]);
        g.stroke();
      }
    }
    norm(g);
  };
  const drop = (q, k, sc, p = 0.5, s = 6) => {
    if (Math.random() < p)
      add(
        {
          feather: 'feather',
          note: 'note',
          petal: 'paper',
          shard: 'shard',
          rock: 'shard',
          heart: 'paper',
          flake: 'spark',
          coin: 'star',
          star: 'star',
          ember: 'glow',
          drip: 'glow'
        }[k.k] || 'spark',
        q.x + rnd(-8, 8),
        q.y - 20 * sc + rnd(-8, 8),
        {c: k.c[(Math.random() * 2) | 0], s: s + k.n * 0.6, T: 0.5, vy: 14, vr: rnd(-4, 4)}
      );
  };
  wrap('blade', (g, q, k, sc, t) => {
    const y = q.y - 20 * sc,
      r = q.w * 1.15 * sc,
      al = Math.min(1, q.go / 40),
      C = k.c;
    trail(g, q, sc, C, r * 1.1, k.n > 4 ? 14 : 9);
    drop(q, k, sc, 0.6);
    if (k.b === 1) {
      lit(g);
      blob(g, C[0], q.x, y, r * 1.7, al * 0.5);
      g.save();
      g.translate(q.x, y);
      g.rotate(q.a);
      for (let i = 0; i < 3 + (k.n > 4 ? 1 : 0); i++) {
        const z = r * (1.25 - i * 0.28),
          p = new Path2D();
        for (let a = -1.9; a < 1.9; a += 0.2) p.lineTo(cos(a) * z * (0.75 + 0.25 * cos(a * 1.4)) - z * 0.3, sin(a) * z);
        ln(g, p, 6 - i, hexA(C[2], 0.5 * al));
        ln(g, p, 3 - i * 0.4, i % 2 ? C[1] : C[0]);
      }
      for (let i = 0; i < 2; i++) {
        const o = (i - 0.5) * r * 1.2,
          p = P(`M${-r * 2.3},${o}Q${-r},${o + sin(t * 18 + i) * 7} ${r * 0.3},${o * 0.8}`);
        ln(g, p, 2.2, C[1]);
      }
      g.restore();
      return true;
    }
    if (k.b === 2) {
      lit(g);
      g.save();
      g.translate(q.x, y);
      g.rotate(q.a + Math.PI / 2);
      blob(g, C[0], 0, 0, r * 1.5, al * 0.45);
      for (const [w, c, L] of [
        [13, C[2], 1.55],
        [7.5, C[0], 1.5],
        [3, C[1], 1.42]
      ]) {
        g.globalAlpha = al;
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(-r * L, 0);
        g.quadraticCurveTo(0, -w * sc * 1.7, r * L, 0);
        g.quadraticCurveTo(0, w * sc * 0.2, -r * L, 0);
        g.fill();
      }
      g.restore();
      if (k.n > 4 && Math.random() < 0.5)
        show(0.16, (g, u) => {
          lit(g);
          g.globalAlpha = 1 - u;
          ln(g, P(`M${q.x - 60},${y - 20}L${q.x + 60},${y + 20}`), 2.4, '#fff');
        });
      return true;
    }
    for (let i = 0; i < 2; i++)
      crescent(g, q.x + cos(q.a + 1.6) * (i ? 9 : -9), y + sin(q.a + 1.6) * (i ? 9 : -9), q.a + (i ? 0.35 : -0.35), r * 0.95, C, al, 3);
    if (Math.random() < 0.5) {
      lit(g);
      zig(g, q.x - cos(q.a) * 22, y - sin(q.a) * 22, q.x + cos(q.a) * 16, y + sin(q.a) * 16, 1.4, C, al);
    }
    return true;
  });
  wrap(
    'ring',
    (g, q, k, sc) => {
      trail(g, q, sc, k.c, q.w * 0.9 * sc, 10, 16);
      drop(q, k, sc, 0.5);
    },
    (g, q, k, sc, t) => {
      const y = q.y - 16 * sc,
        r = q.w * sc;
      if (k.b === 1) {
        const p = new Path2D();
        for (let a = 0; a < 11; a += 0.4) {
          const z = (a * r) / 12.5;
          p.lineTo(q.x + cos(a + t * 11) * z, y + sin(a + t * 11) * z * 0.62);
        }
        ln(g, p, 4.6, INK);
        ln(g, p, 2.4, k.c[Math.floor(t * 8) % 2]);
      } else if (k.b === 2)
        for (let i = 0; i < 8; i++) {
          const a = (i * TAU) / 8 + t * 9;
          out(
            g,
            P(
              `M${q.x + cos(a - 0.16) * r},${y + sin(a - 0.16) * r * 0.55}L${q.x + cos(a) * r * 1.42},${y + sin(a) * r * 0.82}L${q.x + cos(a + 0.16) * r},${y + sin(a + 0.16) * r * 0.55}Z`
            ),
            '#f4f0ff',
            1.3
          );
        }
      else
        for (let i = 0; i < 4; i++) {
          const a = (i * TAU) / 4 + t * 7;
          item(g, 'star', q.x + cos(a) * r, y + sin(a) * r * 0.55, 0.62 * sc, [['#ff8af0', '#fff2a8', '#8dffe0', '#a9b8ff'][i], '#fff', '#000'], t);
        }
    }
  );
  wrap(
    'stick',
    (g, q, k, sc) => {
      trail(g, q, sc, k.c, 15 * sc, 7, 22);
    },
    (g, q, k, sc, t) => {
      if (k.b === 1) item(g, 'note', q.x, q.y - 34 * sc, 0.7 * sc, k.c, t);
      else if (k.b === 0) flame(g, q.x, q.y - 14 * sc, 20 * sc, 6 * sc, k.c, t * 15, 0.9);
    }
  );
  wrap(
    'lob',
    (g, q, k, sc) => {
      if (q.u < 0 || q.mini) return;
      const h = sin(clamp(q.u) * Math.PI) * 58 + (1 - q.u) * 34 * sc;
      q.rb2 = q.rb2 || [];
      const z = {x: q.x, y: q.y - h, rib: q.rb2};
      trail(g, z, sc, k.c, 20 * sc, 9, 0);
      drop({x: q.x, y: q.y - h + 20 * sc}, k, sc, 0.5);
    },
    (g, q, k, sc, t) => {
      if (q.u < 0 || q.mini) return;
      const h = sin(clamp(q.u) * Math.PI) * 58 + (1 - q.u) * 34 * sc;
      if (k.n > 3)
        for (let i = 0; i < k.n - 2; i++) {
          const a = t * 12 + (i * TAU) / (k.n - 2);
          item(g, k.k, q.x + cos(a) * 15 * sc, q.y - h + sin(a) * 9 * sc, 0.5 * sc, k.c, t);
        }
    }
  );
  wrap(
    'missile',
    (g, q, k, sc) => {
      if (q.late > 0) return;
      trail(g, q, sc, k.c, (q.c.kind === 'words' ? 11 : 17) * sc, 10, 24);
      drop(q, k, sc, 0.25, 5);
    },
    (g, q, k, sc, t) => {
      if (q.late > 0) return;
      if (q.c.kind === 'words') {
        if (k.b === 1) item(g, 'mark', q.x + 14 * sc, q.y - 34 * sc, 0.55 * sc, k.c, t);
        else if (k.n > 4) {
          lit(g);
          blob(g, k.c[0], q.x, q.y - 24 * sc, 22 * sc, 0.5);
        }
      } else if (k.n > 3)
        for (let i = 0; i < 3; i++) {
          const a = t * 10 + i * 2.09;
          item(g, k.k, q.x + cos(a) * 14 * sc, q.y - 24 * sc + sin(a) * 9 * sc, 0.5 * sc, k.c, t);
        }
    }
  );
  wrap(
    'run',
    (g, q, k, sc) => {
      trail(g, q, sc, k.c, 34 * sc, 14, 14);
      drop(q, k, sc, 0.8, 8);
    },
    (g, q, k, sc, t) => {
      if (k.n > 3 && q.c.kind === 'charge') {
        const f = q.fc || 1;
        for (const d of [-1, 1]) flame(g, q.x + f * 16 * sc + d * 5, q.y - 34 * sc, 26 * sc, 5 * sc, k.c, t * 14 + d, 0.95);
      }
    }
  );
  wrap('beam', null, (g, q, k, sc, t) => {
    const L = q.A.len,
      x = q.x + cos(q.a) * 14,
      y = q.y - 24 * sc;
    for (let i = 0; i < 5; i++) {
      const u = (i / 5 + t * 1.8) % 1;
      item(g, k.k, x + cos(q.a) * L * u, y + sin(q.a) * L * u + sin(t * 9 + i * 2) * 10, 0.6 * sc, k.c, t + i);
    }
  });
  wrap('storm', null, (g, q, k, sc, t) => {
    for (let i = 0; i < 6; i++) {
      const a = t * 5 + (i * TAU) / 6;
      item(g, k.k, q.x + cos(a) * q.r, q.y - 14 + sin(a) * q.r * 0.66, 0.8 * sc, k.c, t);
    }
  });

  // hits on the road and around the fighter
  const ev = (name, f) => {
    const old = events[name];
    events[name] = (e, cs, sc, S) => {
      old?.(e, cs, sc, S);
      const k = of(e.c);
      if (k) f(e, k, sc);
    };
  };
  ev('drum', (e, k) => {
    const n = 6 + k.n * 2;
    if (k.b === 1)
      show(0.55, (g, u) => {
        g.translate(e.x, e.y);
        g.scale(1, 0.5);
        for (let i = 0; i < n; i++) {
          const a = (i * TAU) / n,
            r0 = e.r * (0.35 + u * 0.5),
            r1 = r0 + 16,
            col = ['#ff7ad9', '#7fe9ff', '#ffe14d', '#8dffb0'][(i + e.i) % 4];
          g.globalAlpha = (1 - u) * 0.85;
          g.fillStyle = col;
          g.beginPath();
          g.arc(0, 0, r1, a, a + (TAU / n) * 0.82);
          g.arc(0, 0, r0, a + (TAU / n) * 0.82, a, true);
          g.fill();
        }
      });
    else
      show(0.42, (g, u) => {
        lit(g);
        g.translate(e.x, e.y - 10);
        for (let i = 0; i < n; i++) {
          const a = (i * TAU) / n,
            h = (10 + ((i * 7 + e.i * 5) % 5) * 7) * (1 - u),
            r = e.r * (0.3 + u * 0.7);
          ln(g, P(`M${cos(a) * r},${sin(a) * r * 0.6}v${-h}`), k.b === 2 ? 8 : 5, k.c[i % 2]);
        }
      });
  });
  ev('slam', (e, k) => {
    const {x, y, r} = e;
    if (k.b === 0) {
      for (let i = 0; i < 7 + k.n; i++) {
        const a = (i * TAU) / (7 + k.n),
          R = r * 0.72;
        show(0.6, (g, u) => {
          const h = sin(Math.min(1, u * 1.5) * Math.PI) * (22 + (i % 3) * 9),
            X = x + cos(a) * R,
            Y = y + sin(a) * R * 0.7;
          if (h > 1) out(g, P(`M${X - 8},${Y + 4}L${X - 3},${Y - h}L${X + 4},${Y - h * 0.8}L${X + 9},${Y + 4}Z`), i % 2 ? '#b98f5e' : '#8a6a4a', 1.8);
        });
      }
    } else if (k.b === 1)
      show(0.6, (g, u) => {
        lit(g);
        g.globalAlpha = 1 - u;
        g.translate(x, y - 10);
        const p = new Path2D();
        for (let i = 0; i <= 6; i++) p.lineTo(cos((i * TAU) / 6) * r * (0.4 + u * 0.6), sin((i * TAU) / 6) * r * 0.7 * (0.4 + u * 0.6));
        ln(g, p, 10 * (1 - u) + 1, k.c[0]);
        ln(g, p, 4, k.c[1]);
        for (let i = 0; i < 6; i++) ln(g, P(`M0,0L${cos((i * TAU) / 6) * r * u},${sin((i * TAU) / 6) * r * 0.7 * u}`), 1.6, k.c[0]);
      });
    else
      show(0.35, (g, u) => {
        lit(g);
        for (let i = 0; i < 14; i++) {
          const a = (i * TAU) / 14 + 0.1,
            r0 = r * u * 0.7,
            r1 = r * (0.5 + u * 0.7);
          g.globalAlpha = 1 - u;
          ln(g, P(`M${x + cos(a) * r0},${y - 12 + sin(a) * r0 * 0.7}L${x + cos(a) * r1},${y - 12 + sin(a) * r1 * 0.7}`), 5 * (1 - u) + 1, k.c[i % 2]);
        }
      });
  });
  ev('bolt', (e, k, sc) => {
    const pt = p => (p[2] ? [p[2].x, p[2].y] : p);
    for (const p of e.pts.slice(1)) {
      const [x, y] = pt(p);
      if (k.b === 1) {
        for (let i = 0; i < 3; i++) add('spark', x + rnd(-16, 16), y - rnd(4, 40), {c: k.c[i % 2], s: 13, T: 0.4});
        ringWave(x, y - 14, 24, k.c[0], 3, 0.25, 0.8);
      } else if (k.b === 2) {
        show(0.3, (g, u) => {
          lit(g);
          blob(g, k.c[0], x, y - 14, 38 * (1 - u * 0.4), 1 - u);
          blob(g, '#fff', x, y - 14, 17 * (1 - u), 1);
        });
      } else
        show(0.45, (g, u) => {
          g.globalAlpha = Math.min(1, (1 - u) * 2.4);
          item(g, 'cloud', x, y - 62 * sc, 1.5 * sc, k.c, u);
        });
    }
  });
  const boom = (e, k) => {
    const {x, y, r} = e;
    if (!r || r < 12) return;
    ringWave(x, y, r * 1.5, k.c[0], 6, 0.4, 0.6);
    burst(
      {feather: 'feather', note: 'note', shard: 'shard', rock: 'shard', coin: 'star', star: 'star', petal: 'paper', heart: 'paper'}[k.k] || 'spark',
      x,
      y - 12,
      5 + k.n * 2,
      {v: 150, up: 50, g: 160, cs: k.c, s: 7 + k.n, T: 0.7}
    );
    if (k.n > 4)
      show(0.35, (g, u) => {
        lit(g);
        column(g, x, y, r * 0.6 * (1 - u), 260, k.c[0], 0.7 * (1 - u));
      });
  };
  for (const n of ['burst', 'boom', 'flame', 'strike']) ev(n, boom);
  FX.skinOf = of;
  FX.item = item;
})();
