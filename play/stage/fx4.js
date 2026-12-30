/* Effects for the upgrade trees, the stage props and the newer demons. */
(() => {
  const {add, burst, show, ringWave, blob, flame, zig, hexA, shake, rnd, sin, cos, TAU, clamp, shots, events, starAt, column, outline, lit, norm} =
      FX,
    {ell, box, P, out, fl, ln} = STAGE;
  const INK = '#160722',
    at4 = (g, x, y, r, s, f) => {
      g.save();
      g.translate(x, y);
      g.rotate(r || 0);
      g.scale(s, s);
      f();
      g.restore();
    };
  const dog = (g, x, y, s, dir, t, biting) =>
    at4(g, x, y, 0, 1, () => {
      g.scale(s * dir, s);
      const r = t * 20;
      for (const [X, k] of [
        [-9, 0],
        [-5, 1.6],
        [6, 0.8],
        [10, 2.4]
      ]) {
        ln(g, P(`M${X},-8L${X + sin(r + k) * 7},0`), 6.5, INK);
        ln(g, P(`M${X},-8L${X + sin(r + k) * 7},0`), 3.4, '#fff');
      }
      out(g, P(`M-13,-13Q-24,-20 ${-22 + sin(r) * 2},-28Q-15,-24 -10,-17Z`), '#fff', 1.6);
      out(g, ell(0, -12, 14, 7.5), '#fff', 1.8);
      fl(g, ell(-4, -14, 5, 3.6), '#c98a5a');
      out(g, ell(13, -21, 9, 8), '#fff', 1.8);
      out(g, P('M8,-27Q4,-34 1,-22Q5,-17 9,-21Z'), '#c98a5a', 1.6);
      out(g, P(biting ? 'M16,-21L26,-25L25,-19L27,-14L16,-15Z' : 'M17,-22L25,-20L24,-15L16,-15Z'), '#fff', 1.6);
      fl(g, ell(25, biting ? -24 : -20, 2.2), INK);
      fl(g, ell(15, -23, 1.7), INK);
      ln(g, P('M5,-15Q9,-12 14,-13'), 2.6, '#e0364a');
    });
  const heart = (g, x, y, s, c) => at4(g, x, y, 0, s, () => out(g, P('M0,8C-14,-2 -9,-13 0,-6C9,-13 14,-2 0,8Z'), c, 1.8));
  const coin = (g, x, y, s) =>
    at4(g, x, y, 0, s, () => {
      out(g, ell(0, 0, 7), '#ffd35a', 1.6);
      ln(g, P('M0,-3.500V3.500'), 2, '#a86a10');
    });

  shots.stick = (g, q, cs, sc, t) =>
    at4(g, q.x, q.y - 22 * sc, t * 22, sc, () => {
      ln(g, P('M-9,0H8'), 6.5, INK);
      ln(g, P('M-9,0H8'), 3.4, '#e0a860');
      out(g, ell(9, 0, 3.6), cs[1], 1.5);
      lit(g);
      blob(g, cs[0], 0, 0, 13, 0.5);
    });
  shots.dog = (g, q, cs, sc, t) => {
    dog(g, q.x, q.y, sc * 1.05, q.face || 1, t, q.go === 1);
    if (Math.random() < 0.3) add('smoke', q.x - (q.face || 1) * 12, q.y, {c: '#d8c8b0', s: 5, T: 0.35, vy: -10});
  };
  const run = shots.run;
  shots.run = (g, q, cs, sc, t) => {
    if (q.look !== 'case') return run(g, q, cs, sc, t);
    at4(g, q.x, q.y - 15 * sc, t * -9, sc * 1.15, () => {
      out(g, box(-19, -13, 38, 26, 4), '#5a6ab0', 2.6);
      ln(g, P('M-19,0H19'), 2, INK);
      for (const x of [-19, 12]) for (const y of [-13, 6]) fl(g, box(x, y, 7, 7, 1), '#eef2ff');
      fl(g, box(-6, -4, 12, 8, 2), '#ffc93f');
    });
    add('smoke', q.x, q.y, {c: '#a99fdc', s: 8, T: 0.4, vy: -14});
  };

  /* ropes across the road */
  FX.rope = (g, r, t) => {
    const s = Sim.scaleAt(r.y),
      k = Math.min(1, (r.T - r.t) * 6, r.t * 4),
      [ax, ay] = Sim.at(r.d - 6, r.lane),
      [bx, by] = Sim.at(r.d + 6, r.lane),
      l = Math.hypot(bx - ax, by - ay) || 1,
      nx = -(by - ay) / l,
      ny = (bx - ax) / l,
      w = 19 * s,
      A = [r.x + nx * w, r.y + ny * w * 0.76],
      B = [r.x - nx * w, r.y - ny * w * 0.76];
    const post = ([x, y]) => {
        ln(g, P(`M${x},${y}V${y - 27 * s * k}`), 7 * s, INK);
        ln(g, P(`M${x},${y}V${y - 27 * s * k}`), 3.6 * s, '#ffc93f');
        out(g, ell(x, y - 29 * s * k, 4 * s), '#ffe79a', 1.4);
        fl(g, ell(x, y + 1, 7 * s, 3 * s), '#a86a10');
      },
      rp = P(`M${A[0]},${A[1] - 23 * s * k}Q${r.x},${r.y - 9 * s} ${B[0]},${B[1] - 23 * s * k}`);
    (A[1] < B[1] ? [A] : [B]).forEach(post);
    ln(g, rp, 8 * s, INK);
    ln(g, rp, 4.6 * s, '#e0263c');
    ln(g, rp, 1.4 * s, '#ff8a9a');
    (A[1] < B[1] ? [B] : [A]).forEach(post);
  };

  /* what a tricked demon wears, on top of ice, fire, shock and curses */
  FX.wear2 = (g, e, s, h, t) => {
    const z = e.size || 1,
      x = e.x,
      top = e.y - h * 0.74;
    if (e.dizzy > 0)
      for (let i = 0; i < 3; i++) {
        const a = t * 7 + (i * TAU) / 3;
        starAt(g, x + cos(a) * 14 * s * z, top - 2 + sin(a) * 4.5 * s, 5 * s, a, INK);
        starAt(g, x + cos(a) * 14 * s * z, top - 2 + sin(a) * 4.5 * s, 3.4 * s, a, ['#ff8af0', '#fff2a8', '#8dffe0'][i]);
      }
    if (e.dance > 0 && Math.random() < 0.09)
      add('note', x + rnd(-14, 14), top, {c: ['#ffc23a', '#ff7ad9', '#7fe9ff'][(Math.random() * 3) | 0], s: 8 * s, vy: -34, T: 0.8, r: 0});
    if (e.nap > 0) {
      const u = (t * 0.9 + e.id * 0.3) % 1;
      g.save();
      g.globalAlpha = 1 - u;
      g.font = `800 ${(10 + u * 8) * s}px Outfit,sans-serif`;
      g.lineWidth = 3;
      g.strokeStyle = INK;
      g.strokeText('z', x + 8 + u * 9, top - u * 18);
      g.fillStyle = '#d9ccff';
      g.fillText('z', x + 8 + u * 9, top - u * 18);
      g.restore();
    }
    if (e.mark > 0) {
      const r = (4 + e.mark * 0.55) * s,
        y = top - 5 * s;
      g.save();
      g.globalAlpha = 0.95;
      ln(g, ell(x, y, r), 4.4, INK);
      ln(g, ell(x, y, r), 2, e.mark >= 5 ? '#ff3a4a' : '#ff9a3a');
      ln(
        g,
        P(`M${x - r - 3},${y}H${x - r * 0.4}M${x + r * 0.4},${y}H${x + r + 3}M${x},${y - r - 3}V${y - r * 0.4}M${x},${y + r * 0.4}V${y + r + 3}`),
        1.8,
        e.mark >= 5 ? '#ff3a4a' : '#ff9a3a'
      );
      g.restore();
    }
    if (e.haste > 0) {
      g.save();
      g.globalAlpha = 0.75;
      for (let i = 0; i < 3; i++)
        ln(g, P(`M${x - e.face * (13 + i * 3) * s},${e.y - (8 + i * 12) * s}h${-e.face * (10 + ((t * 60 + i * 7) % 9)) * s}`), 2.2, '#ffd35a');
      g.restore();
    }
    if (e.ally) {
      heart(g, x, top - 7 * s + sin(t * 6) * 2, 0.8 * s, '#ff5fae');
    }
    if (e.loot) {
      coin(g, x - e.face * 14 * s, e.y - 30 * s, 0.9 * s);
      if (Math.random() < 0.12) add('glow', x, e.y - 20, {c: '#ffd35a', s: 7, vy: -10, T: 0.7});
    }
  };

  const word = (e, txt, c, s = 12) => add('text', clamp(e.x, 40, 680), e.y - 50 * Sim.scaleAt(e.y), {txt, c, s, vy: -28, T: 0.8, r: 0});
  FX.word = word;
  Object.assign(events, {
    gust(e, cs) {
      const c = e.c,
        a = Math.atan2(e.y - c.y, e.x - c.x);
      show(0.55, (g, u) => {
        lit(g);
        g.globalAlpha = (1 - u) * 0.9;
        g.lineCap = 'round';
        for (let i = -2; i <= 2; i++) {
          const L = 40 + u * 90,
            o = i * 13;
          g.strokeStyle = i % 2 ? cs[1] : cs[0];
          g.lineWidth = 5 * (1 - u) + 1;
          const x = c.x + cos(a) * L - sin(a) * o,
            y = c.y - 24 + sin(a) * L + cos(a) * o * 0.7;
          g.beginPath();
          g.moveTo(x - cos(a) * 34, y - sin(a) * 34);
          g.quadraticCurveTo(x, y - 5, x + cos(a) * 16, y + sin(a) * 16);
          g.arc(x + cos(a) * 16, y + sin(a) * 16 - 6, 6, a + 1.5, a - 2.6, true);
          g.stroke();
        }
      });
      burst('feather', e.x, e.y - 20, 6, {v: 120, up: 40, c: cs[1], s: 8, T: 0.7, dir: a, spread: 1.4});
    },
    jig(e, cs) {
      ringWave(e.x, e.y, e.r, cs[0], 4, 0.5, 0.74);
      for (let i = 0; i < 6; i++)
        add('note', e.x + rnd(-50, 50), e.y - rnd(10, 60), {c: ['#ffc23a', '#ff7ad9', '#7fe9ff'][i % 3], s: 11, vy: -40, T: 0.9, r: 0});
    },
    dizzy(e) {
      ringWave(e.e.x, e.e.y - 20, 22, '#ff8af0', 3, 0.3, 1);
    },
    bribe(e) {
      const q = e.e;
      ringWave(q.x, q.y - 14, 40, '#ff5fae', 5, 0.5, 0.8);
      for (let i = 0; i < 7; i++)
        add('star', q.x, q.y - 20, {c: i % 2 ? '#ffd35a' : '#ff8fc8', s: 5, vx: rnd(-90, 90), vy: rnd(-130, -30), g: 200, T: 0.7});
    },
    bump(e) {
      burst('spark', e.x, e.y - 20, 6, {v: 120, c: '#ffffff', s: 12, T: 0.3});
      burst('smoke', e.x, e.y - 14, 3, {v: 50, c: '#ffc8e4', s: 9, T: 0.35});
    },
    block(e) {
      const q = e.e;
      show(0.18, (g, u) => {
        g.globalAlpha = 1 - u;
        ln(g, P(`M${q.x + q.face * 20},${q.y - 44}q${q.face * 13},18 0,36`), 5, '#ffffff');
      });
    },
    brolly(e) {
      const q = e.e;
      burst('shard', q.x + q.face * 14, q.y - 24, 10, {v: 140, up: 70, g: 300, cs: ['#e0364a', '#fff0d8', '#7a1028'], s: 9, T: 0.7});
    },
    burrow(e) {
      burst('shard', e.e.x, e.e.y, 8, {v: 80, up: 110, g: 380, cs: ['#8a6048', '#6a4632', '#b98a68'], s: 6, T: 0.5});
    },
    dug(e) {
      burst('shard', e.e.x, e.e.y, 12, {v: 110, up: 160, g: 420, cs: ['#8a6048', '#6a4632', '#b98a68'], s: 7, T: 0.6});
      ringWave(e.e.x, e.e.y, 26, '#d8a888', 4, 0.35, 0.5);
    },
    hype(e) {
      const q = e.e;
      for (const k of [1, 0.7]) ringWave(q.x, q.y - 30 * Sim.scaleAt(q.y), 84 * k, k === 1 ? '#ffd35a' : '#ff5fae', 4, 0.5, 0.74);
    },
    mend(e) {
      add('spark', e.e.x + rnd(-10, 10), e.e.y - rnd(10, 36), {c: '#8dffb0', s: 9, vy: -24, T: 0.5});
    },
    robbed(e) {
      shake(5);
      for (let i = 0; i < 9; i++) add('star', 200 + rnd(-30, 30), 430, {c: '#ffd35a', s: 6, vx: rnd(-90, 90), vy: rnd(-160, -60), g: 260, T: 0.8});
    },
    loot(e) {
      for (let i = 0; i < 18; i++)
        add('star', e.x, e.y - 20, {c: i % 3 ? '#ffd35a' : '#fff6c8', s: 7, vx: rnd(-150, 150), vy: rnd(-230, -60), g: 380, T: 1.1});
    },
    escape(e) {},
    royal(e) {
      const c = e.c;
      for (let i = 0; i < 5; i++) add('star', c.x + rnd(-14, 14), c.y - 70, {c: '#ffd35a', s: 5.5, vy: rnd(-60, -20), g: 90, T: 0.9});
    },
    award(e) {
      const c = e.c;
      ringWave(c.x, c.y, 58, '#ffd35a', 7, 0.6, 0.5);
      show(0.9, (g, u) => {
        lit(g);
        column(g, c.x, c.y, 26 * (1 - u) + 6, 300, '#ffe79a', 0.8 * (1 - u));
      });
    },
    gulp(e, cs) {
      const {x, y} = e;
      shake(3);
      show(1.15, (g, u) => {
        const k = u < 0.35 ? u / 0.35 : u > 0.8 ? (1 - u) / 0.2 : 1,
          shut = clamp((u - 0.38) / 0.12);
        g.translate(x, y + 4);
        g.scale(k, k);
        for (const d of [-1, 1]) {
          const lf = P(`M0,0Q${d * 34},-4 ${d * 44},-20Q${d * 20},-22 0,0Z`);
          out(g, lf, '#3f8a45', 2);
        }
        ln(g, P('M0,2V-34'), 12, INK);
        ln(g, P('M0,2V-34'), 7, '#3f8a45');
        g.translate(0, -44);
        for (const d of [-1, 1]) {
          g.save();
          g.scale(d, 1);
          g.rotate(0.95 * (1 - shut));
          const p = P('M0,10C6,-6 14,-40 8,-58C34,-50 42,-14 26,6C16,16 4,16 0,10Z');
          out(g, p, '#e0405f', 2.6);
          g.save();
          g.clip(p);
          fl(g, P('M0,10C4,-6 10,-40 4,-58L14,-54C20,-30 14,-4 6,12Z'), '#ffb0c0');
          g.restore();
          for (let i = 0; i < 4; i++) out(g, P(`M${7 + (i > 1 ? 1 : 0)},${-48 + i * 14}l-10,5l11,5Z`), '#fff4e4', 1.2);
          g.restore();
        }
        if (shut >= 1 && u < 0.8) {
          g.fillStyle = '#ffd35a';
        }
      });
      setTimeout(() => {
        burst('paper', x, y - 40, 12, {v: 130, up: 60, g: 200, cs: ['#e0405f', '#ffb0c0', '#3f8a45'], s: 6, T: 0.8});
      }, 520);
    },
    blackout(e, cs) {
      shake(4);
      show(0.3, (g, u) => {
        g.fillStyle = `rgba(10,4,40,${0.35 * (1 - u)})`;
        g.fillRect(-60, -60, 840, 540);
        lit(g);
        for (const q of e.list) zig(g, e.c.x, e.c.y - 60, q.x, q.y - 16, 1.8 * (1 - u) + 0.4, cs, 1 - u);
      });
    },
    rope(e) {
      ringWave(e.x, e.y, 34, '#ff8a9a', 4, 0.35, 0.5);
    },
    cancel(e) {
      show(0.45, (g, u) => {
        g.globalAlpha = 1 - u;
        const r = 20 + u * 8;
        ln(g, P(`M${e.x - r},${e.y - 24 - r}L${e.x + r},${e.y - 24 + r}M${e.x + r},${e.y - 24 - r}L${e.x - r},${e.y - 24 + r}`), 11, INK);
        ln(g, P(`M${e.x - r},${e.y - 24 - r}L${e.x + r},${e.y - 24 + r}M${e.x + r},${e.y - 24 - r}L${e.x - r},${e.y - 24 + r}`), 6, '#ff3a4a');
      });
    },
    call(e) {
      ringWave(e.e.x, e.e.y - 40, 110, '#ff4fd0', 8, 0.6, 0.8);
    },
    step(e) {
      for (const [x, y] of [
        [e.x, e.y],
        [e.e.x, e.e.y]
      ])
        show(0.7, (g, u) => {
          const k = sin(Math.min(1, u * 1.4) * Math.PI);
          lit(g);
          blob(g, '#8a2be2', x, y - 40, 70 * k, 0.9);
          g.fillStyle = '#fff';
          g.globalAlpha = k;
          g.beginPath();
          g.ellipse(x, y - 40, 7 * k, 52 * k, 0, 0, TAU);
          g.fill();
        });
    },
    bite(e) {
      burst('spark', e.x, e.y - 14, 5, {v: 100, c: '#ffffff', s: 11, T: 0.25});
    },
    toss(e) {
      burst('smoke', e.e.x, e.e.y, 5, {v: 60, up: 30, c: '#cbbfe6', s: 9, T: 0.4});
      ringWave(e.e.x, e.e.y, 26, '#ffffff', 4, 0.3, 0.5);
    },
    burger(e) {
      const {x, y} = e;
      shake(11);
      ringWave(x, y, 116, '#ffd35a', 12, 0.6, 0.6);
      ringWave(x, y, 80, '#ffffff', 7, 0.45, 0.6);
      burst('shard', x, y - 10, 22, {v: 230, up: 110, g: 460, cs: ['#7fe07a', '#e0263c', '#f0b860', '#ffd35a'], s: 9, T: 0.9});
      burst('smoke', x, y, 12, {v: 170, c: '#ffe9c8', s: 16, T: 0.6, sq: 0.5});
    }
  });
  // what the prop itself does when it is tapped
  FX.propGo = (id, x, y) => {
    ringWave(x, y, 70, '#ffd75a', 8, 0.5, 0.6);
    if (id === 'burger') show(0.72, () => {});
    if (id === 'mirror')
      show(1.1, (g, u) => {
        lit(g);
        const k = Math.min(1, u * 5) * (1 - u);
        g.fillStyle = `rgba(190,170,255,${0.5 * k})`;
        g.fillRect(-60, -60, 840, 540);
        g.globalAlpha = k;
        g.strokeStyle = '#fff';
        g.lineWidth = 3;
        for (let i = 0; i < 6; i++) {
          g.beginPath();
          g.ellipse(x, y - 40, u * 420 + i * 26, (u * 420 + i * 26) * 0.8, 0, 0, TAU);
          g.stroke();
        }
      });
    if (id === 'pillow')
      for (let i = 0; i < 70; i++)
        add('feather', rnd(720), rnd(10, 300), {
          c: ['#ffffff', '#ffd6ec', '#d6ecff'][i % 3],
          s: rnd(6, 11),
          vy: rnd(30, 70),
          vx: rnd(-30, 30),
          vr: rnd(-3, 3),
          T: rnd(1.6, 2.6)
        });
    if (id === 'sign')
      show(0.5, (g, u) => {
        g.fillStyle = `rgba(200,230,255,${0.55 * (1 - u) ** 2})`;
        g.fillRect(-60, -60, 840, 540);
      });
    if (id !== 'pillow') shake(5);
  };
  // the burger on its way down
  FX.dropBurger = (x, y) =>
    show(0.7, (g, u) => {
      const Y = y - (1 - u * u) * 430,
        s = 2.5;
      g.save();
      g.fillStyle = `rgba(4,2,16,${0.5 * u})`;
      g.beginPath();
      g.ellipse(x, y, 80 * u, 32 * u, 0, 0, TAU);
      g.fill();
      g.restore();
      at4(g, x, Y, sin(u * 5) * 0.12, s, () => {
        out(g, box(-24, -10, 48, 10, 5), '#e0a050', 2);
        out(g, box(-26, -18, 52, 9, 4), '#6a3420', 2);
        out(g, P('M-26,-17L-10,-10L0,-17Z'), '#ffc93f', 1.4);
        fl(g, P('M-27,-18Q-18,-11 -9,-18T9,-18T27,-18V-23H-27Z'), '#7fe07a');
        out(g, box(-24, -26, 48, 6, 3), '#e0364a', 1.6);
        out(g, P('M-26,-25Q-26,-52 0,-52Q26,-52 26,-25Z'), '#f0b860', 2);
        for (const [a, b] of [
          [-12, -39],
          [0, -45],
          [11, -38],
          [-3, -35]
        ])
          fl(g, ell(a, b, 2.4, 1.6), '#fff4d8');
      });
    });
})();
