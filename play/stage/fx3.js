/* Effects for the abilities fighters learn during a show. Each big one has its own shape and is over quickly, so demons stay easy to see. */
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
    shake,
    rnd,
    sin,
    cos,
    TAU,
    clamp,
    shots,
    events,
    bull,
    flake,
    starAt,
    column,
    outline,
    lit,
    norm
  } = FX;
  const RAIN = ['#ff7ad9', '#ffd75a', '#7fe9ff', '#8dffb0', '#b98aff'];

  /* ---- things in flight ---- */
  shots.storm = (g, q, cs, sc, t) => {
    const k = Math.min(1, (q.T - q.t) * 5, q.t * 3),
      r = q.r * 0.92;
    lit(g);
    g.save();
    g.translate(q.x, q.y - 14);
    g.scale(1, 0.66);
    blob(g, cs[2], 0, 0, r * 1.35, 0.5 * k);
    g.restore();
    norm(g);
    for (let i = 0; i < 9; i++) {
      const a = t * 7 + (i * TAU) / 9,
        R = r * (0.32 + (i % 3) * 0.3);
      crescent(g, q.x + cos(a) * R, q.y - 14 + sin(a) * R * 0.66, a + 1.7, (13 + (i % 3) * 4) * sc, cs, k, 1);
    }
    if (Math.random() < 0.5) {
      const a = rnd(TAU);
      show(0.16, (g, u) => {
        lit(g);
        g.globalAlpha = 1 - u;
        g.strokeStyle = '#ffffff';
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(q.x - cos(a) * r, q.y - 14 - sin(a) * r * 0.6);
        g.lineTo(q.x + cos(a) * r, q.y - 14 + sin(a) * r * 0.6);
        g.stroke();
      });
    }
  };
  shots.cloud = (g, q, cs, sc, t) => {
    const k = Math.min(1, (q.T - q.t) * 4, q.t * 2),
      y = q.y - 96 * sc + sin(t * 3) * 3;
    g.save();
    g.globalAlpha = 0.35 * k;
    g.fillStyle = '#120722';
    g.beginPath();
    g.ellipse(q.x, q.y, 34 * sc, 12 * sc, 0, 0, TAU);
    g.fill();
    g.restore();
    g.globalAlpha = k;
    const P = [
      [-26, 4, 15],
      [-10, -6, 20],
      [12, -8, 19],
      [28, 3, 14],
      [2, 6, 19]
    ];
    g.fillStyle = '#160722';
    for (const [a, b, r] of P) {
      g.beginPath();
      g.arc(q.x + a * sc, y + b * sc, (r + 2.6) * sc, 0, TAU);
      g.fill();
    }
    for (const [a, b, r] of P) {
      g.fillStyle = b < 0 ? '#8a6ad8' : '#5a3f9e';
      g.beginPath();
      g.arc(q.x + a * sc, y + b * sc, r * sc, 0, TAU);
      g.fill();
    }
    lit(g);
    if (Math.random() < 0.25) blob(g, cs[1], q.x + rnd(-20, 20) * sc, y, 26 * sc, 0.8 * k);
  };
  shots.work = (g, q, cs, sc, t) => {
    if (q.u < 0) return;
    const u = clamp(q.u),
      h = sin(u * Math.PI) * (q.big ? 40 : 46),
      c = RAIN[(q.x1 | 0) % 5];
    lit(g);
    blob(g, c, q.x, q.y - h - 18, 13, 1);
    blob(g, '#ffffff', q.x, q.y - h - 18, 5, 1);
    add('glow', q.x, q.y - h - 18, {c, s: 7, T: 0.35, vy: 20});
  };
  const lob = shots.lob;
  shots.lob = (g, q, cs, sc, t) => {
    if (!q.mini) return lob(g, q, cs, sc, t);
    starAt(g, q.x, q.y - sin(clamp(q.u) * Math.PI) * 26 - 6, 7 * sc, t * 12, '#160722');
    starAt(g, q.x, q.y - sin(clamp(q.u) * Math.PI) * 26 - 6, 4.6 * sc, t * 12, cs[0]);
  };
  const run = shots.run;
  shots.run = (g, q, cs, sc, t) => {
    if (!q.look) return run(g, q, cs, sc, t);
    const face = q.px === undefined ? 1 : q.x - q.px > 0.2 ? 1 : q.x - q.px < -0.2 ? -1 : q.fc || 1;
    q.px = q.x;
    q.fc = face;
    if (q.look === 'bull') {
      g.globalAlpha = 0.8;
      bull(g, q.x, q.y, sc * 0.85, face, t, cs);
      add('glow', q.x - face * 16, q.y - 10, {c: cs[0], s: 11, T: 0.35});
    } else {
      lit(g);
      blob(g, cs[0], q.x, q.y - 6, 46 * sc, 0.8);
      norm(g);
      g.lineJoin = 'round';
      for (let i = 0; i < 5; i++) {
        const x = q.x + (i - 2) * 12 * sc,
          h = (20 + ((i * 7) % 3) * 9 + sin(t * 30 + i) * 5) * sc;
        const p = new Path2D(`M${x - 9 * sc},${q.y + 5}L${x - 3 * sc},${q.y - h}L${x + 5 * sc},${q.y - h * 0.8}L${x + 10 * sc},${q.y + 5}Z`);
        outline(g, p, i % 2 ? '#8a6a4a' : '#b98f5e', '#160722', 2.4);
      }
      add('smoke', q.x + rnd(-16, 16), q.y, {c: '#cbb79a', s: 9, T: 0.55, vy: -26});
      add('shard', q.x, q.y - 8, {c: '#8a6a4a', s: 6, vx: rnd(-90, 90), vy: rnd(-150, -70), g: 420, T: 0.55});
    }
  };

  /* ---- always there ---- */
  FX.orbit = (g, c, cs, sc, t) => {
    const n = c.n || 3,
      R = c.r || 74;
    for (let i = 0; i < n; i++) {
      const a = (c.orb || 0) + (i * TAU) / n,
        x = c.x + cos(a) * R,
        y = c.y + (sin(a) * R) / Sim.FLAT;
      g.save();
      hoop(g, x, y - 14 * sc, 17 * sc, sin(t * 8 + i) * 0.4, cs, 1, t, true);
      g.restore();
      if (Math.random() < 0.2) add('star', x, y - 14 * sc, {c: RAIN[i % 5], s: 3.5, T: 0.5, vy: 16});
    }
  };
  FX.vines = (g, v, t) => {
    const L = v.list.filter(e => !e.dead && e.vine === v);
    if (L.length < 2) return;
    const k = Math.min(1, (v.T - v.t) * 3, v.t * 2);
    g.lineCap = 'round';
    for (let i = 1; i < L.length; i++) {
      const a = L[i - 1],
        b = L[i],
        mx = (a.x + b.x) / 2 + sin(t * 2 + i) * 10,
        my = (a.y + b.y) / 2 - 24,
        p = new Path2D(`M${a.x},${a.y - 16}Q${mx},${my} ${b.x},${b.y - 16}`);
      for (const [w, c] of [
        [7, '#160722'],
        [4, '#3f8a45'],
        [1.4, '#a8e08a']
      ]) {
        g.globalAlpha = k;
        g.lineWidth = w;
        g.strokeStyle = c;
        g.stroke(p);
      }
      g.fillStyle = '#ff4a78';
      g.strokeStyle = '#160722';
      g.lineWidth = 1.6;
      const X = (a.x + 2 * mx + b.x) / 4,
        Y = (a.y - 16 + 2 * my + b.y - 16) / 4;
      g.beginPath();
      g.arc(X, Y, 5, 0, TAU);
      g.fill();
      g.stroke();
    }
  };

  /* ---- one-off hits ---- */
  Object.assign(events, {
    learn(e, cs) {
      const {x, y} = e.c;
      ringWave(x, y, 64, '#ffd75a', 6, 0.6, 0.5);
      ringWave(x, y - 30, 46, cs[0], 5, 0.5, 1);
      burst('star', x, y - 40, 14, {v: 150, up: 60, g: 200, cs: ['#ffd75a', '#ffffff', cs[0]], s: 7, T: 0.9});
      show(0.8, (g, u) => {
        lit(g);
        column(g, x, y, 30 * (1 - u), 240, '#ffe79a', 0.8 * (1 - u));
      });
    },
    spill(e, cs) {
      show(0.18, (g, u) => {
        const k = Math.min(1, u * 2);
        crescent(g, e.x + (e.x1 - e.x) * k, e.y - 16 + (e.y1 - e.y) * k, Math.atan2(e.y1 - e.y, e.x1 - e.x), 14, cs, 1 - u * 0.6, 1);
      });
    },
    again(e, cs) {
      const {x, y} = e.c;
      show(0.3, (g, u) => {
        lit(g);
        g.globalAlpha = 1 - u;
        g.lineCap = 'round';
        for (const [w, c] of [
          [9, cs[0]],
          [3.4, '#ffffff']
        ]) {
          g.strokeStyle = c;
          g.lineWidth = w * (1 - u * 0.5);
          g.beginPath();
          const r = 26 + u * 14;
          g.moveTo(x - r, y - 40 - r * 0.8);
          g.lineTo(x + r, y - 40 + r * 0.8);
          g.moveTo(x + r, y - 40 - r * 0.8);
          g.lineTo(x - r, y - 40 + r * 0.8);
          g.stroke();
        }
      });
    },
    hush(e, cs) {
      ringWave(e.x, e.y - 20, e.r, '#ffffff', 3, 0.4, 0.74);
      ringWave(e.x, e.y - 20, e.r * 0.8, cs[2], 7, 0.45, 0.74);
    },
    reverb(e, cs) {
      for (const k of [1, 0.72])
        show(0.5, (g, u) => {
          lit(g);
          g.globalAlpha = (1 - u) * 0.6 * k;
          g.strokeStyle = cs[0];
          g.lineWidth = 5;
          g.setLineDash([12, 9]);
          g.beginPath();
          g.ellipse(e.x, e.y - 8, e.r * k * (0.4 + u * 0.6), e.r * k * 0.74 * (0.4 + u * 0.6), 0, 0, TAU);
          g.stroke();
        });
    },
    quake(e, cs) {
      shake(10);
      const L = Sim.MAP.lines[0];
      show(0.9, (g, u) => {
        const n = Math.floor(L.length * Math.min(1, u * 2.4)),
          pts = [];
        for (let i = L.length - 1; i > L.length - 1 - n; i -= 3) pts.push([L[i][0] + (((i * 37) % 13) - 6), L[i][1] + (((i * 53) % 9) - 4)]);
        g.globalAlpha = Math.min(1, (1 - u) * 2.4);
        g.lineJoin = 'round';
        for (const [w, c] of [
          [11, '#120722'],
          [5, cs[2]],
          [2, '#fff3c0']
        ]) {
          g.lineWidth = w;
          g.strokeStyle = c;
          g.beginPath();
          pts.forEach(p => g.lineTo(p[0], p[1]));
          g.stroke();
        }
      });
      for (let i = 0; i < L.length; i += 16)
        burst('shard', L[i][0], L[i][1], 2, {v: 60, up: 150, g: 460, cs: ['#5a49a8', '#8a7ad8', '#ffc23a'], s: 7, T: 0.7});
    },
    flash(e, cs) {
      ringWave(e.x, e.y - 6, e.r * 1.2, '#ffd35a', 7, 0.35, 0.7);
      show(0.42, (g, u) => {
        const k = sin(Math.min(1, u * 1.2) * Math.PI);
        for (let i = 0; i < 3; i++)
          flame(g, e.x + (i - 1) * 13, e.y + 4, (66 + (i % 2) * 34) * k, 13, ['#ff7a1a', '#fff3a0', '#ff2f4a'], u * 14 + i * 2, 0.95);
      });
      burst('glow', e.x, e.y - 16, 5, {v: 130, up: 80, cs: ['#ff8a2a', '#ffe07a'], s: 13, T: 0.5});
    },
    root(e) {
      const q = e.e;
      show(0.55, (g, u) => {
        const k = Math.min(1, u * 5, (1 - u) * 3);
        g.lineCap = 'round';
        for (const d of [-1, 1]) {
          const p = new Path2D(
            `M${q.x + d * 15},${q.y + 4}C${q.x + d * 20},${q.y - 18 * k} ${q.x - d * 6},${q.y - 14 * k} ${q.x - d * 9},${q.y - 30 * k}`
          );
          for (const [w, c] of [
            [6, '#160722'],
            [3.4, '#3f8a45']
          ]) {
            g.lineWidth = w;
            g.strokeStyle = c;
            g.stroke(p);
          }
        }
      });
    },
    toss(e) {
      burst('smoke', e.e.x, e.e.y, 5, {v: 60, up: 30, c: '#cbbfe6', s: 9, T: 0.4});
      ringWave(e.e.x, e.e.y, 26, '#ffffff', 4, 0.3, 0.5);
    },
    shards(e) {
      ringWave(e.x, e.y - 12, 54, '#bfefff', 5, 0.35, 0.8);
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 + 0.2;
        show(0.32, (g, u) => {
          g.globalAlpha = 1 - u * u;
          g.translate(e.x + cos(a) * 54 * u, e.y - 16 + sin(a) * 40 * u);
          g.rotate(a);
          outline(g, new Path2D('M12,0L-4,-5L-8,0L-4,5Z'), i % 2 ? '#ffffff' : '#a8e6ff', '#1a4a8a', 1.6);
        });
      }
    },
    iceage(e) {
      shake(5);
      show(1.1, (g, u) => {
        lit(g);
        const k = Math.min(1, u * 6) * (1 - u);
        const G = g.createLinearGradient(0, 60, 0, 480);
        G.addColorStop(0, hexA('#8fe0ff', 0.1 * k));
        G.addColorStop(1, hexA('#8fe0ff', 0.6 * k));
        g.fillStyle = G;
        g.fillRect(-60, -60, 840, 540);
        g.globalAlpha = k;
        for (let i = 0; i < 26; i++) flake(g, (i * 97) % 720, 10 + ((i * 61) % 380) + u * 30, 9 + (i % 4) * 5, '#ffffff', 2.4);
      });
      ringWave(360, 200, 430, '#dff7ff', 12, 0.8, 0.9);
    },
    vines(e) {
      for (const q of e.list) {
        ringWave(q.x, q.y, 24, '#ff6d92', 4, 0.4, 0.5);
        burst('paper', q.x, q.y - 14, 4, {v: 60, up: 40, g: 160, cs: ['#ff4a78', '#ffd0dc'], s: 5, T: 0.6});
      }
    },
    rewind(e, cs) {
      const {x, y} = e;
      show(0.9, (g, u) => {
        const k = Math.min(1, u * 5, (1 - u) * 3),
          r = 58;
        g.globalAlpha = k;
        g.translate(x, y - 14);
        g.scale(1, 0.72);
        lit(g);
        blob(g, cs[2], 0, 0, r * 1.7, 0.5 * k);
        norm(g);
        g.globalAlpha = k;
        g.lineCap = 'round';
        for (const [w, c] of [
          [8, '#160722'],
          [4.4, '#ffffff']
        ]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.arc(0, 0, r, 0, TAU);
          for (let i = 0; i < 12; i++) {
            const a = (i * TAU) / 12;
            g.moveTo(cos(a) * r * 0.84, sin(a) * r * 0.84);
            g.lineTo(cos(a) * r * 0.94, sin(a) * r * 0.94);
          }
          const m = -u * 24,
            h = -u * 4;
          g.moveTo(0, 0);
          g.lineTo(cos(m) * r * 0.72, sin(m) * r * 0.72);
          g.moveTo(0, 0);
          g.lineTo(cos(h) * r * 0.46, sin(h) * r * 0.46);
          g.stroke();
        }
      });
    },
    zap(e, cs) {
      show(0.2, (g, u) => {
        lit(g);
        zig(g, e.x, e.y - 84, e.x1, e.y1 - 8, 2.4 * (1 - u) + 0.6, cs, 1 - u);
        blob(g, cs[1], e.x1, e.y1 - 8, 28, 1 - u);
      });
    },
    work(e) {
      const n = e.big ? 16 : 10,
        c = RAIN[(e.x | 0) % 5],
        y = e.y - 18;
      show(0.7, (g, u) => {
        lit(g);
        const r = e.r * 1.35 * (1 - (1 - u) ** 3);
        for (let i = 0; i < n; i++) {
          const a = (i * TAU) / n;
          blob(g, i % 2 ? c : '#ffffff', e.x + cos(a) * r, y + sin(a) * r * 0.85 + u * u * 20, (e.big ? 9 : 7) * (1 - u) + 1, 1 - u * u);
          if (e.big) blob(g, c, e.x + cos(a + 0.2) * r * 0.6, y + sin(a + 0.2) * r * 0.5 + u * u * 16, 5, 1 - u);
        }
        if (u < 0.25) blob(g, '#ffffff', e.x, y, e.r, 1 - u * 4);
      });
    },
    finale(e) {
      shake(4);
    },
    punch(e, cs) {
      burst('spark', e.x, e.y - 20, 6, {v: 130, c: '#ffffff', s: 11, T: 0.3});
    },
    fresh(e, cs) {
      const {x, y} = e.c;
      ringWave(x, y - 30, 40, '#ffffff', 5, 0.35, 1);
      burst('note', x, y - 50, 4, {v: 80, up: 40, c: '#fff3c0', s: 9, T: 0.6});
    },
    rush(e, cs) {
      const {x, y} = e.c;
      ringWave(x, y, 44, '#7fe9ff', 5, 0.45, 0.5);
      burst('spark', x, y - 30, 10, {v: 120, up: 40, c: '#bff4ff', s: 10, T: 0.5});
    }
  });
})();
