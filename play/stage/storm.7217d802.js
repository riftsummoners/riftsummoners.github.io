/* The Encore: the fans storm the stage. They run up the road from the stage to the Rift, bowl the demons over, and cheer while the Rift closes.
   The rules are in sim.js (S.mob, storm). Where everybody is follows from S.mob.t alone, so a pause, the speed and a saved show need nothing here.
   tick() once a frame, ground() below the figures, join() puts the fans between them, sky() above them. art/fans.webp: one fan a row, 4 steps, a hit, a cheer. */
window.STORM = (() => {
  const {add, burst, ringWave, blob, sin, cos, TAU, clamp} = FX,
    HUE = FEEL.HUE,
    K = Sim.B.crowd,
    THERE = K.lead + K.run,
    ALL = THERE + K.end,
    PI = Math.PI;
  const luck = (i, k) => {
    const v = sin(i * 127.1 + k * 311.7) * 43758.5;
    return v - Math.floor(v);
  };
  /* ---- who runs: the one with the big flag in front, then nine rows, three and two in turn ---- */
  const FANS = [{i: 0, back: 0, side: 0, look: 3, size: 1.2, park: 44, beat: 0, off: ALL - 0.08}];
  for (let row = 0, i = 1; row < 9; row++)
    for (let col = 0, n = row % 2 ? 2 : 3; col < n; col++, i++)
      FANS.push({
        i,
        back: 36 + row * 36 + (luck(i, 1) - 0.5) * 18,
        side: (col - (n - 1) / 2) * 14 + (luck(i, 2) - 0.5) * 5,
        look: (col + row * 2) % 3,
        size: 0.82 + luck(i, 3) * 0.14,
        park: 16 + row * 17 + luck(i, 4) * 10,
        beat: luck(i, 5) * 4,
        off: ALL - 0.5 + luck(i, 6) * 0.4 // when this one is gone again
      });
  const TOP = 50; // so far down the map the counters reach
  const HOLDS = [0, 2, 1, 0]; // the color of the light stick in each row of the picture
  // two rows hold up a cloth between their middle ones, seven fans jump on Gwi-Ma
  const CLOTH = [12, 22],
    HEAP = [
      [4, -25, 0],
      [5, 25, 0],
      [6, -13, 5],
      [8, 13, 5],
      [9, -15, 27],
      [10, 14, 29],
      [11, 0, 48]
    ];

  let show = null, // the show and the run that are drawn at the moment
    mob = null,
    now = 0,
    was = 0,
    hits = [],
    flung = [],
    thrown = [],
    pops = [],
    heap = null,
    dust = 0,
    first = 0,
    T = {}; // what game.js lends: sprite, pic, demonPic, sc
  const none = () => {
    hits = [];
    flung = [];
    thrown = [];
    pops = [];
    heap = null;
    mob = null;
  };
  // dt: seconds of the show, 0 while it is paused
  function tick(S, dt) {
    if (S !== show) {
      none();
      show = S;
      if (S) T.pic('fans'); // loaded long before the first Encore
    }
    if (!S) return;
    if (S.mob && S.mob !== mob) {
      none();
      mob = S.mob;
      now = was = mob.t;
      // the first bit of the road that can be seen from the Rift on
      for (first = 0; first < 90; first += 3) {
        const [x, y] = Sim.at(first);
        if (x > 26 && x < 694 && y > 50) break;
      }
    }
    if (!mob) return;
    was = now;
    // a show that is won stands still, the fans finish their run anyway
    now = S.mob === mob && !S.over ? Math.max(now, mob.t) : now + dt;
    if (now > ALL + 0.9) return none();
    const b = S.boss;
    if (b && b.pile > 0 && heap?.e !== b) heap = {e: b, t: now - (K.pile - b.pile), d: b.d, x: b.x, y: b.y};
    for (const q of FANS)
      if (was < q.off && now >= q.off) {
        const p = spot(q);
        for (let j = 0; j < (q.i ? 1 : 3); j++)
          pops.push({x: p.x + (j - (q.i ? 0 : 1)) * 9, y: p.y - 22, t: now + j * 0.05, c: HUE[(q.i + j) % 3], heart: (q.i + j) % 2});
      }
    if (now < THERE && now > was && now > K.lead && !FX.calm && (dust += now - was) > 0.045) {
      dust = 0;
      const p = spot(FANS[(Math.random() * FANS.length) | 0]);
      if (p.a > 0.9 && p.go) add('smoke', p.x, p.y - 1, {c: '#cbbfe6', s: 5, a: 0.5, vy: -9, vx: -p.dir * 14, T: 0.4});
    }
  }
  /* ---- where a fan is at this moment ---- */
  const road = (d, side) => {
    const a = Sim.at(d - 16),
      b = Sim.at(d + 16),
      p = Sim.at(d),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] - ((b[1] - a[1]) / l) * side, p[1] + ((b[0] - a[0]) / l / Sim.FLAT) * side];
  };
  const down = q => {
    // straight on at full speed, and softly to a halt at their place near the Rift
    const d = Sim.LEN * (1 - (now - K.lead) / K.run) + q.back,
      end = first + q.park,
      m = d - end;
    return m > 60 ? d : end + 60 * Math.exp((m - 60) / 60);
  };
  function spot(q) {
    const d = down(q),
      left = d - first - q.park,
      go = left > 7,
      wide = 1 + 0.4 * (1 - clamp(left / 60)),
      [x, y] = road(Math.min(d, Sim.LEN), q.side * wide),
      out = Sim.LEN - d;
    let dx = Sim.at(d - 14)[0] - Sim.at(d + 2)[0];
    if (Math.abs(dx) < 6) dx = Sim.at(d - 80)[0] - Sim.at(d)[0];
    if (!go) dx = Sim.MAP.rift[0] - x;
    const p = {
      q,
      d,
      x,
      y,
      go,
      dir: dx < 0 ? -1 : 1,
      // they hop off the stage onto the road
      up: out < 46 ? sin(clamp(out / 46) * PI) * 15 : 0,
      a: q.i ? clamp((out + 4) / 16) : clamp(now / 0.15),
      col: go ? ((now * 15 + q.beat) | 0) % 4 : 5
    };
    if (now >= q.off) p.a = 0;
    if (!q.i && now < K.lead) {
      p.col = 5;
      p.up = Math.abs(sin((now / K.lead) * PI)) * 14;
    } else if (!go) p.up = FX.calm ? 0 : Math.abs(sin(now * 11 + q.beat)) * 8;
    else if (hits.some(h => now - h.t < 0.2 && Math.abs(h.d - d - 8) < 34)) p.col = 4;
    // where they cheer the counters and the message lie over the top of the map: whoever is too tall for that comes a little further down
    const tall = q.i ? (CLOTH.includes(q.i) ? 68 : 56 * T.sc(y) * q.size) : 92 * T.sc(y) * q.size;
    p.y += clamp((TOP + tall - y) / 44) * 44 * (1 - clamp(left / 70));
    const j = heap ? HEAP.findIndex(h => h[0] === q.i) : -1;
    if (j >= 0) onHim(p, HEAP[j], j);
    return p;
  }
  // some of them jump on Gwi-Ma, hold on to him while he is pushed back, and hop off again
  function onHim(p, [, ox, up], j) {
    const t = now - heap.t - j * 0.02,
      s = T.sc(heap.e.y) / 0.655,
      e = heap.e,
      X = e.x + ox * s,
      ease = u => u * u * (3 - 2 * u);
    if (t < 0) return;
    if (t < 0.14) {
      const u = ease(t / 0.14);
      p.x += (X - p.x) * u;
      p.y += (e.y + 2 - p.y) * u;
      p.up = up * s * u + sin(u * PI) * 16;
      p.col = 4;
    } else if (t < K.pile) {
      heap.x = e.x;
      heap.y = e.y;
      p.x = X;
      p.y = e.y + 2;
      p.up = up * s + (FX.calm ? 0 : Math.abs(sin(now * 26 + j * 1.7)) * 3.5);
      p.col = ((now * 11 + j) | 0) % 2 ? 4 : 5;
    } else {
      const u = clamp((t - K.pile) / 0.22),
        side = j % 2 ? 1 : -1;
      p.x = heap.x + ox * s + side * 14 * u;
      p.y = heap.y + 3 + (j % 3) * 4 * u;
      p.up = up * s * (1 - u) + sin(u * PI) * 12 + (u < 1 || FX.calm ? 0 : Math.abs(sin(now * 11 + j)) * 7);
      p.col = 5;
    }
    p.dir = ox > 0 ? -1 : 1;
    p.go = false;
    p.lie = 1;
    p.a = now >= p.q.off ? 0 : 1;
  }

  /* ---- below the figures: shadows, and the trails of the light sticks in the colors of the crew ---- */
  let on = [];
  // nobody of the crew is hidden: a fan who runs past in front of a fighter can be seen through
  // h: how far below the feet of a fighter somebody can stand and still cover more than the shoes, w: half as wide as what covers
  const thin = (p, h, w) => {
    let v = 1;
    for (const c of show.crew) {
      const y = p.y - c.y;
      if (y > 0 && y < h) v = Math.min(v, Math.max(clamp((Math.abs(p.x - c.x) - w) / 12), clamp((y - h + 14) / 14)));
    }
    return 0.42 + 0.58 * v;
  };
  function ground(g) {
    on = [];
    if (!mob) return;
    for (const q of FANS) {
      const p = spot(q);
      if (p.a <= 0) continue;
      p.see = p.a * (p.lie ? 1 : thin(p, 66 * T.sc(p.y) * q.size, 15));
      if (CLOTH.includes(q.i)) p.veil = p.a * thin(p, 80, 28);
      on.push(p);
    }
    g.save();
    g.fillStyle = 'rgba(4,2,16,.36)';
    g.beginPath();
    for (const p of on)
      if (!p.lie) {
        g.moveTo(p.x + 9, p.y);
        g.ellipse(p.x, p.y, 9 * p.a, 3.4 * p.a, 0, 0, TAU);
      }
    g.fill();
    if (!FX.calm) {
      g.globalCompositeOperation = 'screen';
      g.lineCap = g.lineJoin = 'round';
      for (const [n, w, a] of [
        [8, 2.4, 0.5],
        [4, 3.6, 0.7]
      ])
        for (let c = 0; c < 3; c++) {
          g.strokeStyle = HUE[c];
          g.lineWidth = w;
          g.globalAlpha = a;
          g.beginPath();
          for (const p of on) {
            if (!p.go || HOLDS[p.q.look] !== c || p.q.i < 19 || p.a < 1) continue;
            for (let k = 0; k <= n; k++) {
              const d = p.d + k * 12;
              if (d > Sim.LEN) break;
              const [x, y] = road(d, p.q.side),
                Y = y - 31 + sin(d * 0.07 + p.q.beat) * 3.5;
              k ? g.lineTo(x, Y) : g.moveTo(x, Y);
            }
          }
          g.stroke();
        }
    }
    g.restore();
  }
  // L: what game.js draws from back to front, [height on the map, kind, what]
  function join(L) {
    for (const p of on) L.push([p.lie ? heap.e.y + 0.5 + p.q.i * 0.01 : p.y, 3, p]);
  }
  function fan(g, p) {
    const {q} = p,
      im = T.pic('fans'),
      s = T.sc(p.y),
      h = 78 * s * q.size,
      c = HUE[HOLDS[q.look]];
    g.save();
    if (p.col === 5 && q.i && !FX.calm) {
      g.save();
      g.globalCompositeOperation = 'screen';
      blob(g, c, p.x - p.dir * h * 0.23, p.y - p.up - h * 0.7, 15, 0.8 * p.see);
      g.restore();
    }
    if (p.go && p.a === 1 && q.i && !FX.calm) {
      // the light stick leaves a short streak
      const [x, y] = road(p.d + 20, q.side),
        X = p.x + p.dir * h * 0.19,
        Y = p.y - p.up - h * 0.67;
      g.save();
      g.lineCap = 'round';
      g.strokeStyle = c;
      for (const [k, w, a] of [
        [1, 2.2, 0.45],
        [0.6, 3.8, 0.6]
      ]) {
        g.globalAlpha = a * p.see;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(X, Y);
        g.lineTo(X + (x - p.x) * k, Y + (y - p.y) * k + 2);
        g.stroke();
      }
      g.restore();
    }
    if (im.ok) T.sprite(g, im, q.look, p.col, p.x, p.y - p.up, h, p.dir < 0, p.see);
    else if (im.bad) {
      // the picture is missing: a small dark figure with a light stick, like the ones along the bottom
      g.translate(p.x, p.y - p.up);
      g.globalAlpha = p.see;
      g.fillStyle = '#1d1244';
      g.beginPath();
      g.arc(0, -27, 6.5, 0, TAU);
      g.roundRect(-6, -21, 12, 21, 4);
      g.fill();
      g.strokeStyle = c;
      g.lineWidth = 4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(p.dir * 9, -20);
      g.lineTo(p.dir * 13, -36);
      g.stroke();
    }
    g.restore();
    const k = CLOTH.indexOf(q.i);
    if (k >= 0 && !p.lie) cloth(g, p, k);
  }
  // a painted cloth between two poles, held up over the heads
  function cloth(g, p, k) {
    const y = p.y - p.up - 55,
      w = 21,
      wave = i => (FX.calm ? 0 : sin(now * 13 - i * 1.1 + k) * 1.8);
    g.save();
    g.globalAlpha = p.veil;
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = '#1c1030';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(p.x - w, y + 34);
    g.lineTo(p.x - w, y - 9);
    g.moveTo(p.x + w, y + 34);
    g.lineTo(p.x + w, y - 9);
    g.stroke();
    g.beginPath();
    for (let i = 0; i <= 6; i++) g.lineTo(p.x - w + (i * w) / 3, y - 8 + wave(i));
    for (let i = 6; i >= 0; i--) g.lineTo(p.x - w + (i * w) / 3, y + 8 + wave(i));
    g.closePath();
    g.lineWidth = 3.4;
    g.stroke();
    g.fillStyle = k ? '#37c3e6' : '#ff62b8';
    g.fill();
    g.fillStyle = '#fff8e6';
    for (let i = -1; i < 2; i++) (i ? star : heart)(g, p.x + i * 12.5, y + wave(3 + i * 2) + 0.5, i ? 4 : 4.6);
    g.restore();
  }
  const heart = (g, x, y, s) => {
      g.beginPath();
      g.moveTo(x, y + s);
      g.bezierCurveTo(x - s * 1.7, y - s * 0.2, x - s * 0.8, y - s * 1.4, x, y - s * 0.4);
      g.bezierCurveTo(x + s * 0.8, y - s * 1.4, x + s * 1.7, y - s * 0.2, x, y + s);
      g.fill();
    },
    star = (g, x, y, s) => {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * TAU) / 10 - PI / 2,
          r = i % 2 ? s * 0.46 : s;
        g.lineTo(x + cos(a) * r, y + sin(a) * r);
      }
      g.fill();
    };

  /* ---- above the figures: demons that fly off, light sticks thrown at the ones in the air, hearts and stars ---- */
  function sky(g) {
    if (!mob) return;
    flung = flung.filter(f => now - f.t < 0.62);
    for (const f of flung) {
      const u = (now - f.t) / 0.62;
      g.save();
      g.translate(f.x + f.vx * u, f.y - f.h * 0.3 - sin(u * PI * 0.85) * f.top);
      g.rotate(f.spin * u);
      T.sprite(g, f.im, 2, 0, 0, f.h * 0.3, f.h * (1 - 0.35 * u), f.flip, clamp((1 - u) * 3));
      g.restore();
    }
    thrown = thrown.filter(f => now < f.t + 0.34 && !f.e.dead);
    for (const f of thrown) {
      const u = (now - f.t) / 0.34;
      if (u < 0) continue;
      f.from ||= Sim.at(S0());
      const x = f.from[0] + (f.e.x - f.from[0]) * u,
        y = f.from[1] - 24 + (f.e.y - 24 - f.from[1]) * u - sin(u * PI) * 26;
      for (let i = 0; i < 2; i++) {
        g.save();
        g.translate(x + i * 11 - 5, y + i * 7);
        g.rotate(now * 17 + i * 2);
        g.lineCap = 'round';
        for (const [c, w] of [
          ['#1c1030', 6.4],
          [HUE[(f.e.id + i) % 3], 4],
          ['#ffffff', 1.3]
        ]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(-7, 0);
          g.lineTo(7, 0);
          g.stroke();
        }
        g.restore();
      }
    }
    pops = pops.filter(p => now - p.t < 0.7);
    for (const p of pops) {
      const u = clamp((now - p.t) / 0.7);
      g.save();
      g.globalAlpha = clamp((1 - u) * 2.2);
      g.fillStyle = p.c;
      g.strokeStyle = '#1c1030';
      const z = 6.5 * Math.min(1, 0.4 + u * 5);
      (p.heart ? heart : star)(g, p.x + sin(u * 5 + p.x) * 3, p.y - 26 * u, z);
      g.restore();
    }
  }
  const S0 = () => Math.min(Sim.LEN, Math.max(first, Sim.LEN * (1 - (now - K.lead) / K.run)));

  /* ---- what the rules report ---- */
  function event(e) {
    const q = e.e;
    if (e.k === 'fright') {
      if (q.fly && !q.dead) thrown.push({e: q, t: now + K.fear - 0.34});
    } else if (e.k === 'swept') {
      const s = T.sc(e.y),
        h = 92 * s * q.size,
        busy = hits.filter(f => now - f.t < 0.12).length,
        air = q.fly ? 34 * s : 0;
      hits.push({d: q.d, t: now});
      if (hits.length > 24) hits.shift();
      if (busy < 5) {
        burst('star', e.x, e.y - h * 0.3 - air, 7, {v: 105, up: 45, cs: HUE, s: 6.5, T: 0.42, g: 190});
        ringWave(e.x, e.y - h * 0.25 - air, 17, '#fff3d0', 3, 0.22, 0.7);
      }
      if (q.dead && !q.boss && flung.length < 8 && !FX.calm) {
        const im = T.demonPic(q.kind),
          dir = Math.sign(Sim.at(q.d - 24)[0] - e.x) || (q.id % 2 ? 1 : -1);
        if (im.ok)
          flung.push({
            im,
            x: e.x,
            y: e.y - air,
            h,
            t: now,
            vx: dir * (46 + (q.id % 5) * 11),
            top: 44 + (q.id % 4) * 10,
            spin: dir * (5 + (q.id % 3)),
            flip: q.face < 0
          });
      }
      if (q.boss) FX.shake(3);
    } else if (e.k === 'shut') {
      const [x, y] = Sim.MAP.rift;
      FX.shake(2);
      ringWave(x, y - 12, 58, HUE[1], 5, 0.5, 0.75);
      ringWave(x, y - 12, 38, HUE[0], 4, 0.4, 0.75);
      for (let i = 0; i < 9; i++)
        pops.push({x: x + cos((i * TAU) / 9) * 34, y: y - 10 + sin((i * TAU) / 9) * 26, t: now + (i % 3) * 0.06, c: HUE[i % 3], heart: i % 2});
    }
  }
  return {
    use: o => (T = o),
    tick,
    ground,
    join,
    fan,
    sky,
    event,
    // the souls to show: the ones the fans bring home count when the Rift is shut
    souls: S => (S.mob && S.mob.t < THERE && S.voices > 0 ? Math.max(1, S.voices - S.mob.home) : S.voices),
    // how far the Rift is still open, 0 to 1: it closes when the first fans are there
    open: () => (mob ? 1 - clamp((now - THERE) / 0.3) : 0),
    // the tilt and the height of a demon the fans have bowled over
    tilt: e => (e.fly2?.fans && !FX.calm ? sin(Math.min(1, e.fly2.t) * PI) : 0),
    get now() {
      return mob ? now : -1;
    }
  };
})();
