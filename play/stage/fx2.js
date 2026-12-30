/* Effects for the final forms, ice, fire, shock and curses, and the super attacks. */
(() => {
  const {add, burst, show, ringWave, blob, crescent, flame, zig, hoop, envelope, paw, hexA, shake, rnd, sin, cos, TAU, clamp, shots, events} = FX;
  const PATH = {demon: ['#ff4a2f', '#ffe08a', '#c0103a'], robot: ['#38e8ff', '#ffffff', '#3a5aff'], god: ['#ffd75a', '#fffbe6', '#ff9a2a']};
  const lit = g => (g.globalCompositeOperation = 'screen'),
    norm = g => {
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
    };
  const outline = (g, p, fill, line = '#160722', w = 2.4) => {
    g.lineJoin = 'round';
    g.lineWidth = w;
    g.strokeStyle = line;
    g.stroke(p);
    g.fillStyle = fill;
    g.fill(p);
  };
  const flake = (g, x, y, r, c = '#ffffff', w = 1.6) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      g.moveTo(x, y);
      g.lineTo(x + cos(a) * r, y + sin(a) * r);
      g.moveTo(x + cos(a) * r * 0.55, y + sin(a) * r * 0.55);
      g.lineTo(x + cos(a + 0.5) * r * 0.8, y + sin(a + 0.5) * r * 0.8);
    }
    g.stroke();
  };
  const roseP = (g, x, y, r, c, d) => {
    for (let i = 0; i < 5; i++) {
      const a = i * 1.256;
      g.fillStyle = i % 2 ? c : d;
      g.beginPath();
      g.arc(x + cos(a) * r * 0.5, y + sin(a) * r * 0.5, r * 0.62, 0, TAU);
      g.fill();
    }
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r * 0.5, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(40,10,20,.6)';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(x, y, r * 0.3, 0, 4.4);
    g.stroke();
  };
  const skull = (g, x, y, s, c, eye) => {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    const p = new Path2D('M-9,-3C-10,-13 10,-13 9,-3C9,1 6,2 6,6H-6C-6,2 -9,1 -9,-3Z');
    outline(g, p, c, '#160722', 2.6);
    g.fillStyle = eye;
    for (const k of [-3.8, 3.8]) {
      g.beginPath();
      g.arc(k, -3, 2.4, 0, TAU);
      g.fill();
    }
    g.restore();
  };
  const maskS = (g, x, y, s, a) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(s, s);
    outline(g, new Path2D('M-8,-9C-9,4 -4,11 0,12C4,11 9,4 8,-9Q0,-14 -8,-9Z'), '#f8ece4', '#160722', 2.6);
    g.fillStyle = '#c0103a';
    g.fill(new Path2D('M-6,-4l5,3l-5,2ZM6,-4l-5,3l5,2ZM-3,6q3,-3 6,0l-3,2Z'));
    g.restore();
  };
  const star = (g, x, y, r, rot, c) => {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = rot + (i * TAU) / 10,
        R = i % 2 ? r * 0.45 : r;
      g.lineTo(x + cos(a) * R, y + sin(a) * R);
    }
    g.closePath();
    g.fill();
  };
  const column = (g, x, y, w, h, c, a) => {
    const G = g.createLinearGradient(x - w, 0, x + w, 0);
    G.addColorStop(0, hexA(c, 0));
    G.addColorStop(0.5, hexA(c, a));
    G.addColorStop(1, hexA(c, 0));
    g.fillStyle = G;
    g.fillRect(x - w, y - h, w * 2, h);
  };
  const WORDS = ['YO!', 'POW', 'BARS', 'HEY', 'OOH', 'FIRE', 'DROP', 'LOUD'],
    TRAIL = 7;
  const bull = (g, x, y, s, dir, t, c) => {
    g.save();
    g.translate(x, y);
    g.scale(s * dir, s);
    const r = t * 17;
    lit(g);
    blob(g, c[0], 0, -16, 46, 0.7);
    norm(g);
    g.globalAlpha = 0.9;
    const leg = (X, k) => {
      g.strokeStyle = c[2];
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(X, -12);
      g.lineTo(X + sin(r + k) * 11, -Math.max(0, cos(r + k)) * 7);
      g.stroke();
    };
    leg(-15, 0);
    leg(-9, 1.8);
    leg(11, 3);
    leg(17, 4.6);
    const b = new Path2D('M-26,-16C-28,-32 -8,-34 4,-36C14,-42 28,-38 32,-28C40,-26 42,-14 34,-12C28,-10 24,-10 20,-10C6,-6 -20,-6 -26,-16Z');
    outline(g, b, c[0], '#160722', 2.8);
    g.fillStyle = hexA(c[1], 0.55);
    g.fill(new Path2D('M-20,-26C-10,-32 4,-32 14,-34C4,-26 -10,-24 -20,-26Z'));
    outline(g, new Path2D('M24,-35C26,-48 38,-52 46,-48C38,-46 34,-40 33,-33Z'), c[1]);
    outline(g, new Path2D('M16,-37C14,-48 22,-56 30,-56C25,-50 24,-44 24,-37Z'), c[1]);
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(30, -24, 2.8, 0, TAU);
    g.fill();
    g.restore();
  };
  const phoenix = (g, x, y, s, dir, t) => {
    g.save();
    g.translate(x, y - 34 * s);
    g.scale(s * dir, s);
    lit(g);
    blob(g, '#ff7a1a', 0, 0, 70, 0.8);
    blob(g, '#ffd75a', 6, 0, 38, 0.8);
    norm(g);
    const f = sin(t * 13) * 20;
    for (const [c, k] of [
      ['#ff4a1a', 1],
      ['#ff9a2a', 0.78],
      ['#ffe07a', 0.5]
    ]) {
      g.fillStyle = c;
      for (const q of [-1, 1]) {
        g.beginPath();
        g.moveTo(4, 0);
        g.bezierCurveTo(-10 * k, -q * 26 * k - f * q, -34 * k, -q * 56 * k - f * q, -58 * k, -q * 52 * k - f * q * 1.2);
        g.bezierCurveTo(-44 * k, -q * 34 * k, -36 * k, -q * 16 * k, -10, 0);
        g.fill();
      }
      g.beginPath();
      g.moveTo(24 * k, 0);
      g.quadraticCurveTo(0, 15 * k, -56 * k, 10 * k + sin(t * 9) * 7);
      g.quadraticCurveTo(-24, 0, -62 * k, -8 * k + sin(t * 9 + 1) * 7);
      g.quadraticCurveTo(0, -15 * k, 24 * k, 0);
      g.fill();
    }
    g.fillStyle = '#fff6c8';
    g.beginPath();
    g.arc(19, -2, 8, 0, TAU);
    g.fill();
    g.fillStyle = '#ff7a1a';
    g.beginPath();
    g.moveTo(25, -5);
    g.lineTo(38, 0);
    g.lineTo(25, 3);
    g.fill();
    g.fillStyle = '#2a0818';
    g.beginPath();
    g.arc(21, -3, 1.8, 0, TAU);
    g.fill();
    g.restore();
  };
  const twister = (g, x, y, s, t, c) => {
    g.save();
    g.translate(x, y);
    lit(g);
    blob(g, c[0], 0, -40 * s, 64 * s, 0.55);
    norm(g);
    for (let i = 0; i < 9; i++) {
      const u = i / 8,
        w = (9 + u * 34) * s,
        X = sin(t * 9 + i * 0.7) * 6 * s * (1 + u),
        Y = -u * 92 * s;
      g.globalAlpha = 0.82 - u * 0.25;
      g.strokeStyle = i % 2 ? c[1] : c[0];
      g.lineWidth = (5 + u * 3) * s;
      g.beginPath();
      g.ellipse(X, Y, w, w * 0.34, 0, t * 11 + i, t * 11 + i + 4.6);
      g.stroke();
    }
    g.restore();
    if (Math.random() < 0.8)
      add('feather', x + rnd(-34, 34) * s, y - rnd(0, 90) * s, {
        vx: rnd(-90, 90),
        vy: -40,
        c: Math.random() < 0.5 ? '#ffffff' : c[0],
        s: 7,
        T: 0.5,
        vr: 9
      });
  };

  shots.run = (g, q, cs, sc, t) => {
    const k = q.c.kind,
      p = q.f > 3 ? q.c.path : '',
      C = PATH[p] || cs,
      [bx] = Sim.at(q.dd - q.k * -6),
      dir = bx >= q.x ? 1 : -1;
    const face = q.px === undefined ? 1 : q.x - q.px > 0.2 ? 1 : q.x - q.px < -0.2 ? -1 : q.fc || 1;
    q.fc = face;
    q.px = q.x;
    if (k === 'charge') {
      bull(g, q.x, q.y, sc * (0.78 + q.f * 0.12), face, t, p === 'demon' ? ['#ff4a2f', '#ffd75a', '#7a0f1a'] : cs);
      add('smoke', q.x - face * 14, q.y, {c: '#cbbfe6', s: 7, T: 0.4, vy: -14});
      if (p === 'demon' || q.f > 2) add('glow', q.x - face * 16, q.y - 14, {c: C[0], s: 13, T: 0.4, vy: -26});
    } else if (k === 'flame') {
      phoenix(g, q.x, q.y, sc * 0.95, face, t);
      for (let i = 0; i < 3; i++)
        add('glow', q.x + rnd(-16, 16), q.y - 30 * sc + rnd(-14, 14), {c: ['#ff4a1a', '#ffb02a', '#ffe07a'][i], s: 13, T: 0.5, vy: 14});
    } else if (k === 'blade') twister(g, q.x, q.y, sc, t, ['#7fffd8', '#ffffff']);
    else {
      lit(g);
      blob(g, '#ff5a1a', q.x, q.y, 34 * sc, 0.9);
      norm(g);
      for (let i = 0; i < 5; i++) flame(g, q.x + (i - 2) * 8 * sc, q.y + 3, (56 + sin(t * 20 + i) * 14) * sc, 7 * sc, PATH.demon, t * 16 + i, 0.95);
      add('shard', q.x, q.y, {vx: rnd(-70, 70), vy: -rnd(60, 140), g: 420, c: '#5a2a3a', s: 6, T: 0.5, vr: 8});
      if (Math.random() < 0.5)
        show(
          1.1,
          (g, u) => {
            lit(g);
            g.globalAlpha = 1 - u;
            g.strokeStyle = '#ff8a2a';
            g.lineWidth = 3.4 * (1 - u);
            g.beginPath();
            g.moveTo(q.ox - 9, q.oy);
            g.lineTo(q.ox + 3, q.oy - 3);
            g.lineTo(q.ox + 11, q.oy + 4);
            g.stroke();
          },
          0
        );
      q.ox = q.x;
      q.oy = q.y;
    }
  };

  shots.missile = (g, q, cs, sc, t) => {
    if (q.late > 0) return;
    const k = q.c.kind,
      p = q.f > 3 ? q.c.path : '',
      C = PATH[p] || cs,
      x = q.x,
      y = q.y - 24 * sc;
    q.tr = q.tr || [];
    q.tr.push([x, y]);
    if (q.tr.length > TRAIL) q.tr.shift();
    lit(g);
    q.tr.forEach(([a, b], i) => blob(g, i % 2 ? C[0] : C[2], a, b, (3 + i * 1.3) * sc, 0.5));
    norm(g);
    if (k === 'words') {
      const w = WORDS[(q.i * 3 + (q.wd ??= (Math.random() * 8) | 0)) % 8];
      if (p === 'robot') {
        g.save();
        g.translate(x, y);
        g.rotate(q.a);
        outline(g, new Path2D('M-9,-4H5Q12,0 5,4H-9Z'), '#e8f0ff');
        g.fillStyle = '#ff5a3a';
        g.fillRect(-10, -6, 5, 12);
        g.restore();
        add('smoke', x, y, {c: '#cfd9ea', s: 4, T: 0.35});
      } else {
        g.save();
        g.translate(x, y);
        g.rotate(sin(t * 11 + q.i) * 0.16);
        const z = (8.6 + q.f * 1.5) * sc;
        g.font = `800 ${z}px Outfit,system-ui,sans-serif`;
        g.textAlign = 'center';
        const W = g.measureText(w).width / 2 + 5;
        outline(g, new Path2D(`M${-W},${-z * 0.75}H${W}V${z * 0.5}H${-W * 0.3}L${-W * 0.6},${z}V${z * 0.5}H${-W}Z`), p ? '#3a0a18' : cs[0]);
        g.fillStyle = p ? '#ffb02a' : '#fff';
        g.fillText(w, 0, z * 0.22);
        g.restore();
      }
    } else if (k === 'blade') {
      hoop(g, x, y, 13 * sc, t * 16, C, 1, t);
      norm(g);
      g.save();
      g.translate(x, y);
      g.rotate(t * 22);
      for (let i = 0; i < 4; i++) {
        g.rotate(TAU / 4);
        g.fillStyle = i % 2 ? '#c9f6ff' : '#38d0f0';
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, 13 * sc, -0.45, 0.45);
        g.fill();
      }
      g.restore();
    } else if (k === 'frost') {
      if (p === 'demon') maskS(g, x, y, 0.85 * sc, sin(t * 8 + q.i) * 0.3);
      else {
        lit(g);
        blob(g, '#8fe0ff', x, y, 16 * sc, 0.9);
        norm(g);
        flake(g, x, y, (6 + q.f * 1.6) * sc, '#ffffff', 2.2);
        g.fillStyle = '#dff7ff';
        g.font = `800 ${10 * sc}px serif`;
        if (Math.random() < 0.5) add('spark', x, y, {c: '#dff7ff', s: 6, T: 0.4});
      }
    } else if (k === 'thorn') {
      roseP(g, x, y, 9 * sc, '#38e8ff', '#1a7ad0');
      if (Math.random() < 0.4) add('dot', x, y, {c: '#fff', s: 1.6, T: 0.3});
    } else {
      envelope(g, x, y, 7.5 * sc, q.a);
      lit(g);
      blob(g, '#38e8ff', x - cos(q.a) * 9, y - sin(q.a) * 9, 9, 0.9);
      add('smoke', x, y, {c: '#bcd8f0', s: 4, T: 0.35});
    }
  };

  shots.sky = (g, q, cs, sc, t) => {
    const u = clamp(1 - q.t / q.T),
      k = q.c.kind,
      r = q.A.r,
      x = q.x,
      y = q.y,
      C = PATH.god;
    g.save();
    g.translate(x, y);
    g.scale(1, 0.5);
    g.strokeStyle = C[0];
    g.globalAlpha = 0.4 + 0.5 * u;
    g.lineWidth = 2.4;
    g.setLineDash([7, 6]);
    g.lineDashOffset = -t * 30;
    g.beginPath();
    g.arc(0, 0, r * (1.5 - u * 0.5), 0, TAU);
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 0.3 * u;
    g.fillStyle = '#160722';
    g.beginPath();
    g.arc(0, 0, r * u, 0, TAU);
    g.fill();
    g.restore();
    const e = u * u,
      h = (1 - e) * 280;
    if (k === 'ring') {
      const X = x + (1 - e) * 110,
        Y = y - h;
      lit(g);
      for (let i = 6; i > 0; i--) blob(g, ['#ff8af0', '#fff2a8', '#8dffe0', '#a9b8ff'][i % 4], X + i * 7, Y - i * 17, (13 - i) * sc, 0.55);
      norm(g);
      star(g, X, Y, 14 * sc, t * 9, '#160722');
      star(g, X, Y, 11.5 * sc, t * 9, ['#ffe14d', '#ff9ae8', '#8dffe0'][q.i % 3]);
    } else if (k === 'slam' || k === 'charge') {
      const s = r * 0.016 * (1.25 - e * 0.25),
        Y = y - h;
      lit(g);
      column(g, x, y, r * 0.8, 330, C[0], 0.3 * u);
      blob(g, C[0], x, Y - 16, r * 1.5, 0.7);
      norm(g);
      g.save();
      g.translate(x, Y - 10);
      g.scale(s, s * 0.92);
      g.globalAlpha = 0.95;
      if (k === 'slam') {
        const palm = new Path2D(
          'M-30,-18C-32,14 -18,36 4,36C28,36 36,14 34,-16L34,-58Q29,-64 24,-58L23,-24L20,-24L20,-70Q14,-76 8,-70L8,-26L5,-26L4,-72Q-2,-78 -8,-72L-8,-24L-11,-23L-13,-60Q-19,-66 -24,-60L-24,-14L-30,-18L-44,-34Q-52,-36 -52,-28L-36,-2Z'
        );
        outline(g, palm, '#ffd75a', '#7a4a0a', 4);
        g.strokeStyle = '#fff6c8';
        g.lineWidth = 3;
        g.stroke(new Path2D('M-14,12Q4,24 22,8M4,-2a9,9 0 1 1 -.1,0'));
      } else {
        const fist = new Path2D('M-32,-22Q-32,-38 -20,-38H24Q38,-36 36,-20V14Q34,34 14,34H-12Q-32,32 -32,12Z');
        outline(g, fist, '#ffd75a', '#7a4a0a', 4);
        g.strokeStyle = '#a86a10';
        g.lineWidth = 3.4;
        g.stroke(new Path2D('M-14,-36V-8M4,-36V-8M21,-35V-8M-31,-6H22Q30,2 20,10H-8'));
      }
      g.restore();
    } else if (k === 'burst') {
      const Y = y - h;
      lit(g);
      column(g, x, y, r * 0.55, 320, C[0], 0.3 * u);
      blob(g, C[0], x, Y - 18, r, 0.8);
      norm(g);
      g.save();
      g.translate(x, Y - 6);
      g.rotate((1 - e) * 3);
      const s = r / 30;
      g.scale(s, s);
      g.strokeStyle = '#7a4a0a';
      g.lineWidth = 8;
      const hs = new Path2D('M-12,-30q-14,2 -6,18l10,4M12,-30q14,2 6,18l-10,4');
      g.stroke(hs);
      g.strokeStyle = '#ffd75a';
      g.lineWidth = 4.4;
      g.stroke(hs);
      outline(g, new Path2D('M-14,-36H14C14,-14 9,-4 0,-2C-9,-4 -14,-14 -14,-36Z'), '#ffd75a', '#7a4a0a', 3.4);
      outline(g, new Path2D('M-3,-3h6v9h8v7h-22v-7h8Z'), '#c9860f', '#4a2a06', 2.6);
      star(g, 0, -22, 7, -Math.PI / 2, '#fff6c8');
      g.restore();
    } else if (k === 'thorn') {
      const Y = y - h;
      lit(g);
      column(g, x, y, 13, 300, '#ff8fb0', 0.4 * u);
      norm(g);
      g.save();
      g.translate(x, Y);
      outline(g, new Path2D('M-4,-96L0,4L4,-96Z'), '#ffe9b8', '#a8690f', 2);
      roseP(g, 0, -100, 13 * sc, '#ff8fb0', '#ffd0dc');
      g.restore();
      if (Math.random() < 0.5) add('paper', x + rnd(-20, 20), Y - 60, {c: '#ff8fb0', s: 5, vy: 40, vr: 6, T: 0.7});
    } else {
      lit(g);
      column(g, x, y, 10 + u * 12, 330, C[0], 0.5 * u);
      blob(g, C[1], x, y - 4, 16 * u, u);
    }
  };

  shots.beam = (g, q, cs, sc, t) => {
    const k = q.c.kind,
      L = q.A.len,
      f = Math.min(1, q.t * 6, (q.T - q.t) * 9 + 0.2),
      x = q.x + cos(q.a) * 14,
      y = q.y - 24 * sc,
      sq = 0.93;
    g.save();
    g.translate(x, y);
    g.rotate(Math.atan2(sin(q.a) * sq, cos(q.a)));
    lit(g);
    if (k === 'flame') {
      for (let i = 0; i < 16; i++) {
        const u = (i / 16 + t * 2.4) % 1;
        blob(g, ['#ffffff', '#5ff0ff', '#3a6aff'][i % 3], u * L, sin(i * 2.4 + t * 14) * 15 * u, (8 + u * 26) * sc, (1 - u) * f);
      }
    } else if (k === 'drum') {
      for (let i = 0; i < 8; i++) {
        const u = (i / 8 + t * 1.9) % 1;
        g.globalAlpha = (1 - u) * f;
        g.strokeStyle = i % 2 ? '#38e8ff' : '#ff7ad9';
        g.lineWidth = 6 * (1 - u) + 2;
        g.beginPath();
        g.ellipse(u * L, 0, 6 + u * 9, 9 + u * 26, 0, -1.5, 1.5);
        g.stroke();
      }
      blob(g, '#38e8ff', 6, 0, 26, f);
    } else {
      const w = 11 * f * (1 + sin(t * 40) * 0.14);
      for (const [z, c, a] of [
        [w * 3.4, '#3a8aff', 0.3],
        [w * 1.7, '#8fe0ff', 0.75],
        [w * 0.7, '#ffffff', 1]
      ]) {
        g.globalAlpha = a;
        g.fillStyle = c;
        g.fillRect(0, -z / 2, L, z);
      }
      blob(g, '#dff7ff', 0, 0, 24, f);
      blob(g, '#8fe0ff', L, 0, 34, f);
    }
    g.restore();
    if (k === 'frost')
      for (let i = 0; i < 2; i++) {
        const d = Math.random() * L;
        add('spark', x + cos(q.a) * d, y + sin(q.a) * d, {c: '#e8fbff', s: 8, vy: -30, T: 0.45});
      }
  };

  shots.hole = (g, q, cs, sc, t) => {
    const cold = q.c.kind === 'frost',
      r = q.A.r * Math.min(1, (q.T - q.t) * 4, q.t * 5),
      c = cold ? ['#8fe0ff', '#ffffff', '#3a7aff'] : ['#c03aff', '#ff5a7d', '#4a0f8a'];
    g.save();
    g.translate(q.x, q.y - 8);
    g.scale(1, 0.62);
    lit(g);
    blob(g, c[2], 0, 0, r * 1.5, 0.8);
    for (let i = 0; i < 22; i++) {
      const a = i * 1.7 + t * (cold ? 5 : 8),
        u = (i / 22 + t * 0.9) % 1,
        R = r * (1 - u * 0.85);
      g.globalAlpha = 0.25 + u * 0.7;
      g.strokeStyle = i % 3 ? c[0] : c[1];
      g.lineWidth = 1.6 + u * 3;
      g.beginPath();
      g.arc(0, 0, R, a, a + 0.9);
      g.stroke();
    }
    norm(g);
    if (cold) {
      g.fillStyle = 'rgba(235,250,255,.9)';
      g.beginPath();
      g.arc(0, 0, r * 0.16, 0, TAU);
      g.fill();
    } else {
      g.fillStyle = '#08020f';
      g.beginPath();
      g.arc(0, 0, r * 0.34, 0, TAU);
      g.fill();
      g.strokeStyle = '#ff8ad8';
      g.lineWidth = 2.6;
      g.stroke();
    }
    g.restore();
    if (cold) {
      const a = rnd(TAU);
      add('spark', q.x + cos(a) * r, q.y + sin(a) * r * 0.6 - 10, {c: '#fff', s: 8, vx: -cos(a) * 60, vy: -sin(a) * 40, T: 0.5});
    } else if (Math.random() < 0.4)
      show(0.12, g => {
        lit(g);
        zig(g, q.x, q.y - 8, q.x + rnd(-r, r), q.y + rnd(-r, r) * 0.5, 1.6, c, 1);
      });
  };

  shots.sweep = (g, q, cs, sc, t) => {
    const x = q.x,
      y = q.y;
    lit(g);
    for (const [w, c, a] of [
      [44, '#2a6aff', 0.35],
      [22, '#38e8ff', 0.7],
      [8, '#ffffff', 1]
    ])
      column(g, x, y, w * (1 + sin(t * 50) * 0.1), 520, c, a);
    g.save();
    g.translate(x, y);
    g.scale(1, 0.45);
    blob(g, '#38e8ff', 0, 0, 74, 1);
    blob(g, '#ffffff', 0, 0, 34, 1);
    g.restore();
    burst('spark', x, y - 4, 2, {v: 160, up: 60, c: '#c9f8ff', s: 11, T: 0.35});
    add('smoke', x, y, {c: '#9fb8e8', s: 12, T: 0.6, vy: -20});
  };

  /* things that lie on the road */
  FX.thicket = (g, p, cs, sc, t) => {
    const dm = p.f > 3,
      k = Math.min(1, p.t * 2, (p.T - p.t) * 5),
      r = p.r * sc,
      a = dm ? ['#e0102f', '#7a0018', '#2a0a14'] : ['#ffc93f', '#c9860f', '#3d7a3a'];
    g.globalAlpha = k;
    for (let i = 0; i < 6; i++) {
      const q = i * 1.05 + p.x,
        X = p.x + cos(q) * r * 0.8,
        Y = p.y + sin(q) * r * 0.42;
      g.strokeStyle = '#160722';
      g.lineWidth = 4.6;
      const d = new Path2D(`M${p.x},${p.y}Q${(p.x + X) / 2},${Math.min(p.y, Y) - 11 - sin(t * 3 + i) * 2} ${X},${Y}`);
      g.stroke(d);
      g.strokeStyle = a[2];
      g.lineWidth = 2.4;
      g.stroke(d);
      g.fillStyle = dm ? '#ff5a4a' : '#e8f6d0';
      g.beginPath();
      g.moveTo(X - 2.6, Y);
      g.lineTo(X, Y - 11 * sc);
      g.lineTo(X + 2.6, Y);
      g.fill();
    }
    for (let i = 0; i < Math.min(4, 1 + p.f); i++) {
      const q = i * 2.1 + p.y;
      roseP(g, p.x + cos(q) * r * 0.45, p.y - 7 + sin(q) * r * 0.24, (4.6 + p.f * 0.8) * sc, a[0], a[1]);
    }
    if (dm && Math.random() < 0.2) add('glow', p.x + rnd(-r, r), p.y, {c: '#ff3b2f', s: 7, vy: -34, T: 0.7});
  };

  /* one-off hits */
  Object.assign(events, {
    drum(e, cs) {
      const {x, y, r, f, i} = e,
        C = f > 3 ? PATH[e.c.path] : cs;
      ringWave(x, y, r, C[i % 2], 5 + f, 0.42, 0.74);
      if (f > 2) ringWave(x, y, r * 0.7, C[2], 9, 0.34, 0.74);
      burst('note', x, y - 34, 2 + f, {v: 100, up: 50, cs: C, s: 8 + f, T: 0.7});
      if (f > 3 && e.c.path === 'demon')
        for (let k = 0; k < 9; k++) {
          const a = (k * TAU) / 9;
          add('glow', x + cos(a) * r * 0.8, y + sin(a) * r * 0.6, {c: '#ff7a2a', s: 18, vy: -50, T: 0.5});
        }
      if (f > 3 && e.c.path === 'god') {
        shake(1.6);
        show(0.3, (g, u) => {
          lit(g);
          g.globalAlpha = 1 - u;
          g.strokeStyle = '#ffe79a';
          g.lineWidth = 3;
          for (let k = 0; k < 8; k++) {
            const a = (k * TAU) / 8 + i;
            zig(g, x + cos(a) * 30, y + sin(a) * 22 - 20, x + cos(a) * r, y + sin(a) * r * 0.7, 1.4, PATH.god, 1 - u);
          }
        });
      }
    },
    boom(e, cs) {
      const {x, y, r, f, c} = e,
        C = f > 3 ? PATH[c.path] : cs;
      if (r < 12) {
        burst('spark', x, y - 20, 2, {v: 70, c: C[1], s: 9, T: 0.22});
        return;
      }
      if (c.kind === 'frost' && c.path !== 'demon') {
        ringWave(x, y, r * 1.25, '#8fe0ff', 5, 0.4, 0.6);
        burst('shard', x, y - 14, 7 + f * 2, {v: 120, up: 60, g: 300, cs: ['#ffffff', '#c9f2ff', '#6fb8ff'], s: 6 + f, T: 0.55});
        show(0.35, (g, u) => {
          g.globalAlpha = 1 - u;
          flake(g, x, y - 12, r * (0.5 + u * 0.7), '#ffffff', 3);
        });
      } else {
        ringWave(x, y, r * 1.1, C[0], 4, 0.3, 0.6);
        show(0.18, (g, u) => {
          lit(g);
          blob(g, C[1], x, y - 14, r * (0.8 + u), 1 - u);
          blob(g, C[0], x, y - 14, r * 1.4, (1 - u) * 0.8);
        });
        burst('glow', x, y - 12, 5, {v: 110, cs: C, s: 9, T: 0.35});
      }
    },
    strike(e, cs, sc) {
      const {x, y, r, c} = e,
        C = PATH.god,
        k = c.kind;
      shake(k === 'slam' ? 7 : k === 'charge' ? 4.5 : 2);
      ringWave(x, y, r * 1.35, C[0], 8, 0.5, 0.55);
      show(0.5, (g, u) => {
        lit(g);
        column(g, x, y, r * 0.7 * (1 - u * 0.6), 360, k === 'thorn' ? '#ff9ab8' : C[0], 0.75 * (1 - u));
        blob(g, C[1], x, y - 8, r * (1 + u * 0.4), (1 - u) * 0.8);
      });
      if (k === 'bolt')
        show(0.34, (g, u) => {
          lit(g);
          zig(g, x + rnd(-24, 24), y - 330, x, y, 4.4, ['#c9a0ff', '#ffffff', '#ffb02a'], 1 - u);
          zig(g, x + rnd(-40, 40), y - 260, x, y, 1.8, ['#ffd75a', '#ffffff', '#7a5cff'], 1 - u);
        });
      if (k === 'ring') burst('star', x, y - 8, 10, {v: 170, up: 60, g: 200, cs: ['#ff8af0', '#ffe14d', '#8dffe0', '#a9b8ff'], s: 7, T: 0.7});
      else if (k === 'thorn') burst('paper', x, y - 10, 10, {v: 130, up: 60, g: 120, cs: ['#ff8fb0', '#ffd0dc', '#ffd75a'], s: 6, T: 0.9});
      else if (k === 'burst') burst('paper', x, y - 10, 14, {v: 160, up: 90, g: 200, cs: ['#ffd75a', '#fff6c8', '#ffb02a'], s: 5, T: 0.9});
      else burst('shard', x, y, 9, {v: 150, up: 110, g: 420, cs: ['#ffd75a', '#a88a5a', '#fff6c8'], s: 7, T: 0.6});
    },
    pop(e) {
      const cold = e.c.kind === 'frost',
        c = cold ? ['#8fe0ff', '#ffffff'] : ['#c03aff', '#ff8ad8'];
      shake(3);
      ringWave(e.x, e.y - 6, e.r * 1.4, c[0], 9, 0.5, 0.62);
      burst(cold ? 'shard' : 'spark', e.x, e.y - 10, 18, {v: 210, up: 40, cs: c, s: 10, T: 0.6});
      show(0.25, (g, u) => {
        lit(g);
        blob(g, c[1], e.x, e.y - 8, e.r * (1 + u), 1 - u);
      });
    },
    plant(e, cs) {
      const C = e.f > 3 ? PATH.demon : cs;
      ringWave(e.x, e.y, e.r * 1.3, C[0], 3, 0.3, 0.5);
      burst('paper', e.x, e.y - 6, 7, {v: 80, up: 60, g: 180, cs: C, s: 5, T: 0.7});
    },
    melt(e) {
      ringWave(e.x, e.y - 10, 44, '#ffffff', 6, 0.4, 0.8);
      burst('smoke', e.x, e.y - 14, 8, {v: 90, up: 40, cs: ['#ffffff', '#ffd0b0', '#c9f2ff'], s: 12, T: 0.6});
      burst('shard', e.x, e.y - 14, 7, {v: 150, up: 40, g: 300, cs: ['#dff7ff', '#ff9a4a'], s: 7, T: 0.5});
    },
    curse(e) {
      show(0.6, (g, u) => {
        const s = 1.2 + u * 1.7;
        g.globalAlpha = 1 - u;
        lit(g);
        blob(g, '#c0103a', e.x, e.y - 24 - u * 16, 44, 0.8);
        norm(g);
        g.globalAlpha = 1 - u;
        skull(g, e.x, e.y - 24 - u * 18, s, '#ffd0d8', '#c0103a');
      });
      ringWave(e.x, e.y - 8, 48, '#ff3b5a', 6, 0.35, 0.7);
    },
    ice(e) {
      burst('shard', e.e.x, e.e.y - 16, 5, {v: 60, up: 40, g: 200, cs: ['#ffffff', '#bfefff'], s: 5, T: 0.4});
    },
    thaw(e) {
      burst('shard', e.e.x, e.e.y - 16, 8, {v: 110, up: 60, g: 340, cs: ['#ffffff', '#bfefff', '#6fb8ff'], s: 6, T: 0.5});
    },
    burn() {},
    super(e, cs, sc, ctx) {
      const c = e.c,
        C = PATH[e.path];
      shake(6);
      const {x, y} = c;
      ringWave(x, y, 120, C[0], 10, 0.6, 0.6);
      burst('glow', x, y - 40, 16, {v: 200, up: 60, cs: C, s: 16, T: 0.7});
      if (e.path === 'demon')
        show(1.5, (g, u) => {
          const Y = 470 - u * 560,
            a = Math.min(1, (1 - u) * 2.4);
          lit(g);
          blob(g, '#ff2f2f', 360, Y - 30, 420, 0.55 * a);
          norm(g);
          for (let r = 0; r < 3; r++)
            for (let i = 0; i < 24; i++)
              flame(
                g,
                i * 32 - 10 + (r % 2) * 16,
                Y + r * 26,
                (150 + ((i * 37) % 60)) * (1 - r * 0.24),
                21,
                [
                  ['#ff3a2a', '#ff8a2a', '#c0103a'],
                  ['#ff7a2a', '#ffc24a', '#ff3a2a'],
                  ['#ffb02a', '#fff3b0', '#ff7a2a']
                ][r],
                u * 30 + i * 1.3 + r,
                a * 0.85
              );
        });
      else if (e.path === 'god')
        show(1.3, (g, u) => {
          lit(g);
          const k = Math.min(1, u * 4, (1 - u) * 2.4);
          g.save();
          g.translate(360, 10);
          for (let i = 0; i < 20; i++) {
            g.rotate(TAU / 20);
            g.fillStyle = `rgba(255,225,120,${0.13 * k})`;
            g.beginPath();
            g.moveTo(0, 0);
            g.lineTo(-26, 760);
            g.lineTo(26, 760);
            g.fill();
          }
          g.restore();
          blob(g, '#fff6c8', 360, 10, 170, k);
          for (const q of ctx.foes) column(g, q.x, q.y, 15, 420, '#ffd05a', 0.5 * k);
        });
      else
        show(0.5, (g, u) => {
          const [X, Y] = Sim.MAP.goal;
          g.strokeStyle = C[0];
          g.globalAlpha = 1 - u;
          g.lineWidth = 3;
          const r = 60 * (1 - u) + 14;
          g.beginPath();
          g.arc(...Sim.MAP.goal, r, 0, TAU);
          for (let i = 0; i < 4; i++) {
            const a = (i * TAU) / 4;
            g.moveTo(X + cos(a) * r * 0.6, Y + sin(a) * r * 0.6);
            g.lineTo(X + cos(a) * r * 1.5, Y + sin(a) * r * 1.5);
          }
          g.stroke();
        });
    }
  });

  /* what a hurt demon wears: ice, fire, sparks, a curse */
  FX.wear = (g, e, s, h, t) => {
    const x = e.x,
      y = e.y,
      z = e.size || 1;
    if (e.ice > 0) {
      const w = 17 * s * z,
        H = h * 0.62;
      g.save();
      const p = new Path2D(
        `M${x - w},${y + 4}L${x - w * 1.15},${y - H * 0.5}L${x - w * 0.5},${y - H}L${x + w * 0.35},${y - H * 1.06}L${x + w * 1.1},${y - H * 0.6}L${x + w},${y + 4}Z`
      );
      g.globalAlpha = 0.55;
      g.fillStyle = '#a8e6ff';
      g.fill(p);
      g.globalAlpha = 1;
      g.strokeStyle = '#f2fcff';
      g.lineWidth = 1.8;
      g.stroke(p);
      g.strokeStyle = 'rgba(255,255,255,.85)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x - w * 0.7, y - H * 0.3);
      g.lineTo(x - w * 0.3, y - H * 0.82);
      g.moveTo(x - w * 0.3, y - H * 0.2);
      g.lineTo(x, y - H * 0.5);
      g.stroke();
      g.restore();
    }
    if (e.burn > 0) {
      g.save();
      for (let i = 0; i < 3; i++)
        flame(
          g,
          x + (i - 1) * 8 * s * z,
          y - (i === 1 ? 10 : 2) * s,
          (24 + sin(t * 17 + i * 2) * 7) * s * z,
          5 * s * z,
          ['#ff8a2a', '#fff3a0', '#ff2f4a'],
          t * 13 + i * 2,
          0.9
        );
      g.restore();
    }
    if (e.shock > 0 && Math.random() < 0.3) {
      g.save();
      lit(g);
      zig(g, x + rnd(-14, 14) * s, y - rnd(6, 44) * s, x + rnd(-14, 14) * s, y - rnd(6, 44) * s, 1, ['#9fd8ff', '#ffffff', '#ffe14d'], 1);
      g.restore();
    }
    if (e.curse > 0) skull(g, x, y - h * 0.82 + sin(t * 5) * 2, 0.62 * s, '#ffd0d8', '#c0103a');
    if (e.chill > 0 && !(e.ice > 0)) {
      g.save();
      lit(g);
      blob(g, '#8fe0ff', x, y - 6, 18 * s * z, 0.45);
      g.restore();
    }
  };

  /* the floor and air around a final form */
  FX.aura = (g, c, s, t) => {
    const p = c.path,
      C = PATH[p];
    g.save();
    g.translate(c.x, c.y);
    g.scale(s, s * 0.46);
    lit(g);
    blob(g, C[0], 0, 0, 58, 0.5 + 0.15 * sin(t * 4));
    g.strokeStyle = C[0];
    g.lineWidth = 3;
    g.globalAlpha = 0.9;
    g.beginPath();
    g.arc(0, 0, 36, 0, TAU);
    g.stroke();
    g.rotate(t * (p === 'demon' ? -0.8 : 1));
    g.beginPath();
    const n = p === 'demon' ? 5 : p === 'robot' ? 6 : 12,
      k = p === 'demon' ? 2 : 1;
    if (p === 'god')
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12,
          r = i % 2 ? 48 : 56;
        g.moveTo(cos(a) * 39, sin(a) * 39);
        g.lineTo(cos(a) * r, sin(a) * r);
      }
    else
      for (let i = 0; i <= n; i++) {
        const a = (i * k * TAU) / n;
        g.lineTo(cos(a) * (p === 'robot' ? 46 : 35), sin(a) * (p === 'robot' ? 46 : 35));
      }
    g.stroke();
    g.restore();
    if (p === 'demon') {
      if (Math.random() < 0.3)
        add('glow', c.x + rnd(-26, 26) * s, c.y + rnd(-4, 6), {c: Math.random() < 0.5 ? '#ff4a2f' : '#ffb02a', s: 9, vy: -60, T: 0.8});
    } else if (p === 'god') {
      if (Math.random() < 0.14) add('feather', c.x + rnd(-30, 30), c.y - 90 * s, {c: '#fffbe6', s: 6, vy: 34, vx: rnd(-12, 12), vr: 2, T: 1.5});
    } else
      for (let i = 0; i < 2; i++) {
        const a = t * 2.2 + i * Math.PI,
          X = c.x + cos(a) * 34 * s,
          Y = c.y - 58 * s + sin(a) * 9;
        if (sin(a) > -0.2 === (i === 0)) continue;
        g.save();
        lit(g);
        blob(g, '#38e8ff', X, Y, 9, 0.8);
        norm(g);
        g.fillStyle = '#e8f4ff';
        g.fillRect(X - 3.4, Y - 2.4, 6.8, 4.8);
        g.fillStyle = '#ff5a7d';
        g.fillRect(X - 1, Y - 1, 2, 2);
        g.restore();
      }
  };
  FX.PATH = PATH;
  Object.assign(FX, {bull, flake, starAt: star, column, outline, lit, norm});
})();
