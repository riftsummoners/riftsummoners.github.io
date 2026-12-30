/* The prop on each stage that a player can tap. The maps themselves are painted pictures: art/map-1 to map-6. */
(() => {
  const TAU = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos,
    INK = '#160722',
    P = d => new Path2D(d);
  const out = (g, p, fill, w = 2.6) => {
    g.lineJoin = 'round';
    g.lineWidth = w * 2;
    g.strokeStyle = INK;
    g.stroke(p);
    g.fillStyle = fill;
    g.fill(p);
  };
  const fl = (g, p, c) => {
      g.fillStyle = c;
      g.fill(p);
    },
    ln = (g, p, w, c) => {
      g.lineCap = g.lineJoin = 'round';
      g.lineWidth = w;
      g.strokeStyle = c;
      g.stroke(p);
    };
  const ell = (x, y, a, b = a) => {
      const p = new Path2D();
      p.ellipse(x, y, a, b, 0, 0, TAU);
      return p;
    },
    box = (x, y, w, h, r = 3) => {
      const p = new Path2D();
      p.roundRect(x, y, w, h, r);
      return p;
    };

  /* ---- the prop ---- */
  const G4 = (g, c, x, y, r, a) => {
    g.save();
    g.globalCompositeOperation = 'lighter';
    FX.blob(g, c, x, y, r, a);
    g.restore();
  };
  const PROP = {
    sign(g, on, t) {
      ln(g, P('M-16,0V-22M16,0V-22'), 8, INK);
      ln(g, P('M-16,0V-22M16,0V-22'), 3.4, '#7f8fc0');
      out(g, box(-28, -66, 56, 46, 7), '#1a1548', 3);
      if (on) G4(g, '#ffe14d', 0, -43, 52, 0.55 + 0.25 * sin(t * 9));
      ln(g, box(-23, -61, 46, 36, 5), 2.4, on ? '#ff5fae' : '#5a4a7a');
      const p = P('M5,-58L-11,-40H-1L-6,-27L12,-46H2Z');
      out(g, p, on ? '#ffe14d' : '#6a6090', 1.6);
    },
    cases(g, on, t) {
      const c = (x, y, w, k) => {
        out(g, box(x, y, w, 24, 3), k, 2.8);
        ln(g, P(`M${x},${y + 11}h${w}`), 1.8, INK);
        for (const a of [x, x + w - 6]) for (const b of [y, y + 18]) fl(g, box(a, b, 6, 6, 1), '#e8eefc');
        fl(g, box(x + w / 2 - 6, y + 8, 12, 6, 2), '#ffc93f');
      };
      c(-32, -26, 34, '#4a5a9a');
      c(3, -26, 30, '#8a4a9a');
      c(-18, -51, 36, on ? '#ff5f8a' : '#6a5a8a');
      for (const x of [-26, -4, 9, 27]) fl(g, ell(x, 0, 3.6), INK);
      if (on) G4(g, '#ff8ab8', 0, -36, 46, 0.3 + 0.2 * sin(t * 6));
    },
    mirror(g, on, t) {
      out(g, P('M-20,0L-26,-10V-52Q-26,-78 0,-78Q26,-78 26,-52V-10L20,0Z'), '#e0a63f', 3);
      fl(g, P('M-5,-78L0,-90L5,-78Z'), '#ffd35a');
      const p = P('M-18,-12V-52Q-18,-70 0,-70Q18,-70 18,-52V-12Z');
      fl(g, p, on ? '#a8f0ff' : '#5a6a9a');
      g.save();
      g.clip(p);
      if (on) {
        G4(g, '#ff8af0', 0, -40, 34 + 6 * sin(t * 5), 0.8);
        for (let k = 0; k < 3; k++) ln(g, ell(0, -40, 5 + ((t * 22 + k * 11) % 33)), 1.8, 'rgba(255,255,255,.8)');
      }
      ln(g, P('M-22,-26L16,-66M-14,-10L24,-50'), 5, 'rgba(255,255,255,.45)');
      g.restore();
    },
    burger(g, on, t) {
      const b = on ? Math.abs(sin(t * 5)) * 5 : 0;
      out(g, box(-32, -16, 64, 16, 4), '#ff4f8a', 3);
      fl(g, box(-32, -16, 64, 5, 3), '#ffd6e4');
      g.save();
      g.translate(-10, -16 - b);
      out(g, box(-17, -8, 34, 8, 4), '#e0a050', 2.4);
      out(g, box(-18, -14, 36, 7, 3), '#6a3420', 2.2);
      fl(g, P('M-19,-13Q-12,-8 -6,-13T6,-13T19,-13V-17H-19Z'), '#7fe07a');
      out(g, P('M-18,-16Q-18,-34 0,-34Q18,-34 18,-16Z'), '#f0b860', 2.4);
      for (const [x, y] of [
        [-8, -26],
        [0, -29],
        [8, -25]
      ])
        fl(g, ell(x, y, 1.8, 1.2), '#fff4d8');
      g.restore();
      out(g, P('M11,-16Q11,-28 21,-28Q31,-28 31,-16Z'), on ? '#ffe14d' : '#8a80a8', 2.2);
      fl(g, ell(21, -30, 2.6), INK);
      if (on) G4(g, '#ffe14d', 21, -22, 26, 0.5 + 0.3 * sin(t * 12));
    },
    pillow(g, on, t) {
      const p = (x, y, r, c) => {
        g.save();
        g.translate(x, y);
        g.rotate(r);
        out(g, P('M-19,8Q-15,0 -19,-10Q0,-6 19,-10Q15,0 19,8Q0,4 -19,8Z'), c, 2.6);
        g.restore();
      };
      out(g, P('M-34,0Q-34,-52 0,-56Q34,-52 34,0Z'), '#6a5ac0', 3);
      fl(g, P('M-14,0Q-14,-28 0,-28Q14,-28 14,0Z'), '#1a1040');
      if (on) G4(g, '#ffe08a', 0, -10, 26, 0.8);
      p(-24, -10, 0.12, '#ff9ac8');
      p(25, -10, -0.1, '#8fd0ff');
      p(-17, -31, -0.18, '#ffe08a');
      p(18, -31, 0.15, '#a8f0c0');
      p(0, -48 - (on ? Math.abs(sin(t * 4)) * 4 : 0), 0, on ? '#ff8ab8' : '#c9b8e8');
      ln(g, P('M-6,-48l4,3M4,-48l4,3'), 2, '#fff');
    },
    pyro(g, on, t) {
      out(g, box(-24, -20, 48, 20, 4), '#2b2352', 3);
      for (const x of [-14, 0, 14]) {
        out(g, P(`M${x - 6},-20L${x - 4},-32H${x + 4}L${x + 6},-20Z`), '#8f86c0', 2);
        if (on) FX.flame(g, x, -31, 24 + 8 * sin(t * 13 + x), 5, ['#ff8a2a', '#fff3a0', '#ff2f4a'], t * 12 + x, 0.95);
      }
      g.globalAlpha = 1;
      fl(g, P('M-6,-5L0,-16L6,-5Z'), '#ffd35a');
      fl(g, box(-0.8, -12, 1.6, 4, 0.5), INK);
      if (on) G4(g, '#ff7a2a', 0, -40, 44, 0.4);
    }
  };
  const NAME = {sign: 'Storm Drum', cases: 'Road Cases', mirror: 'Magic Mirror', burger: 'Order Up!', pillow: 'Pillow Fort', pyro: 'Fire Jets'},
    DOES = {
      sign: 'Lightning strikes every demon',
      cases: 'Four road cases roll up the road',
      mirror: 'Every demon gets dizzy and turns around',
      burger: 'A giant burger falls on the biggest crowd',
      pillow: 'Every demon falls asleep',
      pyro: 'Fire shoots up along the whole road'
    };
  function prop(g, ready, t, left) {
    const m = Sim.MAP,
      [x, y] = m.at,
      s = Sim.scaleAt(y) * 0.92;
    g.save();
    g.translate(x, y);
    g.save();
    g.scale(1, 0.4);
    fl(g, ell(0, 0, 34 * s), 'rgba(4,2,16,.5)');
    if (ready) {
      g.globalAlpha = 0.6 + 0.4 * sin(t * 5);
      ln(g, ell(0, 0, 40 * s), 3, '#ffd75a');
      g.globalAlpha = 1;
    }
    g.restore();
    g.scale(s, s);
    PROP[m.prop](g, ready, t);
    g.restore();
    if (!ready && left > 0 && left < 1) {
      const p = new Path2D();
      p.arc(x, y + 8, 9, -TAU / 4, -TAU / 4 + TAU * (1 - left));
      g.save();
      ln(g, ell(x, y + 8, 9), 4.5, INK);
      ln(g, p, 2.6, '#ffd75a');
      g.restore();
    }
  }
  // the word on it, drawn after the fighters, so nobody stands in front of it
  function sign(g, t) {
    const [x, y] = Sim.MAP.at,
      Y = y + 13 + sin(t * 5) * 1.5;
    g.save();
    g.fillStyle = '#ffd75a';
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(x - 17, Y - 9, 34, 16, 8);
    g.stroke();
    g.fill();
    g.fillStyle = INK;
    g.font = '800 11px Outfit,system-ui,sans-serif';
    g.textAlign = 'center';
    g.fillText('Tap', x, Y + 3);
    g.restore();
  }
  // painted props: art/stage.webp, 4 across and 3 down. Dark and gray while they recharge
  const img = new Image(),
    ORDER = ['sign', 'cases', 'mirror', 'burger', 'pillow', 'pyro'],
    off = {};
  img.src = window.FILES?.['art/stage.webp'] || 'art/stage.webp';
  ORDER.forEach((k, n) => {
    const old = PROP[k],
      cut = () => {
        const c = img.naturalWidth / 4;
        return [img, (n % 4) * c, ((n / 4) | 0) * c, c, c];
      };
    PROP[k] = (g, on, t) => {
      if (!img.naturalWidth) return old(g, on, t);
      if (!off[k]) {
        const c = (off[k] = document.createElement('canvas'));
        c.width = c.height = 256;
        const z = c.getContext('2d');
        z.drawImage(...cut(), 0, 0, 256, 256);
        z.globalCompositeOperation = 'source-atop';
        z.fillStyle = 'rgba(28,16,70,.62)';
        z.fillRect(0, 0, 256, 256);
      }
      if (on) {
        G4(g, '#ffd75a', 0, -34, 62 + 5 * sin(t * 5), 0.55);
        const b = 1 + 0.035 * sin(t * 5);
        g.scale(b, 2 - b);
        g.drawImage(...cut(), -43, -80, 86, 86);
      } else g.drawImage(off[k], -43, -80, 86, 86);
    };
  });
  window.STAGE = {prop, sign, out, fl, ln, ell, box, P, NAME, DOES, PROP};
})();
