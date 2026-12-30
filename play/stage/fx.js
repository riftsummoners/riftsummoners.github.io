/* Battle effects: particles, attack trails, explosions. Colors come from cast.js, size and style from the evolution. */
(() => {
  const TAU = Math.PI * 2,
    rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a)),
    cos = Math.cos,
    sin = Math.sin,
    clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const glowCache = {};
  const hexA = (c, a) => {
    const n = parseInt(c.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  };
  function glow(c) {
    if (glowCache[c]) return glowCache[c];
    const q = document.createElement('canvas');
    q.width = q.height = 64;
    const g = q.getContext('2d'),
      G = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    G.addColorStop(0, hexA(c, 1));
    G.addColorStop(0.25, hexA(c, 0.7));
    G.addColorStop(0.6, hexA(c, 0.18));
    G.addColorStop(1, hexA(c, 0));
    g.fillStyle = G;
    g.fillRect(0, 0, 64, 64);
    return (glowCache[c] = q);
  }
  let soft = 0.45;
  const blob = (g, c, x, y, r, a = 1) => {
    g.globalAlpha = a * 0.8 * soft;
    g.drawImage(glow(c), x - r, y - r, r * 2, r * 2);
  };
  const P = [],
    F = [];
  let calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let MAX = 460;
  const shape = {
    glow(g, p, u) {
      blob(g, p.c, p.x, p.y, p.s * (1 - u * 0.6), (1 - u) * p.a);
    },
    dot(g, p, u) {
      g.globalAlpha = (1 - u) * p.a;
      g.fillStyle = p.c;
      g.beginPath();
      g.arc(p.x, p.y, p.s * (1 - u * 0.7), 0, TAU);
      g.fill();
    },
    star(g, p, u) {
      g.globalAlpha = Math.min(1, (1 - u) * 1.6) * p.a;
      g.fillStyle = p.c;
      g.translate(p.x, p.y);
      g.rotate(p.r);
      const s = p.s * (1 - u * 0.5);
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * TAU) / 10 - Math.PI / 2,
          r = i % 2 ? s * 0.45 : s;
        g.lineTo(cos(a) * r, sin(a) * r);
      }
      g.fill();
    },
    spark(g, p, u) {
      g.globalAlpha = (1 - u) * p.a;
      g.fillStyle = p.c;
      g.translate(p.x, p.y);
      const s = p.s * (1 - u * 0.4);
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8,
          r = i % 2 ? s * 0.16 : s;
        g.lineTo(cos(a) * r, sin(a) * r);
      }
      g.fill();
    },
    paper(g, p, u) {
      g.globalAlpha = Math.min(1, (1 - u) * 2) * p.a;
      g.fillStyle = p.c;
      g.translate(p.x, p.y);
      g.rotate(p.r);
      g.scale(1, cos(p.r * 2.3 + p.x));
      g.fillRect(-p.s * 0.5, -p.s * 0.8, p.s, p.s * 1.6);
    },
    feather(g, p, u) {
      g.globalAlpha = Math.min(1, (1 - u) * 1.8) * p.a;
      g.fillStyle = p.c;
      g.translate(p.x, p.y);
      g.rotate(p.r);
      const s = p.s;
      g.beginPath();
      g.moveTo(-s, 0);
      g.quadraticCurveTo(0, -s * 0.55, s, 0);
      g.quadraticCurveTo(0, s * 0.55, -s, 0);
      g.fill();
      g.strokeStyle = 'rgba(40,30,80,.35)';
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(-s, 0);
      g.lineTo(s * 0.8, 0);
      g.stroke();
    },
    smoke(g, p, u) {
      g.globalAlpha = (1 - u) * 0.55 * p.a;
      g.fillStyle = p.c;
      g.beginPath();
      g.arc(p.x, p.y, p.s * (0.5 + u * 1.1), 0, TAU);
      g.fill();
    },
    shard(g, p, u) {
      g.globalAlpha = Math.min(1, (1 - u) * 1.8) * p.a;
      g.fillStyle = p.c;
      g.translate(p.x, p.y);
      g.rotate(p.r);
      const s = p.s;
      g.beginPath();
      g.moveTo(-s * 0.4, 0);
      g.lineTo(0, -s);
      g.lineTo(s * 0.45, -s * 0.1);
      g.lineTo(0.1 * s, s * 0.8);
      g.fill();
    },
    note(g, p, u) {
      g.globalAlpha = Math.min(1, (1 - u) * 2) * p.a;
      g.fillStyle = p.c;
      g.translate(p.x, p.y);
      g.rotate(sin(p.r) * 0.3);
      const s = p.s;
      g.beginPath();
      g.ellipse(-s * 0.3, s * 0.5, s * 0.42, s * 0.3, -0.4, 0, TAU);
      g.fill();
      g.fillRect(s * 0.02, -s * 0.8, s * 0.16, s * 1.35);
      g.beginPath();
      g.moveTo(s * 0.02, -s * 0.8);
      g.quadraticCurveTo(s * 0.7, -s * 0.5, s * 0.6, s * 0.05);
      g.quadraticCurveTo(s * 0.4, -s * 0.3, s * 0.1, -s * 0.35);
      g.fill();
    },
    text(g, p, u) {
      g.globalAlpha = u < 0.7 ? 1 : (1 - u) / 0.3;
      const z = p.s * (u < 0.12 ? 0.6 + (u / 0.12) * 0.6 : 1.2 - Math.min(0.2, (u - 0.12) * 1.2));
      g.font = `800 ${z}px Outfit,system-ui,sans-serif`;
      g.textAlign = 'center';
      g.lineJoin = 'round';
      g.lineWidth = z * 0.28;
      g.strokeStyle = '#160722';
      g.strokeText(p.txt, p.x, p.y);
      g.fillStyle = p.c;
      g.fillText(p.txt, p.x, p.y);
    }
  };
  const ADD = {glow: 1, spark: 1};
  function add(k, x, y, o = {}) {
    if (P.length > MAX && k !== 'text') return;
    if (calm && k !== 'text' && Math.random() < 0.6) return;
    P.push({k, x, y, vx: 0, vy: 0, g: 0, drag: 1, s: 5, c: '#ffffff', a: 1, r: rnd(TAU), vr: 0, t: 0, T: 0.6, ...o});
  }
  function burst(k, x, y, n, o = {}) {
    const {v = 80, up = 0, cs, spread = TAU, dir = 0, sq = 0.8, ...q} = o;
    n = Math.ceil(n * (n > 14 ? 0.6 : 0.45));
    for (let i = 0; i < n; i++) {
      const a = dir + (Math.random() - 0.5) * spread,
        z = v * rnd(0.35, 1);
      add(k, x, y, {
        ...q,
        vx: cos(a) * z,
        vy: sin(a) * z * sq - up * rnd(0.5, 1),
        vr: rnd(-7, 7),
        T: (q.T || 0.6) * rnd(0.7, 1.2),
        s: (q.s || 5) * rnd(0.6, 1.25),
        c: cs ? cs[(Math.random() * cs.length) | 0] : q.c || '#ffffff'
      });
    }
  }
  const show = (T, draw, over = 1) => F.push({t: 0, T, draw, over});
  let clock = 0;
  function step(dt) {
    clock += dt;
    for (let i = P.length; i--;) {
      const p = P[i];
      p.t += dt;
      if (p.t >= p.T) {
        P[i] = P[P.length - 1];
        P.pop();
        continue;
      }
      p.vy += p.g * dt;
      const d = Math.pow(p.drag, dt * 60);
      p.vx *= d;
      p.vy *= d;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += p.vr * dt;
    }
    for (let i = F.length; i--;) {
      F[i].t += dt;
      if (F[i].t >= F[i].T) F.splice(i, 1);
    }
  }
  function draw(g, over) {
    for (const f of F)
      if (f.over === over) {
        g.save();
        f.draw(g, f.t / f.T, f.t);
        g.restore();
      }
    if (!over) return;
    for (const p of P) {
      g.save();
      if (ADD[p.k]) g.globalCompositeOperation = 'screen';
      shape[p.k](g, p, p.t / p.T);
      g.restore();
    }
  }

  /* ---- pieces used by several attacks ---- */
  function crescent(g, x, y, a, r, cs, al, f) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(1, 0.86);
    g.globalCompositeOperation = 'screen';
    blob(g, cs[0], 0, 0, r * 1.4, al * 0.34);
    g.globalAlpha = al * 0.92;
    const arc = (R, k, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(-R * 0.35, 0, R, -1.15, 1.15);
      g.quadraticCurveTo(R * k, 0, -R * 0.35 + cos(-1.15) * R, sin(-1.15) * R);
      g.fill();
    };
    arc(r * 1.12, 0.18, hexA(cs[2], 0.85));
    arc(r, 0.3, cs[0]);
    arc(r * 0.92, 0.5, cs[1]);
    if (f > 2) {
      g.globalAlpha = al * 0.7;
      arc(r * 0.62, 0.1, cs[1]);
    }
    g.restore();
  }
  function zig(g, x0, y0, x1, y1, w, cs, al, seed = 0) {
    const n = Math.max(3, (Math.hypot(x1 - x0, y1 - y0) / 13) | 0),
      pts = [];
    const nx = -(y1 - y0),
      ny = x1 - x0,
      L = Math.hypot(nx, ny) || 1;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        j = i && i < n ? (Math.random() - 0.5) * 17 : 0;
      pts.push([x0 + (x1 - x0) * t + (nx / L) * j, y0 + (y1 - y0) * t + (ny / L) * j]);
    }
    g.lineJoin = 'miter';
    g.lineCap = 'round';
    for (const [z, c, a] of [
      [w * 4.2, cs[2], 0.3],
      [w * 2, cs[0], 0.8],
      [w * 0.8, cs[1], 1]
    ]) {
      g.globalAlpha = al * a;
      g.strokeStyle = c;
      g.lineWidth = z;
      g.beginPath();
      pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.stroke();
    }
    if (w > 1.6) {
      const p = pts[(1 + Math.random() * (n - 1)) | 0];
      g.lineWidth = w * 0.7;
      g.beginPath();
      g.moveTo(...p);
      g.lineTo(p[0] + rnd(-18, 18), p[1] + rnd(-6, 18));
      g.stroke();
    }
  }
  function flame(g, x, y, h, w, cs, ph, al = 1) {
    const s = sin(ph) * w * 0.45;
    g.globalAlpha = al;
    const G = g.createLinearGradient(0, y, 0, y - h);
    G.addColorStop(0, cs[1]);
    G.addColorStop(0.4, cs[0]);
    G.addColorStop(1, hexA(cs[2], 0));
    g.fillStyle = G;
    g.beginPath();
    g.moveTo(x - w, y);
    g.bezierCurveTo(x - w * 1.2, y - h * 0.4, x - w * 0.1 + s, y - h * 0.5, x + s, y - h);
    g.bezierCurveTo(x + w * 0.4 + s, y - h * 0.6, x + w * 1.3, y - h * 0.4, x + w, y);
    g.quadraticCurveTo(x, y + w * 0.7, x - w, y);
    g.fill();
  }
  // a solid ring: dark edge, one color
  function ringWave(x, y, r, c, w, T = 0.45, sq = 0.5) {
    show(
      Math.min(T, 0.4),
      (g, u) => {
        const e = 1 - (1 - u) ** 3;
        g.globalAlpha = u > 0.6 ? (1 - u) / 0.4 : 1;
        g.beginPath();
        g.ellipse(x, y, r * e, r * e * sq, 0, 0, TAU);
        g.lineWidth = Math.min(5, w * 0.7) + 2.6;
        g.strokeStyle = '#160722';
        g.stroke();
        g.lineWidth = Math.min(5, w * 0.7);
        g.strokeStyle = c;
        g.stroke();
      },
      0
    );
  }
  function hoop(g, x, y, r, a, cs, al, t, rich) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.globalCompositeOperation = 'screen';
    blob(g, cs[0], 0, 0, r * 1.5, al * 0.35);
    const G = g.createLinearGradient(-r, 0, r, 0);
    (rich ? ['#ff8af0', '#fff2a8', '#8dffe0', '#a9b8ff', '#ff8af0'] : [cs[2], cs[1], cs[0], cs[1], cs[2]]).forEach((c, i) =>
      G.addColorStop(i / 4, c)
    );
    g.globalAlpha = al;
    g.strokeStyle = G;
    g.lineWidth = r * 0.24;
    g.beginPath();
    g.ellipse(0, 0, r, r * 0.5, 0, 0, TAU);
    g.stroke();
    g.lineWidth = r * 0.09;
    g.strokeStyle = '#fff';
    g.setLineDash([r * 0.7, r * 1.4]);
    g.lineDashOffset = -t * r * 14;
    g.stroke();
    g.restore();
  }
  function envelope(g, x, y, s, r) {
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.lineJoin = 'round';
    g.fillStyle = '#ffc93f';
    g.strokeStyle = '#2a1020';
    g.lineWidth = s * 0.16;
    g.beginPath();
    g.rect(-s, -s * 0.68, s * 2, s * 1.36);
    g.stroke();
    g.fill();
    g.strokeStyle = '#a86a10';
    g.lineWidth = s * 0.12;
    g.beginPath();
    g.moveTo(-s, -s * 0.68);
    g.lineTo(0, s * 0.15);
    g.lineTo(s, -s * 0.68);
    g.stroke();
    g.fillStyle = '#fff3c0';
    g.beginPath();
    g.arc(0, s * 0.1, s * 0.26, 0, TAU);
    g.fill();
    g.restore();
  }
  function paw(g, x, y, s, cs, al) {
    g.save();
    g.translate(x, y);
    g.globalAlpha = al;
    g.fillStyle = hexA(cs[1], 0.9);
    g.strokeStyle = cs[0];
    g.lineWidth = s * 0.09;
    const e = (a, b, c, d, r = 0) => {
      g.beginPath();
      g.ellipse(a * s, b * s, c * s, d * s, r, 0, TAU);
      g.fill();
      g.stroke();
    };
    e(0, 0.1, 0.62, 0.48);
    for (const [a, b] of [
      [-0.58, -0.38],
      [-0.2, -0.62],
      [0.2, -0.62],
      [0.58, -0.38]
    ])
      e(a, b, 0.2, 0.26);
    g.fillStyle = '#ff9db0';
    for (const [a, b, c, d] of [
      [0, 0.16, 0.34, 0.26],
      [-0.58, -0.36, 0.1, 0.13],
      [-0.2, -0.6, 0.1, 0.13],
      [0.2, -0.6, 0.1, 0.13],
      [0.58, -0.36, 0.1, 0.13]
    ]) {
      g.beginPath();
      g.ellipse(a * s, b * s, c * s, d * s, 0, 0, TAU);
      g.fill();
    }
    g.restore();
  }

  /* ---- what each attack looks like ---- */
  const shots = {
    blade(g, q, cs, sc, t) {
      const r = q.w * 1.05 * sc,
        y = q.y - 20 * sc;
      crescent(g, q.x, y, q.a, r, cs, Math.min(1, q.go / 40), q.f);
      if (q.f > 3) {
        add('glow', q.x + rnd(-8, 8), y + rnd(-8, 8), {c: Math.random() < 0.5 ? '#ff4a2f' : '#ffb02a', s: 12, vy: -30, T: 0.42});
        return;
      }
      if (Math.random() < 0.55 + q.f * 0.12)
        add(q.f > 1 ? 'feather' : 'glow', q.x + rnd(-6, 6), y + rnd(-8, 8), {
          vx: -cos(q.a) * 30 + rnd(-14, 14),
          vy: -sin(q.a) * 30 + rnd(-10, 10),
          c: q.f > 1 ? (Math.random() < 0.5 ? cs[1] : cs[0]) : cs[0],
          s: q.f > 1 ? 4 + q.f : 6,
          T: 0.5,
          vr: rnd(-5, 5),
          drag: 0.95
        });
    },
    ring(g, q, cs, sc, t) {
      const r = q.w * sc,
        y = q.y - 16 * sc;
      for (let i = q.f; i > 0; i--) {
        const u = Math.max(0, q.u - i * 0.045),
          R = Math.sin(Math.min(1, u) * Math.PI) * q.reach;
        hoop(g, q.c.x + cos(q.a) * R, q.c.y + sin(q.a) * R * 0.85 - 16 * sc, r, sin(t * 9) * 0.3, cs, 0.22, t, q.f === 3);
      }
      hoop(g, q.x, y, r, sin(t * 9) * 0.3, cs, 1, t, q.f === 3);
      if (q.f > 3) {
        const fire = q.c.path === 'demon';
        for (let i = 0; i < 2; i++) {
          const a = Math.random() * TAU;
          add(fire ? 'glow' : 'spark', q.x + cos(a) * r, y + sin(a) * r * 0.5, {
            c: fire ? (i ? '#ff4a2f' : '#ffb02a') : '#c9f8ff',
            s: fire ? 11 : 9,
            vy: fire ? -40 : 0,
            T: 0.4
          });
        }
      }
      if (Math.random() < 0.3 * q.f)
        add('star', q.x + rnd(-r, r), y + rnd(-6, 6), {
          vy: -20,
          c: ['#ff8af0', '#fff2a8', '#8dffe0', '#a9b8ff'][(Math.random() * 4) | 0],
          s: 3 + q.f,
          T: 0.55,
          vr: 5
        });
    },
    lob(g, q, cs, sc, t) {
      if (q.u < 0) return;
      const h = sin(q.u * Math.PI) * 58 + (1 - q.u) * 34 * sc,
        x = q.x,
        y = q.y - h;
      if (q.c.kind === 'burst') {
        g.globalCompositeOperation = 'screen';
        blob(g, cs[0], x, y, (12 + q.f * 4) * sc, 0.8);
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 1;
        envelope(g, x, y, (6 + q.f * 1.4) * sc, q.u * 13);
        if (Math.random() < 0.5) add('spark', x, y, {c: cs[1], s: 5 + q.f, T: 0.35});
      } else {
        g.globalCompositeOperation = 'screen';
        blob(g, cs[2], x, y, (16 + q.f * 6) * sc, 0.7);
        blob(g, cs[0], x, y, (10 + q.f * 4) * sc, 1);
        blob(g, cs[1], x, y, (5 + q.f * 2) * sc, 1);
        for (let i = 0; i < q.f; i++)
          add('glow', x + rnd(-4, 4), y + rnd(-4, 4), {c: Math.random() < 0.5 ? cs[0] : cs[2], s: 6 + q.f * 2, T: 0.32, vy: -16});
      }
    }
  };
  function pool(g, p, cs, sc, t) {
    const k = Math.min(1, p.t / 0.5, (p.T - p.t) / 0.15),
      r = p.r * sc;
    g.globalCompositeOperation = 'screen';
    g.save();
    g.translate(p.x, p.y);
    g.scale(1, 0.5);
    blob(g, cs[2], 0, 0, r * 1.5, 0.4 * k);
    blob(g, cs[0], 0, 0, r, 0.4 * k);
    g.restore();
    g.globalCompositeOperation = 'source-over';
    const n = 4 + Math.min(3, p.f) * 2;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + p.x,
        z = r * (0.25 + 0.65 * (((i * 37) % 10) / 10)),
        h = (15 + Math.min(3.4, p.f) * 7) * sc * k * (0.75 + 0.25 * sin(t * 11 + i * 2));
      flame(g, p.x + cos(a) * z, p.y + sin(a) * z * 0.45, h, 4.6 * sc + p.f, cs, t * 10 + i * 1.7, 0.9 * k);
    }
    if (Math.random() < 0.12 * p.f) add('dot', p.x + rnd(-r, r), p.y - 4, {vy: -rnd(26, 60), vx: rnd(-8, 8), c: cs[1], s: 1.7, T: 0.8});
  }
  const events = {
    slam(e, cs, sc) {
      const {x, y, r, f} = e,
        go = () => {
          ringWave(x, y, r * 1.02, cs[0], 4 + f * 2, 0.5, 0.74);
          if (f > 1) setTimeout(() => ringWave(x, y, r * 0.75, cs[1], 3 + f, 0.4, 0.74), 70);
          burst('smoke', x, y, 7 + f * 3, {v: r * 2, c: '#b9a6d8', s: 6 + f * 2, T: 0.5, sq: 0.5, drag: 0.9});
          burst('shard', x, y, 4 + f * 3, {v: 90, up: 90, g: 420, cs: ['#5b4a86', '#8a78b8', cs[0]], s: 3 + f, T: 0.6});
          show(
            0.7,
            (g, u) => {
              g.translate(x, y);
              g.scale(1, 0.55);
              g.globalAlpha = (1 - u) * 0.9;
              g.strokeStyle = '#120722';
              g.lineWidth = 2.4;
              for (let i = 0; i < 7; i++) {
                const a = i * 0.9 + x,
                  L = r * 0.75;
                g.beginPath();
                g.moveTo(cos(a) * 9, sin(a) * 9);
                g.lineTo(cos(a + 0.16) * L * 0.5, sin(a + 0.16) * L * 0.5);
                g.lineTo(cos(a - 0.05) * L, sin(a - 0.05) * L);
                g.stroke();
              }
              g.globalCompositeOperation = 'screen';
              blob(g, cs[0], 0, 0, r, (1 - u) * 0.7);
            },
            0
          );
        };
      if (e.c.path === 'robot') {
        burst('shard', x, y - 8, 20, {v: 210, up: 70, g: 300, cs: ['#ffffff', '#bfefff', '#38e8ff'], s: 9, T: 0.7});
        for (let i = 0; i < 10; i++) {
          const a = (i * TAU) / 10;
          show(0.7, (g, u) => {
            g.globalAlpha = 1 - u;
            g.fillStyle = i % 2 ? '#dff7ff' : '#8fe0ff';
            const X = x + cos(a) * r * 0.75,
              Y = y + sin(a) * r * 0.55,
              h = (26 + (i % 3) * 9) * Math.min(1, u * 7);
            g.beginPath();
            g.moveTo(X - 7, Y);
            g.lineTo(X + cos(a) * 9, Y - h);
            g.lineTo(X + 7, Y);
            g.fill();
          });
        }
        shake(4);
      }
      if (f === 3) {
        show(0.55, (g, u) => {
          const d = u < 0.3 ? (1 - u / 0.3) ** 2 * 150 : 0;
          g.globalCompositeOperation = 'source-over';
          paw(g, x, y - d - 6, r * 0.62 * (u < 0.3 ? 1.15 : 1 + (u - 0.3) * 0.15), cs, u < 0.3 ? 0.55 + u : (1 - u) * 1.2);
        });
        setTimeout(go, 130);
        shake(5);
      } else go();
      if (f === 2) burst('spark', x, y, 8, {v: 110, c: cs[1], s: 9, T: 0.5});
    },
    flame(e, cs, sc) {
      const {x, y, r, f} = e;
      burst('glow', x, y, 8 + f * 4, {v: 90, up: 70, cs, s: 11 + f * 3, T: 0.45});
      ringWave(x, y, r * 1.3, cs[0], 4, 0.35, 0.5);
      if (f > 2) {
        shake(3);
        show(0.65, (g, u) => {
          g.globalCompositeOperation = 'screen';
          const k = sin(Math.min(1, u * 1.25) * Math.PI) ** 0.6 || 0;
          g.globalCompositeOperation = 'source-over';
          for (let i = 0; i < 6; i++) flame(g, x + (i - 2.5) * r * 0.24, y + 4, (150 + (i % 3) * 34) * k, r * 0.32, cs, u * 22 + i, 0.85);
          g.globalCompositeOperation = 'screen';
          blob(g, cs[0], x, y - 34, r * 1.5, k * 0.5);
        });
      }
    },
    burst(e, cs, sc) {
      const {x, y, r, f} = e;
      ringWave(x, y, r * 1.35, cs[0], 3 + f, 0.4, 0.6);
      show(0.22, (g, u) => {
        g.globalCompositeOperation = 'screen';
        blob(g, cs[1], x, y - 8, r * (0.7 + u * 0.5), (1 - u) * 0.7);
        blob(g, cs[0], x, y - 8, r * 1.3, (1 - u) * 0.5);
      });
      burst('paper', x, y - 6, 9 + f * 5, {v: 110, up: 80, g: 190, drag: 0.96, cs: [cs[0], cs[1], cs[2], '#7fe9ff'], s: 3.4 + f * 0.5, T: 0.95});
      if (f > 1) burst('spark', x, y - 8, 4 + f * 2, {v: 70, c: cs[1], s: 10, T: 0.45});
      if (f > 2)
        show(0.5, (g, u) => {
          g.globalCompositeOperation = 'screen';
          const G = g.createLinearGradient(0, y - 240, 0, y);
          G.addColorStop(0, hexA(cs[0], 0));
          G.addColorStop(1, hexA(cs[0], 0.34 * (1 - u)));
          g.fillStyle = G;
          g.beginPath();
          g.moveTo(x - r * 0.3, y - 240);
          g.lineTo(x + r * 0.3, y - 240);
          g.lineTo(x + r, y);
          g.lineTo(x - r, y);
          g.fill();
        });
    },
    bolt(e, cs, sc) {
      const {pts, f} = e,
        w = 0.9 + f * 0.55;
      const top = [pts[0][0], pts[0][1] - 52 * sc];
      show(f > 2 ? 0.34 : 0.24, (g, u) => {
        g.globalCompositeOperation = 'screen';
        const al = 1 - u * u;
        if (f > 2) {
          for (let i = 1; i < pts.length; i++) {
            const [x, y] = pos(pts[i]);
            zig(g, x + rnd(-14, 14), y - 190, x, y, w * (i > 1 ? 0.7 : 1.1), cs, al);
            blob(g, cs[0], x, y - 8, 24, al);
          }
        } else {
          let [x, y] = top;
          for (let i = 1; i < pts.length; i++) {
            const [a, b] = pos(pts[i]);
            zig(g, x, y, a, b - 12, w * (1 - i * 0.06), cs, al);
            blob(g, cs[0], a, b - 12, 13 + f * 3, al);
            x = a;
            y = b - 12;
          }
        }
      });
      if (f > 2) {
        const [x, y] = pos(pts[1]);
        show(0.75, (g, u) => {
          const k = Math.min(1, u * 6, (1 - u) * 3);
          g.globalAlpha = k * 0.92;
          for (let i = 0; i < 9; i++) {
            g.fillStyle = i % 3 ? '#5a3f9e' : '#8a6ad8';
            g.beginPath();
            g.arc(x + (i - 4) * 15 + sin(i * 5) * 5, y - 188 + sin(i * 2.2) * 8, 17 + (i % 3) * 4, 0, TAU);
            g.fill();
          }
          g.globalCompositeOperation = 'screen';
          blob(g, cs[0], x, y - 184, 80, k * (0.3 + Math.random() * 0.4));
        });
        shake(2.5);
      }
      for (let i = 1; i < pts.length; i++) burst('spark', pts[i][0], pts[i][1] - 12, f, {v: 60, c: cs[1], s: 8, T: 0.3});
    }
  };
  const pos = p => (p[2] ? [p[2].x, p[2].y] : p);
  let shakeV = 0;
  const shake = v => {
    if (!calm) shakeV = Math.max(shakeV, v);
  };
  function kill(x, y, sc, boss) {
    burst('smoke', x, y - 14 * sc, boss ? 26 : 7, {
      v: boss ? 170 : 60,
      up: 18,
      cs: ['#7a4dff', '#b98aff', '#3a1f7a'],
      s: (boss ? 17 : 8) * sc,
      T: boss ? 1 : 0.5,
      drag: 0.93
    });
    burst('spark', x, y - 16 * sc, boss ? 18 : 3, {v: boss ? 200 : 70, c: '#f4eaff', s: boss ? 16 : 8, T: boss ? 0.9 : 0.4});
  }
  window.FX = {
    limit(n) {
      MAX = n;
    },
    soft(v) {
      soft = v;
    },
    hoop,
    envelope,
    paw,
    sin,
    cos,
    TAU,
    clamp,
    add,
    burst,
    show,
    step,
    draw,
    shots,
    pool,
    events,
    kill,
    ringWave,
    blob,
    crescent,
    flame,
    zig,
    hexA,
    shake,
    takeShake(dt) {
      const v = shakeV;
      shakeV = Math.max(0, shakeV - dt * 22);
      return v;
    },
    clear() {
      P.length = F.length = 0;
    },
    rnd,
    get calm() {
      return calm;
    },
    count: () => P.length,
    shows: () => F.length,
    now: () => clock
  };
})();
