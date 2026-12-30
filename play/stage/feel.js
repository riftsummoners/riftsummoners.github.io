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
    // o: {W, H, t, fans, seal, hot, home}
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
        full = o.home || o.seal ? 1 : clamp(o.fans - s),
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
      if (!o.home) {
        g.fillStyle = 'rgba(255,255,255,.16)';
        g.fillRect(x0, H - 3.5, sw, 3.5);
        g.fillStyle = c;
        g.fillRect(x0, H - 3.5, sw * full, 3.5);
      }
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
  // the crowd attack: light sticks fly up from the crowd, a wave of light runs over the whole map, and a thin net stays behind it
  let clip = null,
    drawn = true;
  function encore(v, speed = 1) {
    const [x0, y0] = Sim.MAP.goal,
      C0 = Sim.B.crowd,
      T = C0.lead + C0.run + 0.55;
    shake(6);
    if (v && C.feel.encoreClip) {
      if (!clip) {
        clip = v;
        v.src = window.FILES?.[C.feel.encoreClip] || C.feel.encoreClip;
        v.onended = () => {
          v.className = '';
        };
      }
      try {
        v.currentTime = 0;
        v.className = 'on';
        v.playbackRate = Math.min(2, speed);
        v.play()?.catch(() => {
          v.className = '';
          drawn = true;
        });
        drawn = false;
      } catch {
        v.className = '';
        drawn = true;
      }
    } else drawn = true;
    const S3 = Array.from({length: 44}, (_, i) => ({
      x: -14 + i * 17 + Math.random() * 10,
      d: Math.random() * 0.22,
      v: 330 + Math.random() * 330,
      r: (Math.random() - 0.5) * 9,
      s: 9 + Math.random() * 8,
      c: HUE[i % 3],
      w: Math.random() * 6
    }));
    const stick = (g, x, y, a, s, c, al) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.lineCap = 'round';
      g.globalAlpha = al;
      g.strokeStyle = c;
      g.lineWidth = s * 0.5;
      g.beginPath();
      g.moveTo(0, s);
      g.lineTo(0, -s);
      g.stroke();
      g.strokeStyle = '#fff';
      g.lineWidth = s * 0.2;
      g.stroke();
      g.restore();
    };
    show(T, (g, u, t) => {
      if (!drawn) return;
      const run = clamp((t - C0.lead) / C0.run),
        y = 415 - run * 450,
        fade = clamp((T - t) / 0.45);
      // threads that stay behind the wave
      if (run > 0) {
        g.save();
        g.globalCompositeOperation = 'screen';
        g.beginPath();
        g.rect(-60, y + 8, 840, 700);
        g.clip();
        g.lineWidth = 1.3;
        for (let i = -9; i < 32; i++) {
          g.strokeStyle = hexA(HUE[(i + 9) % 3], 0.3 * fade);
          g.beginPath();
          g.moveTo(i * 26, 500);
          g.lineTo(i * 26 + 190, -20);
          g.stroke();
          g.beginPath();
          g.moveTo(i * 26 + 190, 500);
          g.lineTo(i * 26, -20);
          g.stroke();
        }
        g.restore();
      }
      if (run > 0 && run < 1) {
        // the wave: three curling ribbons and a gold crest
        g.save();
        g.globalCompositeOperation = 'screen';
        const L = (k, h, c, a, ph) => {
          const G = g.createLinearGradient(0, y - 34, 0, y + h);
          G.addColorStop(0, hexA(c, a));
          G.addColorStop(1, hexA(c, 0));
          g.fillStyle = G;
          g.beginPath();
          g.moveTo(-40, y + h);
          for (let q = 0; q <= 28; q++) {
            const X = -40 + q * 29;
            g.lineTo(X, y + k + sin(q * 0.62 + t * 9 + ph) * 13 + sin(q * 0.23 - t * 5 + ph) * 9);
          }
          g.lineTo(790, y + h);
          g.fill();
        };
        L(4, 120, '#ff5fc4', 0.75, 0);
        L(-4, 84, '#6fe8ff', 0.6, 2);
        L(-10, 46, '#ffd75a', 0.9, 4.1);
        g.strokeStyle = '#fffbe0';
        g.lineWidth = 4.5;
        g.lineJoin = 'round';
        g.beginPath();
        for (let q = 0; q <= 40; q++) {
          const X = -40 + q * 21;
          g.lineTo(X, y - 11 + sin(q * 0.434 + t * 9 + 4.1) * 13 + sin(q * 0.161 - t * 5 + 4.1) * 9);
        }
        g.stroke();
        g.restore();
        for (let i = 0; i < 38; i++) {
          const X = -20 + i * 20,
            w = sin(i * 0.43 + t * 9 + 4.1) * 13;
          stick(g, X, y - 20 + w - Math.abs(sin(t * 7 + i * 1.7)) * 16, t * 7 + i, 8, HUE[i % 3], 0.95);
        }
      }
      // sticks thrown by the crowd
      for (const q of S3) {
        const k = t - q.d;
        if (k < 0) continue;
        const yy = 412 - q.v * k + 150 * k * k,
          a = clamp(1.15 - k / 0.95);
        if (a <= 0) continue;
        g.save();
        g.globalCompositeOperation = 'screen';
        g.globalAlpha = 0.5 * a;
        g.strokeStyle = q.c;
        g.lineWidth = q.s * 0.34;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(q.x + sin(q.w) * 4, yy + 14);
        g.lineTo(q.x, yy + 58 * a);
        g.stroke();
        g.restore();
        stick(g, q.x + sin(k * 5 + q.w) * 9, yy, q.r * k, q.s, q.c, a);
      }
      if (run >= 1) {
        const z = clamp((t - C0.lead - C0.run) / 0.5),
          [rx, ry] = Sim.MAP.rift;
        g.save();
        g.globalCompositeOperation = 'screen';
        blob(g, '#ffd75a', rx, ry - 14, 40 + z * 120, 1 - z);
        g.globalAlpha = 1 - z;
        g.strokeStyle = '#fff';
        g.lineWidth = 6 * (1 - z) + 1;
        g.beginPath();
        g.ellipse(rx, ry - 14, 20 + z * 150, 16 + z * 120, 0, 0, TAU);
        g.stroke();
        g.restore();
      }
    });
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
  function claw(e, c, sc) {
    const {x, y, r} = e,
      A = e.c.form > 3 ? {demon: '#ff5a3a', robot: '#7fe9ff', god: '#ffd75a'}[e.c.path] : c[0],
      big = e.big ? 1.25 : 1,
      R = r * 1.15 * big,
      d = e.c.face < 0 ? -1 : 1;
    if (r > 60 || e.big) shake(3);
    burst('shard', x, y, 6, {v: 90, up: 110, g: 380, cs: ['#5a4a9a', '#8f80d0', '#2c1f5e'], s: 6, T: 0.45});
    show(0.42, (g, u) => {
      const k = Math.min(1, u * 3.4),
        a = u < 0.45 ? 1 : (1 - u) / 0.55;
      g.translate(x, y - 16 * sc);
      g.scale(d, 1);
      g.rotate(0.62);
      g.lineCap = 'round';
      for (const [w, q, z] of [
        [1.7, INK, 1],
        [1.15, A, 1],
        [0.45, '#ffffff', 1]
      ]) {
        g.fillStyle = q;
        g.globalAlpha = a * z;
        for (let i = -1; i <= 1; i++) {
          const X = i * R * 0.42,
            L = R * (1.05 - Math.abs(i) * 0.16),
            t = R * 0.1 * w;
          g.beginPath();
          g.moveTo(X, -L);
          g.quadraticCurveTo(X + t * 2.2, -L + L * k, X, -L + 2 * L * k);
          g.quadraticCurveTo(X - t * 0.6, -L + L * k, X, -L);
          g.fill();
        }
      }
    });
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

  /* ---- opening screen: three silhouettes, three lights, one name ---- */
  function opening(box, pic, go) {
    let ready = false,
      out = false;
    const leave = () => {
      if (!ready || out) return;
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
        ready = true;
        box.classList.add('lit');
      }
    };
  }
  return {
    HUE,
    claw,
    bird,
    crowd,
    honmoon,
    encore,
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
