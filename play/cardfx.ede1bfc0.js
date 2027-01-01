/* One look for each kind of card effect. Every card that does the same thing uses the same one.
   Positions are {x, y, w, h}: the middle and the size on the screen. Each effect answers at its big moment, and its tail keeps playing. */
window.cardfx = ({calm, rate}) => {
  const cv = document.createElement('canvas'),
    g = cv.getContext('2d');
  cv.id = 'cfx';
  cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  let acts = [],
    P = [],
    on = false,
    last = 0,
    W = 0,
    H = 0;
  const R = (a = 1, b = 0) => b + Math.random() * (a - b),
    TAU = Math.PI * 2,
    cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
    out = u => 1 - (1 - u) ** 3,
    inn = u => u * u,
    back = u => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
  const size = () => {
    const d = Math.min(2, devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) {
      cv.width = Math.round(W * d);
      cv.height = Math.round(H * d);
    }
    g.setTransform(d, 0, 0, d, 0, 0);
  };
  const blobs = {},
    blob = c => {
      if (blobs[c]) return blobs[c];
      const o = document.createElement('canvas');
      o.width = o.height = 64;
      const x = o.getContext('2d'),
        q = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      q.addColorStop(0, c);
      q.addColorStop(0.3, c + 'a8');
      q.addColorStop(0.65, c + '30');
      q.addColorStop(1, c + '00');
      x.fillStyle = q;
      x.fillRect(0, 0, 64, 64);
      return (blobs[c] = o);
    };
  const add = f => {
      g.globalCompositeOperation = 'lighter';
      f();
      g.globalCompositeOperation = 'source-over';
    },
    A = a => (g.globalAlpha = cl(a));
  const glow = (x, y, r, c, a = 1) => {
    if (a <= 0 || r <= 0) return;
    A(a);
    g.drawImage(blob(c), x - r, y - r, r * 2, r * 2);
  };
  const line = (pts, w, c, a = 1) => {
    A(a);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineJoin = g.lineCap = 'round';
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.stroke();
  };
  const ring = (x, y, r, w, c, a, sq = 1) => {
    if (r <= 0 || a <= 0) return;
    A(a);
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.ellipse(x, y, r, r * sq, 0, 0, TAU);
    g.stroke();
  };
  // a cut: thin at both ends, full in the middle
  const cut = (x, y, ang, len, w, c, a) => {
    A(a);
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(-len, 0);
    g.quadraticCurveTo(0, -w, len, 0);
    g.quadraticCurveTo(0, w * 0.35, -len, 0);
    g.fill();
    g.restore();
  };
  // one stroke of ink: dark edge, colour, white heart. It runs along ang; only the part from t0 to t1 is shown, so it can shoot in and slip away
  const stroke = (x, y, ang, len, w, c, t0 = 0, t1 = 1, bend = 0.1, a = 1) => {
    if (t1 - t0 < 0.03 || w <= 0) return;
    w *= cl((t1 - t0) * 1.7);
    const N = 24,
      at = q => [(q - 0.5) * len, (0.25 - (q - 0.5) ** 2) * 4 * len * bend - len * bend * 0.6],
      shape = (k, z) => {
        g.beginPath();
        for (let i = 0; i <= N * 2 + 1; i++) {
          const top = i <= N,
            s = (top ? i : N * 2 + 1 - i) / N,
            [px, py] = at(t0 + (t1 - t0) * s);
          g.lineTo(px, py + Math.sin(Math.PI * s ** 1.5) * w * k * (top ? -0.36 : 0.64) + z);
        }
        g.closePath();
        g.fill();
      };
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    A(a * 0.85);
    g.fillStyle = '#0b0822';
    shape(1.5, w * 0.06);
    A(a);
    g.fillStyle = c;
    shape(1, 0);
    g.fillStyle = '#ffffff';
    shape(0.42, w * 0.05);
    g.restore();
  };
  // the outline of a player's shield
  const crest = (s, z = 1) => {
    g.beginPath();
    g.moveTo(0, -s * 0.58 * z);
    g.quadraticCurveTo(s * 0.24 * z, -s * 0.44 * z, s * 0.46 * z, -s * 0.44 * z);
    g.quadraticCurveTo(s * 0.52 * z, s * 0.26 * z, 0, s * 0.62 * z);
    g.quadraticCurveTo(-s * 0.52 * z, s * 0.26 * z, -s * 0.46 * z, -s * 0.44 * z);
    g.quadraticCurveTo(-s * 0.24 * z, -s * 0.44 * z, 0, -s * 0.58 * z);
    g.closePath();
  };
  const star4 = (x, y, r, c, a, rot = 0) => {
    A(a);
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const q = i % 2 ? r * 0.16 : r,
        t = (i * Math.PI) / 4;
      g.lineTo(Math.cos(t) * q, Math.sin(t) * q);
    }
    g.closePath();
    g.fill();
    g.restore();
  };
  const leaf = (x, y, r, ang, c, a) => {
    A(a);
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(r * 1.7, 0);
    g.quadraticCurveTo(r * 0.3, -r * 0.95, -r * 0.8, 0);
    g.quadraticCurveTo(r * 0.3, r * 0.95, r * 1.7, 0);
    g.fill();
    g.restore();
  };
  const p = o => {
    if (P.length < 420) P.push({t: 0, l: 0.6, vx: 0, vy: 0, ay: 0, d: 1.5, s: 4, c: '#ffffff', k: 'dot', r: R(TAU), vr: 0, ...o});
  };
  const FIRE = ['#fff3b8', '#ffd25e', '#ff9a2e', '#ff5a2e', '#c2264a'];
  function bit(b, dt) {
    b.t += dt;
    const u = b.t / b.l;
    if (u >= 1) return false;
    b.vx *= 1 - b.d * dt;
    b.vy = b.vy * (1 - b.d * dt) + b.ay * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.r += b.vr * dt;
    const a = Math.min(1, (1 - u) * 1.8),
      s = b.s;
    if (b.k === 'fire') {
      const c = FIRE[Math.min(4, Math.floor(u * 5))],
        q = s * (1 - u * 0.75);
      add(() => glow(b.x, b.y, q * 2.6, '#ff6a2e', a * 0.4));
      leaf(b.x, b.y, q, Math.atan2(b.vy, b.vx), c, a);
    } else if (b.k === 'spark')
      line(
        [
          [b.x, b.y],
          [b.x - b.vx * 0.035, b.y - b.vy * 0.035]
        ],
        s * (1 - u),
        b.c,
        a
      );
    else if (b.k === 'star') star4(b.x, b.y, s * (1 - u * 0.6), b.c, a, b.r);
    else if (b.k === 'glass') {
      A(a);
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.r);
      g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(b.t * 7 + b.s)));
      g.fillStyle = b.c;
      g.beginPath();
      g.moveTo(-s, s * 0.7);
      g.lineTo(s * 0.1, -s * 1.3);
      g.lineTo(s * 0.9, s);
      g.closePath();
      g.fill();
      g.fillStyle = '#ffffffb0';
      g.beginPath();
      g.moveTo(-s, s * 0.7);
      g.lineTo(s * 0.1, -s * 1.3);
      g.lineTo(0, s * 0.3);
      g.closePath();
      g.fill();
      g.restore();
    } else if (b.k === 'paper') {
      A(a);
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.r);
      g.scale(1, Math.cos(b.t * 8 + s));
      g.fillStyle = b.c;
      g.beginPath();
      g.moveTo(-s, -s * 0.5);
      g.lineTo(s * 0.6, -s * 0.8);
      g.lineTo(s, s * 0.6);
      g.lineTo(-s * 0.4, s * 0.8);
      g.closePath();
      g.fill();
      g.restore();
    } else if (b.k === 'z') {
      A(Math.min(1, u * 6) * a);
      g.save();
      g.translate(b.x + Math.sin(b.t * 3 + b.r) * 6, b.y);
      g.rotate(-0.18);
      g.font = `400 ${s}px Dela,'Dela Gothic One',Outfit,sans-serif`;
      g.textAlign = 'center';
      g.lineWidth = s * 0.22;
      g.lineJoin = 'round';
      g.strokeStyle = '#141a4a';
      g.strokeText('Z', 0, 0);
      g.fillStyle = b.c;
      g.fillText('Z', 0, 0);
      g.restore();
    } else
      add(() => {
        glow(b.x, b.y, s * 2.4 * (1 - u * 0.5), b.c, a * 0.8);
        glow(b.x, b.y, s, '#ffffff', a);
      });
    return true;
  }
  function frame(now) {
    const dt = Math.min(0.2, Math.max(0, (now - last) / 1000)) * rate();
    last = now;
    g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
    acts = acts.filter(a => {
      a.t += dt;
      g.save();
      try {
        a.f(cl(a.t / a.d), a.t, dt);
      } catch (e) {
        console.error(e);
        a.t = 9e9;
      }
      g.restore();
      if (a.t >= a.at && !a.done) {
        a.done = true;
        a.hit?.();
        a.ok();
      }
      return a.t < a.d;
    });
    P = P.filter(b => bit(b, dt));
    g.globalAlpha = 1;
    if (acts.length || P.length) requestAnimationFrame(frame);
    else {
      on = false;
      g.clearRect(0, 0, W, H);
    }
  }
  // d: how long, at: the big moment, f(part done, seconds, step): the drawing, hit(): once at the big moment
  const go = (d, at, f, hit) =>
    calm
      ? Promise.resolve()
      : (size(),
        new Promise(ok => {
          const a = {t: 0, d, at, f, hit, ok};
          acts.push(a);
          setTimeout(
            () => {
              if (!a.done) {
                a.done = true;
                ok();
              }
            },
            (at * 1000) / rate() + 900
          );
          if (!on) {
            on = true;
            last = performance.now();
            requestAnimationFrame(frame);
          }
        }));
  const card = r => {
    const h = Math.max(r.h || 0, r.w || 60),
      w = Math.min(r.w || 60, h / 1.4);
    return {w, h};
  };
  const burst = (n, x, y, v, o) => {
    for (let i = 0; i < n; i++) {
      const a = R(TAU),
        q = v * R(1.1, 0.3),
        z = typeof o === 'function' ? o(i) : o;
      p({x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, ...z});
    }
  };
  return {
    // an effect starts: light runs over the card
    use: (r, c) => {
      const {w, h} = card(r);
      return go(0.55, 0.26, u =>
        add(() => {
          glow(r.x, r.y, h * (0.6 + 0.5 * out(u)), c, 0.55 * (1 - u));
          ring(r.x, r.y, h * (0.35 + 0.5 * out(u)), 3 * (1 - u) + 0.5, c, 1 - u);
          star4(r.x + w * 0.42, r.y - h * 0.42, 26 * Math.sin(Math.PI * cl(u * 1.4)), '#ffffff', 1, u * 1.2);
        })
      );
    },
    // a hidden card answers: dark lightning around it
    trap: r => {
      const {w, h} = card(r),
        jag = () => {
          const o = [];
          const a = R(TAU);
          for (let i = 0; i < 6; i++) {
            const q = 0.5 + i * 0.13;
            o.push([r.x + Math.cos(a + R(0.14, -0.14)) * w * q, r.y + Math.sin(a + R(0.14, -0.14)) * h * q * 0.8]);
          }
          return o;
        };
      let J = [],
        n = 0;
      return go(0.7, 0.12, (u, t) =>
        add(() => {
          glow(r.x, r.y, h * 0.85, '#3f7bff', 0.5 * (1 - u));
          if (t > n && u < 0.7) {
            n = t + 0.055;
            J = [jag(), jag(), jag(), jag()];
          }
          for (const j of J) {
            line(j, 5, '#5a6bff', 0.5 * (1 - u));
            line(j, 2, '#e6f4ff', 1 - u);
          }
          ring(r.x, r.y, h * (0.4 + 0.7 * out(u)), 4 * (1 - u), '#3fdbe8', 1 - u);
        })
      );
    },
    // Burn: a fireball straight to the rival
    burn: (a, b, n = 40, soft) => {
      const s = 11 + Math.min(n, 140) * 0.13,
        dx = b.x - a.x,
        dy = b.y - a.y,
        L = Math.hypot(dx, dy) || 1,
        k = (dx >= 0 ? -1 : 1) * Math.min(90, L * 0.22),
        cx = (a.x + b.x) / 2 - (dy / L) * k,
        cy = (a.y + b.y) / 2 + (dx / L) * k,
        T = 0.34,
        at = q => [(1 - q) ** 2 * a.x + 2 * (1 - q) * q * cx + q * q * b.x, (1 - q) ** 2 * a.y + 2 * (1 - q) * q * cy + q * q * b.y];
      return go(
        soft ? 0.5 : 0.95,
        T,
        (u, t, dt) => {
          if (t < T) {
            const q = inn(t / T) * 0.55 + (t / T) * 0.45,
              [x, y] = at(q),
              [x0, y0] = at(Math.max(0, q - 0.05)),
              an = Math.atan2(y - y0, x - x0);
            for (let i = 0; i < 4; i++)
              p({
                k: 'fire',
                x: x + R(s, -s) * 0.5,
                y: y + R(s, -s) * 0.5,
                vx: -Math.cos(an) * 60 + R(50, -50),
                vy: -Math.sin(an) * 60 + R(50, -50),
                ay: -160,
                s: s * R(0.75, 0.35),
                l: R(0.42, 0.22),
                d: 2
              });
            add(() => {
              glow(x, y, s * 3.6, '#ff5a2e', 0.9);
              glow(x, y, s * 1.9, '#ffb02e', 1);
            });
            leaf(x, y, s * 1.35, an, '#ff8a2e', 1);
            leaf(x, y, s * 0.95, an, '#ffd25e', 1);
            leaf(x, y, s * 0.5, an, '#fff6d0', 1);
          } else {
            const v = (t - T) / 0.6;
            add(() => {
              glow(b.x, b.y, (60 + n * 0.9) * (1 + v), '#ff7a2e', 0.8 * (1 - v * 1.6));
              ring(b.x, b.y, (30 + n * 0.7) * out(cl(v * 1.4)) + 12, 6 * (1 - v), '#ffd25e', 1 - v * 1.5);
            });
            if (!soft && v < 0.7)
              for (let i = 0; i < 3; i++)
                p({
                  k: 'fire',
                  x: b.x + R(0.5, -0.5) * (b.w || 60),
                  y: b.y + (b.h || 40) * 0.35,
                  vx: R(20, -20),
                  vy: R(-60, -170),
                  ay: -80,
                  s: R(4 + s * 0.42, 4),
                  l: R(0.5, 0.25),
                  d: 1
                });
          }
        },
        () => {
          if (!soft) {
            burst(16 + n * 0.12, b.x, b.y, 300 + n * 1.4, () => ({k: 'fire', s: R(s * 0.8, 5), l: R(0.55, 0.25), d: 3.2, ay: -120}));
            burst(14, b.x, b.y, 340, () => ({s: R(2.6, 1), c: '#ffb02e', l: R(1, 0.5), ay: -90, d: 2}));
          }
        }
      );
    },
    // damage to a unit: a blade of light
    hit: (a, b, n = 40) => {
      const T = 0.16,
        {w, h} = card(b),
        an = a ? Math.atan2(b.y - a.y, b.x - a.x) : 0,
        tilt = R(-0.5, -1),
        big = 0.8 + Math.min(n, 100) / 160;
      return go(
        0.52,
        T,
        (u, t) =>
          add(() => {
            if (t < T) {
              if (a) {
                const q = t / T,
                  x = a.x + (b.x - a.x) * q,
                  y = a.y + (b.y - a.y) * q;
                cut(x, y, an, 58 * big, 9 * big, '#c77bff', 0.9);
                cut(x, y, an, 50 * big, 4.5 * big, '#ffffff', 1);
                glow(x, y, 40, '#b07bff', 0.7);
              }
            } else {
              const v = (t - T) / 0.36,
                e = out(cl(v * 2.4));
              glow(b.x, b.y, h * 0.8, '#c77bff', 0.75 * (1 - v));
              cut(b.x, b.y, tilt, h * 0.85 * e * big + 10, 13 * (1 - v) * big, '#d49bff', 1 - v);
              cut(b.x, b.y, tilt, h * 0.8 * e * big + 10, 6 * (1 - v) * big, '#ffffff', 1 - v * 0.6);
            }
          }),
        () => burst(11, b.x, b.y, 330, () => ({k: 'spark', s: R(3.6, 1.6), c: R() < 0.5 ? '#ffffff' : '#d49bff', l: R(0.42, 0.2), d: 3}))
      );
    },
    // the run before the blow: a streak of light from where the attacker stood to where it hits. ms: how long the run takes
    dash: (a, b, c, k = 0, ms = 110) => {
      const w = a.h * [0.2, 0.3, 0.42][k],
        T = ms / 1000,
        ang = Math.atan2(b.y - a.y, b.x - a.x),
        len = Math.hypot(b.x - a.x, b.y - a.y);
      return go(T + 0.2, T, (u, t) => {
        const q = cl(t / T) ** 2.4,
          v = cl((t - T) / 0.2),
          x0 = len * Math.max(q - 0.75, v * 0.85),
          x1 = len * q;
        if (x1 - x0 < 4) return;
        g.save();
        g.translate(a.x, a.y);
        g.rotate(ang);
        for (const [m, col, al] of [
          [1, c, 0.55],
          [0.42, '#ffffff', 0.8]
        ]) {
          A(al * (1 - v));
          g.fillStyle = col;
          g.beginPath();
          g.moveTo(x0, 0);
          g.quadraticCurveTo((x0 + x1) / 2, -w * 0.3 * m, x1, -w * 0.5 * m);
          g.quadraticCurveTo(x1 + w * 0.4 * m, 0, x1, w * 0.5 * m);
          g.quadraticCurveTo((x0 + x1) / 2, w * 0.3 * m, x0, 0);
          g.fill();
        }
        g.restore();
      });
    },
    /* An attack lands. k: 0 light, 1 strong, 2 crushing. d: where the blow goes, stop: seconds everything holds still.
       kind: the attacker's crew. Every crew hits in its own way: the swords of HUNTR/X cut once, Saja claws three times, fans open,
       cleavers cross, light sticks and darts burst into a star, pillows puff, water splashes, paint drips. */
    strike: (r, d, k, c, stop = 0.04, kind = '') => {
      const {h} = card(r),
        len = h * [1.15, 1.6, 2.25][k],
        w = h * [0.13, 0.21, 0.32][k],
        ang = d.cut,
        T = Math.max(0.04, stop),
        F = [0.24, 0.28, 0.34][k],
        S = h * [0.5, 0.72, 1][k],
        nx = -Math.sin(ang),
        ny = Math.cos(ang),
        // [angle, how far beside the middle, length, width, when]
        CUTS = {
          n: [-1, 0, 1].map(i => [ang, i * h * 0.21, 0.82 - Math.abs(i) * 0.1, 0.62, (i + 1) * 0.016]),
          g: [-1, 0, 1].map(i => [ang + i * 0.42, 0, 0.95, 0.6, (i + 1) * 0.02]),
          h: [
            [ang, 0, 0.95, 0.85, 0],
            [ang - 1.45, 0, 0.95, 0.85, 0.045]
          ],
          m: [
            [ang, h * 0.1, 0.9, 0.7, 0],
            [ang + 2.5, -h * 0.1, 0.9, 0.7, 0.04]
          ]
        },
        soft = 'fzbip'.includes(kind || '-'), // no blade: these hit with a star, a pillow, water or paint
        cuts = 'fzb'.includes(kind || '-') ? [] : CUTS[kind] || [[ang, 0, soft ? 0.7 : 1, soft ? 0.5 : 1, 0]],
        turn = R(TAU),
        jag = Array.from({length: 11}, () => R(1.15, 0.8));
      // the spark of the hit: a spiky star with a dark edge, so it can be seen on any picture
      const spiky = (size, col, n = 11, deep = 0.46) => {
        g.fillStyle = col;
        g.beginPath();
        for (let i = 0; i < n * 2; i++) {
          const a = turn + (i * Math.PI) / n,
            l = size * (i % 2 ? deep : jag[(i / 2) % jag.length]);
          g.lineTo(r.x + Math.cos(a) * l, r.y + Math.sin(a) * l);
        }
        g.closePath();
        g.fill();
      };
      return go(
        T + F,
        T,
        (u, t) => {
          const v = cl((t - T) / F),
            e = out(cl(t / 0.05)),
            fade = 1 - cl((v - 0.15) / 0.5);
          // the crushing one takes the stage lights down for a moment, except around the hit
          if (k === 2) {
            const q = g.createRadialGradient(r.x, r.y, h * 0.55, r.x, r.y, h * 1.9);
            q.addColorStop(0, '#05021200');
            q.addColorStop(1, '#050212');
            A(0.62 * Math.min(1, t / 0.03) * (1 - v));
            g.fillStyle = q;
            g.fillRect(0, 0, W, H);
          }
          add(() => glow(r.x, r.y, h * [0.75, 1, 1.3][k], c, 0.7 * (1 - v)));
          if (fade > 0) {
            const z = S * e * (1 + v * 0.3),
              five = kind === 'f' || kind === 'z' || kind === 'b' ? 5 : 11;
            A(fade * 0.9);
            spiky(z * 1.14, '#0b0822', five, 0.5);
            A(fade);
            spiky(z, c, five, 0.5);
            spiky(z * 0.58, '#ffffff', five, 0.52);
          }
          // the air it pushes away
          for (const i of k ? [0, 1] : [0]) {
            const z = cl((t - T * 0.5 - i * 0.05) / (F + T * 0.5));
            if (z <= 0 || z >= 1) continue;
            A((1 - z) * 0.9);
            g.strokeStyle = i ? c : '#ffffff';
            g.lineWidth = Math.max(1.5, h * [0.045, 0.06, 0.08][k] * (1 - z));
            g.beginPath();
            g.arc(r.x, r.y, h * (0.35 + out(z) * [0.5, 0.8, 1.25][k]), 0, TAU);
            g.stroke();
          }
          // soft clouds of a pillow
          if (kind === 'b')
            for (let i = 0; i < 9; i++) {
              const a = turn + (i * TAU) / 9,
                l = S * (0.4 + out(v) * 0.9);
              A(0.85 * (1 - v));
              g.fillStyle = i % 2 ? '#ffffff' : '#dfe4ff';
              g.beginPath();
              g.arc(r.x + Math.cos(a) * l, r.y + Math.sin(a) * l, S * 0.24 * (1 - v * 0.5), 0, TAU);
              g.fill();
            }
          for (const [a, off, l, m, late] of cuts) {
            const tt = t - late;
            if (tt > 0) stroke(r.x + nx * off, r.y + ny * off, a, len * l, w * m * (1 - v * 0.55), c, out(v), out(cl((tt + 0.012) / 0.045)));
          }
        },
        () => {
          const wet = kind === 'i' || kind === 'p',
            to = Math.atan2(d.y, d.x);
          for (let i = 0; i < [8, 13, 20][k]; i++) {
            const a = to + R(0.95, -0.95),
              q = R(1, 0.4) * [330, 460, 640][k];
            p({
              k: wet ? 'dot' : kind === 'f' || kind === 'z' ? 'star' : 'spark',
              x: r.x,
              y: r.y,
              vx: Math.cos(a) * q,
              vy: Math.sin(a) * q,
              ay: wet ? 900 : 0,
              s: (R(4, 2) + k) * (wet ? 1.2 : kind === 'f' || kind === 'z' ? 1.7 : 1),
              c: i % 2 ? c : '#ffffff',
              l: R(0.5, 0.26),
              d: wet ? 1.2 : 3,
              vr: 4
            });
          }
        }
      );
    },
    /* a Rift Summon: every unit given up is one light. The lights fly onto a circle and close it together, then the ring folds into a slit.
       from: where they stood, m: the middle and size of the big card and half the length of the slit, c: two colours, p: whose units */
    rift: (from, m, [c, c2], p) => {
      const n = from.length || 1,
        R0 = Math.min(m.h * 0.48, innerWidth * 0.42),
        w = Math.max(5, R0 * 0.065),
        base = p ? 0 : Math.PI,
        round = a => (Math.atan2(a.y - m.y, a.x - m.x) - base + TAU * 2) % TAU,
        // each light takes the entry nearest to it, in order around the circle, so their paths don't cross
        turn = (from.length ? from : [{x: m.x, y: p ? 0 : innerHeight}]).slice().sort((a, b) => round(a) - round(b)),
        far = k =>
          turn.reduce(
            (s, a, i) =>
              s + Math.hypot(...((q = base + (((i + k) % n) * TAU) / n) => [m.x + Math.cos(q) * R0 - a.x, m.y + Math.sin(q) * R0 - a.y])()),
            0
          ),
        k0 = turn.map((_, k) => k).sort((a, b) => far(a) - far(b))[0],
        list = turn.map((_, i) => turn[(i - k0 + n) % n]),
        [T0, T1, T2, T] = [0.13, 0.36, 0.5, 0.64];
      const ink = (path, k = 1) => {
        A(0.9);
        g.strokeStyle = '#0b0822';
        g.lineWidth = w * 2.1 * k;
        path();
        A(1);
        g.strokeStyle = c;
        g.lineWidth = w * 1.4 * k;
        path();
        g.strokeStyle = '#ffffff';
        g.lineWidth = w * 0.55 * k;
        path();
      };
      return go(
        T + 0.16,
        T,
        (u, t) => {
          g.lineCap = 'round';
          if (t < T2) {
            const o = cl((t - T1) / (T2 - T1));
            if (o > 0)
              ink(() =>
                list.forEach((_, i) => {
                  g.beginPath();
                  g.arc(m.x, m.y, R0, base + (i * TAU) / n, base + ((i + o) * TAU) / n + 0.01);
                  g.stroke();
                })
              );
            list.forEach((a, i) => {
              const th = base + (i * TAU) / n,
                ex = m.x + Math.cos(th) * R0,
                ey = m.y + Math.sin(th) * R0,
                tx = -Math.sin(th),
                ty = Math.cos(th),
                h = card(a).h,
                y0 = a.y - h * 0.15,
                q = cl((t - T0) / (T1 - T0)),
                at = z => {
                  const k = 1 - z,
                    f = [k * k * k, 3 * k * k * z, 3 * k * z * z, z * z * z];
                  return [
                    f[0] * a.x + f[1] * a.x + f[2] * (ex - tx * R0) + f[3] * ex,
                    f[0] * y0 + f[1] * (y0 + (p ? 1 : -1) * h * 0.5) + f[2] * (ey - ty * R0) + f[3] * ey
                  ];
                };
              // the unit itself lights up in the crew's colour
              if (t < 0.3) add(() => glow(a.x, a.y - h * 0.12, h * 0.85, c, 0.85 * Math.sin(Math.PI * cl(t / 0.3))));
              if (q <= 0) return;
              const z1 = q ** 1.6,
                z0 = Math.max(o, z1 - 0.45 * Math.min(1, z1 * 2));
              for (const [col, k] of [
                ['#0b0822', 2.1],
                [c, 1.5],
                ['#ffffff', 0.6]
              ])
                for (let s = 0; s < 14; s++) {
                  const s0 = z0 + ((z1 - z0) * s) / 14,
                    s1 = z0 + ((z1 - z0) * (s + 1)) / 14;
                  if (s1 > s0) line([at(s0), at(s1)], w * 1.25 * k * ((s + 1) / 14), col, 1);
                }
              const hd = o > 0 ? [m.x + Math.cos(th + (TAU / n) * o) * R0, m.y + Math.sin(th + (TAU / n) * o) * R0] : at(z1);
              add(() => glow(hd[0], hd[1], w * 5, c, 0.9));
              A(1);
              g.fillStyle = '#ffffff';
              g.beginPath();
              g.arc(hd[0], hd[1], w * 1.05, 0, TAU);
              g.fill();
            });
          } else if (t < T) {
            const v = (t - T2) / (T - T2),
              rx = Math.max(1, R0 * (1 - inn(v))),
              ry = R0 + (m.slit - R0) * inn(v);
            add(() => glow(m.x, m.y, R0 * 1.5, c, 0.7 * v));
            ink(() => {
              g.beginPath();
              g.ellipse(m.x, m.y, rx, ry, 0, 0, TAU);
              g.stroke();
            });
          } else add(() => glow(m.x, m.y, R0 * 2.2, c, 0.8 * (1 - (t - T) / 0.16)));
        },
        () => burst(9, m.x, m.y, m.h * 2.3, i => ({k: 'glass', s: R(11, 6), c: i % 2 ? c : c2, l: R(0.6, 0.4), d: 2, vr: R(8, -8)}))
      );
    },
    // the card from the Rift lands: one thick ring of ink runs out from under it
    slam: (r, [c, c2]) => {
      const {h} = card(r);
      return go(
        0.4,
        0.05,
        (u, t) => {
          const v = out(cl((t - 0.03) / 0.37)),
            q = h * (0.62 + 1.05 * v),
            w = h * 0.17 * (1 - v);
          add(() => glow(r.x, r.y, h * 1.3, c, 0.35 * (1 - v)));
          ring(r.x, r.y, q, w * 1.7, '#0b0822', 0.8);
          ring(r.x, r.y, q, w, c, 1);
          ring(r.x, r.y, q, w * 0.4, '#ffffff', 1);
        },
        () => burst(9, r.x, r.y, 520, i => ({k: 'spark', s: R(5, 3), c: i % 3 ? c : c2, l: R(0.42, 0.25), d: 3}))
      );
    },
    // a player's shield breaks: a big pane of glass, one cut, two halves
    crest: (r, s, c, ang, fall = 0.75) =>
      go(1, 0.12, (u, t, dt) => {
        const z = 1 + 0.35 * (1 - out(cl(t / 0.1))),
          v = cl((t - 0.17) / 0.75),
          a = Math.min(1, t / 0.05) * (1 - cl((v - 0.35) / 0.65));
        add(() => glow(r.x, r.y, s * (1 + 0.5 * v), c, 0.75 * (1 - cl(v * 1.6))));
        for (const m of [-1, 1]) {
          g.save();
          g.translate(
            r.x - Math.sin(ang) * m * s * 0.34 * out(v) + Math.cos(ang) * m * s * 0.16 * out(v),
            r.y + Math.cos(ang) * m * s * 0.34 * out(v) + s * fall * v * v
          );
          g.rotate(m * 0.42 * v);
          g.scale(z, z);
          g.rotate(ang);
          g.beginPath();
          g.rect(-s * 2, m > 0 ? 0 : -s * 2, s * 4, s * 2);
          g.clip();
          g.rotate(-ang);
          const q = g.createLinearGradient(-s * 0.4, -s * 0.5, s * 0.4, s * 0.6);
          q.addColorStop(0, '#ffffff');
          q.addColorStop(0.3, c);
          q.addColorStop(0.55, '#fff6d8');
          q.addColorStop(0.62, c);
          q.addColorStop(1, '#6b3a10');
          A(a);
          g.fillStyle = '#0b0822';
          crest(s, 1.1);
          g.fill();
          g.fillStyle = q;
          crest(s);
          g.fill();
          g.strokeStyle = '#ffffff';
          g.lineWidth = s * 0.035;
          crest(s, 0.84);
          g.stroke();
          g.restore();
        }
        const e = cl((t - 0.17) / 0.28);
        if (t > 0.06) stroke(r.x, r.y, ang, s * 2.3, s * 0.2 * (1 - e * 0.5), '#ffffff', out(e), out(cl((t - 0.06) / 0.05)), 0);
        if (t > 0.17 && t - dt <= 0.17)
          burst(9, r.x, r.y, 460, i => ({k: 'glass', s: R(12, 6), c: i % 2 ? c : '#fff6d8', l: R(0.95, 0.55), ay: 620, d: 1.3, vr: R(8, -8)}));
      }),
    // Destroy: two crossing cuts, then the card breaks (the pieces are the game's own)
    doom: r => {
      const {h} = card(r);
      return go(
        0.62,
        0.3,
        (u, t) =>
          add(() => {
            ring(r.x, r.y, h * (1.15 - 0.5 * out(cl(t / 0.2))), 3, '#ff4f6a', cl(1.5 - t * 4));
            for (const [s, a] of [
              [0.02, -0.8],
              [0.15, 0.8]
            ]) {
              const v = (t - s) / 0.3;
              if (v > 0 && v < 1) {
                cut(r.x, r.y, a, h * 0.95 * out(cl(v * 2.6)), 15 * (1 - v), '#ff4f6a', 1 - v);
                cut(r.x, r.y, a, h * 0.9 * out(cl(v * 2.6)), 6.5 * (1 - v), '#ffffff', 1 - v * 0.5);
              }
            }
            if (t > 0.3) glow(r.x, r.y, h * 1.1, '#ff8f9f', 0.8 * (1 - (t - 0.3) / 0.32));
          }),
        () => burst(16, r.x, r.y, 420, () => ({k: 'spark', s: R(4, 2), c: R() < 0.5 ? '#ffffff' : '#ff6f86', l: R(0.5, 0.25), d: 3}))
      );
    },
    // Silence: its sound is squeezed flat, then the mute mark lands on it
    silence: r => {
      const {w, h} = card(r),
        T = 0.6,
        X = Math.max(w * 0.95, 60);
      return go(1.25, T, (u, t) => {
        if (t < T) {
          const q = t / T,
            amp = (1 - q ** 3) * h * 0.27,
            pts = [];
          for (let i = 0; i <= 44; i++) {
            const x = i / 44,
              e = Math.sin(Math.PI * x);
            pts.push([r.x - X + x * 2 * X, r.y + Math.sin(i * 1.15 + t * 46) * Math.sin(i * 0.37 + t * 13) * amp * e]);
          }
          add(() => {
            glow(r.x, r.y, h * 0.8, '#7b5cff', 0.5 * q);
            line(pts, 8, '#7b5cff', 0.45);
            line(pts, 2.6, '#f1e9ff', 1);
            for (let i = 0; i < 3; i++)
              for (const s of [-1, 1]) {
                const z = 1.5 - ((t * 1.7 + i / 3) % 1) * 1.1;
                A(0.75 * q);
                g.strokeStyle = '#a78bfa';
                g.lineWidth = 3;
                g.beginPath();
                g.arc(r.x, r.y, h * 0.62 * z, s > 0 ? -0.55 : Math.PI - 0.55, s > 0 ? 0.55 : Math.PI + 0.55);
                g.stroke();
              }
          });
        } else {
          const v = (t - T) / 0.65,
            z = v < 0.22 ? 1.9 - 0.9 * out(v / 0.22) : 1,
            a = v < 0.6 ? 1 : 1 - (v - 0.6) / 0.4,
            q = Math.min(46, h * 0.3) * z;
          A(a * 0.5);
          g.fillStyle = '#140a38';
          g.beginPath();
          g.arc(r.x, r.y, q * 1.25, 0, TAU);
          g.fill();
          add(() => ring(r.x, r.y, q * 1.25 + 40 * out(v), 5 * (1 - v), '#a78bfa', 1 - v));
          mute(r.x, r.y, q, a);
        }
      });
    },
    // Sleep: a moon comes up and the card drifts off
    sleep: r => {
      const {h} = card(r),
        m = Math.min(30, h * 0.26);
      let k = 0;
      return go(1.55, 0.72, (u, t) => {
        const a = Math.min(1, u * 6, (1 - u) * 3),
          y = r.y - h * 0.5 - 6 - 12 * out(cl(u * 2));
        add(() => {
          glow(r.x, r.y, h * 0.9, '#4f6bff', 0.5 * a);
          glow(r.x, y, m * 2.6, '#9fb4ff', 0.7 * a);
        });
        A(a);
        g.fillStyle = '#e9efff';
        g.beginPath();
        g.arc(r.x, y, m, 0.55, TAU - 0.55 + 0.0);
        g.arc(r.x + m * 0.52, y, m * 0.72, TAU - 0.9, 0.9, true);
        g.closePath();
        g.fill();
        while (k < 3 && t > k * 0.22) {
          p({
            k: 'z',
            x: r.x + h * 0.26 + k * 9,
            y: r.y - h * 0.28,
            vx: 13,
            vy: -52,
            d: 0.5,
            s: 17 + k * 7,
            l: 1.15,
            c: ['#bcd0ff', '#d6e2ff', '#ffffff'][k]
          });
          k++;
        }
        if (R() < 0.22) p({k: 'star', x: r.x + R(h, -h) * 0.7, y: r.y - R(h) * 0.7, vy: -14, s: R(7, 3), l: 0.7, c: '#cfdcff', d: 0});
      });
    },
    // more ATK: golden arrows climb the card
    up: r => {
      const {w, h} = card(r);
      return go(
        0.75,
        0.24,
        (u, t) =>
          add(() => {
            const a = Math.min(1, (1 - u) * 2);
            glow(r.x, r.y, h * 0.75, '#ffb02e', 0.55 * a);
            for (let i = 0; i < 4; i++) {
              const v = (t - i * 0.06) / 0.5;
              if (v <= 0 || v >= 1) continue;
              const y = r.y + h * 0.42 - h * 0.95 * out(v),
                q = w * 0.3;
              line(
                [
                  [r.x - q, y + q * 0.6],
                  [r.x, y],
                  [r.x + q, y + q * 0.6]
                ],
                9,
                '#ff9a2e',
                0.55 * (1 - v)
              );
              line(
                [
                  [r.x - q, y + q * 0.6],
                  [r.x, y],
                  [r.x + q, y + q * 0.6]
                ],
                4,
                '#fff3b8',
                1 - v
              );
            }
          }),
        () => burst(8, r.x, r.y, 130, () => ({s: R(2.4, 1.2), c: '#ffd25e', l: R(0.7, 0.35), ay: -190, d: 2}))
      );
    },
    // back to the hand: a gust lifts it
    gust: r => {
      const {h} = card(r);
      return go(0.85, 0.3, (u, t) =>
        add(() => {
          for (let i = 0; i < 5; i++) {
            const v = cl((t - i * 0.05) / 0.6);
            if (!v || v === 1) continue;
            const q = h * (0.85 - (0.2 * i) / 4) * (1.1 - 0.35 * v),
              s = t * 11 + i * 1.3,
              y = r.y + h * 0.45 - h * 1.1 * v + i * 5;
            A(Math.sin(Math.PI * v));
            g.strokeStyle = i % 2 ? '#7de8d2' : '#ffffff';
            g.lineWidth = 3.4 - i * 0.4;
            g.lineCap = 'round';
            g.beginPath();
            g.ellipse(r.x, y, q, q * 0.3, -0.12, s, s + 2.5);
            g.stroke();
          }
          glow(r.x, r.y, h * 0.8, '#7de8d2', 0.3 * Math.sin(Math.PI * u));
        })
      );
    },
    // take control: strings pull tight on it
    strings: (a, r) => {
      const {w, h} = card(r),
        T = 0.52,
        S = [-0.42, -0.2, 0, 0.2, 0.42].map(k => [r.x + k * w, r.y - h * 0.42 + Math.abs(k) * h * 0.5]);
      return go(
        0.95,
        T,
        (u, t) =>
          add(() => {
            const q = cl(t / 0.2),
              z = t < T ? 1 - t / T : 0,
              f = t < T ? 1 : 1 - (t - T) / 0.43;
            glow(r.x, r.y, h * 0.8, '#ff5fb0', 0.6 * (t < T ? t / T : f));
            S.forEach(([x, y], i) => {
              const pts = [];
              for (let j = 0; j <= 14; j++) {
                const k = (j / 14) * q;
                pts.push([
                  a.x + (x - a.x) * k + Math.sin(j * 0.9 + t * 20 + i) * 15 * z * Math.sin((Math.PI * j) / 14),
                  a.y + (y - a.y) * k + Math.cos(j * 0.8 + t * 17 + i) * 11 * z * Math.sin((Math.PI * j) / 14)
                ]);
              }
              line(pts, 5, '#ff5fb0', 0.4 * f);
              line(pts, 1.8, '#ffe3f3', f);
              if (q === 1) glow(x, y, 9, '#ff9fd2', f);
            });
          }),
        () => burst(14, r.x, r.y, 230, () => ({k: 'star', s: R(11, 5), c: R() < 0.5 ? '#ff9fd2' : '#ffffff', l: R(0.7, 0.3), d: 3, vr: 3}))
      );
    },
    // an attack is stopped: a round shield of plates
    shield: (x, y, s = 46, c = '#7dd3ff') =>
      go(
        0.7,
        0.08,
        (u, t) => {
          const z = s * (t < 0.08 ? 0.4 + (0.7 * t) / 0.08 : 1.1 - 0.1 * cl((t - 0.08) / 0.1)),
            a = u < 0.45 ? 1 : 1 - (u - 0.45) / 0.55,
            hex = (cx, cy, q) => {
              g.beginPath();
              for (let i = 0; i < 6; i++) {
                const k = (i * TAU) / 6 + Math.PI / 6;
                g.lineTo(cx + Math.cos(k) * q, cy + Math.sin(k) * q);
              }
              g.closePath();
            };
          add(() => {
            glow(x, y, z * 2, c, 0.6 * a);
            for (let i = 0; i < 7; i++) {
              const k = (i * TAU) / 6,
                d = i === 6 ? 0 : z * 0.62;
              hex(x + Math.cos(k) * d, y + Math.sin(k) * d, z * 0.33);
              A(a * (0.28 + 0.4 * cl(1 - Math.abs(u * 3 - i * 0.3))));
              g.fillStyle = c;
              g.fill();
              A(a);
              g.strokeStyle = '#ffffff';
              g.lineWidth = 1.8;
              g.stroke();
            }
            ring(x, y, z + 46 * out(u), 4 * (1 - u), '#ffffff', 1 - u);
          });
        },
        () => burst(12, x, y, 330, () => ({k: 'spark', s: R(3.4, 1.6), c: '#e6f7ff', l: R(0.4, 0.2), d: 3}))
      ),
    // a token pops up
    pop: r => {
      const {h} = card(r);
      return go(
        0.4,
        0.06,
        u =>
          add(() => {
            ring(r.x, r.y, h * (0.2 + 0.5 * out(u)), 5 * (1 - u), '#d9c8ff', 1 - u);
            glow(r.x, r.y, h * 0.6, '#b99bff', 0.7 * (1 - u));
          }),
        () => burst(7, r.x, r.y, 190, i => ({k: 'star', s: R(9, 5), c: ['#ffffff', '#ffd25e', '#d9c8ff'][i % 3], l: 0.4, d: 3, vr: 4}))
      );
    },
    // out of the discard pile: spirits lift it up
    raise: r => {
      const {h} = card(r);
      return go(0.95, 0.34, (u, t) => {
        add(() => {
          const a = Math.min(1, u * 5, (1 - u) * 2.5);
          A(a);
          g.save();
          ring(r.x, r.y + h * 0.3, h * 0.75, 3, '#8df0b4', a * 0.9, 0.34);
          ring(r.x, r.y + h * 0.3, h * 0.5, 2, '#c9a8ff', a * 0.7, 0.34);
          g.restore();
          glow(r.x, r.y, h * 0.9, '#5fe0a0', 0.55 * a);
          for (let i = 0; i < 4; i++) {
            const pts = [];
            for (let j = 0; j <= 12; j++) {
              const k = j / 12,
                v = cl(u * 1.6 - i * 0.1);
              pts.push([r.x + Math.sin(k * 5 + t * 8 + (i * TAU) / 4) * h * 0.38 * (1 - k * 0.6), r.y + h * 0.3 - k * h * 1.7 * v]);
            }
            line(pts, 5, i % 2 ? '#c9a8ff' : '#5fe0a0', 0.4 * a);
            line(pts, 1.6, '#f2fff8', 0.85 * a);
          }
        });
        if (R() < 0.6)
          p({x: r.x + R(h, -h) * 0.4, y: r.y + h * 0.2, vy: -R(150, 70), s: R(2.6, 1.2), l: 0.8, c: R() < 0.5 ? '#8df0b4' : '#c9a8ff', d: 0.4});
      });
    },
    // damage comes off: a needle of light sews a crack shut, top to bottom, and the seam glows
    mend: r => {
      const {w, h} = card(r),
        N = 9,
        S = Array.from({length: N}, (_, i) => [((i % 2 ? 1 : -1) * R(0.2, 0.06) + 0.02) * w, (i / (N - 1) - 0.5) * h * 0.92]),
        at = k => {
          const i = Math.min(N - 2, Math.floor(k * (N - 1))),
            f = k * (N - 1) - i;
          return [r.x + S[i][0] + (S[i + 1][0] - S[i][0]) * f, r.y + S[i][1] + (S[i + 1][1] - S[i][1]) * f];
        };
      return go(0.95, 0.52, (u, t) => {
        const k = cl(t / 0.5),
          a = cl((1 - u) * 3),
          left = [at(k), ...S.filter((_, i) => i / (N - 1) > k).map(q => [r.x + q[0], r.y + q[1]])];
        if (left.length > 1) {
          line(left, 7, '#1b1140', 0.8);
          line(left, 2.2, '#ff8fb4', 0.9);
        }
        add(() => {
          glow(r.x, r.y, h * 0.8, '#ffcf6a', 0.5 * a * cl(t * 5));
          const L = [];
          for (let i = 0; i <= 26 * k; i++) L.push(at(i / 26));
          if (L.length > 1) {
            line(L, 6, '#ffb02e', 0.45 * a);
            line(L, 2, '#fff6d0', a);
          }
          for (let i = 1; i < 12; i++)
            if (i / 12 < k) {
              const [x, y] = at(i / 12),
                q = w * 0.1;
              line(
                [
                  [x - q, y - q * 0.45],
                  [x + q, y + q * 0.45]
                ],
                2.4,
                '#ffe08a',
                a
              );
            }
          if (k < 1) glow(...at(k), 16, '#ffffff', 1);
        });
        if (k < 1 && R() < 0.5) {
          const [x, y] = at(k);
          p({x, y, vx: R(50, -50), vy: -R(60, 10), s: R(2.4, 1.1), l: R(0.7, 0.3), c: '#ffe08a', d: 1});
        }
      });
    },
    // a mask goes on: it lands, a gold ring runs out and dust flies up
    mask: r => {
      const {h} = card(r);
      return go(
        0.5,
        0.05,
        u =>
          add(() => {
            ring(r.x, r.y, h * (0.35 + 0.45 * out(u)), 5 * (1 - u), '#ffd27a', 1 - u, 0.8);
            glow(r.x, r.y, h * 0.75, '#ff7a4a', 0.45 * (1 - u));
          }),
        () => burst(9, r.x, r.y, 170, i => ({s: R(2.6, 1.2), c: i % 2 ? '#ffd27a' : '#ff8a6a', l: R(0.55, 0.25), d: 3, ay: -60}))
      );
    },
    // a mask comes off: a moon opens behind the card and its light bursts out
    unmask: r => {
      const {h} = card(r),
        rot = R(TAU);
      return go(
        0.9,
        0.16,
        u => {
          const k = back(cl(u * 3)),
            a = cl((1 - u) * 1.8);
          add(() => {
            // around the card, not over it
            for (let i = 0; i < 14; i++) {
              const q = rot + (i * TAU) / 14 + u * 0.4,
                l = h * (0.66 + 0.3 * out(u)) * (i % 2 ? 0.9 : 1);
              cut(r.x + Math.cos(q) * l, r.y + Math.sin(q) * l, q, h * 0.2 * (1 - u * 0.6), h * 0.075 * (1 - u), i % 2 ? '#ff7a5a' : '#ffd27a', a);
            }
            glow(r.x, r.y, h * 1.1 * k, '#ffb85a', 0.8 * cl(1 - u * 3.2) + 0.14 * a);
            ring(r.x, r.y, h * 0.62 * k, 4 * a, '#fff0c8', a);
          });
        },
        () =>
          burst(16, r.x, r.y, 330, i => ({
            k: i % 3 ? 'paper' : 'star',
            s: R(7, 4),
            c: ['#ff5a4a', '#ffd27a', '#fff3d6'][i % 3],
            l: R(1, 0.5),
            d: 2.6,
            ay: 260,
            vr: R(6, -6)
          }))
      );
    },
    // the masks are shuffled: two silk ribbons whirl around the pile. secs: how long the pile spins
    shuffle: (c, r, secs) =>
      go(secs + 0.35, secs, (u, t) => {
        const a = Math.min(1, t * 6, cl((secs + 0.35 - t) * 3.4));
        glow(c.x, c.y, r * 1.5, '#ff6a4a', 0.4 * a);
        for (let k = 0; k < 2; k++) {
          const L = [];
          for (let i = 0; i <= 26; i++) {
            const q = t * 13 + k * Math.PI - i * 0.13,
              z = r * (0.82 + 0.16 * Math.sin(t * 9 + i * 0.3 + k));
            L.push([c.x + Math.cos(q) * z * 1.25, c.y + Math.sin(q) * z * 0.62]);
          }
          for (let i = 1; i < L.length; i++) {
            const w = Math.sin((Math.PI * i) / L.length) * r * 0.2;
            line([L[i - 1], L[i]], w + 3, '#160c28', a * 0.7);
            line([L[i - 1], L[i]], w, k ? '#ffd27a' : '#ff5a4a', a);
          }
        }
        if (R() < 0.7) {
          const q = R(TAU);
          p({
            x: c.x + Math.cos(q) * r,
            y: c.y + Math.sin(q) * r * 0.6,
            vx: -Math.sin(q) * 190,
            vy: Math.cos(q) * 90,
            s: R(2.6, 1.2),
            c: '#ffe2a8',
            l: 0.4,
            d: 2
          });
        }
      }),
    // Hang: what is left of a card flows into its frame as ink
    ink: (a, b) => {
      const C = ['#2fb58a', '#3f7fe0', '#e2513f', '#fff1d0', '#2fb58a', '#1b3a6b'],
        N = Array.from({length: 15}, (_, i) => ({
          c: C[i % C.length],
          d: R(0.13),
          k: R(1, -1),
          s: R(9, 4),
          x: R(0.5, -0.5) * (a.w || 60),
          y: R(0.5, -0.5) * (a.h || 80)
        })),
        L = Math.hypot(b.x - a.x, b.y - a.y) || 1,
        nx = -(b.y - a.y) / L,
        ny = (b.x - a.x) / L,
        T = 0.4;
      return go(
        0.8,
        T,
        (u, t) => {
          for (const n of N) {
            const q = cl((t - n.d) / (T - 0.13)),
              e = q * q * (3 - 2 * q),
              f = z => {
                const w = Math.sin(Math.PI * z) * n.k * Math.min(70, L * 0.3);
                return [a.x + n.x * (1 - z) + (b.x - a.x) * z + nx * w, a.y + n.y * (1 - z) + (b.y - a.y) * z + ny * w];
              };
            if (q >= 1) continue;
            const [x, y] = f(e),
              [x0, y0] = f(Math.max(0, e - 0.09));
            line(
              [
                [x0, y0],
                [x, y]
              ],
              n.s * 1.5,
              '#0b0822',
              0.55
            );
            line(
              [
                [x0, y0],
                [x, y]
              ],
              n.s,
              n.c,
              1
            );
          }
          if (t > T) {
            const v = (t - T) / 0.4;
            add(() => {
              glow(b.x, b.y, (b.h || 60) * 1.3, '#3fc79a', 0.7 * (1 - v));
              ring(b.x, b.y, (b.h || 60) * (0.5 + 0.6 * out(v)), 4 * (1 - v), '#fff1d0', 1 - v);
            });
          }
        },
        () => burst(8, b.x, b.y, 150, i => ({s: R(2.8, 1.3), c: C[i % 4], l: R(0.5, 0.25), d: 3}))
      );
    },
    // a painting is called: the picture lights up and a wave of ink stands up out of the frame
    leap: r => {
      const h = r.h || 60,
        S = Array.from({length: 7}, (_, i) => [(i / 6 - 0.5) * 1.5, R(1.5, 0.8), R(0.07), ['#2fb58a', '#5f9dff', '#fff1d0'][i % 3]]);
      return go(
        0.75,
        0.24,
        (u, t) => {
          add(() => glow(r.x, r.y, h * 1.5, '#ffe9b0', 0.8 * Math.sin(Math.PI * cl(u * 1.3))));
          for (const [k, l, d, c] of S) {
            const q = cl((t - d) / 0.5);
            if (q > 0 && q < 1)
              stroke(
                r.x + k * h * 0.55,
                r.y - h * l * 0.55 * out(q),
                -Math.PI / 2 + k * 0.5,
                h * l * 1.3,
                h * 0.11,
                c,
                q * q,
                cl(q * 2.4),
                0.12 * Math.sign(k || 1)
              );
          }
        },
        () => burst(12, r.x, r.y - h * 0.3, 240, i => ({s: R(3, 1.4), c: ['#3fc79a', '#5f9dff', '#fff1d0'][i % 3], l: R(0.7, 0.3), ay: 420, d: 1}))
      );
    },
    // out of the deck: a beam with cards rushing by
    call: r => {
      const N = Array.from({length: 7}, () => [R(1, -1), R(1), R(1.6, 0.9)]);
      return go(0.6, 0.2, u =>
        add(() => {
          const a = Math.sin(Math.PI * u),
            w = 46;
          glow(r.x, r.y, 70, '#3fdbe8', 0.8 * a);
          for (const [x, o, v] of N) {
            const k = (u * v + o) % 1,
              s = 26;
            A(a * (1 - Math.abs(k - 0.5) * 2));
            g.save();
            g.translate(r.x + x * w, r.y + (0.5 - k) * 150);
            g.rotate(x * 0.5);
            g.fillStyle = '#7de8f2';
            g.beginPath();
            g.roundRect(-s / 2.8, -s / 2, s / 1.4, s, 3);
            g.fill();
            g.restore();
          }
        })
      );
    },
    // gone for good: it turns to light
    vanish: r => {
      const {w, h} = card(r);
      return go(0.9, 0.35, u => {
        add(() => glow(r.x, r.y, h * 0.8, '#fff3c8', 0.6 * (1 - u)));
        if (u < 0.55)
          for (let i = 0; i < 4; i++)
            p({
              x: r.x + R(w, -w) * 0.5,
              y: r.y + R(h, -h) * 0.5,
              vx: R(26, -26),
              vy: -R(130, 50),
              s: R(3, 1.3),
              l: R(0.9, 0.4),
              c: R() < 0.6 ? '#ffe9a8' : '#e9d2ff',
              d: 0.5
            });
      });
    },
    // extra damage goes through: the stroke that broke the card flies on to the player, with a few pieces of it
    pierce: (a, b, c = '#ff5fa8', k = 0) => {
      const T = 0.24,
        an = Math.atan2(b.y - a.y, b.x - a.x),
        s = [66, 92, 124][k] * cl(Math.min(innerWidth, innerHeight) / 560, 0.85, 1.35),
        S = Array.from({length: 5}, (_, i) => [R(-0.05, -0.16) - i * 0.03, (i - 2) * s * 0.17, R(9, 5)]);
      return go(0.42, T, (u, t) => {
        const v = cl((t - T) / 0.18),
          q = inn(cl(t / T)) * 0.75 + cl(t / T) * 0.25,
          at = z => [a.x + (b.x - a.x) * z, a.y + (b.y - a.y) * z];
        if (v > 0) return add(() => glow(b.x, b.y, s * 1.1, c, 0.8 * (1 - v)));
        const [x, y] = at(q),
          [x0, y0] = at(Math.max(0, q - 0.3));
        add(() => {
          line(
            [
              [x0, y0],
              [x, y]
            ],
            s * 0.3,
            c,
            0.28
          );
          glow(x, y, s * 0.8, c, 0.7);
        });
        for (const [z, o, r] of S) {
          const [X, Y] = at(Math.max(0, q + z));
          A(1);
          g.save();
          g.translate(X - Math.sin(an) * o, Y + Math.cos(an) * o);
          g.rotate(an + Math.PI / 2);
          g.fillStyle = '#ffffff';
          g.beginPath();
          g.moveTo(0, -r * 2);
          g.lineTo(r * 0.6, r);
          g.lineTo(-r * 0.6, r * 0.8);
          g.closePath();
          g.fill();
          g.restore();
        }
        stroke(x, y, an - Math.PI / 2, s * 1.25, s * 0.34, c, 0, 1, 0.24);
      });
    },
    // an answer to an answer: a chain snaps tight across the table, with a bright link for each answer so far
    chain: (n = 2) => {
      const T = 0.24,
        y0 = H => H * 0.45;
      return go(
        1.05,
        T,
        (u, t) => {
          const y = y0(H),
            k = t < T ? 1 - (1 - t / T) ** 2 : 1,
            a = u < 0.62 ? 1 : 1 - (u - 0.62) / 0.38,
            L = Math.max(34, Math.min(58, W * 0.11)),
            sag = t < T ? 60 * (1 - t / T) : Math.sin((t - T) * 38) * 11 * Math.exp(-(t - T) * 7),
            N = Math.ceil(W / L) + 3,
            half = N / 2;
          add(() => glow(W / 2, y, W * 0.55, '#ffb84a', 0.3 * a * k));
          for (let i = -Math.ceil(half); i <= half; i++) {
            const x = W / 2 + i * L * 0.74,
              q = Math.abs(i) / half;
            if (q > k * 1.15) continue;
            const yy = y + sag * (1 - q * q),
              hot = i >= -(n - 1) / 2 && i <= (n - 1) / 2 + 0.01 && Math.abs(i) <= n / 2;
            link(x, yy, L, i & 1, hot ? '#fff1c4' : '#c98a34', hot ? '#ffd25e' : '#6d4312', a);
          }
        },
        () =>
          burst(18, W / 2, H * 0.45, 420, () => ({k: 'spark', s: R(3.6, 1.6), c: R() < 0.5 ? '#fff1c4' : '#ffb84a', l: R(0.5, 0.22), d: 3, ay: 260}))
      );
    },
    // a card is torn up
    scraps: (x, y, n = 12) => {
      if (!calm) {
        burst(n, x, y, 190, i => ({
          k: 'paper',
          s: R(7, 3),
          c: ['#fff4e4', '#d8cfe8', '#ff9f8f'][i % 3],
          l: R(0.9, 0.5),
          ay: 420,
          d: 1.8,
          vr: R(8, -8)
        }));
        return go(0.05, 0, () => {});
      }
    },
    trail: (a, b, c, secs) =>
      go(secs + 0.2, 0, u => {
        const q = cl((u * (secs + 0.2)) / secs),
          k = Math.max(0, q - 0.35);
        add(() => {
          line(
            [
              [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k],
              [a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q]
            ],
            12,
            c,
            0.35 * (1 - u)
          );
          line(
            [
              [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k],
              [a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q]
            ],
            3,
            '#ffffff',
            0.7 * (1 - u)
          );
        });
      }),
    clear: () => {
      acts.forEach(a => {
        if (!a.done) {
          a.done = true;
          a.ok();
        }
      });
      acts = [];
      P = [];
    }
  };
  // one link of a chain, seen flat or from its edge
  function link(x, y, L, edge, light, dark, a) {
    A(a);
    g.save();
    g.translate(x, y);
    g.lineCap = 'round';
    const w = L * 0.5,
      h = edge ? L * 0.05 : L * 0.24;
    for (const [c, z] of [
      ['#0b0822', L * 0.24],
      [dark, L * 0.17],
      [light, L * 0.065]
    ]) {
      g.strokeStyle = c;
      g.lineWidth = z;
      g.beginPath();
      if (edge) {
        g.moveTo(-w * 0.86, 0);
        g.lineTo(w * 0.86, 0);
      } else g.roundRect(-w, -h, w * 2, h * 2, h);
      g.stroke();
    }
    g.restore();
  }
  // the mute mark: a note with a line through it
  function mute(x, y, q, a) {
    A(a);
    g.save();
    g.translate(x, y);
    g.lineCap = g.lineJoin = 'round';
    g.fillStyle = g.strokeStyle = '#f1e9ff';
    g.beginPath();
    g.ellipse(-q * 0.28, q * 0.42, q * 0.27, q * 0.2, -0.35, 0, TAU);
    g.fill();
    g.lineWidth = q * 0.13;
    g.beginPath();
    g.moveTo(-q * 0.05, q * 0.4);
    g.lineTo(-q * 0.05, -q * 0.55);
    g.quadraticCurveTo(q * 0.1, -q * 0.2, q * 0.42, -q * 0.12);
    g.stroke();
    g.lineWidth = q * 0.34;
    g.strokeStyle = '#140a38';
    g.beginPath();
    g.moveTo(-q * 0.72, -q * 0.72);
    g.lineTo(q * 0.72, q * 0.72);
    g.stroke();
    g.lineWidth = q * 0.17;
    g.strokeStyle = '#ff5fa8';
    g.beginPath();
    g.moveTo(-q * 0.72, -q * 0.72);
    g.lineTo(q * 0.72, q * 0.72);
    g.stroke();
    g.restore();
  }
};
