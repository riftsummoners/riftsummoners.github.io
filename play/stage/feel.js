/* What makes it a concert: the crowd, the Honmoon, the group attack, the message strip and the opening screen. Rules are in sim.js. */
window.FEEL = (() => {
  const {show, burst, add, ringWave, blob, hexA, shake, sin, cos, TAU, clamp} = FX,
    C = window.CAST,
    F = C.feel;
  const HUE = ['#ff7ad9', '#ffd75a', '#6fe8ff'],
    INK = '#0c0620',
    PI = Math.PI;
  const iri = (g, x0, y0, x1, y1, a = 1, t = 0) => {
    const G = g.createLinearGradient(x0, y0, x1, y1),
      L = ['#ff7ad9', '#ffd75a', '#fffbe0', '#6fe8ff', '#b98aff'];
    for (let i = 0; i <= 5; i++) G.addColorStop(i / 5, hexA(L[Math.floor(i + t * 2) % 5], a));
    return G;
  };

  /* ---- the crowd: three fan sections along the bottom. The light sticks that are on show how loud each one is ---- */
  const wave = [0, 0, 0];
  let lost = 0;
  function crowd(g, o) {
    // o: {W, H, t, fans, seal}
    const {W, H, t} = o,
      gap = 9,
      sw = (W - gap * 4) / 3,
      n = Math.max(6, Math.round(sw / 15)),
      calm = FX.calm;
    if (lost > 0) lost -= 0.016;
    let G = g.createLinearGradient(0, H - 30, 0, H);
    G.addColorStop(0, 'rgba(12,6,32,0)');
    G.addColorStop(1, 'rgba(12,6,32,.82)');
    g.fillStyle = G;
    g.fillRect(0, H - 30, W, 30);
    for (let s = 0; s < 3; s++) {
      const x0 = gap + s * (sw + gap),
        full = o.seal ? 1 : clamp(o.fans - s),
        sing = full >= 0.999,
        c = o.seal ? HUE[(s + Math.floor(t * 2)) % 3] : HUE[s];
      wave[s] += ((sing ? 1 : 0) - wave[s]) * 0.08;
      for (let r = 0; r < 2; r++)
        for (let i = 0; i < n; i++) {
          const k = (i * 2 + r) / (n * 2),
            on = k < full || sing,
            x = x0 + ((i + 0.5 + (r ? 0.28 : -0.1)) * sw) / n,
            beat = sin((o.b ?? t * 1.9) * PI * (sing ? 1 : 0.5) + (sing ? i * 0.16 : i * 1.7 + r)),
            up = calm ? 0 : on ? (sing ? Math.max(0, beat) * 5 : Math.abs(beat) * 2) : 0,
            y = H - 4 + r * 5 - up;
          if ((i + r) % 2 === 0) {
            g.save();
            g.translate(x + 3.5, y - 6);
            g.rotate(calm ? 0 : on ? (sing ? sin((o.b ?? t * 1.9) * PI * 0.5) * 0.5 : beat * 0.3) : 0.12 * ((i % 3) - 1));
            g.lineCap = 'round';
            if (on) {
              g.globalCompositeOperation = 'screen';
              blob(g, c, 0, -9, sing ? 14 : 9, sing ? 0.9 : 0.5);
            }
            g.globalAlpha = 1;
            g.globalCompositeOperation = 'source-over';
            g.strokeStyle = on ? c : lost > 0 ? '#8a2f56' : '#4c437c';
            g.lineWidth = on ? 3.6 : 2.6;
            g.beginPath();
            g.moveTo(0, -1);
            g.lineTo(0, on ? -14 : -9);
            g.stroke();
            if (on) {
              g.strokeStyle = '#fff';
              g.lineWidth = 1.4;
              g.stroke();
            }
            g.restore();
          }
          g.fillStyle = r ? '#0a0520' : '#150c36';
          g.beginPath();
          g.arc(x, y, 5.6, 0, TAU);
          g.fill();
          g.fillRect(x - 6, y + 3, 12, 14);
        }
      g.fillStyle = 'rgba(255,255,255,.16)';
      g.fillRect(x0, H - 3.5, sw, 3.5);
      g.fillStyle = c;
      g.fillRect(x0, H - 3.5, sw * full, 3.5);
    }
  }

  /* ---- the Honmoon: three arcs of light around the stage. Closed, it is a wall of light the demons can't pass ---- */
  const arcs = [
    [PI * 1.02, PI * 1.33],
    [PI * 1.35, PI * 1.65],
    [PI * 1.67, PI * 1.98]
  ];
  function honmoon(g, {t, fans, seal, front}) {
    const [x, y] = Sim.MAP.goal,
      rx = 60,
      ry = 52;
    if (seal > 0) {
      const k = Math.min(1, seal / 0.6),
        T = Math.min(1, (Sim.B.crowd.t - seal) * 3) * k,
        a0 = front ? 0 : PI,
        a1 = front ? PI : TAU,
        h = 34 * T;
      g.save();
      g.globalCompositeOperation = 'screen';
      g.lineWidth = 3;
      g.strokeStyle = iri(g, x - rx, y, x + rx, y, 0.95 * T, t * 0.6);
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, a0, a1);
      g.stroke();
      const n = 18;
      for (let i = 0; i <= n; i++) {
        const a = a0 + ((a1 - a0) * i) / n,
          X = x + cos(a) * rx,
          Y = y + sin(a) * ry,
          z = h * (0.75 + 0.25 * sin(t * 3 + i * 1.3)),
          G = g.createLinearGradient(0, Y - z, 0, Y),
          c = HUE[(i + (front ? 1 : 0)) % 3];
        G.addColorStop(0, hexA(c, 0));
        G.addColorStop(1, hexA(c, 0.5 * T));
        g.strokeStyle = G;
        g.lineWidth = ((rx * PI) / n) * 0.92;
        g.beginPath();
        g.moveTo(X, Y);
        g.lineTo(X, Y - z);
        g.stroke();
      }
      g.restore();
      return;
    }
    if (front) return;
    const all = fans >= 2.999;
    g.save();
    g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const k = clamp(fans - i),
        [a, b] = arcs[i];
      g.globalAlpha = 0.3;
      g.strokeStyle = '#0c0620';
      g.lineWidth = 4.5;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, a, b);
      g.stroke();
      g.globalAlpha = 0.3;
      g.strokeStyle = '#cfc4ff';
      g.lineWidth = 1.4;
      g.stroke();
      if (k <= 0.02) continue;
      const lit = k >= 0.999,
        p = all ? 0.85 + 0.15 * sin(t * 5) : 1;
      g.globalAlpha = (lit ? 1 : 0.65) * p;
      g.strokeStyle = all ? iri(g, x - rx, y, x + rx, y, 1, t * 0.5) : HUE[i];
      g.lineWidth = lit ? 3.6 : 2.4;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, a, a + (b - a) * k);
      g.stroke();
      if (lit) {
        g.save();
        g.globalCompositeOperation = 'screen';
        g.globalAlpha = 0.28 * p;
        g.lineWidth = 10;
        g.stroke();
        g.restore();
      }
    }
    g.restore();
  }
  // a lost show: the three arcs tear one after the other, and their threads drift away. u: 0 to 1
  function torn(g, u, t) {
    const [x, y] = Sim.MAP.goal;
    g.save();
    g.globalCompositeOperation = 'screen';
    g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const v = clamp((u - 0.06 - i * 0.2) / 0.34),
        [a, b] = arcs[i],
        n = 6;
      if (v >= 1) continue;
      for (let j = 0; j < n; j++) {
        const m = a + ((b - a) * (j + 0.5)) / n,
          half = ((b - a) / n / 2) * (1 - v * 0.5),
          away = 1 + v * (0.35 + 0.3 * sin(j * 4.1 + i)),
          fall = 34 * v * v;
        g.globalAlpha = (1 - v) * (v ? 0.9 : 0.55 + 0.35 * sin(t * 30 + i));
        g.strokeStyle = HUE[i];
        g.lineWidth = 3.4 * (1 - v * 0.6);
        g.beginPath();
        g.ellipse(x, y + fall, 60 * away, 52 * away, v * 0.5 * (j % 2 ? 1 : -1), m - half, m + half);
        g.stroke();
      }
    }
    g.restore();
  }
  // a won show: the Honmoon grows from the stage in gold until it covers the whole map. u: 0 to 1
  function victory(g, u, t) {
    const [x, y] = Sim.MAP.goal,
      k = FX.calm ? 1 : clamp(u / 0.42),
      far = 780 * (1 - (1 - k) ** 2.4) + 40,
      G = g.createRadialGradient(x, y, 0, x, y, far);
    g.save();
    g.beginPath();
    g.ellipse(x, y, far, far * 0.86, 0, 0, TAU);
    G.addColorStop(0, 'rgba(255,178,58,.52)');
    G.addColorStop(0.7, 'rgba(255,146,62,.42)');
    G.addColorStop(1, 'rgba(255,226,130,.62)');
    g.fillStyle = G;
    g.fill();
    g.clip();
    // its threads: rings around the stage, and lines that run away from it
    g.globalCompositeOperation = 'screen';
    g.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const r = 74 + i * 64;
      if (r > far) break;
      g.globalAlpha = 0.5 + 0.25 * sin(t * 3 - i * 0.8);
      g.strokeStyle = i % 3 === 1 ? '#ffb3e6' : '#ffe48f';
      g.lineWidth = i % 2 ? 1.6 : 2.6;
      g.beginPath();
      g.ellipse(x, y, r, r * 0.86, 0, 0, TAU);
      g.stroke();
    }
    g.strokeStyle = '#ffe9a8';
    g.lineWidth = 1.5;
    g.globalAlpha = 0.42;
    g.beginPath();
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU + 0.07;
      g.moveTo(x + cos(a) * 74, y + sin(a) * 64);
      g.quadraticCurveTo(x + cos(a + 0.12) * 380, y + sin(a + 0.12) * 327, x + cos(a) * 860, y + sin(a) * 740);
    }
    g.stroke();
    g.restore();
    if (k >= 1) return;
    // the bright edge that runs over the map
    g.save();
    g.globalCompositeOperation = 'screen';
    g.beginPath();
    g.ellipse(x, y, far, far * 0.86, 0, 0, TAU);
    g.strokeStyle = '#fff3c4';
    g.lineWidth = 7;
    g.stroke();
    g.restore();
  }
  // gold stitches over the Rift while it is shut
  function stitches(g, t, k) {
    const [x, y0] = Sim.MAP.rift,
      y = y0 - 14;
    g.save();
    g.globalCompositeOperation = 'screen';
    blob(g, '#ffd75a', x, y, 40, 0.45 * k);
    g.globalAlpha = 1;
    g.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const Y = y - 24 + i * 12,
        w = 15 - Math.abs(i - 2) * 3;
      g.strokeStyle = hexA(HUE[i % 3], 0.95 * k);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x - w, Y - 4);
      g.lineTo(x + w, Y + 4 + sin(t * 4 + i));
      g.stroke();
    }
    g.restore();
  }

  /* ---- the group attack ---- */
  function trio(e, S, cols) {
    const c = e.c,
      A = cols(c);
    if (e.g === 'sj') {
      ringWave(c.x, c.y, 330, A[0], 8, 0.6, 0.9);
      for (const q of S.foes)
        if (!q.dead) {
          show(0.5, (g, u) => {
            g.globalCompositeOperation = 'screen';
            blob(g, A[0], q.x, q.y - 16, 26 * (1 - u) + 6, 0.8 * (1 - u));
          });
        }
      if (e.i === 2) shake(6);
      return;
    }
    if (e.i === 0) {
      // everything stops: a ring runs over the road and a light pins every demon
      for (const [r, w] of [
        [430, 9],
        [360, 5]
      ])
        show(0.7, (g, u) => {
          const z = 1 - (1 - u) ** 2;
          g.globalCompositeOperation = 'screen';
          g.globalAlpha = 1 - u;
          g.strokeStyle = w > 6 ? A[0] : '#ffffff';
          g.lineWidth = w;
          g.beginPath();
          g.ellipse(c.x, c.y - 10, r * z, r * z * 0.85, 0, 0, TAU);
          g.stroke();
        });
      for (const q of S.foes)
        if (!q.dead)
          show(
            1.5,
            (g, u) => {
              if (q.dead) return;
              g.globalAlpha = u > 0.8 ? (1 - u) / 0.2 : 1;
              g.strokeStyle = A[0];
              g.lineWidth = 2.4;
              const s = 11 * (1 + 0.4 * Math.exp(-u * 12));
              for (let i = 0; i < 3; i++) {
                const a = (i * TAU) / 3 + u * 5;
                g.beginPath();
                g.ellipse(q.x, q.y - 4, s, s * 0.5, 0, a, a + 1.3);
                g.stroke();
              }
            },
            0
          );
    } else if (e.i === 1) {
      const {x, y} = e;
      show(
        1,
        (g, u) => {
          const a = u > 0.75 ? (1 - u) / 0.25 : 1,
            z = 74 * (1 - u * 0.45);
          g.globalCompositeOperation = 'screen';
          for (let i = 0; i < 4; i++) {
            const q = u * 9 + (i * TAU) / 4;
            g.strokeStyle = hexA(i % 2 ? '#ffffff' : A[0], 0.85 * a);
            g.lineWidth = i % 2 ? 2 : 5;
            g.beginPath();
            for (let k = 0; k <= 10; k++) {
              const r = z * (1 - k * 0.075),
                p = q + k * 0.24;
              g.lineTo(x + cos(p) * r, y - 6 + sin(p) * r * 0.6);
            }
            g.stroke();
          }
          blob(g, A[0], x, y - 8, 54, 0.4 * a);
        },
        0
      );
      show(0.45, (g, u) => {
        g.globalCompositeOperation = 'screen';
        g.strokeStyle = hexA(A[0], 1 - u);
        g.lineWidth = 4 * (1 - u) + 1;
        g.beginPath();
        g.moveTo(c.x, c.y - 26);
        g.quadraticCurveTo((c.x + x) / 2, Math.min(c.y, y) - 70, x, y - 10);
        g.stroke();
      });
    } else {
      const {x, y} = e;
      shake(10); // one cut, from corner to corner of the crowd
      show(0.55, (g, u) => {
        const k = Math.min(1, u * 4.5),
          a = u < 0.25 ? 1 : (1 - u) / 0.75,
          L = 175;
        g.translate(x, y - 16);
        g.rotate(-0.5);
        g.globalCompositeOperation = 'screen';
        for (const [w, q] of [
          [30, hexA(A[2] || A[0], 0.55 * a)],
          [15, hexA(A[0], 0.9 * a)],
          [5.5, `rgba(255,255,255,${a})`]
        ]) {
          g.fillStyle = q;
          g.beginPath();
          g.moveTo(-L, 0);
          g.quadraticCurveTo(0, -w, -L + 2 * L * k, 0);
          g.quadraticCurveTo(0, w * 0.5, -L, 0);
          g.fill();
        }
        blob(g, A[0], 0, 0, 92, 0.75 * a);
      });
      ringWave(x, y, 100, '#ffffff', 7, 0.4, 0.6);
      burst('shard', x, y - 16, 24, {v: 230, up: 50, g: 260, cs: ['#ffffff', A[0], '#ffd75a'], s: 8, T: 0.7});
    }
  }

  /* ---- the tiger ---- */
  function claw(e) {
    const {x, y, r, c} = e,
      d = c.face < 0 ? -1 : 1,
      s = Math.min(66, r * 1.55 * (e.big ? 1.2 : 1));
    // the claws of the picture sweep down over the spot, and one ring shows how far they reach
    show(0.26, (g, u) => {
      const k = Math.min(1, u * 3.6);
      FX.weapon(g, c, x + d * (1 - k) * -16, y - 14 - (1 - k) * 22, s * (0.8 + 0.2 * k), {
        r: d * (0.75 * k - 0.35),
        fx: d,
        a: u < 0.6 ? 1 : (1 - u) / 0.4
      });
    });
    ringWave(x, y, r, FX.toneOf(c), 3, 0.22, 1 / Sim.FLAT);
    if (e.big) shake(2);
  }
  // the bird swoops over a demon and carries something shiny home
  function bird(e) {
    const {c, x, y} = e;
    show(1.25, (g, u) => {
      const k = u < 0.45 ? u / 0.45 : 1 - (u - 0.45) / 0.55,
        X = c.x + 16 + (x - c.x - 16) * k,
        Y = c.y - 78 + (y - 30 - c.y + 78) * k - sin(u * PI * 2) * 12,
        f = sin(u * 40),
        dir = (u < 0.45 ? x - c.x : c.x - x) < 0 ? -1 : 1;
      g.translate(X, Y);
      g.scale(dir, 1);
      g.lineJoin = 'round';
      g.fillStyle = '#12122e';
      g.strokeStyle = INK;
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(0, 0, 8.5, 5, -0.15, 0, TAU);
      g.stroke();
      g.fill();
      g.beginPath();
      g.moveTo(-6, 0);
      g.lineTo(-19, 4);
      g.lineTo(-7, 4);
      g.fill();
      g.fillStyle = '#f4f2ff';
      g.beginPath();
      g.ellipse(1, 2.4, 5, 2.6, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#4a7aff';
      g.beginPath();
      g.moveTo(-4, -1);
      g.quadraticCurveTo(-2, -15 * f - 2, 5, -1);
      g.fill();
      g.fillStyle = '#12122e';
      g.beginPath();
      g.arc(8.5, -3.6, 4, 0, TAU);
      g.fill();
      g.fillStyle = '#ffd75a';
      g.beginPath();
      g.moveTo(12, -4.5);
      g.lineTo(17, -3);
      g.lineTo(12, -2);
      g.fill();
      if (u > 0.45) FX.starAt(g, 18, 1, 5, u * 9, '#ffd75a');
    });
    setTimeout(() => burst('spark', c.x + 14, c.y - 74, 4, {v: 50, c: '#ffe79a', s: 8, T: 0.5}), 1150);
  }

  /* ---- pops. A pop is an outline burst, a few solid bits, and it is over in a third of a second ---- */
  const POPC = {
    shade: ['#8f86ff', '#f4f0ff'],
    red: ['#ff5a72', '#8f1f3f'],
    gold: ['#ffc83a', '#1f8f8a'],
    imp: ['#7fd86a', '#ff7ac0'],
    ember: ['#ff8a2a', '#ffd35a'],
    frost: ['#7fcfff', '#ffffff'],
    kite: ['#ff9ac0', '#ffffff'],
    brute: ['#a07aff', '#c98a34'],
    bell: ['#e0a040', '#8a5a20'],
    lantern: ['#ff5a5e', '#ffd35a'],
    sneak: ['#8a92c0', '#4a4f7a'],
    brolly: ['#ff6a5a', '#fff0d8'],
    mole: ['#c08a60', '#7a5038'],
    hyper: ['#ff7ad9', '#ffd35a'],
    scalper: ['#ffd35a', '#7fd86a'],
    doll: ['#e0b890', '#ff5a72'],
    bus: ['#9a6aff', '#ffd35a'],
    muyeol: ['#b070ff', '#ffd35a']
  };
  const made = {},
    canvas = (id, S, f) => {
      if (made[id]) return made[id];
      const e = document.createElement('canvas');
      e.width = e.height = S;
      const z = e.getContext('2d');
      z.translate(S / 2, S / 2);
      z.lineJoin = 'round';
      f(z, S / 2);
      return (made[id] = e);
    },
    spiky = (z, r, q = 0.66) => {
      z.beginPath();
      for (let i = 0; i < 18; i++) {
        const m = r * (i % 2 ? q : i % 4 ? 0.86 : 1);
        z.lineTo(cos((i * TAU) / 18) * m, sin((i * TAU) / 18) * m);
      }
      z.closePath();
      z.fill();
    },
    // the burst: first solid with a white middle, then only its outline
    star = (c, open) =>
      canvas(c + open, 192, (z, R) => {
        for (const [k, q] of [
          [1, INK],
          [0.88, open ? '#ffffff' : c],
          [open ? 0.72 : 0.62, open ? c : '#ffffff']
        ]) {
          z.fillStyle = q;
          spiky(z, R * k);
        }
        if (!open) return;
        z.globalCompositeOperation = 'destination-out';
        spiky(z, R * 0.6);
      }),
    chip = (c, k) =>
      canvas(c + 'chip' + k, 40, (z, R) => {
        const p = new Path2D(k ? 'M-9,-7L6,-11L12,3L-2,11Z' : 'M-10,8L-3,-12L11,6Z');
        z.scale(R / 20, R / 20);
        z.lineWidth = 7;
        z.strokeStyle = INK;
        z.stroke(p);
        z.fillStyle = c;
        z.fill(p);
      });
  let full = [];
  // size: 0 a small demon, 1 a big one, 2 Gwi-Ma. h: how high the figure is drawn. At most 8 at once, the rest is a small cloud
  function popped(kind, x, y, h, size) {
    const now = FX.now(),
      calm = FX.calm,
      [c, c2] = POPC[kind] || POPC.shade,
      D = size > 1 ? 0.5 : 0.34;
    full = full.filter(q => q > now && q < now + 1);
    if (!size && full.length > 7) return FX.puff(x, y, h * 0.42);
    full.push(now + 0.2);
    const R = Math.min(64, h * 0.67 * (size ? 0.9 : 0.65)),
      T1 = size > 1 ? 0.24 : size ? 0.17 : 0.14,
      n = calm ? 0 : size > 1 ? 12 : size ? 8 : 5,
      turn = Math.random() * 6,
      bits = Array.from({length: n}, (_, i) => {
        const a = (i * TAU) / n + Math.random() * 0.8,
          v = h * (1.1 + Math.random() * 0.7) * (size > 1 ? 1.4 : 1);
        return [
          cos(a) * v,
          sin(a) * v * 0.75 - h * 0.7,
          i % 3 === 2 ? '#ffffff' : i % 2 ? c2 : c,
          i % 2,
          (Math.random() - 0.5) * 18,
          0.8 + Math.random() * 0.4
        ];
      }),
      b = clamp(h * 0.16, 7, 14);
    show(calm ? T1 : D, (g, u, t) => {
      if (t < T1) {
        const k = t / T1,
          z = calm ? R : R * (k < 0.4 ? 0.62 + 0.95 * k : 1 + (k - 0.4) * 0.3);
        g.save();
        g.translate(x, y);
        g.rotate(turn);
        g.drawImage(star(c, k < 0.5 ? 0 : 1), -z, -z, z * 2, z * 2);
        g.restore();
      }
      for (const [vx, vy, q, k, r, m] of bits) {
        const z = b * m * (u < 0.6 ? 1 : (1 - u) / 0.4);
        g.save();
        g.translate(x + vx * t, y + vy * t + h * 5.5 * t * t);
        g.rotate(turn + r * t);
        g.drawImage(chip(q, k), -z / 2, -z / 2, z, z);
        g.restore();
      }
    });
  }

  /* ---- a fighter arrives, leaves, or gets better. One effect each ---- */
  // they drop in (posed() in game.js). When the feet land, one ring and dust to both sides
  function placed(c, s) {
    const wait = FX.calm ? 0 : 0.14,
      D = 0.26;
    show(
      wait + D,
      (g, _, t) => {
        const u = (t - wait) / D;
        if (u < 0) return;
        const k = 1 - (1 - u) ** 2,
          a = u > 0.6 ? (1 - u) / 0.4 : 1;
        g.globalAlpha = a;
        g.beginPath();
        g.ellipse(c.x, c.y, (24 + 24 * k) * s, (12 + 12 * k) * s, 0, 0, TAU);
        for (const [w, q] of [
          [5.4, INK],
          [2.8, FX.toneOf(c)]
        ]) {
          g.lineWidth = w;
          g.strokeStyle = q;
          g.stroke();
        }
        for (const d of [-1, 1]) FX.pict(g, 'marks', 6, c.x + d * (14 + 20 * k) * s, c.y - 3 * k, 19 * s, {a, c: '#cbb8ff'});
      },
      0
    );
  }
  function sold(c, s) {
    FX.puff(c.x, c.y - 32 * s, 74 * s, 0.24);
  }
  // the figure changes first (snap() in looks.js). Then the new thing they throw is held up over their head for a moment
  function better(c, s, step) {
    const top = step > 4,
      k = FX.toneOf(c),
      y0 = c.y - 120 * s,
      z = (step > 5 ? 56 : 32 + step * 3) * s,
      wait = 0.16,
      D = top ? 0.85 : 0.6;
    ringWave(c.x, c.y, (top ? 74 : 46) * s, top ? '#ffd75a' : k, top ? 6 : 4, 0.4);
    show(wait + D, (g, _, t) => {
      const u = (t - wait) / D;
      if (u < 0) return;
      const up = Math.min(1, u * 6),
        o = 1 + 0.25 * Math.max(0, 1 - Math.abs(u - 0.16) * 9);
      FX.weapon(g, c, c.x, y0 + (1 - up) * 26 * s, z * (0.5 + 0.5 * up) * o, {r: 0, a: u > 0.8 ? (1 - u) * 5 : 1});
    });
  }

  /* ---- the message strip: eyes of whoever is up, their name, and nothing over the map ---- */
  function cutin(cv, q, dt) {
    // q: {im, t, T, c, name, sub, dir, eyes, at}
    q.t += dt;
    const u = q.t / q.T,
      d = 2,
      w = cv.clientWidth,
      h = cv.clientHeight;
    if (u >= 1 || !w) {
      cv.className = '';
      return false;
    }
    cv.className = 'on';
    if (cv.width !== w * d) {
      cv.width = w * d;
      cv.height = h * d;
    }
    const g = cv.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0);
    g.globalAlpha = 1;
    g.fillStyle = INK;
    g.fillRect(0, 0, w, h);
    const slide = u < 0.14 ? 1 - (1 - u / 0.14) ** 3 : u > 0.88 ? 1 - ((u - 0.88) / 0.12) ** 2 : 1,
      off = (1 - slide) * w * (u < 0.5 ? -1 : 1),
      z = Math.min(w * (w < 260 ? 0.33 : 0.43), 260);
    let G = g.createLinearGradient(0, 0, w, 0);
    G.addColorStop(0, hexA(q.c, 0.95));
    G.addColorStop(0.62, hexA(q.c, 0.5));
    G.addColorStop(1, 'rgba(12,6,32,.2)');
    g.fillStyle = G;
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(off, 0);
    g.save();
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(z, 0);
    g.lineTo(z - 18, h);
    g.lineTo(0, h);
    g.clip();
    if (q.im?.ok) {
      const nw = q.im.naturalWidth,
        nh = q.im.naturalHeight,
        iw = q.wide ? Math.max(z * 1.06, (h * 1.05 * nw) / nh) : z * 1.2,
        ih = (iw * nh) / nw;
      g.drawImage(q.im, (z - iw) / 2 + (u - 0.5) * 12, h * 0.5 - ih * (q.eyes || 0.3), iw, ih);
    }
    g.restore();
    g.strokeStyle = '#fff';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(z + 1, -2);
    g.lineTo(z - 18, h + 2);
    g.stroke();
    const X = z + 8,
      M = w - X - 8;
    let s = 22;
    g.textAlign = 'left';
    g.lineJoin = 'round';
    const font = k => `400 ${k}px 'Dela Gothic One',Impact,sans-serif`;
    g.font = font(s);
    while (g.measureText(q.name).width > M && s > 9) g.font = font(--s);
    g.fillStyle = '#fff';
    g.fillText(q.name, X, q.sub ? h * 0.46 : h * 0.5 + s * 0.36);
    if (q.sub) {
      g.font = '600 13px Outfit,system-ui,sans-serif';
      g.fillStyle = 'rgba(255,255,255,.88)';
      g.fillText(q.sub, X, h * 0.82, M);
    }
    g.restore();
    return true;
  }

  /* ---- what the girls say. One short line now and then, in the strip ---- */
  let quiet = 0,
    last = '';
  function line(when, crew, now, must) {
    if (!must && now < quiet) return null;
    const L = (F.lines[when] || []).filter(q => crew.includes(q[0]) && q[1] !== last);
    if (!L.length) return null;
    const q = L[(Math.random() * L.length) | 0];
    quiet = now + 9;
    last = q[1];
    return q;
  }

  /* ---- opening screen: the picture and the name while the game loads. It goes by itself, at the earliest after 0.9 seconds. A tap goes at once ---- */
  function opening(box, go) {
    const began = performance.now();
    let out = false;
    const leave = () => {
      if (out) return;
      out = true;
      box.classList.add('out');
      setTimeout(
        () => {
          box.hidden = true;
        },
        FX.calm ? 0 : 420
      );
      go();
    };
    box.addEventListener('click', leave);
    addEventListener('keydown', e => {
      if (!box.hidden && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        leave();
      }
    });
    return {
      bar: box.querySelector('.bar i'),
      ready() {
        box.classList.add('lit');
        setTimeout(leave, Math.max(0, 900 - (performance.now() - began)));
      }
    };
  }
  return {
    HUE,
    claw,
    popped,
    placed,
    sold,
    better,
    bird,
    crowd,
    honmoon,
    torn,
    victory,
    stitches,
    trio,
    cutin,
    line,
    opening,
    hurt() {
      lost = 0.7;
    },
    iri
  };
})();
