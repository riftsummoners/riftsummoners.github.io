/* Hold the Stage: drawing, screens, saving and sound. Rules are in sim.js, effects in fx.js, characters in cast.js. */
(() => {
  const $ = id => document.getElementById(id),
    C = window.CAST,
    B = Sim.B,
    TAU = Math.PI * 2,
    clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
    sin = Math.sin,
    cos = Math.cos;
  const WHO = Object.fromEntries(C.fighters.map(f => [f.id, f])),
    MOVE = Object.fromEntries(C.moves.map(m => [m.id, m]));
  const nick = w => w.short || w.name;
  const fmt = n => (n < 1000 ? String(Math.round(n)) : n < 1e6 ? (n / 1e3).toFixed(n < 1e4 ? 1 : 0) + 'K' : (n / 1e6).toFixed(1) + 'M');
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  /* ---- what the player keeps ---- */
  const ALLPERKS = Object.values(B.perks).flat(),
    perkCost = k =>
      B.perkCost[
        Object.values(B.perks)
          .find(b => b.includes(k))
          .indexOf(k)
      ];
  const TRIO = C.fighters.slice(0, 3).map(f => f.id);
  const FRESH = () => ({
    v: 1,
    echo: 0,
    best: 0,
    runs: 0,
    boss: 0,
    forms: Object.fromEntries(TRIO.map(id => [id, 1])),
    train: {},
    moves: {},
    spots: {[TRIO[0]]: 0, [TRIO[1]]: 1, [TRIO[2]]: 2},
    last: Date.now(),
    t: 0,
    sfx: true,
    music: true,
    speed: 1,
    picks: 0,
    from: 0,
    aim: {},
    paths: {},
    on: {},
    boost: {},
    pk: [],
    wear: [],
    met: {},
    crew: [...TRIO],
    gem: 0
  });
  const clean = d => {
    const f = FRESH(),
      o = {...f, ...(d && typeof d === 'object' ? d : {})};
    for (const k of ['forms', 'train', 'moves', 'spots', 'aim', 'paths', 'on', 'boost', 'met']) o[k] = {...(d?.[k] || f[k])};
    for (const id in o.forms) if (!WHO[id]) delete o.forms[id];
    if (d && d.gem === undefined) o.gem = 3 * Math.min(6, o.boss || 0);
    const late = TRIO.filter(id => !o.forms[id]);
    for (const id of late) o.forms[id] = 1;
    for (const id in o.on) if (!(o.paths[id] || []).includes(o.on[id])) delete o.on[id];
    o.crew = (Array.isArray(d?.crew) ? [...d.crew, ...late] : Object.keys(o.forms))
      .filter((id, i, a) => o.forms[id] && a.indexOf(id) === i)
      .slice(0, Sim.CREW);
    o.pk = (Array.isArray(d?.pk) ? d.pk : []).filter((k, i, a) => ALLPERKS.includes(k) && a.indexOf(k) === i);
    o.wear = (Array.isArray(d?.wear) ? d.wear : []).filter((k, i, a) => o.pk.includes(k) && a.indexOf(k) === i).slice(0, B.perkSlots);
    const used = {};
    for (const id of o.crew) {
      if (used[o.spots[id]] || o.spots[id] === undefined) o.spots[id] = [1, 2, 5, 3, 6, 0, 4, 7].find(q => !o.crew.some(z => o.spots[z] === q)) ?? 0;
      used[o.spots[id]] = 1;
    }
    return o;
  };
  const look = id => save.on[id] || save.forms[id] || 1,
    isPath = f => typeof f === 'string',
    PA = C.paths,
    formName = (w, f) => (isPath(f) ? w.finals[f][0] : w.forms[f - 1]),
    formDoes = (w, f) => (isPath(f) ? w.finals[f][1] : w.perks[f - 1]),
    tint = (id, f = look(id)) => (isPath(f) ? PA[f].color : WHO[id].colors[0]);
  const discs = (z = save) => B.records(z.best, z.boss) - z.pk.reduce((n, k) => n + perkCost(k), 0),
    wears = k => save.wear.includes(k),
    sales = () => 1 + B.boosts.sales[0] * (save.boost.sales || 0);
  const KEY = 'hold-the-stage';
  let save = FRESH(),
    cloud = null,
    sending = false,
    again = false;
  try {
    save = clean(JSON.parse(localStorage.getItem(KEY) || 'null'));
  } catch {}
  async function send() {
    if (!cloud) return;
    if (sending) {
      again = true;
      return;
    }
    sending = true;
    try {
      await cloud.set(JSON.parse(JSON.stringify(save)));
    } catch {}
    sending = false;
    if (again) {
      again = false;
      send();
    }
  }
  let sendAt = 0;
  function keep() {
    save.t = Date.now();
    try {
      localStorage.setItem(KEY, JSON.stringify(save));
    } catch {}
    clearTimeout(sendAt);
    sendAt = setTimeout(send, 1500);
  }
  const worth = s => s.runs * 1000 + s.picks * 100 + s.best;
  (async () => {
    try {
      const u = window.LINK?.use || window.claude?.use;
      if (!u) return;
      const [db, user] = await Promise.all([u('db'), u('user')]);
      const id = db && user && (await user.id());
      if (!id) return;
      const ref = db.doc(`data/users/${id}/save`);
      let s;
      for (let i = 0; i < 4; i++) {
        s = await ref.get();
        if (!s.metadata?.fromCache) break;
        await new Promise(r => setTimeout(r, 1500));
      }
      if (s.metadata?.fromCache) return;
      cloud = ref;
      if (s.exists) {
        const o = clean(s.data());
        if (worth(o) > worth(save) || (worth(o) === worth(save) && o.t > save.t)) {
          save = o;
          try {
            localStorage.setItem(KEY, JSON.stringify(save));
          } catch {}
          if (!S) {
            loadCrew();
            goHome();
            away();
          }
          return;
        }
      }
      if (save.runs) send();
    } catch {}
  })();

  /* ---- pictures ---- */
  const file = f => window.FILES?.[f] || f; // the one-file build keeps everything inside the page
  const IMG = {};
  const pic = n => {
    if (!IMG[n]) {
      const i = new Image(),
        who = n.split('-')[0];
      i.room = C.oneSheet?.[n] ||
        window.SHEETS?.[n] ||
        C.fighters.find(w => w.id === who)?.sheet ||
        (who === 'demon' && C.demonSheet) ||
        C.sheet || {feet: 0.93, size: 1};
      i.decoding = 'async';
      i.ok = false;
      i.ready = new Promise(r => {
        i.onload = () => {
          i.ok = true;
          r(i);
        };
        i.onerror = () => {
          i.bad = true;
          r(i);
        };
      });
      ART(i, 'art/' + (C.pictures?.[n] || n + '.webp'));
      IMG[n] = i;
    }
    return IMG[n];
  };
  const stageArt = pic('stage'),
    piece = (g, n, x, y, w, h = w) => g.drawImage(stageArt, (n % 4) * 256, ((n / 4) | 0) * 256, 256, 256, x - w / 2, y - h / 2, w, h);
  // the detailed figure of a form. Falls back to the painting of the fighter if a picture is missing
  const hdSrc = (id, f) => (C.feel.hd ? file(`art/hd-${id}-${f}.webp`) : pic(`cut-${id}`).src);
  const hd = (id, f, cls = '') =>
    `<span class="hd ${cls}" style="--c:${tint(id, f)};--i:${(id.charCodeAt(0) + id.charCodeAt(1)) % 7}"><img src="${hdSrc(id, f)}" alt="" draggable="false" onerror="this.onerror=null;this.src='${pic(`cut-${id}`).src}'">${C.feel.hd && window.LIVE && /bust|full|pop/.test(cls) && !/dark/.test(cls) ? LIVE.tag(`${id}-${f}`, /pop/.test(cls) ? 'act' : '') : ''}</span>`;
  const eyes = (id, f) => {
    const e = C.feel.hd && pic(`eye-${id}-${f}`);
    return e && !e.bad ? {im: e, eyes: 0.5, wide: 1} : {im: pic(`cut-${id}`), eyes: WHO[id].eyes};
  };
  const formOf = c => (c.form > 3 ? c.path : c.form);
  // a figure steps in at the side of the map for a moment, then leaves
  let heroT = 0;
  function hero(id, f, a, b = '', secs = 1.35) {
    const e = $('hero'),
      low = 0;
    e.className = '';
    e.style.bottom = low + 'px';
    void e.offsetWidth;
    e.style.setProperty('--c', tint(id, f));
    e.style.setProperty('--t', secs + 's');
    e.innerHTML = `<i></i>${hd(id, f, 'pop')}<p><b>${esc(a)}</b>${b ? `<small>${esc(b)}</small>` : ''}</p>`;
    e.className = 'on';
    clearTimeout(heroT);
    heroT = setTimeout(
      () => {
        e.className = '';
        e.innerHTML = '';
      },
      secs * 1000 + 60
    );
  }
  const formPic = (id, f) => {
      const i = pic(`${id}-${f}`);
      return i.bad && isPath(f) ? pic(`${id}-3`) : i;
    },
    demonPic = k => pic(`demon-${k}`);
  const loadCrew = () => save.crew.map(id => formPic(id, look(id)).ready);
  // one frame of a 6 x 4 sheet, feet at x, y; h is the height of the whole cell
  function sprite(g, im, row, col, x, y, h, flip, al = 1) {
    if (!im.ok) return;
    const cw = im.naturalWidth / 6,
      ch = im.naturalHeight / 4,
      up = im.room.feet;
    h /= im.room.size;
    const w = (h * cw) / ch;
    g.save();
    g.globalAlpha *= al;
    g.translate(x, y);
    if (flip) g.scale(-1, 1);
    g.drawImage(im, ((col % 6) | 0) * cw, row * ch, cw, ch, -w / 2, -h * up, w, h);
    g.restore();
  }
  const tintC = document.createElement('canvas');
  function silhouette(g, im, row, col, x, y, h, color, al = 1, flip) {
    if (!im.ok) return;
    const cw = im.naturalWidth / 6,
      ch = im.naturalHeight / 4;
    tintC.width = cw;
    tintC.height = ch;
    const q = tintC.getContext('2d');
    q.drawImage(im, ((col % 6) | 0) * cw, row * ch, cw, ch, 0, 0, cw, ch);
    q.globalCompositeOperation = 'source-in';
    q.fillStyle = color;
    q.fillRect(0, 0, cw, ch);
    h /= im.room.size;
    const w = (h * cw) / ch;
    g.save();
    g.globalAlpha *= al;
    g.translate(x, y);
    if (flip) g.scale(-1, 1);
    g.drawImage(tintC, -w / 2, -h * im.room.feet, w, h);
    g.restore();
  }
  function face(cv, id, f, dark) {
    const at = C.heads?.[id]?.[isPath(f) ? {demon: 3, robot: 4, god: 5}[f] : f - 1],
      big = C.feel.hd && at && pic(`hd-${id}-${f}`);
    if (big && !big.bad) {
      const paint = () => {
        const d = Math.max(2, Math.min(3, devicePixelRatio || 2) * TV.z),
          w = (cv.width = Math.round(cv.clientWidth * d) || 160),
          h = (cv.height = Math.round(cv.clientHeight * d) || 130),
          q = cv.getContext('2d'),
          z = Math.max(w, h) * 1.02,
          cat = id === 'tiger',
          u = big.naturalWidth / 340,
          a = (cat ? 208 : 122) * u,
          r = z / a,
          X = at[0] * u - a / 2,
          Y = at[1] * u + a * (cat ? 0.02 : 0.06) - a / 2;
        q.clearRect(0, 0, w, h);
        q.imageSmoothingQuality = 'high';
        q.drawImage(big, (w - z) / 2 - X * r, Math.min(0, (h - z) * 0.32) - Y * r, big.naturalWidth * r, big.naturalHeight * r);
        if (dark) {
          q.globalCompositeOperation = 'source-in';
          q.fillStyle = '#4a3f7a';
          q.fillRect(0, 0, w, h);
        }
      };
      if (big.ok) paint();
      else big.ready.then(() => (big.bad ? face(cv, id, f, dark) : cv.isConnected && paint()));
      return;
    }
    const im = formPic(id, f),
      go = () => {
        const d = 2,
          w = (cv.width = cv.clientWidth * d || 104),
          h = (cv.height = cv.clientHeight * d || 88),
          g = cv.getContext('2d');
        if (!im.ok) return;
        if (im.room.face) {
          const c = im.naturalWidth / 6,
            [x, y] = im.room.face,
            z = 84,
            zh = (z * h) / w;
          g.clearRect(0, 0, w, h);
          g.imageSmoothingEnabled = w < z * 2;
          g.drawImage(im, x * c - z * 0.5, y * c - zh * 0.5, z, zh, 0, 0, w, h);
          if (dark) {
            g.globalCompositeOperation = 'source-in';
            g.fillStyle = '#4a3f7a';
            g.fillRect(0, 0, w, h);
          }
          return;
        }
        const cw = im.naturalWidth / 6,
          s = (cw * im.room.size) / 256,
          ox = cw / 2 - 128 * s,
          oy = (im.naturalHeight / 4) * im.room.feet - 238 * s,
          sw = 132 * s,
          sh = (sw * h) / w;
        g.clearRect(0, 0, w, h);
        g.drawImage(im, ox + 62 * s, oy + (WHO[id].faceTop?.[isPath(f) ? 3 : f - 1] ?? 52) * s, sw, sh, 0, 0, w, h);
        if (dark) {
          g.globalCompositeOperation = 'source-in';
          g.fillStyle = '#4a3f7a';
          g.fillRect(0, 0, w, h);
        }
      };
    im.ok ? go() : im.ready.then(go);
  }

  /* ---- canvas, and the picture behind the fight ---- */
  // The whole game is drawn sideways on a page 372 high, then scaled to the screen. On a phone held upright it is turned a quarter.
  const ZOOM = 1.45;
  const app = $('app'),
    TV = {z: 1, x: 0, y: 0, rot: false};
  let zm = ZOOM,
    slide = null,
    glide = null;
  function fit() {
    const w = innerWidth,
      h = innerHeight,
      touch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window,
      rot = h > w * 1.04 && touch,
      L = rot ? h : w,
      s = rot ? w : h,
      z = Math.max(0.5, Math.min(s / 372, L / 640)),
      aw = Math.min(L / z, (s / z) * 2.62),
      ah = Math.min(s / z, aw / 1.3),
      dx = (L - aw * z) / 2,
      dy = (s - ah * z) / 2;
    Object.assign(TV, {z, rot, x: rot ? w - dy : dx, y: rot ? dx : dy});
    app.style.width = aw + 'px';
    app.style.height = ah + 'px';
    app.style.setProperty('--w', aw + 'px');
    app.style.transform = `translate(${TV.x}px,${TV.y}px)${rot ? ' rotate(90deg)' : ''} scale(${z})`;
    document.body.classList.toggle('turned', rot);
    document.body.classList.toggle('slim', aw < 740);
    size();
  }
  // a touch, in the game's own measure
  const spot = ev => (TV.rot ? [(ev.clientY - TV.y) / TV.z, (TV.x - ev.clientX) / TV.z] : [(ev.clientX - TV.x) / TV.z, (ev.clientY - TV.y) / TV.z]);
  const cv = $('cv'),
    g = cv.getContext('2d');
  let cap = 2.25,
    W = 0,
    H = 0,
    dpr = 1,
    k = 1,
    ox = 0,
    oy = 0,
    grow = 1,
    bg = null,
    bgOld = null,
    bgFade = 0,
    stage = -1;
  const stageOf = w => Math.min(C.stages.length - 1, Math.max(0, Math.floor((w - 1) / 10)));
  function size() {
    const f = $('field'),
      w = f.clientWidth,
      h = f.clientHeight;
    if (!w || !h) return;
    const cx = W ? (W / 2 - ox) / k : 360,
      cy = H ? (H / 2 - oy) / k : 202;
    W = w;
    H = h;
    dpr = Math.min(cap, (window.devicePixelRatio || 1) * TV.z);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    k = Math.max(W / 720, H / 405) * zm;
    grow = 1;
    look2(W / 2 - cx * k, H / 2 - cy * k);
  }
  // where the map may slide to. It can go a little past the screen at the top and bottom, so nothing hides behind the buttons
  const TOPM = 46,
    LOWM = 56;
  function look2(x, y) {
    ox = clamp(x, W - 720 * k, 0);
    oy = clamp(y, H - 405 * k - LOWM, TOPM);
  }
  function zoom(q, x = W / 2, y = H / 2) {
    const n = clamp(q, 1.1, 2.4),
      a = (x - ox) / k,
      b = (y - oy) / k;
    zm = n;
    k = Math.max(W / 720, H / 405) * zm;
    look2(x - a * k, y - b * k);
  }
  // slide the map so a place on it comes into the free part of the screen
  function lookCrew(fast = 1) {
    const L = save.crew.map(id => Sim.SPOTS[save.spots[id]]).filter(Boolean);
    if (!L.length) return;
    const m = i => (Math.min(...L.map(q => q[i])) + Math.max(...L.map(q => q[i]))) / 2;
    lookTo(m(0), m(1) + 4, fast);
  }
  function lookTo(x, y, fast) {
    const fw = W - (document.body.classList.contains('picked') ? 172 : 0),
      nx = clamp(fw / 2 - x * k, W - 720 * k - (fw < W ? 172 : 0), 0),
      ny = clamp(H * 0.54 - y * k, H - 405 * k - LOWM, TOPM);
    if (fast || FX.calm) {
      ox = nx;
      oy = ny;
    } else glide = [nx, ny];
  }
  window.LOOK = (x, y) => {
    glide = null;
    look2(x, y);
  };
  window.VIEW = () => [ox, oy, k, W, H].map(q => Math.round(q * 100) / 100);
  function paintBg(i) {
    const T = C.stages[i],
      im = pic(`map-${i + 1}`),
      c = document.createElement('canvas');
    c.width = 2240;
    c.height = 1260;
    const q = c.getContext('2d');
    q.fillStyle = T.ground;
    q.fillRect(0, 0, 2240, 1260);
    q.imageSmoothingQuality = 'high';
    if (im.ok) q.drawImage(im, 0, 0, 2240, 1260);
    else
      im.ready.then(() => {
        if (stage === i && im.ok) bg = paintBg(i);
      });
    return c;
  }
  function setStage(i) {
    const was = stage;
    if (!S) {
      Sim.setMap(i);
      home = standing();
    }
    if (stage === i) return;
    bgOld = bg;
    bgFade = bgOld ? 1 : 0;
    stage = i;
    bg = paintBg(i);
    if (W) lookCrew();
  }

  /* ---- sound: the effects sheet and songs from the card game, plus small attack sounds made here ---- */
  const SONGS = window.TRACKS; // listed in tracks.js
  let ac = null,
    songOut,
    want = 'main',
    hushed = false;
  const grab = f =>
    fetch(file(f === 'stage' ? 'snd/stage.mp3' : `../snd/${f}.mp3`))
      .then(r => (r.ok ? r.arrayBuffer() : null))
      .then(b => b && ac.decodeAudioData(b))
      .catch(() => null);
  function wake() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        songOut = SND.start(ac, grab);
        volume();
      }
      if (ac.state !== 'running' && !document.hidden) ac.resume();
      if (want && !box?.lead) song(want);
    } catch {}
  }
  for (const e of ['pointerdown', 'click', 'keydown']) addEventListener(e, wake, {capture: true, passive: true});
  const VOL = {m: 80, a: 30, s: 55},
    lv = k => save.vol?.[k] ?? VOL[k],
    volume = () => {
      SND.set(lv('s') / 100, lv('m') / 100, lv('a') / 100);
      save.music = lv('m') > 0;
      save.sfx = lv('s') > 0;
    };
  // sounds of buttons and screens. Everything that happens in the fight goes through heard() below
  const NAMES = {
    draw: 'level',
    play: 'turn',
    gift: 'rescue',
    magic: 'move',
    rift: 'move',
    r3: 'learn',
    r6: 'win',
    roar: 'boss',
    ooh: 'sing1',
    cheer: 'sing2',
    foe: 'turn',
    big: 'move',
    slam: 'a_slam',
    hurt: 'steal'
  };
  function play(n, vol = 1, rate = 1) {
    if (hushed) return;
    SND.play(NAMES[n] || n, {v: Math.min(1, vol + 0.2), r: rate});
  }
  // jukebox.js plays them and moves on to another one by itself. then: what follows a short one
  let box = null;
  const ready = n => {
    if (box && save.music) box.ready(n);
  };
  function song(n, then) {
    want = then || n;
    if (!ac) return;
    box ||= jukebox({ac, grab, out: songOut});
    box.play(save.music ? n : '', {then});
  }
  let bt = 0,
    bn = 0; // only the crowd, the lights and a small bounce follow the song. Attacks never do.
  function beat() {
    const p = box?.beat() ?? T * 1.9,
      f = p % 1;
    bn = p;
    bt = FX.calm ? 0 : Math.exp(-f * 4.5);
  }
  const PITCH = {demon: 0.84, robot: 1.16, god: 1},
    PROPSOUND = {sign: 'b_bolt', cases: 'b_charge', mirror: 'b_ring', burger: 'b_slam', pillow: 'b_frost', pyro: 'b_flame'};
  const HITS = {blade: 'h_cut', ring: 'h_cut', pounce: 'h_cut', drum: 'h_thud', slam: 'h_thud', charge: 'h_thud', words: 'h_thud'};
  const LEAD = {charge: 0, thorn: 0.05, burst: 0.14, flame: 0.14, pounce: 0.1}; // how long after the wind-up starts
  function heard(e) {
    // one clear sound for each thing that happens
    const x = e.x ?? e.c?.x ?? e.e?.x,
      c = e.c,
      s = (n, o) => SND.play(n, {x, ...o});
    switch (e.k) {
      case 'act':
        return s('a_' + c.kind, {
          wait: (LEAD[c.kind] ?? 0.19) / (save.speed || 1) / (S.encore > 0 ? 1 : 1),
          r: c.form > 3 ? PITCH[c.path] : 1.04 - c.form * 0.03,
          v: 0.85 + c.form * 0.07
        });
      case 'kill':
        if (!e.boss) SND.pop(e.x, box?.now);
        return;
      case 'hit':
        if (e.by && e.e && !(e.e.hp <= 0)) s(HITS[e.by.kind] || 'h_spark', {x: e.e.x, gap: 0.075, r: 0.92 + Math.random() * 0.2});
        return;
      case 'big':
        return s('b_' + c.kind, {r: c.form > 3 ? PITCH[c.path] : 1, duck: 1.1});
      case 'super':
        return s('trio2', {r: PITCH[e.path] || 1, v: 0.6, duck: 0.9});
      case 'prop':
        return s(PROPSOUND[e.id] || 'move', {v: 0.85, duck: 1});
      case 'ice':
        return s('ice');
      case 'melt':
      case 'shards':
      case 'thaw':
        return s('shatter', {v: e.k === 'thaw' ? 0.35 : 0.9});
      case 'brolly':
        return s('shatter', {v: 0.6, r: 0.8});
      case 'dug':
        return s('a_slam', {v: 0.5, r: 1.3});
      case 'robbed':
        return s('steal', {r: 1.35, v: 0.8});
      case 'loot':
        return s('hype', {v: 1.6});
      case 'gift':
        return s('rescue', {v: 0.7});
      case 'call':
      case 'step':
        return s('unseal', {r: 0.8});
      case 'wave':
        if (e.w % 10 !== 0 && e.w > 1) s('turn', {v: 0.7, x: 200});
        return;
      case 'tour':
        return s('open', {x: 200, duck: 1.4});
      case 'boss':
        return s('boss', {x: 200, duck: 2.4});
      case 'bossdown':
        return s('bossdown', {x: 200, duck: 2.6});
      case 'shield':
        return s('shield', {duck: 0.7});
      case 'break':
        return s('break', {duck: 1});
      case 'mute':
        return s('mute');
      case 'wake':
        return s('wake');
      case 'level':
        return e.path !== undefined ? s('learn', {r: 1 + (e.step - 1) * 0.03}) : s('level', {r: 2 ** ((c.lvl % 12) / 20)});
      case 'steal':
        s('steal', {duck: 0.6});
        if (S && S.voices > 0 && S.voices <= 9) s('low', {wait: 0.5, x: 200});
        return;
      case 'saved':
        return s('win', {x: 200, duck: 1.6});
      case 'over':
        return s('lose', {x: 200, duck: 2});
      case 'cast':
        return s({wave: 'full', encore: 'move', chorus: 'b_burst'}[e.id], {x: 200, v: e.id === 'wave' ? 0.7 : 1.1, duck: 1});
      case 'sing':
        return s(e.n > 1 ? 'sing2' : 'sing1', {x: 200});
      case 'full':
        return s('full', {x: 200, duck: 1.4});
      case 'quiet':
        return s('quiet', {x: 200});
      case 'seal':
        return s('seal', {x: 200, duck: 3});
      case 'unseal':
        return s('unseal', {x: 200});
      case 'trio':
        return s(e.g === 'sj' ? ['b_ring', 'move', 'b_flame'][e.i] : 'trio' + e.i, {duck: e.i === 2 ? 1.6 : 0.8});
    }
  }
  const blip = () => {};

  /* ---- a run ---- */
  let moving = null,
    S = null,
    home = [],
    sel = null,
    mode = 'home',
    paused = false,
    over = 0,
    tipAt = 0,
    T = 0,
    beatT = 0,
    cheer = 0,
    bossIn = 0,
    cutin = null,
    shownMoves = '';
  const kindOf = id => WHO[id].attack,
    free = () => Sim.SPOTS.map((_, i) => i).filter(i => !save.crew.some(id => save.spots[id] === i));
  const crewList = () =>
    save.crew.map(id => {
      if (save.spots[id] === undefined || save.crew.some(o => o !== id && save.spots[o] === save.spots[id])) save.spots[id] = free()[0] ?? 0;
      return {
        id,
        kind: kindOf(id),
        form: save.on[id] ? 4 : save.forms[id],
        path: save.on[id],
        train: save.train[id] || 0,
        spot: save.spots[id],
        aim: save.aim[id] || 'first'
      };
    });
  const standing = () =>
    crewList().map(c => ({...c, x: Sim.SPOTS[c.spot][0], y: Sim.SPOTS[c.spot][1], face: c.spot % 2 ? 1 : 1, lvl: 0, act: 0, mute: 0}));
  function goHome() {
    S = null;
    moving = null;
    document.body.classList.remove('picked');
    mode = 'home';
    sel = null;
    setStage(stageOf((save.from || 0) + 1));
    document.body.dataset.mode = 'home';
    $('banner').className = '';
    $('say').className = '';
    $('meet').className = '';
    meets.length = 0;
    meetT = 0;
    cutin = null;
    dash = null;
    $('newscv').className = '';
    document.body.classList.remove('shielded');
    nextKey = '';
    $('bossbar').hidden = true;
    tip('');
    song('main');
    drawDock();
    hud();
    size();
    lookCrew();
  }
  function begin() {
    flying = 0;
    const from = save.from || 0;
    FX.clear();
    for (const d of [...Object.keys(C.demons), C.boss.id]) demonPic(d);
    pic(`cut-${C.boss.id}`);
    for (const id of save.crew) {
      pic(`cut-${id}`);
      if (C.feel.hd) {
        pic(`eye-${id}-${look(id)}`);
        new Image().src = hdSrc(id, look(id));
      }
    }
    for (const m of C.moves) if (m.face && save.moves[m.id]) pic(`cut-${m.face}`);
    S = Sim.start({crew: crewList(), moves: save.moves, from, seed: Math.random() * 1e9, boost: save.boost, perks: save.wear});
    mode = 'run';
    over = 0;
    sel = null;
    moving = null;
    drawPanel();
    paused = false;
    document.body.dataset.mode = 'run';
    setStage(stageOf(from + 1));
    song(C.stages[stage].song);
    drawDock();
    hud();
    size();
    lookCrew();
    play('open', 0.8);
    banner('Show time', C.stages[stage].name);
    tipAt = save.runs ? 99 : 0;
    soon = 3.4;
    drawActs(true);
    upNext();
  }
  const HELP = [
    [3.2, 'Your crew attacks by itself.'],
    [8, 'Demons drop hype. Tap a green button to level up.'],
    [17, 'Tap a fighter to see their upgrades. The show waits.'],
    [26, 'Step 2 of the first branch gives a move you can tap.'],
    [36, '']
  ];
  let tipT = 0;
  function tip(s, secs = 0) {
    const e = $('tip');
    if (s && performance.now() < ban) $('banner').className = '';
    e.textContent = s;
    e.className = s ? 'on' : '';
    tipT = secs ? T + secs : 0;
  }
  let ban = 0;
  function banner(a, b = '', c = '') {
    if (c === 'small' && (cutin || $('tip').className === 'on' || $('meet').className === 'on')) return;
    ban = c === 'small' ? performance.now() + 1250 : 0;
    const e = $('banner');
    e.className = '';
    void e.offsetWidth;
    e.innerHTML = `<b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}`;
    e.className = 'on ' + c;
    e.onanimationend = v => {
      if (v.target === e) e.className = '';
    };
  }

  /* ---- things that happen in the fight, turned into pictures and sound ---- */
  const PROPC = ['#ffe79a', '#ffffff', '#ffb04a'],
    cs = c => FX.skinOf(c)?.c || (c.form > 3 ? FX.PATH[c.path] : null) || WHO[c.id]?.colors || PROPC,
    sc = y => Sim.scaleAt(y);
  function handle(e) {
    heard(e);
    hushed = true;
    try {
      happens(e);
    } finally {
      hushed = false;
    }
  }
  function happens(e) {
    const s = e.y !== undefined ? sc(e.y) : 1;
    if (e.k === 'hit') {
      const q = e.e;
      if (!q.accT) q.accT = T + 0.28;
      if (T - (q.hitT ?? -9) > 0.1) {
        q.hitT = T;
        q.hitD = e.by ? Math.sign(q.x - e.by.x) || 1 : 0;
      }
      q.acc = (q.acc || 0) + e.d;
      if (e.by) FX.hitArt(e, e.by, s);
    } else if (e.k === 'kill') {
      if (!e.boss && T - popAt > 0.012) {
        popAt = T;
        const px = e.x,
          py = e.y - 17 * s,
          R = (17 + 7 * Math.min(2, B.kinds[e.kind].size || 1)) * s,
          tw = Math.random(),
          pc =
            {red: '#ff5a72', gold: '#ffc83a', imp: '#ff7a9a', ember: '#ff8a2a', frost: '#7fdcff', kite: '#ffb0d8', brute: '#a07aff'}[e.kind] ||
            '#b98aff';
        FX.show(0.24, (g, u) => {
          const z = u < 0.35 ? 0.45 + 0.75 * (u / 0.35) : 1.2 - 0.5 * ((u - 0.35) / 0.65),
            al = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4;
          g.save();
          g.globalAlpha = al;
          g.translate(px, py);
          g.rotate(tw);
          for (const [q, c] of [
            [1.22, '#160722'],
            [1, pc],
            [0.62, '#fff']
          ]) {
            g.fillStyle = c;
            g.beginPath();
            for (let i = 0; i < 16; i++) {
              const a = (i * TAU) / 16,
                m = R * z * q * (i % 2 ? 0.56 : 1);
              g.lineTo(cos(a) * m, sin(a) * m);
            }
            g.closePath();
            g.fill();
          }
          g.restore();
        });
      }
      if (T - kill1 > 0.1) {
        kill1 = T;
        killN = 0;
      }
      if (++killN === 9 && T - stop1 > 2.4 && !FX.calm) {
        stop1 = T;
        stopT = 0.055;
        FX.shake(4);
      }
      blip('pop');
      const im = demonPic(e.kind),
        K = B.kinds[e.kind],
        h = 92 * s * (K.size || 1),
        fl = e.e.face < 0;
      if (e.e.acc) numb(e.e);
      if (K.drops) {
        const cc = {
          red: ['#ff7a7a', '#ffd0d0', '#b8264f'],
          gold: ['#ffd35a', '#fff3c0', '#1f8f8a'],
          ember: ['#ff8a2a', '#ffd35a', '#3a1210'],
          frost: ['#bfefff', '#ffffff', '#3f8dff'],
          brute: ['#8a6ad8', '#c98a34', '#ffd98a'],
          lantern: ['#ff4a5e', '#3f6dff', '#ffd35a'],
          bus: ['#5b3fa8', '#ff5fae', '#ffd35a', '#8fe6ff']
        }[e.kind] || ['#b98aff', '#fff', '#7a4dff'];
        if (e.kind === 'bus') {
          FX.shake(11);
          play('shatter', 0.9);
          FX.burst('smoke', e.x, e.y - 20, 18, {v: 180, up: 40, cs: ['#7a4dff', '#ff8a2a', '#3a1f7a'], s: 20, T: 0.9});
          FX.ringWave(e.x, e.y - 10, 120, '#ffd35a', 10, 0.6, 0.6);
        }
        FX.burst('shard', e.x, e.y - 22 * s, e.kind === 'brute' ? 14 : 9, {v: 130, up: 60, g: 380, cs: cc, s: e.kind === 'brute' ? 9 : 6, T: 0.55});
        FX.ringWave(e.x, e.y - 16 * s, 26 * s, cc[0], 4, 0.25, 0.9);
        if (e.kind === 'brute') {
          FX.shake(3);
          blip('slam');
        }
      } else FX.show(e.boss ? 1.1 : 0.42, (g, u) => sprite(g, im, 3, Math.min(5, u * 6), e.x, e.y, h, fl));
      FX.kill(e.x, e.y, s, e.boss);
      if (e.pay !== 0) hypeStar(e.x, e.y, B.kinds[e.kind]?.big || e.boss);
      if (e.boss) {
        FX.shake(9);
        play('shatter', 1);
        play('cheer', 1);
      }
    } else if (e.k === 'super') {
      const P = PA[e.path];
      FX.events.super(e, cs(e.c), sc(e.c.y), S);
      play(e.path === 'god' ? 'magic' : e.path === 'demon' ? 'roar' : 'rift', 0.55);
      play('big', 0.6);
      banner(P.super + '!', WHO[e.c.id].name, 'small');
      cheer = Math.max(cheer, 1.6);
    } else if (e.k === 'gift') {
      play('gift', 0.7);
      hud();
      FX.add('note', ...Sim.MAP.goal, {c: '#fff3c0', s: 14, vy: -50, T: 1.2, r: 0});
      FX.ringWave(...Sim.MAP.goal, 80, '#ffe79a', 5, 0.7, 0.4);
    } else if (e.k === 'ice' || e.k === 'thaw' || e.k === 'burn') {
      FX.events[e.k](e);
      if (e.k !== 'burn') blip(e.k);
    } else if (e.k === 'melt' || e.k === 'curse' || e.k === 'pop') {
      FX.events[e.k](e, e.c && cs(e.c), s);
      blip(e.k === 'melt' ? 'flame' : 'slam');
    } else if (e.k === 'big') {
      const c = e.c,
        n = bigName(c);
      play('big', 0.5);
      slowT = 0.3;
      punch(c.x, c.y, 1.12);
      cutin = {...eyes(c.id, formOf(c)), t: 0, T: 1.3, c: cs(c)[0], name: n, sub: WHO[c.id].name};
      FX.ringWave(c.x, c.y, 70, cs(c)[0], 8, 0.5, 0.5);
      FX.show(0.7, (g, u) => {
        g.globalCompositeOperation = 'screen';
        const G = g.createLinearGradient(0, c.y - 260, 0, c.y);
        G.addColorStop(0, FX.hexA(cs(c)[0], 0));
        G.addColorStop(1, FX.hexA(cs(c)[1], 0.8 * (1 - u)));
        g.fillStyle = G;
        const w = 30 * (1 - u) + 4;
        g.fillRect(c.x - w, c.y - 260, w * 2, 260);
      });
      cheer = Math.max(cheer, 1.4);
      drawCards();
    } else if (e.k === 'finale' || e.k === 'quake' || e.k === 'iceage' || e.k === 'vines' || e.k === 'rewind') {
      const c = e.c;
      FX.events[e.k]?.(e, cs(c), s);
      if (e.k === 'quake') {
        blip('slam', 3);
        play('slam', 0.7);
      } else if (e.k === 'iceage') play('magic', 0.6);
      else if (e.k === 'rewind') play('turn', 0.7);
      else if (e.k === 'finale') play('cheer', 0.6);
    } else if (e.k === 'meet') {
      if (!save.met[e.kind]) {
        save.met[e.kind] = 1;
        meets.push(e.kind);
      }
    } else if (e.k === 'tour') {
      if (stageOf(e.w) !== stage) setStage(stageOf(e.w));
      drawPanel();
      const T = C.stages[stage];
      cutin = {im: pic(`stage-${T.art}`), t: 0, T: 2, c: T.glow[0], name: T.name, sub: 'New stage', eyes: 0.5};
      play('rift', 0.7);
    } else if (e.k === 'prop') {
      const P = C.props[e.id];
      play('magic', 0.7);
      FX.propGo(e.id, e.x, e.y);
      cheer = Math.max(cheer, 2);
      banner(P[0] + '!', P[1], 'small');
      if (e.id === 'burger') {
        const f = S.foes.filter(q => !q.dead);
        let b = [360, 200],
          m = -1;
        for (const q of f) {
          const n = f.filter(o => Math.hypot(o.x - q.x, (o.y - q.y) * 1.35) < 70).length + q.d / Sim.LEN;
          if (n > m) {
            m = n;
            b = [q.x, q.y];
          }
        }
        FX.dropBurger(...b);
      }
    } else if (e.k === 'robbed') {
      play('hurt', 0.5);
      hud();
      FX.events.robbed(e);
      tip('The scalper took your hype! Catch it before it gets away.', 3.4);
    } else if (e.k === 'loot') {
      FX.events.loot(e);
      hud();
      banner(`+${fmt(e.n)} hype`, 'You caught the scalper', 'small');
    } else if (['brolly', 'burrow', 'dug', 'hype', 'mend', 'dizzy', 'block', 'call', 'step', 'escape', 'bump'].includes(e.k)) {
      FX.events[e.k](e);
      if (e.k === 'brolly') blip('thaw');
      else if (e.k === 'dug' || e.k === 'bump') blip('pop');
      else if (e.k === 'call' || e.k === 'step') play('rift', 0.5);
      else if (e.k === 'hype') play('foe', 0.25);
    } else if (e.k === 'interest') hud();
    else if (e.k === 'saved') {
      play('win', 0.8);
      play('cheer', 1);
      FX.shake(8);
      cheer = 4;
      FX.ringWave(...Sim.MAP.goal, 420, '#ffd75a', 12, 0.9, 0.9);
      banner('Last Encore!', 'Your last soul came back', 'win');
      hud();
    } else if (FX.events[e.k] && e.c && e.k !== 'kill') {
      FX.events[e.k](e, cs(e.c), s, S);
      blip(
        {
          boom: e.r < 12 ? 'words' : 'burst',
          strike: 'slam',
          plant: 'ring',
          drum: 'drum',
          reverb: 'drum',
          spill: 'blade',
          again: 'blade',
          gust: 'blade',
          jig: 'drum',
          bribe: 'burst',
          royal: 'burst',
          award: 'ring',
          gulp: 'slam',
          blackout: 'bolt',
          rope: 'ring',
          cancel: 'slam',
          bite: 'pop',
          burger: 'slam',
          flash: 'flame',
          shards: 'thaw',
          work: 'burst',
          zap: 'bolt',
          toss: 'pop'
        }[e.k] || e.k,
        e.f
      );
    } else if (e.k === 'act') {
      const d = e.c.A.do;
      if (d === 'blade' || d === 'ring') blip(d);
      else if (d === 'beam' || d === 'run') blip('flame');
      else if (d === 'hole') blip('bolt');
    } else if (e.k === 'fade') {
    } else if (e.k === 'wave') {
      hud();
      if (stageOf(e.w) !== stage) {
        setStage(stageOf(e.w));
        banner(C.stages[stage].name, `Wave ${e.w}`);
        play('turn', 0.8);
      }
      $('where').animate?.(
        [
          {scale: 1.35, filter: 'brightness(1.6)'},
          {scale: 1, filter: 'none'}
        ],
        {duration: 420, easing: 'ease-out'}
      );
      if (!S.boss) song(C.stages[stage].song);
      if (e.w % 10 === 8) ready('boss');
      if (e.w % 10 === 0) ready(C.stages[stageOf(e.w + 1)].song);
    } else if (e.k === 'boss') {
      bossIn = 2.6;
      cutin = {
        im: pic(`cut-${C.boss.id}`),
        t: 0,
        T: 2.4,
        c: '#8a2be2',
        name: C.boss.short,
        sub: 'He wants every soul here',
        eyes: C.boss.eyes || 0.23
      };
      say('boss', 1, 2.5);
      play('boss', 1);
      FX.shake(7);
      song('boss');
      $('bossbar').hidden = false;
    } else if (e.k === 'bossdown') {
      slowT = 0.8;
      punch(e.x, e.y, 1.18);
      $('bossbar').hidden = true;
      cheer = 5;
      const n = e.w / 10;
      banner(n >= 3 ? 'You saved every soul!' : `${C.boss.short} ran away!`, n >= 3 ? 'How far can you go?' : '3 souls come home.', 'win');
      play('win', 0.9);
      for (let i = 0; i < 90; i++)
        FX.add('paper', Math.random() * 720, 10 + Math.random() * 60, {
          vy: 40 + Math.random() * 60,
          vx: (Math.random() - 0.5) * 40,
          vr: 5,
          T: 3 + Math.random() * 1.5,
          s: 5,
          c: ['#ffd75a', '#ff7ad9', '#7fe9ff', '#fff'][i % 4]
        });
    } else if (e.k === 'shield') {
      play('lock', 0.9);
      tip(
        Object.keys(S.moves).length || S.group
          ? 'Break his shield! Tap a glowing button at the bottom.'
          : 'His shield blocks most hits. HUNTR/X can break it.',
        4
      );
    } else if (e.k === 'break') {
      slowT = 0.4;
      punch(e.x, e.y, 1.14);
      play('shatter', 1);
      tip('Shield broken! Hit him now!', 2.4);
      FX.shake(8);
      FX.burst('shard', e.x, e.y - 50, 22, {v: 230, g: 260, up: 60, cs: ['#f1ecff', '#b99bff', '#7fe9ff'], s: 9, T: 0.9});
      FX.ringWave(e.x, e.y - 40, 90, '#d9c8ff', 6, 0.5, 1);
    } else if (e.k === 'mute') {
      play('foe', 0.9);
      const a = e.e,
        c = e.c;
      tip(`${WHO[c.id].name} was silenced. Tap to wake!`, 3.4);
      FX.show(0.5, (g, u) => {
        g.globalCompositeOperation = 'screen';
        const x = a.x + (c.x - a.x) * u,
          y = a.y - 70 + (c.y - 40 - a.y + 70) * u;
        FX.blob(g, '#ff4fa0', x, y, 22, 1);
        FX.blob(g, '#ffffff', x, y, 9, 1);
      });
    } else if (e.k === 'wake') {
      FX.burst('note', e.c.x, e.c.y - 50, 6, {v: 70, up: 30, c: '#fff3c0', s: 8, T: 0.6});
      play('tap', 0.8);
    } else if (e.k === 'heal') FX.ringWave(e.e.x, e.e.y - 10, 58, '#7dff9a', 3, 0.5, 0.6);
    else if (e.k === 'level') {
      const c = e.c;
      c.lv = 0.5;
      if (e.path !== undefined) {
        const u = TREE(c.id).ups[e.path][e.step - 1];
        if (reading()) {
          FX.events.learn({c}, cs(c));
          play(e.step > 3 ? 'r3' : 'gift', 0.6);
          drawPanel();
          drawCards();
          const q = $('panel').querySelectorAll('.br')[e.path];
          bump(q, 1.07);
          bump($('panel').querySelector('.art'), 1.05);
          spray(q.querySelector('.cost'), 16);
          return;
        }
        FX.events.learn({c}, cs(c));
        c.show = 1;
        play(e.step > 3 ? 'r3' : 'gift', 0.6);
        cutin = {...eyes(c.id, formOf(c)), t: 0, T: 1.6, c: cs(c)[0], name: u[0], sub: u[1].replace('NEW MOVE: ', 'New move: ')};
        hero(
          c.id,
          formOf(c),
          WHO[c.id].name,
          e.step === 5 ? 'Top of the branch!' : TREE(c.id).branches[e.path] + ' ' + e.step,
          e.step > 3 ? 1.9 : 1.35
        );
        drawPanel();
        drawCards();
        return;
      }
      if (reading()) {
        drawPanel();
        bump($('panel').querySelector('.lvup'), 1.03);
        spray($('panel').querySelector('.lvup .cost'), 6);
      }
      FX.ringWave(c.x, c.y, 30, cs(c)[0], 4, 0.4, 0.46);
      FX.burst('spark', c.x, c.y - 30, 5, {v: 60, up: 40, c: cs(c)[1], s: 8, T: 0.45});
      drawCards();
    } else if (e.k === 'steal') {
      FEEL.hurt();
      if (S.voices > 0 && S.voices <= 9) say('low', 1);
      play('hurt', 0.8);
      FX.shake(5);
      red = 0.5;
      for (let i = 0; i < e.n; i++)
        FX.add('note', 180 + Math.random() * 40, 420, {c: '#ff6d92', s: 11, vy: -60, vx: (Math.random() - 0.5) * 60, T: 1});
      hud();
    } else if (e.k === 'cast') cast(e.id, e.lvl);
    else if (e.k === 'sing') {
      play('ooh', 0.55);
      cheer = Math.max(cheer, 2);
      if (!save.met._sing) {
        save.met._sing = 1;
        tip('The fans are singing! Fill all three sections for an Encore.', 4.5);
      } else say('sing');
    } else if (e.k === 'full') {
      play('cheer', 0.9);
      play('gift', 0.5);
      cheer = 4;
      if (!save.met._full) {
        save.met._full = 1;
        tip('Everyone is singing! Tap the glowing Encore.', 5);
      } else say('full', 1);
    } else if (e.k === 'quiet') {
      say('quiet', 1);
    } else if (e.k === 'seal') {
      $('encore').className = 'go';
      FEEL.encore($('fxv'), save.speed);
      cheer = Sim.B.crowd.t;
      banner('Encore!', e.home > 0 ? `The Rift is shut, ${e.home} soul${e.home > 1 ? 's' : ''} came home` : 'The Rift is shut', 'win');
      hud();
      if (e.home) say('rescue');
    } else if (e.k === 'swept') {
      FX.burst('spark', e.x, e.y - 14, 7, {v: 120, up: 50, cs: FEEL.HUE, s: 10, T: 0.5});
      FX.ringWave(e.x, e.y - 8, 26, '#ffffff', 4, 0.3, 0.7);
    } else if (e.k === 'unseal') {
      play('rift', 0.4);
      banner('The Rift opens again', '', 'small');
    } else if (e.k === 'leap') {
      if (e.show) e.c.pop = {x: e.x, y: e.y, t: S.t};
    } else if (e.k === 'claw') {
      FEEL.claw(e, cs(e.c), s);
    } else if (e.k === 'bird') {
      FEEL.bird(e);
      hud();
    } else if (e.k === 'trio') {
      const W3 = C.feel.group[e.g],
        who = e.c,
        q = W3.steps[Math.min(e.i, W3.steps.length - 1)];
      FEEL.trio(e, S, cs);
      play(['ooh', 'magic', 'slam'][e.i], 0.8);
      if (e.i === 2) {
        play('big', 0.8);
        slowT = 0.22;
        if (e.g === 'hx') {
          dash = {c: who, x: e.x, y: e.y, t: T};
          punch(e.x, e.y, 1.1);
        }
      }
      cheer = Math.max(cheer, 2.5);
      cutin = {...eyes(who.id, formOf(who)), t: 0, T: e.i === 2 ? 1.15 : 0.85, c: cs(who)[0], name: q.replace('{n}', nick(WHO[who.id]))};
      drawActs(true);
    } else if (e.k === 'over') {
      over = 1.5;
      play('lose', 0.9);
      song(S.cleared > save.best ? 'win' : 'lose', 'main');
      ready('main');
      $('bossbar').hidden = true;
      banner('The music stops', `You cleared ${S.cleared} wave${S.cleared === 1 ? '' : 's'}`, 'lose');
    }
  }
  let flying = 0,
    bumpAt = -9;
  function hypeStar(x, y, big) {
    if (flying > 12 || FX.calm) return;
    const a = $('cash');
    if (!a.offsetWidth || !k) return;
    flying++;
    const X = (a.offsetLeft + $('top').offsetLeft + 20 - ox) / k,
      Y = (22 - oy) / k,
      sx = x + (Math.random() - 0.5) * 50,
      sy = y - 34 - Math.random() * 24,
      R = big ? 9 : 6;
    let hit = false;
    FX.show(0.62, (g, u) => {
      let px, py;
      if (u < 0.3) {
        const z = 1 - (1 - u / 0.3) ** 2;
        px = x + (sx - x) * z;
        py = y - 18 + (sy - y + 18) * z;
      } else {
        const z = ((u - 0.3) / 0.7) ** 2;
        px = sx + (X - sx) * z;
        py = sy + (Y - sy) * z;
      }
      FX.starAt(g, px, py, R + 2.4, u * 9, '#160722');
      FX.starAt(g, px, py, R, u * 9, '#ffd75a');
      if (u > 0.9 && !hit) {
        hit = true;
        flying--;
        if (T - bumpAt > 0.13) {
          bumpAt = T;
          $('cash').animate?.(
            [
              {scale: 1.13, filter: 'brightness(1.35)'},
              {scale: 1, filter: 'none'}
            ],
            {duration: 170, easing: 'ease-out'}
          );
          if (save.sfx) SND.play('hype', {v: 0.45, x: 270, gap: 0.24});
        }
      }
    });
  }
  let kill1 = -9,
    killN = 0,
    stop1 = -9,
    stopT = 0,
    dash = null,
    red = 0,
    slowT = 0,
    punchT = 0;
  const punch = (x, y, z = 1.1) => {
    if (FX.calm) return;
    cv.style.transformOrigin = `${ox + x * k}px ${oy + (y - 40) * k}px`;
    cv.style.transition = 'scale .1s ease-out';
    cv.style.scale = z;
    punchT = 0.34;
  };
  let nums = 0;
  function numb(q) {
    if (!q.boss && !B.kinds[q.kind].big) {
      q.acc = 0;
      q.accT = 0;
      return;
    }
    if ((nums > 7 && q.acc < q.max * 0.5 && !q.boss) || nums > 16) {
      q.accT = T + 0.3;
      if (q.dead) q.acc = 0;
      return;
    }
    nums++;
    setTimeout(() => nums--, 620 / save.speed);
    FX.add('text', q.x + (Math.random() - 0.5) * 12, q.y - 46 * sc(q.y) * (q.size || 1), {
      txt: fmt(q.acc),
      c: q.weak > 0 ? '#ffd75a' : '#ffffff',
      s: clamp(9 + Math.log10(q.acc + 1) * 2, 9, 17),
      vy: -34,
      T: 0.62,
      r: 0
    });
    q.acc = 0;
    q.accT = 0;
  }
  function cast(id, l) {
    cheer = Math.max(cheer, 3);
    for (const c of S.crew) c.show = 1.1;
    if (id === 'wave') {
      play('cheer', 0.9);
      FX.show(1.5, (g, u) => {
        g.globalCompositeOperation = 'screen';
        const y = 425 - u * 420;
        for (let r = 0; r < 3; r++)
          for (let i = 0; i < 26; i++) {
            const x = i * 29 - 3 + (r % 2) * 14,
              yy = y + r * 26 + sin(i * 0.8 + u * 9) * 13,
              a = sin(i + u * 14) * 0.5,
              al = Math.min(1, (1 - u) * 3) * (1 - r * 0.25),
              z = 15 * sc(yy);
            const c = ['#7fe9ff', '#ff7ad9', '#fff2a8'][(i + r) % 3];
            FX.blob(g, c, x, yy, 20, al * 0.7);
            g.save();
            g.globalAlpha = al;
            g.translate(x, yy);
            g.rotate(a);
            g.lineCap = 'round';
            g.strokeStyle = c;
            g.lineWidth = 6;
            g.beginPath();
            g.moveTo(0, z);
            g.lineTo(0, -z);
            g.stroke();
            g.strokeStyle = '#fff';
            g.lineWidth = 2.6;
            g.stroke();
            g.restore();
          }
        FX.blob(g, '#7fe9ff', 360, y + 20, 400, 0.35 * (1 - u));
      });
    } else if (id === 'encore') {
      play('magic', 1);
      play('cheer', 0.7);
      for (let i = 0; i < 46; i++)
        FX.add('paper', Math.random() * 720, 20 + Math.random() * 100, {
          vy: 60 + Math.random() * 50,
          vr: 6,
          T: 2,
          s: 4.5,
          c: ['#ffd75a', '#fff3c0', '#ffb04a'][i % 3]
        });
    } else {
      const who = MOVE[id].face || C.fighters[0].id;
      cutin = {...eyes(who, look(who)), t: 0, T: 1.4, c: MOVE[id].color, name: MOVE[id].name};
      play('big', 1);
      play('rift', 0.6);
      FX.shake(10);
      for (const e of S.foes) {
        FX.show(0.6, (g, u) => {
          g.globalCompositeOperation = 'screen';
          const G = g.createLinearGradient(0, e.y - 260, 0, e.y);
          G.addColorStop(0, 'rgba(255,122,217,0)');
          G.addColorStop(1, `rgba(255,170,235,${0.9 * (1 - u)})`);
          g.fillStyle = G;
          const w = 13 * (1 - u) + 3;
          g.fillRect(e.x - w, e.y - 260, w * 2, 260);
          FX.blob(g, '#ff7ad9', e.x, e.y - 12, 34, 1 - u);
        });
      }
      FX.ringWave(...Sim.MAP.goal, 420, '#ff7ad9', 10, 0.8, 0.9);
      setTimeout(() => FX.ringWave(...Sim.MAP.goal, 420, '#ffffff', 6, 0.8, 0.9), 130);
    }
    drawMoves(true);
  }

  /* ---- weight: how a fighter moves through an attack. A lean back, the strike, then a spring back to rest ---- */
  const LANDS = {slam: 1, drum: 1};
  function posed(c, im, row, fr, h, col) {
    const d = c.face < 0 ? -1 : 1,
      fl = d < 0,
      land = LANDS[kindOf(c.id)];
    let x = 0,
      y = 0,
      sx = 1 + 0.016 * bt,
      sy = 1 - 0.028 * bt,
      r = 0,
      gh = 0;
    if (!FX.calm && c.act > 0) {
      const p = 0.5 - c.act;
      if (p < 0.2) {
        const z = 1 - (1 - p / 0.2) ** 3;
        if (land) {
          y = -13 * z;
          sy += 0.08 * z;
          sx -= 0.06 * z;
        } else {
          x = -5 * z * d;
          r = -0.07 * z * d;
          sy -= 0.05 * z;
          sx += 0.03 * z;
        }
      } else {
        const q = p - 0.2,
          up = Math.min(1, q / 0.035),
          o = Math.max(0, q - 0.035),
          z = Math.exp(-o * 9),
          w = z * cos(o * 20) * up;
        if (land) {
          y = -13 * (1 - up);
          sy -= 0.18 * w;
          sx += 0.15 * w;
        } else {
          x = (11 * z * up - 5 * (1 - up)) * d;
          r = (0.1 * w - 0.07 * (1 - up)) * d;
          sx += 0.1 * w;
          sy -= 0.05 * w;
        }
        gh = q < 0.13 ? 1 - q / 0.13 : 0;
      }
    }
    if (c.lv > 0) {
      const q = 0.5 - c.lv,
        w = Math.exp(-q * 7) * sin(q * 24);
      sy += 0.24 * w;
      sx -= 0.15 * w;
    }
    g.save();
    g.translate(c.x + x, c.y + y);
    if (r) g.rotate(r);
    g.scale(sx, sy);
    if (gh > 0 && cap > 1)
      for (let i = 2; i; i--) {
        g.save();
        g.globalAlpha = gh * 0.24;
        silhouette(g, im, row, fr, land ? 0 : -d * i * 9, land ? -i * 9 : 0, h, col, 1, fl);
        g.restore();
      }
    sprite(g, im, row, fr, 0, 0, h, fl);
    g.restore();
  }
  // a thrown thing starts in the hand, small, and grows into its flight. A short flash marks the throw
  function launch(q) {
    const c = q.c;
    if (!c || c.act === undefined) return 0;
    if (q.u0 === undefined) {
      q.u0 = T;
      const s = sc(c.y);
      q.hand = Math.hypot(q.x - c.x, (q.y - c.y) * 1.3) < 34 ? 1 : 0;
      if (q.hand && !FX.calm && T - (c.fl0 ?? -9) > 0.12) {
        c.fl0 = T;
        const d = c.face < 0 ? -1 : 1,
          X = c.x + d * 21 * s,
          Y = c.y - 33 * s,
          A = cs(c);
        FX.show(0.17, (g, u) => {
          const z = 1 - (1 - u) ** 2,
            a = 1 - u;
          g.globalCompositeOperation = 'screen';
          FX.blob(g, A[0], X, Y, 17 * s, 0.8 * a);
          g.translate(X, Y);
          g.rotate(d * 0.3);
          g.fillStyle = '#fff';
          g.globalAlpha = a;
          g.beginPath();
          for (let i = 0; i < 8; i++) {
            const R = (i % 2 ? 2.6 : 5 + 11 * z) * s;
            g.lineTo(cos((i * TAU) / 8) * R, sin((i * TAU) / 8) * R);
          }
          g.fill();
        });
      }
    }
    return q.hand ? clamp(1 - (T - q.u0) / 0.13) : 0;
  }

  /* ---- drawing the fight ---- */
  function fighter(c, t) {
    // the tiger sinks where he stands and comes up somewhere else
    if (c.pop && S) {
      const u = (S.t - c.pop.t) / 0.72;
      if (u >= 1 || u < 0) c.pop = null;
      else {
        const there = u > 0.16 && u < 0.84,
          X = there ? c.pop.x - 4 : c.x,
          Y = there ? c.pop.y + 8 : c.y,
          up = u < 0.16 ? 1 - u / 0.16 : u > 0.84 ? (u - 0.84) / 0.16 : clamp(Math.min((u - 0.16) / 0.14, (0.84 - u) / 0.14)),
          s = sc(Y),
          h = (c.form > 3 ? 126 : 114) * s * grow,
          im = formPic(c.id, c.form > 3 ? c.path : c.form);
        FX.floor(g, c, sc(c.y), t, cs(c)[0]);
        g.save();
        g.fillStyle = 'rgba(14,6,44,.72)';
        g.beginPath();
        g.ellipse(X, Y, 27 * s * 1.2, 11 * s * 1.2, 0, 0, TAU);
        g.fill();
        g.beginPath();
        g.rect(X - 90, Y - 170, 180, 172);
        g.clip();
        sprite(g, im, there ? 1 : 0, there ? clamp(((u - 0.16) / 0.68) * 6, 0, 5.99) : 0, X, Y + (1 - up) * 62 * s, h, c.face < 0);
        g.restore();
        return;
      }
    }
    if (dash && dash.c === c) {
      const u = (t - dash.t) / 0.62;
      if (u >= 1 || u < 0) dash = null;
      else {
        const z = u < 0.22 ? u / 0.22 : u > 0.72 ? 1 - (u - 0.72) / 0.28 : 1,
          x = c.x + (dash.x - 26 - c.x) * z,
          y = c.y + (dash.y + 6 - c.y) * z,
          s = sc(y),
          h = (c.form > 3 ? 126 : 114) * s * grow,
          im = formPic(c.id, c.form > 3 ? c.path : c.form);
        FX.floor(g, c, sc(c.y), t, cs(c)[0]);
        for (let i = 3; i--;) {
          const q = Math.max(0, z - i * 0.16);
          silhouette(g, im, 1, 3, c.x + (dash.x - 26 - c.x) * q, c.y + (dash.y + 6 - c.y) * q, h, cs(c)[0], 0.16);
        }
        sprite(g, im, 1, clamp(u * 7.5, 0, 5.99), x, y, h, dash.x < c.x);
        return;
      }
    }
    const f4 = c.form > 3,
      im = formPic(c.id, f4 ? c.path : c.form),
      s = sc(c.y),
      h = (f4 ? 126 : 114) * s * grow,
      col = cs(c),
      f = c.form;
    let row = 0,
      fr = (t * 7 + c.spot * 1.7) % 6;
    if (c.mute > 0) {
      row = 3;
      fr = (t * 7) % 6;
    } else if (c.act > 0) {
      row = 1;
      fr = clamp(((0.5 - c.act) / 0.5) * 6, 0, 5.99);
    } else if (c.show > 0 || (S && S.seal > 0)) {
      row = 2;
      fr = 1 + ((t * 8) % 5);
    }
    if (S) FX.gearBack(g, c, s, t);
    if (f4) FX.aura(g, c, s, t);
    else FX.floor(g, c, s, t, col[0]);
    if (S && S.encore > 0) {
      g.save();
      g.globalCompositeOperation = 'screen';
      const G = g.createLinearGradient(0, c.y - 210, 0, c.y);
      G.addColorStop(0, 'rgba(255,215,90,0)');
      G.addColorStop(1, 'rgba(255,225,130,.42)');
      g.fillStyle = G;
      g.beginPath();
      g.moveTo(c.x - 8, c.y - 210);
      g.lineTo(c.x + 8, c.y - 210);
      g.lineTo(c.x + 27 * s, c.y);
      g.lineTo(c.x - 27 * s, c.y);
      g.fill();
      g.restore();
    }
    if (f4 && pic(`${c.id}-${c.path}`).bad) sprite(g, pic(`kit-${c.path}`), 0, (t * 7) % 6, c.x, c.y, h * 1.05, false);
    if (!im.ok) silhouetteWait(c, h);
    else if (c.mute > 0) {
      sprite(g, im, row, fr, c.x, c.y, h, c.face < 0);
      g.save();
      g.globalAlpha = 0.3;
      silhouette(g, im, row, fr, c.x, c.y, h, '#ff4fa0', 1, c.face < 0);
      g.restore();
    } else posed(c, im, row, fr, h, col[0]);
    if (S) FX.gearFront(g, c, s, t);
    if (c.star > 0) {
      const y = c.y - (f4 ? 122 : 104) * s + sin(t * 5) * 2;
      FX.starAt(g, c.x, y, 12, t * 2, '#160722');
      FX.starAt(g, c.x, y, 9, t * 2, '#ffd75a');
    }
    if (c.mute > 0) {
      g.save();
      const y = c.y - (f4 ? 124 : 108) * s - 4 + sin(t * 8) * 3;
      g.fillStyle = '#ff4fa0';
      g.strokeStyle = '#160722';
      g.lineWidth = 3;
      g.beginPath();
      g.roundRect(c.x - 22, y - 11, 44, 19, 9);
      g.stroke();
      g.fill();
      g.fillStyle = '#fff';
      g.font = '800 12px Outfit,system-ui,sans-serif';
      g.textAlign = 'center';
      g.fillText('Tap!', c.x, y + 3);
      g.restore();
    }
  }
  const silhouetteWait = (c, h) => {
    g.save();
    g.globalAlpha = 0.4;
    g.fillStyle = cs(c)[0];
    g.beginPath();
    g.ellipse(c.x, c.y - h * 0.3, h * 0.12, h * 0.24, 0, 0, TAU);
    g.fill();
    g.restore();
  };
  function demon(e, t) {
    const im = demonPic(e.kind === 'brolly' && !(e.guard > 0) ? 'brolly2' : e.kind),
      s = sc(e.y),
      h = 92 * s * e.size,
      slow = S.slow > 0;
    const sp =
      {
        shade: 8,
        red: 9,
        gold: 8,
        ember: 9,
        frost: 7,
        imp: 14,
        brute: 7,
        lantern: 7,
        kite: 6,
        sneak: 9,
        bell: 6,
        brolly: 8,
        mole: 9,
        hyper: 9,
        scalper: 12,
        doll: 7,
        bus: 8
      }[e.kind] || 7;
    let row = 0,
      fr = e.stun > 0 || e.ice > 0 || e.nap > 0 ? 0 : ((t - e.born) * sp * (slow ? 0.45 : 1) * (im.room?.walk ? 0.8 : 1)) % (im.room?.walk || 6);
    if (e.under > 0) {
      row = 1;
      fr = (t * 8) % 6;
    } else if (e.stun > 0 || e.ice > 0 || e.nap > 0 || e.fly2) row = 2;
    else if (e.cast > 0 || e.block > 0) row = 1;
    if (e.dance > 0) {
      row = Math.floor(t * 5 + e.id) % 2 ? 0 : 1;
      if (e.kind === 'mole') row = 0;
      fr = (t * 10) % 6;
    }
    if (e.pop > 0) e.pop -= 0.016;
    const hop = e.fly
      ? 34 * s + sin(t * 3 + e.id) * 5
      : e.fly2 && !e.fly2.slow
        ? sin(Math.min(1, e.fly2.t) * Math.PI) * 54 * s
        : e.up > 0
          ? sin(Math.min(1, e.up / 1.1) * Math.PI) * 40 * s
          : e.dance > 0
            ? Math.abs(sin(t * 9 + e.id)) * 11 * s
            : e.pop > 0
              ? sin((e.pop / 0.18) * Math.PI) * 16 * s
              : 0;
    const rise = clamp((t - e.born) / 0.5);
    g.save();
    g.fillStyle = 'rgba(4,2,16,.42)';
    g.beginPath();
    g.ellipse(e.x, e.y, 15 * s * e.size, 5.5 * s * e.size, 0, 0, TAU);
    g.fill();
    g.restore();
    if (e.boss) {
      g.save();
      g.globalCompositeOperation = 'screen';
      FX.blob(g, '#a24dff', e.x, e.y - 40 * s, 78 * s, 0.5 + 0.15 * sin(t * 4));
      g.restore();
    }
    if (e.kind === 'lantern') {
      g.save();
      g.globalCompositeOperation = 'screen';
      FX.blob(g, '#ff8a5a', e.x, e.y - 26 * s, 34 * s, 0.5);
      g.restore();
    }
    const fl = e.dance > 0 ? Math.floor(t * 2.5 + e.id) % 2 === 0 : e.dizzy > 0 ? e.face > 0 : e.face < 0,
      hid = e.hide && !(e.seen > 0) ? 0.3 : 1;
    g.save();
    if (!FX.calm) {
      const q = T - (e.hitT ?? -9),
        big = e.boss ? 0.3 : B.kinds[e.kind].big ? 0.5 : 1,
        w = q < 0.32 ? Math.exp(-q * 11) * cos(q * 26) * big : 0,
        go = row === 0 && !e.fly && !(e.stun > 0 || e.ice > 0 || e.nap > 0) ? 1 : 0,
        a = (((t - e.born) * sp * Math.PI) / 3) * (slow ? 0.45 : 1),
        Y = e.y + 2 - hop;
      g.translate(e.x + (e.hitD || 0) * 5 * Math.abs(w), Y - go * Math.abs(sin(a)) * 2.2 * s);
      g.rotate(go * sin(a) * 0.055 + (e.hitD || 0) * 0.1 * w);
      g.scale(1 + 0.2 * w, 1 - 0.2 * w);
      g.translate(-e.x, -Y);
    }
    sprite(g, im, row, fr, e.x, e.y + 2 - hop, h * (0.4 + 0.6 * rise), fl, rise * hid);
    const tc = FX.tint(e);
    if (tc && im.ok) silhouette(g, im, row, fr, e.x, e.y + 2 - hop, h, tc[0], tc[1] * rise, fl);
    if (e.ally) {
      g.save();
      g.globalAlpha = 0.38;
      silhouette(g, im, row, fr, e.x, e.y + 2 - hop, h, '#ff5fae', 1, fl);
      g.restore();
    }
    if (e.flash > 0 && im.ok) {
      g.save();
      g.globalCompositeOperation = 'screen';
      sprite(g, im, row, fr, e.x, e.y + 2 - hop, h, fl, 0.75);
      g.restore();
    }
    g.restore();
    g.save();
    g.translate(0, -hop * 0.9);
    FX.wear(g, e, s, h, t);
    FX.wear2(g, e, s, h, t);
    g.restore();
    if (slow) {
      g.save();
      g.globalCompositeOperation = 'screen';
      FX.blob(g, '#7fe9ff', e.x, e.y - 8, 20 * s * e.size, 0.4);
      g.restore();
    }
    if (e.shield > 0) {
      const y = e.y - 46 * s,
        R = 62 * s;
      g.save();
      g.translate(e.x, y);
      g.globalCompositeOperation = 'screen';
      FX.blob(g, '#a98aff', 0, 0, R * 1.25, 0.55);
      g.strokeStyle = '#e9deff';
      g.lineWidth = 2.4;
      g.globalAlpha = 0.9;
      g.beginPath();
      for (let i = 0; i <= 8; i++) g.lineTo(cos((i * TAU) / 8 + t * 0.4) * R, sin((i * TAU) / 8 + t * 0.4) * R);
      g.stroke();
      g.globalAlpha = 0.35;
      for (let i = 0; i < 8; i++) {
        g.beginPath();
        g.moveTo(cos((i * TAU) / 8 + t * 0.4) * R, sin((i * TAU) / 8 + t * 0.4) * R);
        g.lineTo(cos(((i + 3) * TAU) / 8 + t * 0.4) * R, sin(((i + 3) * TAU) / 8 + t * 0.4) * R);
        g.stroke();
      }
      g.restore();
    }
    if (!e.boss && !(e.z < 1) && e.hp < e.max && !(e.under > 0) && !e.ally) {
      const w = 24 * s * Math.min(1.6, e.size),
        y = e.y - h * 0.72 - 3 - (e.fly ? hop : 0);
      g.fillStyle = '#160722';
      g.fillRect(e.x - w / 2 - 1.5, y - 1.5, w + 3, 6);
      g.fillStyle = e.hp / e.max > 0.5 ? '#7dff9a' : e.hp / e.max > 0.25 ? '#ffd75a' : '#ff5a7d';
      g.fillRect(e.x - w / 2, y, w * clamp(e.hp / e.max), 3);
    }
    if (e.accT && T > e.accT) numb(e);
  }
  function rift(t) {
    let big = (S && S.seal > 0 ? 0.45 : 1) + (bossIn > 0 ? 0.5 : 0) + (S && S.queue.length ? 0.12 : 0);
    big *= 0.62;
    for (const q of Sim.MAP.rifts) tear(t, q, big);
  }
  function tear(t, [x, y0], big) {
    const y = y0 - 10;
    g.save();
    g.globalCompositeOperation = 'screen';
    FX.blob(g, '#8a2be2', x, y, 74 * big, 0.75);
    FX.blob(g, '#ff4fd0', x, y, 46 * big, 0.7);
    if (stageArt.ok) {
      norm: {
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 1;
      }
      g.save();
      g.translate(x, y);
      g.rotate(sin(t * 1.3) * 0.05);
      g.scale(1 + sin(t * 5) * 0.05, 1 + sin(t * 3.4) * 0.04);
      piece(g, 7, 0, 0, 104 * big, 118 * big);
      g.globalCompositeOperation = 'screen';
      g.globalAlpha = 0.35 + 0.35 * sin(t * 9) ** 2;
      piece(g, 7, 0, 0, 110 * big, 124 * big);
      g.restore();
      g.restore();
      return;
    }
    const pts = [],
      n = 9;
    for (let i = 0; i <= n; i++) pts.push([(i % 2 ? 1 : -1) * (4 + 5 * sin(i * 2.1)) + sin(t * 7 + i) * 1.4, -40 + (i * 80) / n]);
    g.translate(x, y);
    g.scale(big, big);
    g.globalAlpha = 1;
    const half = (s, w) => {
      const p = new Path2D();
      pts.forEach(([a, b], i) => {
        const z = w * sin((i / n) * Math.PI);
        i ? p.lineTo(a - z, b) : p.moveTo(a, b);
      });
      [...pts].reverse().forEach(([a, b], i) => p.lineTo(a + w * sin(((n - i) / n) * Math.PI), b));
      p.closePath();
      return p;
    };
    g.fillStyle = 'rgba(190,80,255,.55)';
    g.fill(half(1, 19 + sin(t * 5) * 2));
    g.fillStyle = '#ff8af0';
    g.fill(half(1, 11));
    g.fillStyle = '#fff';
    g.fill(half(1, 5 + sin(t * 9)));
    g.restore();
    for (let i = 0; i < 7; i++) {
      const a = (i * TAU) / 7 + t * 0.5,
        r = (34 + (i % 3) * 9) * big;
      g.save();
      g.translate(x + cos(a) * r, y + sin(a) * r * 1.1);
      g.rotate(a * 2 + t);
      g.fillStyle = i % 2 ? '#d9c8ff' : '#ff9df0';
      g.globalAlpha = 0.9;
      g.beginPath();
      g.moveTo(-3, 0);
      g.lineTo(0, -8);
      g.lineTo(4, -1);
      g.lineTo(1, 6);
      g.fill();
      g.restore();
    }
  }
  function theStage(t) {
    const all = 10,
      n = Math.ceil(((S ? S.voices : B.voices) / B.voices) * all),
      [x, y] = Sim.MAP.goal;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / all) * TAU - TAU / 4 + sin(t * 0.3) * 0.12,
        X = x + cos(a) * 24,
        Y = y + sin(a) * 19 + sin(t * 2.2 + i * 1.7) * 1.8;
      g.save();
      g.globalCompositeOperation = 'screen';
      FX.blob(g, '#ffb84a', X, Y, 10, 0.75);
      FX.blob(g, '#fff6dc', X, Y, 4.4, 1);
      g.restore();
    }
  }
  function crowd(t) {
    g.save();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    FEEL.crowd(g, {W, H, t, b: bn, home: !S, fans: S ? S.fans : 0, seal: S ? S.seal > 0 : 0});
    g.restore();
  }
  const drops = Array.from({length: 46}, () => [Math.random(), Math.random(), 0.6 + Math.random() * 0.6]);
  function weather(t) {
    if (!C.stages[stage].rain || FX.calm) return;
    g.save();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.strokeStyle = 'rgba(190,215,255,.28)';
    g.lineWidth = 1;
    g.beginPath();
    for (const [a, b, v] of drops) {
      const y = ((b + t * v * 1.5) % 1) * (H + 40) - 20,
        x = ((a * (W + 60) - y * 0.12 + 60) % (W + 60)) - 20;
      g.moveTo(x, y);
      g.lineTo(x - 2.4, y + 15 * v);
    }
    g.stroke();
    g.restore();
    g.save();
    g.strokeStyle = 'rgba(190,215,255,.5)';
    g.lineWidth = 0.9;
    for (let i = 0; i < 9; i++) {
      const u = (t * 0.8 + i * 0.37) % 1,
        n = Math.floor(t * 0.8 + i * 0.37),
        x = (n * 97 + i * 131) % 720,
        y = 30 + ((n * 61 + i * 89) % 350);
      g.globalAlpha = 1 - u;
      g.beginPath();
      g.ellipse(x, y, u * 11, u * 4.4, 0, 0, TAU);
      g.stroke();
    }
    g.restore();
  }
  function render(t, dt) {
    if (!bg) return;
    beat();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    const z = FX.takeShake(dt),
      jx = z ? (Math.random() - 0.5) * z : 0,
      jy = z ? (Math.random() - 0.5) * z : 0;
    if (glide) {
      const a = Math.min(1, dt * 7);
      ox += (glide[0] - ox) * a;
      oy += (glide[1] - oy) * a;
      if (Math.abs(glide[0] - ox) + Math.abs(glide[1] - oy) < 0.5) glide = null;
    }
    g.fillStyle = C.stages[stage].ground;
    g.fillRect(0, 0, cv.width, cv.height);
    const mw = 720 * k * dpr,
      mh = 405 * k * dpr,
      mx = ox * dpr + jx,
      my = oy * dpr + jy;
    g.drawImage(bg, mx, my, mw, mh);
    if (bgFade > 0 && bgOld) {
      g.globalAlpha = bgFade;
      g.drawImage(bgOld, mx, my, mw, mh);
      g.globalAlpha = 1;
      bgFade -= dt * 1.2;
    }
    if (!FX.calm) {
      g.save();
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const x = W * (0.08 + i * 0.28),
          a = sin(t * 0.5 + i * 1.9) * 0.3 + (1.5 - i) * 0.14,
          L = H * 1.1,
          c = C.stages[stage].glow[i % 2];
        g.save();
        g.translate(x, -14);
        g.rotate(-a);
        const G = g.createLinearGradient(0, 0, 0, L);
        G.addColorStop(0, FX.hexA(c, 0.08 + 0.07 * bt + 0.16 * Math.min(1, cheer)));
        G.addColorStop(1, FX.hexA(c, 0));
        g.fillStyle = G;
        g.beginPath();
        g.moveTo(-5, 0);
        g.lineTo(5, 0);
        g.lineTo(L * 0.16, L);
        g.lineTo(-L * 0.16, L);
        g.fill();
        g.restore();
      }
      g.restore();
    }
    g.setTransform(dpr * k, 0, 0, dpr * k, dpr * (ox + jx), dpr * (oy + jy));
    rift(t);
    if (S && S.seal > 0) FEEL.stitches(g, t, Math.min(1, S.seal * 2));
    g.save();
    g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 15; i++) {
      const d = ((i / 15 + t * 0.035) % 1) * Sim.LEN,
        [x, y] = Sim.at(d, i);
      FX.blob(g, C.stages[stage].glow[0], x, y, 5 * sc(y), 0.5);
    }
    g.restore();
    const crew = S ? S.crew : home;
    if (sel) {
      const R = Math.min(460, S ? S.rangeOf(sel) : Sim.attack(sel).range),
        c = cs(sel)[0];
      g.save();
      g.fillStyle = FX.hexA(c, 0.1);
      g.strokeStyle = c;
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(sel.x, sel.y, R, R / Sim.FLAT, 0, 0, TAU);
      g.fill();
      g.stroke();
      const s = sc(sel.y);
      g.strokeStyle = '#fff';
      g.lineWidth = 3.4;
      g.globalAlpha = 0.7 + 0.3 * sin(t * 7);
      g.beginPath();
      g.ellipse(sel.x, sel.y, 34 * s, 16 * s, 0, 0, TAU);
      g.stroke();
      g.restore();
    }
    if (moving)
      for (const [x, y] of Sim.SPOTS) {
        const s = sc(y),
          me = x === moving.x && y === moving.y;
        g.save();
        g.strokeStyle = me ? '#fff' : '#ffd75a';
        g.fillStyle = me ? 'rgba(255,255,255,.15)' : 'rgba(255,215,90,.28)';
        g.lineWidth = 3.4;
        g.globalAlpha = 0.65 + 0.35 * sin(t * 6);
        g.beginPath();
        g.ellipse(x, y, 30 * s, 15 * s, 0, 0, TAU);
        g.fill();
        g.stroke();
        g.restore();
        if (!me && !crew.some(c => c.x === x && c.y === y)) upArrow(x, y - 15 - Math.abs(sin(t * 4)) * 4, true);
      }
    FX.draw(g, 0);
    if (S)
      for (const p of S.pools) {
        g.save();
        (p.thorn ? FX.thicket : FX.pool)(g, p, cs(p.c), sc(p.y), t);
        g.restore();
      }
    if (S) for (const r of S.ropes) FX.rope(g, r, t);
    if (S) FEEL.honmoon(g, {t, fans: S.fans, seal: S.seal});
    theStage(t);
    const L = crew.map(c => [c.y, 0, c]);
    if (S) for (const e of S.foes) L.push([e.y, 1, e]);
    L.push([Sim.MAP.at[1], 2, 0]);
    L.sort((a, b) => a[0] - b[0]);
    for (const [, q, o] of L) q === 2 ? STAGE.prop(g, !!S && S.prop <= 0, t, S ? S.prop / S.propCd : 0) : q ? demon(o, S.t) : fighter(o, t);
    if (S) {
      for (const v of S.vines) {
        g.save();
        FX.vines(g, v, t);
        g.restore();
      }
      for (const c of S.crew)
        if (c.orbT > 0) for (const o of c.wide ? S.crew : [c]) FX.orbit(g, {x: o.x, y: o.y, orb: c.orb, n: c.orbN, r: c.orbR}, cs(c), sc(o.y), t);
    }
    if (S)
      for (const q of S.shots) {
        const f = q.kind === 'windup' ? null : FX.shots[q.kind];
        if (f) {
          g.save();
          const z = launch(q);
          if (z > 0) {
            const s = sc(q.c.y),
              e = z * z,
              d = q.c.face < 0 ? -1 : 1;
            g.translate(q.x + d * 16 * s * e, q.y - 14 * s * e);
            g.scale(1 - 0.55 * e, 1 - 0.55 * e);
            g.translate(-q.x, -q.y);
          }
          f(g, q, cs(q.c), sc(q.y), t);
          g.restore();
        }
      }
    if (S && S.seal > 0) FEEL.honmoon(g, {t, fans: 0, seal: S.seal, front: 1});
    FX.draw(g, 1);
    weather(t);
    crowd(t);
    glow();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    warn(t);
    if (S && S.slow > 0) edgeGlow('#7fe9ff', Math.min(1, S.slow) * 0.5);
    if (S && S.encore > 0) edgeGlow('#ffd75a', Math.min(1, S.encore) * 0.55);
    if (S && S.seal > 0) edgeGlow('#ff9ae0', Math.min(1, S.seal) * 0.4);
    if (red > 0) {
      edgeGlow('#ff2f5a', red * 1.5);
      red -= dt;
    }
    if (cutin && !FEEL.cutin($('newscv'), cutin, dt)) cutin = null;
  }
  // the bright parts of the picture bleed light: a small copy, darkened down to its highlights, laid over the top
  const g1 = document.createElement('canvas'),
    g2 = document.createElement('canvas'),
    q1 = g1.getContext('2d'),
    q2 = g2.getContext('2d');
  function glow() {
    if (cap < 2 || FX.calm) return;
    const w = Math.ceil(cv.width / 5),
      h = Math.ceil(cv.height / 5);
    if (g1.width !== w || g1.height !== h) {
      g1.width = w;
      g1.height = h;
      g2.width = Math.ceil(w / 4);
      g2.height = Math.ceil(h / 4);
    }
    q1.globalCompositeOperation = 'copy';
    q1.drawImage(cv, 0, 0, w, h);
    q1.globalCompositeOperation = 'multiply';
    q1.drawImage(g1, 0, 0);
    q1.drawImage(g1, 0, 0);
    q1.drawImage(g1, 0, 0);
    q1.drawImage(g1, 0, 0);
    q2.globalCompositeOperation = 'copy';
    q2.imageSmoothingQuality = 'high';
    q2.drawImage(g1, 0, 0, g2.width, g2.height);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'screen';
    g.imageSmoothingQuality = 'high';
    g.globalAlpha = 0.03;
    g.drawImage(g1, 0, 0, cv.width, cv.height);
    g.globalAlpha = 0.07;
    g.drawImage(g2, 0, 0, cv.width, cv.height);
    g.restore();
  }
  function edgeGlow(c, a) {
    const G = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.32, W / 2, H / 2, Math.max(W, H) * 0.68);
    G.addColorStop(0, FX.hexA(c, 0));
    G.addColorStop(1, FX.hexA(c, a));
    g.fillStyle = G;
    g.fillRect(0, 0, W, H);
  }

  /* ---- top bar and dock ---- */
  const I = {
    note: '<path d="M9 18V5l11-2v12"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="17.5" cy="15" r="2.6"/>',
    spark: '<path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z"/>',
    echo: '<circle cx="12" cy="12" r="3.2"/><path d="M6.5 6.5a8 8 0 0 0 0 11M17.5 6.5a8 8 0 0 1 0 11"/>',
    gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.3"/><circle cx="8" cy="17" r="2.3"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    wave: '<path d="M3 15c3-7 6-7 9 0s6 7 9 0M7 4v4M12 3v4M17 4v4"/>',
    encore: '<path d="M4 12a8 8 0 1 1 3 6.2M4 19v-4.6h4.6"/><path d="M10.5 9l4.5 3-4.5 3z"/>',
    chorus: '<path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/><circle cx="12" cy="12" r="3"/>',
    pause: '<path d="M8 5v14M16 5v14"/>'
  };
  Object.assign(I, {
    wind: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>',
    swirl: '<path d="M12 12a2 2 0 1 1 2 2 4.500 4.500 0 0 1-6.500-4A6.500 6.500 0 0 1 14 3.500 8 8 0 0 1 21 12a9 9 0 0 1-9 9"/>',
    flame: '<path d="M12 2.500c1 4.500 6 6.500 6 12a6 6 0 0 1-12 0c0-2.500 1.200-4 2.600-5.200.2 2 1 3 2.200 3.200C12.500 9 9.800 6 12 2.500z"/>',
    rose: '<circle cx="12" cy="8" r="4.500"/><path d="M12 5.800a2.200 2.200 0 1 1-2 3M12 12.500V22M12 18c-4 0-5-2.500-5-4 3 0 5 1.500 5 4zM12 16c3.500 0 4.600-2 4.600-3.600"/>',
    horn: '<path d="M4 4c0 5 2 7.500 5 8.500M20 4c0 5-2 7.500-5 8.500M9 12c-2.500 5 .5 8.500 3 8.500s5.500-3.500 3-8.500c-1.500-1.500-4.500-1.500-6 0z"/>',
    flake: '<path d="M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500"/>',
    target: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1.500V6M12 18v4.500M1.500 12H6M18 12h4.500"/>',
    shield: '<path d="M12 2.500l8 3v6c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10v-6z"/>',
    bolt: '<path d="M13 2L4.500 13.500H11L9.500 22 19 10h-6.500z"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M15 9c-.8-1-2-1.300-3-1.300-1.700 0-3 .8-3 2.100 0 3 6 1.500 6 4.300 0 1.300-1.300 2.200-3 2.200-1.300 0-2.400-.5-3.200-1.500M12 5.500v13"/>',
    blade: '<path d="M4 20L18.500 5.500 21 3l-1 4.500L6.500 21zM4.500 14.500l5 5"/>',
    hoop: '<ellipse cx="12" cy="12" rx="9.500" ry="6"/><ellipse cx="12" cy="12" rx="5" ry="2.600"/>',
    drum: '<ellipse cx="12" cy="8" rx="8" ry="3.500"/><path d="M4 8v8c0 2 3.500 3.500 8 3.500s8-1.500 8-3.500V8M7 2l4 5M17 2l-4 5"/>',
    mic: '<rect x="9" y="2.500" width="6" height="11" rx="3"/><path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V22"/>',
    fist: '<path d="M6 11V7.500a1.700 1.700 0 0 1 3.400 0V6a1.700 1.700 0 0 1 3.400 0v1a1.700 1.700 0 0 1 3.400 0v1.500a1.700 1.700 0 0 1 3.300.5V14c0 4-2.500 7-7 7s-6.500-2.500-6.500-6v-2.500a2 2 0 0 1 4 0V14"/>',
    gift: '<path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C8 8 6.500 6.500 7 4.800S11 4 12 8c1-4 4.500-4.800 5-3.200S16 8 12 8z"/>',
    move: '<path d="M12 3v18M3 12h18M12 3L9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
    up2: '<path d="M12 20V5M5.500 11.500L12 5l6.500 6.500"/>',
    book: '<path d="M4 4.500C7 3.500 10 4 12 6c2-2 5-2.500 8-1.500V19c-3-1-6-.5-8 1.500-2-2-5-2.500-8-1.500zM12 6v14.500"/>'
  });
  const LOOK = {
    blade: ['blade', 'wind', 'blade'],
    ring: ['hoop', 'swirl', 'hoop'],
    drum: ['drum', 'note', 'drum'],
    flame: ['flame', 'flame', 'flame'],
    thorn: ['rose', 'rose', 'shield'],
    charge: ['horn', 'up2', 'horn'],
    frost: ['flake', 'flake', 'note'],
    words: ['mic', 'target', 'mic'],
    slam: ['fist', 'shield', 'fist'],
    bolt: ['bolt', 'bolt', 'bolt'],
    burst: ['spark', 'coin', 'gift'],
    pounce: ['horn', 'swirl', 'spark']
  };
  const TREE = id => C.trees[WHO[id].attack],
    bigName = c => (c.f?.move ? TREE(c.id).ups[0][1][0] : PA[c.path]?.super || '');
  // painted icons: art/icons.webp, 10 across and 6 down, in this order
  const KINDS = ['blade', 'ring', 'drum', 'flame', 'thorn', 'charge', 'frost', 'words', 'slam', 'bolt', 'burst'],
    PI = {pounce0: 60, pounce1: 61, pounce2: 62};
  KINDS.forEach((k, i) => [0, 1, 2].forEach(b => (PI[k + b] = i * 3 + b)));
  [
    'm-wave',
    'm-encore',
    'm-chorus',
    'b-power',
    'b-tempo',
    'b-reach',
    'b-open',
    'b-fans',
    'b-sales',
    'b-encore',
    'b-last',
    'p-opening',
    'p-duet',
    'p-solo',
    'p-headliner',
    'p-sound',
    'p-quick',
    'p-ovation',
    'p-lastencore',
    'p-draw',
    'p-reroll',
    'p-savings',
    'p-scout',
    'disc',
    'echo',
    'spark',
    'note'
  ].forEach((k, i) => (PI[k] = 33 + i));
  const pi = n => `<i class="pi" style="background-position:${((PI[n] % 10) / 9) * 100}% ${(((PI[n] / 10) | 0) / 6) * 100}%" aria-hidden="true"></i>`;
  const ic = n => (PI[n] !== undefined ? pi(n) : `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n] || I.spark}</svg>`),
    stars = f =>
      `<i class="stars">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= f ? 'on' : ''}" aria-hidden="true">${I.spark}</svg>`).join('')}</i>`;
  function hud() {
    $('cash').innerHTML = S ? ic('spark') + `<b>${fmt(S.hype)}</b>` : ic('echo') + `<b>${fmt(save.echo)}</b><small>echoes</small>`;
    if (S) {
      const w = Math.max(1, S.wave),
        n = (w - 1) % 10;
      $('where').innerHTML =
        `<b>Wave ${w}</b><i class="track" aria-label="Boss in ${9 - n} waves">${Array.from({length: 10}, (_, i) => `<u class="${i < n ? 'on' : i === n ? 'now' : ''}${i === 9 ? ' boss' : ''}"></u>`).join('')}</i>`;
      const v = $('voices');
      v.innerHTML = ic('note') + `<b>${S.voices}</b>`;
      v.setAttribute('aria-label', `${S.voices} ${C.voiceWord} left`);
      v.classList.toggle('low', S.voices <= 9);
    } else {
      $('where').innerHTML =
        `<b class="logo">${esc(C.title)}</b><small>${save.best ? 'Best wave ' + save.best : 'First show'} · ${esc(C.stages[stage]?.name || '')}</small>`;
      $('next').innerHTML = `<p>${esc(C.tagline)}</p>`;
    }
  }
  function drawDock() {
    drawMoves();
    const n = Object.keys(save.forms).length;
    $('roster').innerHTML = `${ic('crew')}Crew`;
    $('ups').innerHTML = `${ic('up')}Upgrades`;
    $('ups').classList.toggle('new', news());
    const slots = [...save.crew];
    while (slots.length < Sim.CREW) slots.push('');
    $('crew').innerHTML = slots
      .map(id => {
        if (!id)
          return `<div class="col none"><button class="big" disabled aria-hidden="true"></button><button class="card" data-empty="1" aria-label="Add a fighter"><i class="lk">${ic('plus')}</i><canvas></canvas></button><b class="nm">${n > save.crew.length ? 'Add' : 'Empty'}</b></div>`;
        const w = WHO[id];
        return `<div class="col" data-id="${id}" style="--c:${tint(id)}"><button class="big" data-big="${id}"><i>${pi(w.attack + 0)}</i><em></em></button><button class="card" data-open="${id}" aria-label="${esc(w.name)}: open upgrades"><canvas></canvas>${save.on[id] ? `<i class="pt">${ic(save.on[id])}</i>` : ''}<span class="lv"></span></button><button class="lvl" data-lvl="${id}"></button><b class="nm">${esc(nick(w))}</b></div>`;
      })
      .join('');
    for (const e of $('crew').children) if (e.dataset.id) face(e.querySelector('canvas'), e.dataset.id, look(e.dataset.id));
    drawCards();
    const p = $('from'),
      opts = C.stages.map((_, i) => i * 10).filter(w => save.boss * 10 >= w);
    p.hidden = opts.length < 2;
    p.innerHTML =
      `<span>Start at wave</span>` +
      opts.map(w => `<button data-w="${w}" aria-pressed="${save.from === w}" aria-label="Start from wave ${w + 1}">${w + 1}</button>`).join('');
  }
  const put = (e, h) => {
    if (e.dataset.h !== h) {
      e.dataset.h = h;
      e.innerHTML = h;
    }
  };
  function drawCards() {
    for (const e of $('crew').children) {
      const id = e.dataset.id;
      if (!id) continue;
      const lv = e.querySelector('.lvl'),
        big = e.querySelector('.big'),
        tag = e.querySelector('.lv');
      if (S) {
        const c = S.crew.find(c => c.id === id);
        if (!c) continue;
        const p = S.lvlCost(c);
        put(lv, ic('up2') + fmt(p));
        lv.classList.toggle('can', S.hype >= p);
        lv.setAttribute('aria-label', `Level up ${WHO[id].name} for ${p} hype`);
        put(tag, 'Lv ' + c.lvl);
        e.classList.toggle('sel', sel === c);
        e.classList.toggle(
          'up',
          [0, 1, 2].some(q => {
            const z = S.stepCost(c, q);
            return z && S.hype >= z;
          })
        );
        const has = S.canBig(c),
          on = has && c.big <= 0;
        big.classList.toggle('has', has);
        big.classList.toggle('ready', on);
        big.style.setProperty('--u', has ? clamp(c.big / S.bigCd(c)) * 100 + '%' : '0%');
        const em = big.querySelector('em'),
          t = has && c.big > 0 ? String(Math.ceil(c.big)) : '';
        if (em.textContent !== t) em.textContent = t;
        big.setAttribute('aria-label', has ? `${bigName(c)}${on ? ', ready' : ', ' + t + ' seconds'}` : 'No move yet');
      } else {
        const p = B.trainCost(save.train[id] || 0);
        put(tag, '');
        e.classList.toggle('up', save.echo >= p);
      }
    }
  }
  let cashAt = 0;
  function drawMoves(force) {
    const box = $('moves');
    const key = C.moves.map(m => save.moves[m.id] || 0).join();
    if (key !== shownMoves || force === 'new' || !box.children.length) {
      shownMoves = key;
      box.innerHTML = C.moves
        .map(m => {
          const l = save.moves[m.id] || 0;
          return `<button data-m="${m.id}" style="--c:${m.color}" class="${l ? '' : 'none'}" aria-label="${esc(m.name)}"><i>${l ? pi('m-' + m.id) : ic('lock')}</i><b>${l ? esc(m.short || m.name) : 'Locked'}</b><em></em></button>`;
        })
        .join('');
    }
    if (S)
      for (const e of box.children) {
        const m = S.moves[e.dataset.m];
        if (!m) continue;
        const cd = m.cd,
          M = B.moves[e.dataset.m].cd;
        e.style.setProperty('--u', clamp(cd / M) * 100 + '%');
        e.classList.toggle('ready', cd <= 0);
        const t = cd > 0 ? Math.ceil(cd) : '';
        const em = e.querySelector('em');
        if (em.textContent !== String(t)) {
          em.textContent = t;
          e.classList.toggle('cool', cd > 0);
        }
      }
  }

  const AIM = {first: 'The leader', last: 'The last one', strong: 'The strongest', close: 'The closest'};
  function upArrow(x, y, down) {
    g.save();
    g.translate(x, y);
    if (down) g.scale(1.2, -1.2);
    g.beginPath();
    g.moveTo(0, -8);
    g.lineTo(8, 1);
    g.lineTo(3.4, 1);
    g.lineTo(3.4, 8);
    g.lineTo(-3.4, 8);
    g.lineTo(-3.4, 1);
    g.lineTo(-8, 1);
    g.closePath();
    g.lineJoin = 'round';
    g.lineWidth = 4.5;
    g.strokeStyle = '#160722';
    g.stroke();
    g.fillStyle = '#ffd75e';
    g.fill();
    g.restore();
  }
  const bump = (e, z) =>
    e?.animate?.(
      [
        {transform: `scale(${z})`, filter: 'brightness(1.8)'},
        {transform: 'scale(.985)', filter: 'brightness(1.15)', offset: 0.45},
        {transform: 'none', filter: 'none'}
      ],
      {duration: 380, easing: 'ease-out'}
    );
  function spray(e, n) {
    if (!e || FX.calm || !e.animate) return;
    const a = $('app').getBoundingClientRect(),
      M = new DOMMatrix(getComputedStyle($('app')).transform).inverse(),
      b = e.getBoundingClientRect(),
      p = M.transformPoint({x: b.left + b.width / 2, y: b.top + b.height / 2});
    for (let i = 0; i < n; i++) {
      const o = document.createElement('i');
      o.className = 'spk';
      o.textContent = '★';
      o.style.left = p.x + 'px';
      o.style.top = p.y + 'px';
      $('app').append(o);
      const g = Math.random() * TAU,
        r = 50 + Math.random() * 90;
      o.animate(
        [
          {transform: 'translate(-50%,-50%) scale(1.3)', opacity: 1},
          {
            transform: `translate(calc(-50% + ${cos(g) * r}px),calc(-50% + ${sin(g) * r * 0.8 - 24}px)) scale(.9) rotate(${g * 90}deg)`,
            opacity: 1,
            offset: 0.6
          },
          {transform: `translate(calc(-50% + ${cos(g) * r * 1.15}px),calc(-50% + ${sin(g) * r * 0.8 + 26}px)) scale(.2)`, opacity: 0}
        ],
        {duration: 520 + Math.random() * 260, easing: 'cubic-bezier(.15,.7,.4,1)'}
      ).onfinish = () => o.remove();
    }
  }
  let popAt = -9,
    handAt = -9;
  function follow(dt) {
    if (!S || S.over || save.follow === false || moving || drag || pinch || FX.calm || T - handAt < 5) return;
    let a = 0,
      x = 0,
      y = 0;
    const L = Sim.LEN;
    for (const e of S.foes) {
      if (e.dead || e.ally) continue;
      const w = e.boss ? 14 : 0.4 + 2 * (e.d / L) ** 2;
      a += w;
      x += e.x * w;
      y += e.y * w;
    }
    if (!a) {
      if (!S.queue.length) return;
      [x, y] = Sim.MAP.rift;
      a = 1;
    }
    const X = ox + (x / a) * k,
      Y = oy + (y / a) * k,
      m = (v, lo, hi) => (v < lo ? lo - v : v > hi ? hi - v : 0),
      dx = m(X, W * 0.36, W * 0.64),
      dy = m(Y, H * 0.4, H * 0.62);
    if (!dx && !dy) return;
    glide = null;
    const q = 1 - Math.exp(-dt * 1.15),
      top = 150 * dt;
    look2(ox + clamp(dx * q, -top, top), oy + clamp(dy * q, -top, top));
  }
  let far = null;
  function warn(t) {
    far = null;
    if (!S || S.over || moving) return;
    const L = Sim.LEN;
    let q = S.boss && !S.boss.dead ? S.boss : null;
    if (!q) for (const e of S.foes) if (!e.dead && !e.ally && e.d > L * 0.74 && (!q || e.d > q.d)) q = e;
    if (!q) return;
    const x = ox + q.x * k,
      y = oy + (q.y - 16) * k;
    if (x > 8 && x < W - 8 && y > 40 && y < H - 8) return;
    const X = clamp(x, 42, W - 42),
      Y = clamp(y, 86, H - 100),
      a = Math.atan2(y - Y, x - X),
      p = 1 + Math.sin(t * 9) * 0.08,
      c = q.boss ? '#ff5fa8' : '#ff8a4a';
    far = [X, Y, q];
    g.save();
    g.translate(X, Y);
    g.scale(p, p);
    g.globalAlpha = 0.95;
    g.fillStyle = '#160722';
    g.beginPath();
    g.arc(0, 0, 19, 0, TAU);
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = c;
    g.stroke();
    g.rotate(a);
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(31, 0);
    g.lineTo(20, -9);
    g.lineTo(20, 9);
    g.closePath();
    g.fill();
    g.rotate(-a);
    g.fillStyle = '#fff';
    g.font = "400 20px 'Dela Gothic One',Impact,sans-serif";
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('!', 0, 1);
    g.restore();
  }
  const iconArt = new Image();
  iconArt.src = file('art/icons.webp');
  function demos(box, S, c) {
    for (const cv of box.querySelectorAll('canvas[data-dm]')) {
      const d = Math.min(3, Math.max(2, (window.devicePixelRatio || 1) * TV.z)),
        w = Math.round(cv.clientWidth * d),
        h = Math.round(cv.clientHeight * d);
      if (!w) continue;
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      const id = c.id,
        f = formOf(c),
        kind = WHO[id].attack,
        b = +cv.dataset.dm,
        l = cv.dataset.st !== undefined ? +cv.dataset.st : Math.min(4, c.t[b]),
        u = UPS.of(kind, b, l);
      if (!u) continue;
      const dmg = c.raw ?? S.dmgOf(c),
        n1 = v => (v < 10 ? String(Math.round(v * 10) / 10) : fmt(v));
      UPS.draw(cv.getContext('2d'), w, h, T + b * 0.7, u, {
        id,
        form: f,
        raw: dmg,
        now: n1(dmg),
        after: n1(dmg * (1 + (+u.n || 0) / 100)),
        spin: FX.spins(id),
        mates: (S ? S.crew : [])
          .filter(q => q !== c)
          .slice(0, 2)
          .map(q => ({id: q.id, form: formOf(q)})),
        sprite: (g, i, F, row, col, x, y, z, flip, al = 1) => sprite(g, formPic(i, F), row, col, x, y, z * 1.32, flip, al),
        star: (g, x, y, z, al) => {
          g.save();
          g.globalAlpha = al;
          FX.starAt(g, x, y, z * 0.56 + 2, T * 3, '#160722');
          FX.starAt(g, x, y, z * 0.56, T * 3, '#ffd75a');
          g.restore();
        },
        demon: (g, k, row, col, x, y, z, flip, tn, ta = 0.5) => {
          const im = demonPic(k);
          if (!im.ok) return;
          sprite(g, im, row, col % (im.room?.walk || 6), x, y, z * 1.42, flip);
          if (tn) silhouette(g, im, row, col % (im.room?.walk || 6), x, y, z * 1.42, tn, ta, flip);
        },
        shot: (g, x, y, z, r, rim) => FX.pict(g, FX.picOf(id), FX.boxOf(id, f), x, y, z * 1.25, {r, rim, c: tint(id, f)}),
        icon: (g, x, y, z) => {
          if (!iconArt.naturalWidth) return;
          const n = PI[kind + b],
            cw = iconArt.naturalWidth / 10,
            ch = iconArt.naturalHeight / 7;
          g.drawImage(iconArt, (n % 10) * cw, ((n / 10) | 0) * ch, cw, ch, x - z / 2, y - z / 2, z, z);
        }
      });
    }
  }
  // The fighter's page. It covers the whole screen and the show waits until it is closed.
  const reading = () => !!(S && (sel || moving) && mode === 'run' && !S.over);
  $('app').append($('panel'));
  $('panel').innerHTML =
    '<div class="art"></div><div class="who"></div><button class="x" data-do="unpick" aria-label="Back to the show"></button><div class="lv"></div><div class="brs"></div><nav class="mates" aria-label="Your crew"></nav>';
  let artKey = '',
    mateKey = '',
    aimOpen = false;
  function drawPanel() {
    const p = $('panel'),
      c = S && sel,
      on = !!c && !moving,
      Q = q => p.querySelector(q);
    document.body.classList.toggle('picked', on);
    document.body.classList.toggle('moving', !!moving);
    if (moving)
      put(
        $('movebar'),
        `<b>Where should ${esc(WHO[moving.id].name)} stand?</b><small>Tap a gold spot. Drag the map to see more of them. Tapping another fighter swaps them.</small><button class="go soft" data-do="nomove">Cancel</button>`
      );
    if (!on) {
      aimOpen = false;
      if (artKey) {
        artKey = '';
        Q('.art').innerHTML = '';
      }
      return;
    }
    const w = WHO[c.id],
      t = TREE(c.id),
      f = formOf(c),
      pc = S.lvlCost(c),
      max = c.lvl >= B.maxLvl,
      col = tint(c.id, f),
      n1 = v => (v < 10 ? String(Math.round(v * 10) / 10) : fmt(v));
    if (artKey !== c.id + f) {
      artKey = c.id + f;
      Q('.x').innerHTML = ic('x');
      Q('.art').innerHTML = hd(c.id, f, 'full');
      p.style.setProperty('--c', col);
      p.scrollTop = 0;
    }
    put(
      Q('.who'),
      `<h2>${esc(formName(w, f))}</h2><p>${S.lead === c ? '<em>Lead singer</em>' : ''}${esc(f && isPath(f) ? formDoes(w, f) + '.' : w.does)}</p><dl><div><dt>Damage</dt><dd>${n1(S.dmgOf(c))}</dd></div><div><dt>Attacks</dt><dd>${c.A.cd > 0 ? n1(1 / c.A.cd) + ' a sec' : 'Nonstop'}</dd></div><div><dt>Reach</dt><dd>${Math.round(S.rangeOf(c))}</dd></div></dl><div class="tools"><button data-up="aim">${ic('target')}<span><small>Aims at</small>${AIM[c.aim]}</span></button><button data-do="move">${ic('move')}<span>Move</span></button></div>`
    );
    put(
      Q('.lv'),
      `<span class="bag">${ic('spark')}<b>${fmt(S.hype)}</b><small>hype</small></span><button class="lvup${!max && S.hype >= pc ? ' can' : ''}" data-lvl="${c.id}">${ic('up2')}<b>Level ${c.lvl}${max ? '' : ' to ' + (c.lvl + 1)}</b><small>${max ? 'Highest level' : 'Hits 19% harder'}</small><span class="cost">${max ? 'Done' : ic('spark') + fmt(pc)}</span></button>`
    );
    put(
      Q('.brs'),
      t.branches
        .map((n, i) => {
          const l = c.t[i],
            z = S.stepCost(c, i),
            y = S.why(c, i),
            u = UPS.of(w.attack, i, y === 'max' ? 4 : Math.min(4, l)),
            can = z && S.hype >= z;
          return `<button data-up="${i}" class="br${can ? ' can' : ''}${y ? ' ' + y : ''}" style="--k:${UPS.COL[u.type]}"><span class="bn"><b>${esc(n)}</b><i class="pips">${[1, 2, 3, 4, 5].map(q => `<u class="${q <= l ? 'on' : q === l + 1 && !y ? 'next' : ''}"></u>`).join('')}</i></span><span class="pic"><canvas data-dm="${i}"></canvas><em>${UPS.icon(u.type)}${UPS.NAME[u.type]}</em>${y === 'shut' ? `<i class="shade">${ic('lock')}</i>` : ''}</span><span class="tx">${y === 'shut' ? (l ? 'Closed. Only one branch can go past step 2' : 'Closed. You picked the other two') : esc(u.text)}</span><span class="cost">${y === 'max' ? 'All done' : y === 'shut' ? 'Closed' : y === 'train' ? `${ic('lock')}Needs training ${B.treeOpen[l]}` : ic('spark') + fmt(z)}</span></button>`;
        })
        .join('')
    );
    const mk = S.crew.map(q => q.id + formOf(q)).join() + c.id;
    if (mk !== mateKey) {
      mateKey = mk;
      const m = Q('.mates');
      m.innerHTML =
        S.crew
          .map(
            q =>
              `<button data-open="${q.id}" class="${q === c ? 'now' : ''}" aria-label="${esc(WHO[q.id].name)}" style="--c:${tint(q.id)}"><canvas></canvas></button>`
          )
          .join('') + '<span>The show waits for you</span>';
      [...m.querySelectorAll('canvas')].forEach((cv, i) => face(cv, S.crew[i].id, formOf(S.crew[i])));
      demonPic('shade');
      demonPic('brolly');
      demonPic('brolly2');
      demonPic('sneak');
      demonPic('hyper');
    }
    for (const [i, q] of S.crew.entries())
      Q('.mates').children[i]?.classList.toggle(
        'up',
        q !== c &&
          (S.hype >= S.lvlCost(q) ||
            [0, 1, 2].some(j => {
              const z = S.stepCost(q, j);
              return z && S.hype >= z;
            }))
      );
  }

  /* ---- the two big buttons: the Honmoon and the group attack ---- */
  let actKey = '';
  function drawActs(force) {
    const gb = $('grp'),
      en = $('encore');
    if (!S) {
      en.className = '';
      return;
    }
    const up = S.canEncore();
    if (up !== (en.className === 'on')) {
      if (up) en.className = 'on';
      else if (en.className === 'on') en.className = '';
    }
    const key = S.group + S.girls + S.boys;
    if (force || key !== actKey) {
      actKey = key;
      const G3 = C.feel.group[S.group || 'hx'],
        ids =
          S.group === 'sj'
            ? S.crew
                .filter(c => WHO[c.id].crew === G3.crew)
                .slice(0, 3)
                .map(c => c.id)
            : TRIO;
      const fs = gb.querySelector('i');
      if (fs.dataset.k !== ids.join()) {
        fs.dataset.k = ids.join();
        fs.innerHTML = ids.map(() => '<canvas></canvas>').join('');
        [...fs.children].forEach((cv, i) => face(cv, ids[i], look(ids[i])));
      }
      [...fs.children].forEach((cv, i) => (cv.className = S.crew.some(c => c.id === ids[i]) ? '' : 'away'));
      put(gb.querySelector('b'), esc(G3.crew));
    }
    const cd = S.gcd,
      on = !!S.group && cd <= 0;
    gb.className = S.group ? (on ? 'ready' : 'cool') : 'none';
    gb.style.setProperty('--u', S.group ? clamp(cd / S.groupCd) * 100 + '%' : '0%');
    const t = S.group && cd > 0 ? String(Math.ceil(cd)) : '',
      em = gb.querySelector('em');
    if (em.textContent !== t) em.textContent = t;
    gb.setAttribute(
      'aria-label',
      S.group ? `${C.feel.group[S.group].crew} attack${on ? ', ready' : ', ' + t + ' seconds'}` : `${S.girls} of 3 members are here`
    );
    if (on && !save.met._trio && S.foes.length > 2) {
      save.met._trio = 1;
      tip(C.feel.group[S.group].hint, 4.5);
    }
    document.body.classList.toggle('shielded', !!S.boss && S.boss.shield > 0);
  }
  let nextKey = '';
  function upNext() {
    if (!S || !S.plan) return;
    const p = S.plan,
      key = p.w + p.top.join();
    if (key === nextKey && $('next').querySelector('canvas')) return;
    nextKey = key;
    const boss = p.top[0] === C.boss.id;
    $('next').innerHTML =
      `<small>Next<br>wave</small>` +
      p.top
        .slice(0, boss ? 1 : 3)
        .map(
          k =>
            `<span class="${boss ? 'boss' : ''}"><canvas></canvas>${boss ? `<b>${esc(C.boss.short)} is coming</b>` : `<b>${p.n[k]}</b>`}${!boss && !save.met[k] ? '<em>New</em>' : ''}</span>`
        )
        .join('');
    [...$('next').querySelectorAll('canvas')].forEach((cv, i) => {
      demonPic(p.top[i]);
      live.add({cv, demon: p.top[i], row: 0});
    });
  }
  let soon = 0,
    saidT = 0,
    waitLine = null;
  function say(when, must, late) {
    if (!S) return;
    const q = FEEL.line(
      when,
      S.crew.filter(c => !(c.mute > 0)).map(c => c.id),
      T,
      must
    );
    if (!q) return;
    if (late) {
      waitLine = [T + late, q];
      return;
    }
    speak(q);
  }
  function speak([id, txt]) {
    const e = $('say');
    e.innerHTML = `<canvas></canvas><p>${esc(txt)}</p>`;
    e.style.setProperty('--c', WHO[id].colors[0]);
    face(e.querySelector('canvas'), id, look(id));
    e.className = 'on';
    saidT = T + 3;
  }
  function talk() {
    if (soon > 0 && S && S.t > soon) {
      soon = 0;
      say('start', 1);
    }
    if (waitLine && T > waitLine[0]) {
      const q = waitLine[1];
      waitLine = null;
      if (S) speak(q);
    }
    if (saidT && T > saidT) {
      saidT = 0;
      $('say').className = '';
    }
  }

  /* ---- sheets: fighter, results, picks, settings ---- */
  const live = new Set(); // small canvases that keep animating inside a sheet
  function liveSprite(cv, id, f, row = 0, dark) {
    formPic(id, f);
    live.add({cv, id, f, row, dark});
  }
  function drawLive(t) {
    for (const q of live) {
      if (!q.cv.isConnected) {
        live.delete(q);
        continue;
      }
      const d = 2,
        w = q.cv.clientWidth,
        h = q.cv.clientHeight;
      if (!w) continue;
      if (q.cv.width !== w * d) {
        q.cv.width = w * d;
        q.cv.height = h * d;
      }
      const z = q.cv.getContext('2d');
      z.setTransform(d, 0, 0, d, 0, 0);
      z.clearRect(0, 0, w, h);
      if (q.demon) {
        const dm = demonPic(q.demon),
          Z = q.demon === 'bus' ? h * 0.92 : h * 1.24;
        q.dark ? silhouette(z, dm, 0, 0, w / 2, h * 0.97, Z, '#3d2f86') : sprite(z, dm, 0, (t * 6) % (dm.room.walk || 6), w / 2, h * 0.97, Z);
        continue;
      }
      const im = formPic(q.id, q.f),
        H = Math.min(h * 1.02, w * 1.12),
        fr = q.row === 'mix' ? [t % 3.2 > 2.4 ? 1 : 0, t % 3.2 > 2.4 ? (((t % 3.2) - 2.4) / 0.8) * 6 : (t * 7) % 6] : [q.row, (t * 7) % 6];
      if (isPath(q.f) && !q.dark && pic(`${q.id}-${q.f}`).bad) sprite(z, pic(`kit-${q.f}`), 0, (t * 7) % 6, w / 2, h * 0.95, H * 1.05);
      q.dark ? silhouette(z, im, fr[0], fr[1], w / 2, h * 0.95, H, '#3d2f86') : sprite(z, im, fr[0], fr[1], w / 2, h * 0.95, H);
    }
  }
  function sheet(html, cls = '') {
    live.clear();
    const e = $('sheet');
    e.innerHTML = `<div class="card-in ${cls}" role="dialog" aria-modal="true">${html}</div>`;
    e.hidden = false;
    for (const c of e.querySelectorAll('canvas[data-id]'))
      liveSprite(
        c,
        c.dataset.id,
        isNaN(c.dataset.f) ? c.dataset.f : +c.dataset.f,
        c.dataset.row === 'mix' ? 'mix' : +(c.dataset.row || 0),
        c.dataset.dark === '1'
      );
    e.querySelector('button')?.focus({preventScroll: true});
    return e;
  }
  const closeSheet = () => {
    rosterOpen = false;
    keepOpen = false;
    $('sheet').hidden = true;
    $('sheet').innerHTML = '';
    live.clear();
  };
  const TIMES = ['', 'once', 'twice', '3 times', '4 times', '5 times'];
  // the next step on a fighter's long road, with what is done and what is missing
  function road(id) {
    const f = save.forms[id],
      own = save.paths[id] || [];
    if (!f || own.length > 2) return '';
    const to = f < 3 ? f + 1 : 'demon',
      n = B.evoNeed(to, save.train[id], save.boss, own.length, save.gem, finals()),
      tr = save.train[id] || 0,
      bo = Math.min(save.boss, n.boss);
    return `<div class="road${n.ok ? ' ready' : ''}"><b>${f < 3 ? `Evolution ${f + 1}` : own.length ? 'Another final form' : 'Final form'}</b>${n.ok ? `<span>${f < 3 ? 'Ready! Choose it after your next show.' : 'Ready! Pick a form under Evolutions.'}</span>` : `<div><span class="${tr >= n.train ? 'ok' : ''}">Training ${Math.min(tr, n.train)}/${n.train}<i><u style="width:${Math.min(1, tr / n.train) * 100}%"></u></i></span>${n.boss ? `<span class="${bo >= n.boss ? 'ok' : ''}">${esc(C.boss.short)}${n.gems ? '' : ' beaten'} ${bo}/${n.boss}<i><u style="width:${(bo / n.boss) * 100}%"></u></i></span>` : ''}${n.gems ? `<span class="${save.gem >= n.gems ? 'ok' : ''}">Crystals ${Math.min(save.gem, n.gems)}/${n.gems}<i><u style="width:${Math.min(1, save.gem / n.gems) * 100}%"></u></i></span>` : ''}</div>`}</div>`;
  }
  const finals = () => Object.values(save.paths).reduce((n, p) => n + p.length, 0);
  const needText = (id, to) => {
    const own = save.paths[id] || [],
      n = B.evoNeed(to, save.train[id], save.boss, isNaN(to) ? own.length : 0, save.gem, finals()),
      L = [];
    if ((save.train[id] || 0) < n.train) L.push('Training ' + n.train);
    if (save.boss < n.boss) L.push(`beat ${C.boss.short} ${TIMES[n.boss] || n.boss + ' times'}`);
    if (save.gem < n.gems) L.push(`${n.gems} soul crystals`);
    const t = L.join(', ');
    return t ? t[0].toUpperCase() + t.slice(1) : isNaN(to) ? 'ready, pick one' : 'Ready after your next show';
  };
  function fighterSheet(id, swap) {
    const w = WHO[id],
      f = save.forms[id] || 0,
      own = save.paths[id] || [],
      on = save.on[id],
      now = look(id),
      tr = save.train[id] || 0,
      p = B.trainCost(tr),
      dmg =
        Sim.attack({kind: w.attack, form: on ? 4 : f || 1, path: on}).dmg *
        B.form[on ? 4 : f || 1] *
        B.train(tr) *
        (1 + B.boosts.power[0] * (save.boost.power || 0)),
      inCrew = save.crew.includes(id);
    const fig = (k, has, name, does, cls = '') =>
      `<figure class="${k === now && f ? 'now' : ''} ${cls}" ${isPath(k) ? `style="--c:${PA[k].color}"` : ''}>${hd(id, k, has ? '' : 'dark')}<figcaption>${isPath(k) ? `<i class="tag">${esc(PA[k].name)}</i>` : stars(k)}<b>${esc(name)}</b><small>${esc(does)}</small>${isPath(k) && has ? (k === on ? '<em>Using now</em>' : `<button class="use" data-do="use" data-id="${id}" data-k="${k}">Use this</button>`) : isPath(k) && f === 3 && B.evoNeed(k, tr, save.boss, own.length, save.gem, finals()).ok ? `<button class="use" data-do="awaken" data-id="${id}" data-k="${k}">Awaken ${ic('gem')}${B.evoNeed(k, tr, save.boss, own.length, 0, finals()).gems}</button>` : ''}</figcaption></figure>`;
    const T = TREE(id),
      node = (p, i) => {
        const u = T.ups[p][i],
          open = tr >= B.treeOpen[i],
          k = p + '-' + i;
        return `<button class="tn${open ? ' open' : ''}${i === 1 && p === 0 ? ' mv' : ''}" style="--k:${UPS.COL[UPS.of(w.attack, p, i).type]}" data-do="node" data-id="${id}" data-k="${k}" aria-pressed="${pickNode === k}">${UPS.icon(UPS.of(w.attack, p, i).type)}<b>${UPS.NAME[UPS.of(w.attack, p, i).type]}</b>${open ? '' : `<span>${ic('lock')}${B.treeOpen[i]}</span>`}</button>`;
      };
    const [np, ni] = pickNode.split('-').map(Number),
      nu = T.ups[np][ni],
      tree = `<div class="ttree" style="--c:${w.colors[0]}">${T.branches.map((b, p) => `<div><h3>${pi(w.attack + p)}${esc(b)}</h3>${[0, 1, 2, 3, 4].map(i => node(p, i)).join('')}</div>`).join('')}</div><div class="about"><span class="pic"><canvas data-dm="${np}" data-st="${ni}"></canvas></span><div><b>${esc(UPS.of(w.attack, np, ni).text)}</b><small>${esc(T.branches[np])}, step ${ni + 1}: ${esc(nu[0])}</small><small class="pay">${ic('spark')}${fmt(B.treeCost[ni])} hype in a show${tr >= B.treeOpen[ni] ? '' : `<i>${ic('lock')}Needs training ${B.treeOpen[ni]}</i>`}</small></div></div><p class="sub">You buy these with hype during a show. One branch can go all the way, a second one to step 2. Training opens the deeper steps for good.</p>`;
    const looks = `<div class="forms" style="--c:${w.colors[0]}">${[1, 2, 3].map(i => fig(i, i <= f, i <= f ? w.forms[i - 1] : f && i === f + 1 ? needText(id, i) : 'Not yet', w.perks[i - 1])).join('')}</div><h3>${own.length > 2 ? 'Final forms' : f < 3 ? 'Final forms: open after evolution 3' : `Final forms: ${esc(needText(id, 'demon'))}`}</h3><div class="forms">${Object.keys(
      PA
    )
      .map(k => fig(k, own.includes(k), own.includes(k) ? w.finals[k][0] : PA[k].about, w.finals[k][1]))
      .join('')}</div>`;
    const old = $('sheet').querySelector('.card-in.fighter'),
      at = old?.dataset.id === id ? old.scrollTop : 0,
      e = sheet(
        `<button class="x" data-do="${rosterOpen ? 'roster' : 'close'}" aria-label="Back">${ic('x')}</button><div class="fhead" style="--c:${tint(id)}">${hd(id, now, f ? 'full' : 'full dark')}<canvas data-id="${id}" data-f="${now}" data-row="mix" data-dark="${f ? 0 : 1}"></canvas><div><h2>${esc(f ? formName(w, now) : w.name)}</h2><p class="sub">${esc(on ? formDoes(w, on) + '.' : w.does)}</p></div></div>${f ? `<div class="train"><div><b>Training level ${tr}</b><small>Attack ${fmt(dmg)}, next ${fmt(dmg * B.train(1))}</small></div><button class="go" data-do="train" data-id="${id}" ${save.echo < p ? 'disabled' : ''}>Train ${ic('echo')}${fmt(p)}</button></div>${road(id)}${inCrew ? `<div class="two"><button class="go soft" data-do="place" data-id="${id}">${ic('move')}Move on stage</button>${save.crew.length > 1 ? `<button class="go soft" data-do="out" data-id="${id}">Take out</button>` : ''}</div>` : swap ? `<h3>Who sits out?</h3><div class="swap">${save.crew.map(o => `<button data-do="swap" data-id="${id}" data-out="${o}" style="--c:${tint(o)}"><canvas data-face="${o}"></canvas>${esc(WHO[o].name)}</button>`).join('')}</div>` : `<button class="go wide" data-do="in" data-id="${id}">Put in the crew</button>`}` : '<p class="sub">Unlock new fighters with the pick you get after a show.</p>'}<div class="tabs" role="tablist"><button role="tab" data-do="ftab" data-id="${id}" data-k="tree" aria-selected="${ftab === 'tree'}">Upgrade tree</button><button role="tab" data-do="ftab" data-id="${id}" data-k="looks" aria-selected="${ftab === 'looks'}">Evolutions</button></div>${ftab === 'tree' ? tree : looks}`,
        'fighter'
      );
    demoC = {id, form: on ? 4 : f || 1, path: on, t: [0, 0, 0], raw: dmg};
    demonPic('shade');
    demonPic('brolly');
    demonPic('brolly2');
    demonPic('sneak');
    demonPic('hyper');
    const box = e.querySelector('.card-in');
    box.dataset.id = id;
    if (old) {
      box.style.animation = 'none';
      box.scrollTop = at;
    }
    for (const c of $('sheet').querySelectorAll('canvas[data-face]')) face(c, c.dataset.face, look(c.dataset.face));
  }
  let demoC = null;
  let ftab = 'tree',
    pickNode = '0-1';
  let rosterOpen = false;
  function roster() {
    rosterOpen = true;
    sheet(
      `<button class="x" data-do="close" aria-label="Close">${ic('x')}</button><h2>Your crew</h2><p class="sub">Six fighters can play in a show. Tap one to train them, change their form or swap them.</p><div class="ros">${C.fighters
        .map(w => {
          const f = save.forms[w.id];
          return `<button class="card${f ? '' : ' none'}${save.crew.includes(w.id) ? ' in' : ''}" data-do="who" data-id="${w.id}" style="--c:${tint(w.id)}">${hd(w.id, f ? look(w.id) : 1, f ? 'bust' : 'bust dark')}${f ? (save.on[w.id] ? `<i class="pt">${ic(save.on[w.id])}</i>` : stars(f)) : `<i class="lk">${ic('lock')}</i>`}<b>${esc(nick(w))}</b><span>${save.crew.includes(w.id) ? 'In the crew' : f ? 'Resting' : 'Locked'}</span></button>`;
        })
        .join('')}</div>`,
      'result'
    );
    for (const c of $('sheet').querySelectorAll('canvas[data-face]'))
      face(c, c.dataset.face, isNaN(c.dataset.k) ? c.dataset.k : +c.dataset.k, !!c.dataset.off);
  }
  I.crew =
    '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 14.200c2.200 1 3.500 3 3.500 5.800"/>';
  I.up = '<path d="M12 20V6M5.500 12.500L12 6l6.500 6.500"/>';
  I.plus = '<path d="M12 5v14M5 12h14"/>';
  I.demon = '<path d="M5 4c0 4 1 6 3 7M19 4c0 4-1 6-3 7M8 11c-2 6 1 9 4 9s6-3 4-9c-2-2-6-2-8 0zM10 14l1 1M14 14l-1 1"/>';
  I.robot = '<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 8V4M9 13h.01M15 13h.01M9.5 16h5"/>';
  I.god = '<ellipse cx="12" cy="5" rx="6" ry="2.2"/><path d="M12 10l2 4.5 5 .5-3.8 3.2L16.500 22 12 19.500 7.500 22l1.300-3.800L5 15l5-.5z"/>';
  I.x = '<path d="M6 6l12 12M18 6L6 18"/>';
  Object.assign(I, {
    gem: '<path d="M7 3h10l4.500 6.500L12 21 2.500 9.500z"/><path d="M2.500 9.500h19M8.500 9.500L12 21l3.500-11.500L12 3z"/>',
    disc: '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="3.4"/><path d="M12 5.500a6.500 6.500 0 0 1 6.500 6.500"/>',
    power: '<path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/>',
    tempo: '<path d="M8 3h8l3 18H5zM12 17l5-9"/>',
    reach: '<circle cx="12" cy="12" r="2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><circle cx="12" cy="12" r="7"/>',
    open: '<path d="M3 5h18M5 5v14c4-2 5-7 5-14M19 5v14c-4-2-5-7-5-14"/>',
    fans: '<path d="M12 20s-8-5-8-11a4.300 4.300 0 0 1 8-2 4.300 4.300 0 0 1 8 2c0 6-8 11-8 11z"/>',
    sales: '<path d="M4 19l5-6 4 3 7-9M20 12V7h-5"/>',
    last: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z"/>',
    check: '<path d="M5 13l4.500 4.500L19 7"/>'
  });
  let tab = 'boosts',
    perk = '';
  const canPerk = k => {
    const br = Object.values(B.perks).find(b => b.includes(k)),
      i = br.indexOf(k);
    return !save.pk.includes(k) && (!i || save.pk.includes(br[i - 1]));
  };
  const news = () =>
    ALLPERKS.some(k => canPerk(k) && discs() >= perkCost(k)) ||
    Object.keys(B.boosts).some(k => (save.boost[k] || 0) < B.boosts[k][1] && save.echo >= B.boostCost(k, save.boost[k] || 0));
  function upgrades() {
    const pct = (k, l) => {
      const v = B.boosts[k][0] * l;
      return +(100 * (k === 'encore' ? 1 - 1 / (1 + v) : v)).toFixed(1);
    };
    const SAY = {
        power: 'Hit harder',
        tempo: 'Attack faster',
        reach: 'Reach farther',
        open: 'Start with more hype',
        fans: 'Demons pay more hype',
        sales: 'Earn more echoes',
        encore: 'Moves refill faster',
        last: 'Ice, fire and stuns last longer'
      },
      row = k => {
        const l = save.boost[k] || 0,
          max = B.boosts[k][1],
          p = B.boostCost(k, l),
          full = l >= max;
        return `<li>${pi('b-' + k)}<b>${SAY[k]}</b><p>${full ? `<em>+${pct(k, l)}%</em>` : `${l ? '+' + pct(k, l) + '%' : '0%'}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg><em>+${pct(k, l + 1)}%</em>`}</p><button class="go" data-do="boost" data-k="${k}" ${full || save.echo < p ? 'disabled' : ''} aria-label="${SAY[k]}, ${p} echoes">${full ? 'Max' : ic('echo') + fmt(p)}</button></li>`;
      };
    const node = (k, i) => {
      const own = save.pk.includes(k),
        on = wears(k),
        can = canPerk(k),
        c = perkCost(k);
      return `<button class="node${own ? ' own' : ''}${on ? ' on' : ''}${can && discs() >= c ? ' can' : ''}${!own && !can ? ' shut' : ''}" data-do="perk" data-k="${k}" aria-pressed="${perk === k}">${pi('p-' + k)}<b>${esc(C.perks[k][0])}</b><span>${on ? ic('check') + 'In use' : own ? 'Owned' : ic('disc') + c}</span></button>`;
    };
    let side = '';
    if (perk) {
      const own = save.pk.includes(perk),
        on = wears(perk),
        can = canPerk(perk),
        c = perkCost(perk),
        br = Object.values(B.perks).find(b => b.includes(perk)),
        full = save.wear.length >= B.perkSlots;
      side = `<div class="about"><b>${esc(C.perks[perk][0])}</b><small>${esc(C.perks[perk][1])}</small>${own ? `<button class="go${on ? ' soft' : ''}" data-do="wear" data-k="${perk}" ${!on && full ? 'disabled' : ''}>${on ? 'Take off' : full ? 'All 4 slots are full' : 'Use it'}</button>` : can ? `<button class="go" data-do="getperk" data-k="${perk}" ${discs() < c ? 'disabled' : ''}>${discs() < c ? `Needs ${c} gold record${c > 1 ? 's' : ''}` : `Get it for ${c}`}</button>` : `<small class="why">Get ${esc(C.perks[br[br.indexOf(perk) - 1]][0])} first.</small>`}</div>`;
    }
    const at = $('sheet').querySelector('.card-in')?.scrollTop || 0,
      e = sheet(
        `<button class="x" data-do="close" aria-label="Close">${ic('x')}</button><h2>Upgrades</h2><div class="tabs" role="tablist"><button role="tab" data-do="tab" data-k="boosts" aria-selected="${tab === 'boosts'}">Boosts <span>${ic('echo')}${fmt(save.echo)}</span></button><button role="tab" data-do="tab" data-k="perks" aria-selected="${tab === 'perks'}">Perks <span class="disc">${ic('disc')}${discs()}</span></button></div>${
          tab === 'boosts'
            ? `<ul class="boosts">${Object.keys(B.boosts).map(row).join('')}</ul>`
            : `<p class="sub">Use up to four in a show: ${save.wear.length}/4. Earn gold records with every 3 waves of a new best, and 2 for each new win over ${esc(C.boss.short)}.</p><div class="tree">${Object.entries(
                B.perks
              )
                .map(([b, L]) => `<div><h3>${esc(C.branches[b])}</h3>${L.map(node).join('')}</div>`)
                .join('')}</div>${side}`
        }`,
        'ups'
      );
    e.querySelector('.card-in').style.animation = at || keepOpen ? 'none' : '';
    e.querySelector('.card-in').scrollTop = at;
    keepOpen = true;
  }
  let keepOpen = false;
  function book() {
    const L = [...Object.keys(C.demons), C.boss.id];
    sheet(
      `<button class="x" data-do="settings" aria-label="Back">${ic('x')}</button><h2>Demon book</h2><p class="sub">${L.filter(k => save.met[k]).length} of ${L.length} met. New ones join in as the waves go up.</p><ul class="book">${L.map(
        k => {
          const m = save.met[k],
            boss = k === C.boss.id;
          return `<li class="${m ? '' : 'no'}"><canvas data-demon="${k}" data-dark="${m ? 0 : 1}"></canvas><div><b>${m ? esc(boss ? C.boss.name : C.demons[k]) : 'Not met yet'}</b><small>${m ? esc(boss ? C.boss.does : C.demonDoes[k]) : ''}</small></div></li>`;
        }
      ).join('')}</ul>`,
      'result'
    );
    for (const c of $('sheet').querySelectorAll('[data-demon]')) {
      demonPic(c.dataset.demon);
      live.add({cv: c, demon: c.dataset.demon, row: 0, dark: c.dataset.dark === '1'});
    }
  }
  const meets = [];
  let meetT = 0;
  function drawMeet(dt) {
    const e = $('meet');
    if (meetT > 0 && (meetT -= dt) <= 0) e.className = '';
    if (meetT > -0.4 && meetT <= 0) {
      meetT -= dt;
      return;
    }
    if (meetT > 0 || !meets.length || bossIn > 0 || !S || performance.now() < ban) return;
    const k = meets.shift();
    if (k === C.boss.id) return;
    // the whole text if it fits in the strip, or else its first sentence
    const does = C.demonDoes[k],
      long = document.body.classList.contains('slim') ? C.demons[k].length + does.length > 48 : does.length > 62;
    e.innerHTML = `<canvas></canvas><p><b>${esc(C.demons[k])}</b> ${esc(long ? does.split('. ')[0].replace(/\.$/, '') + '.' : does)}</p>`;
    live.add({cv: e.querySelector('canvas'), demon: k, row: 0});
    e.className = 'on';
    meetT = 4.2;
    play('foe', 0.5);
    tip('');
    $('say').className = '';
  }
  let due = 0,
    got = null;
  function results() {
    const w = S.cleared,
      from = S.first - 1,
      isBest = w > save.best,
      e = Math.round(B.echoes(w) * sales()),
      was = B.records(save.best, save.boss),
      need = Math.max(3, Math.ceil(save.best / 2)),
      ok = w - from >= 3 && w >= need,
      bossN = Math.floor(S.beat / 10),
      firstWin = bossN > save.boss;
    save.runs++;
    const packs = window.LINK ? LINK.prize(bossN, save.boss, from) : 0;
    if (packs) LINK.packs(packs);
    const scout = wears('scout') && save.runs % 3 === 0 && ok;
    due = (ok ? 1 : 0) + (firstWin ? 1 + bossN - save.boss : 0) + (scout ? 1 : 0);
    rolls = wears('reroll') ? 1 : 0;
    const gems = B.gems(bossN, from, save.boss);
    save.gem += gems;
    save.echo += e;
    save.boss = Math.max(save.boss, bossN);
    save.best = Math.max(save.best, w);
    keep();
    got = {w, e, gems, packs, isBest, need, firstWin, from, scout, discs: B.records(save.best, save.boss) - was};
    mode = 'pick';
    showResults();
  }
  function options() {
    const N = wears('draw') ? 4 : 3,
      T = [],
      E = [],
      M = [],
      rnd = a => a.splice((Math.random() * a.length) | 0, 1)[0];
    for (const w of C.fighters) {
      const f = save.forms[w.id];
      if (!f) T.push({t: 'new', id: w.id});
      else if (f < 3) {
        if (B.evoNeed(f + 1, save.train[w.id], save.boss, 0).ok) E.push({t: 'evolve', id: w.id, f: f + 1});
      }
    }
    for (const m of C.moves) {
      const l = save.moves[m.id] || 0;
      if (l < 2 || (l < 3 && save.boss)) M.push({t: 'move', id: m.id, l: l + 1});
    }
    // people in the crew come first, and a first final form before a second one
    const near = q => save.crew.includes(q.id) && !save.on[q.id],
      best = E.filter(near),
      out = [];
    const pickE = () => {
      const a = best.length && Math.random() < 0.85 ? best : E,
        q = rnd(a);
      for (const z of [best, E]) {
        const i = z.indexOf(q);
        if (i >= 0) z.splice(i, 1);
      }
      return q;
    };
    if (!Object.keys(save.moves).length && M.length) out.push(rnd(M));
    const few = Object.keys(save.forms).length < Sim.CREW;
    for (const k of few ? 'TEMTEMTE' : 'EETMEETE') {
      if (out.length > N - 1) break;
      const a = {T, E, M}[k];
      if (a.length) out.push(k === 'E' ? pickE() : rnd(a));
    }
    while (out.length < N && (T.length || E.length || M.length)) out.push(E.length ? pickE() : rnd(T.length ? T : M));
    while (out.length < N) out.push({t: 'echo', n: 200 + save.best * 40 + out.length * 60});
    return out;
  }
  let opts = null,
    rolls = 0;
  function showResults() {
    const r = got;
    if (due > 0 && !opts) {
      opts = options();
      if (C.feel.hd && window.LIVE) for (const o of opts) if (o.t === 'evolve' || o.t === 'path') LIVE.soon(`${o.id}-${o.f}`);
    }
    const card = (o, i) => {
      if (o.t === 'move') {
        const m = MOVE[o.id];
        return `<button class="pick" data-do="pick" data-i="${i}" style="--c:${m.color}"><span class="tag">${o.l > 1 ? 'Stronger move' : 'New move'}</span><span class="big-ic">${pi('m-' + m.id)}</span><b>${esc(m.name)}</b><small>${esc(m.does[o.l - 1])}</small></button>`;
      }
      if (o.t === 'echo')
        return `<button class="pick" data-do="pick" data-i="${i}" style="--c:#7fe9ff"><span class="tag">Echoes</span><span class="big-ic">${ic('echo')}</span><b>${o.n} echoes</b><small>Spend them on upgrades.</small></button>`;
      const w = WHO[o.id],
        f = o.f || 1;
      return `<button class="pick" data-do="pick" data-i="${i}" style="--c:${tint(o.id, f)}"><span class="tag">${o.t === 'new' ? 'New fighter' : o.t === 'path' ? PA[f].name + ' form' : f === 3 ? 'Rift evolution' : 'Evolution'}</span>${hd(o.id, f)}<b>${esc(formName(w, f))}</b><small>${esc(o.t === 'new' ? w.does : formDoes(w, f))}</small></button>`;
    };
    sheet(
      `${r.isBest ? '<i class="st tro" aria-hidden="true"></i>' : ''}<h2>${r.isBest ? 'New best: wave ' + r.w : 'You cleared wave ' + r.w}</h2><p class="earn">${ic('echo')}<b>${fmt(r.e)}</b> echoes${r.firstWin ? ', plus bonus picks' : r.scout ? ', plus an extra pick' : ' earned'}</p>${r.packs ? `<p class="packs"><img src="${file('../art/pack/1.webp')}" alt="">${r.packs > 1 ? r.packs + ' card packs' : 'A card pack'} for Rift Summoners</p>` : ''}${r.gems ? `<p class="earn gem">${ic('gem')}<b>${r.gems}</b> soul crystal${r.gems > 1 ? 's' : ''} for final forms</p>` : ''}${r.discs ? `<p class="earn disc">${ic('disc')}<b>${r.discs}</b> gold record${r.discs > 1 ? 's' : ''} for perks</p>` : ''}${due > 0 ? `<h3>${due > 1 ? 'Pick one, then pick again' : 'Pick one to keep'}</h3><div class="picks${opts.length > 3 ? ' four' : ''}">${opts.map(card).join('')}</div>${rolls ? '<button class="quiet" data-do="reroll">Swap for new ones</button>' : ''}` : r.picked ? '' : `<p class="sub">Clear at least ${Math.max(r.need, r.from + 3)} waves to earn a pick. Spend your echoes on upgrades and try again.</p>`}${due > 0 ? '' : `<button class="go wide" data-do="home">Back to the crew</button>`}`,
      'result'
    );
  }
  function choose(i) {
    const o = opts[i];
    opts = null;
    due--;
    got.picked = true;
    save.picks++;
    if (o.t === 'new') {
      save.forms[o.id] = 1;
      if (save.crew.length < Sim.CREW) save.crew.push(o.id);
    } else if (o.t === 'path') {
      save.paths[o.id] = [...(save.paths[o.id] || []), o.f];
      save.on[o.id] = o.f;
    } else if (o.t === 'evolve') save.forms[o.id] = o.f;
    else if (o.t === 'move') save.moves[o.id] = o.l;
    else save.echo += o.n;
    crewList();
    keep();
    closeSheet();
    if (o.t === 'new' || o.t === 'evolve' || o.t === 'path') reveal(o);
    else if (o.t === 'move') revealMove(o);
    else next();
  }
  function next() {
    $('show').hidden = true;
    endScene();
    if (due > 0) {
      showResults();
      play('gift', 0.8);
    } else goHome();
  }

  /* ---- the evolution scene ---- */
  let scene = null;
  const sv = $('showcv'),
    sg = sv.getContext('2d');
  function endScene() {
    if (scene?.live) LIVE.close(scene.live);
    if (scene?.cut) {
      scene.cut.v.pause();
      scene.cut.v.removeAttribute('src');
      scene.cut.v.load();
    }
    scene = null;
  }
  function reveal(o) {
    endScene();
    const w = WHO[o.id],
      f = o.f || 1;
    scene = {
      o,
      w,
      f,
      cols: isPath(f) ? FX.PATH[f] : null,
      t: 0,
      P: [],
      im: formPic(w.id, f),
      old: o.t === 'evolve' ? formPic(w.id, f - 1) : o.t === 'path' ? formPic(w.id, 3) : null,
      art: pic(`cut-${w.id}`),
      hd: C.feel.hd ? pic(`hd-${w.id}-${f}`) : null,
      live: C.feel.hd && window.LIVE ? LIVE.open(`${w.id}-${f}`, 'act') : null,
      cut: C.feel.hd && window.LIVE && (o.t === 'evolve' || o.t === 'path') ? LIVE.movie(`${w.id}-${f}`) : null,
      hit: false
    };
    $('show').hidden = false;
    $('show').className = '';
    $('showtx').innerHTML =
      `<small>${o.t === 'new' ? 'New fighter' : isPath(f) ? PA[f].name + ' form' : f === 3 ? 'Rift evolution' : 'Evolution'}</small><b>${esc(formName(w, f))}</b><span>${esc(o.t === 'new' ? w.does : formDoes(w, f))}${isPath(f) ? '. Super: ' + esc(PA[f].super) : ''}</span><button class="go wide" data-do="next">${due > 0 ? 'Next pick' : 'Back to the crew'}</button>`;
    play('magic', 0.8);
  }
  function revealMove(o) {
    const m = MOVE[o.id];
    scene = {o, m, t: 0, P: [], hit: false};
    $('show').hidden = false;
    $('show').className = '';
    $('showtx').innerHTML =
      `<small>${o.l > 1 ? 'Stronger move' : 'New move'}</small><b>${esc(m.name)}</b><span>${esc(m.does[o.l - 1])}. Tap its button during a show.</span><button class="go wide" data-do="next">${due > 0 ? 'Next pick' : 'Back to the crew'}</button>`;
    play('magic', 0.8);
  }
  // The Kling cutscene fills the screen, lands on the new outfit, then the usual reveal takes over with a flash. Tap to skip.
  function movieStep(q, g, w, h, dt, HIT) {
    const m = q.cut,
      v = m.v;
    m.wait = (m.wait || 0) + dt;
    const over = () => {
      m.done = true;
      v.pause();
      q.t = HIT - 0.1;
    };
    if (!m.begun) {
      if (v.error || m.wait > 3.5) {
        q.cut = null;
        q.t = Math.min(q.t, 0.9);
        return false;
      }
      if (v.readyState < 3) {
        q.t = Math.min(q.t, 0.9);
        return false;
      }
      m.begun = true;
      m.wait = 0;
      v.play()?.catch(() => {
        q.cut = null;
      });
    }
    const t = v.currentTime;
    if (v.ended || t >= m.dur - 0.09 || (m.skip && m.wait > 0.35) || m.wait > m.dur + 2.5) {
      over();
      if (v.readyState > 1) film(g, v, w, h);
      return false;
    }
    film(g, v, w, h);
    if (t > 0.15 && !m.a) {
      m.a = 1;
      play('rift', 0.55, {r: 0.8});
    }
    if (t > m.burst - 0.55 && !m.b) {
      m.b = 1;
      play('magic', 0.9);
    }
    if (t >= m.burst && !m.c) {
      m.c = 1;
      play(q.f === 'demon' ? 'roar' : 'r6', 0.95);
    }
    if (t > m.burst + 1 && !m.d) {
      m.d = 1;
      play('r3', 0.6);
    }
    if (t < 0.25) {
      g.globalAlpha = 1 - t / 0.25;
      g.fillStyle = '#fff';
      g.fillRect(0, 0, w, h);
      g.globalAlpha = 1;
    }
    const a = clamp((t - 0.8) / 0.4) * clamp((m.dur - 0.6 - t) / 0.4);
    if (a > 0) {
      g.globalAlpha = a * 0.75;
      g.fillStyle = '#fff';
      g.font = '700 13px ' + getComputedStyle(document.body).fontFamily;
      g.textAlign = 'center';
      g.shadowColor = '#000';
      g.shadowBlur = 6;
      g.fillText('Tap to skip', w / 2, h - 26);
      g.shadowBlur = 0;
      g.globalAlpha = 1;
    }
    return true;
  }
  const film = (g, v, w, h) => {
    const z = Math.max(w / v.videoWidth, h / v.videoHeight),
      a = v.videoWidth * z,
      b = v.videoHeight * z;
    g.drawImage(v, (w - a) / 2, (h - b) * 0.5, a, b);
  };
  sv.addEventListener('pointerdown', () => {
    if (scene?.cut && !scene.cut.done) scene.cut.skip = true;
  });
  function drawScene(dt) {
    const q = scene,
      r = 0,
      w = sv.clientWidth,
      h = sv.clientHeight,
      d = Math.min(2, dpr);
    if (sv.width !== Math.round(w * d)) {
      sv.width = w * d;
      sv.height = h * d;
    }
    const g = sg;
    q.t += dt;
    const t = q.t,
      cols = q.cols || (q.w ? q.w.colors : [q.m.color, '#ffffff', '#8a5cff']),
      X = w * 0.28,
      Y = h * 0.8,
      Z = Math.min(h * 0.86, w * 0.95),
      HIT = 1.75;
    g.setTransform(d, 0, 0, d, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.fillStyle = '#0d0728';
    g.fillRect(0, 0, w, h);
    if (q.cut && !q.cut.done && movieStep(q, g, w, h, dt, HIT)) return;
    const after = t - HIT;
    if (after > 0) {
      if (q.art?.ok && !q.hd?.ok) {
        const iw = Math.max(w * 1.15, h * 0.72),
          ih = (iw * q.art.naturalHeight) / q.art.naturalWidth;
        g.globalAlpha = Math.min(0.72, after);
        g.drawImage(q.art, (w - iw) / 2 + Math.max(0, 60 - after * 90), (h - ih) * 0.25, iw, ih);
        g.globalAlpha = 1;
      }
      let G = g.createRadialGradient(X, Y - Z * 0.35, 10, X, Y - Z * 0.35, h * 0.75);
      G.addColorStop(0, FX.hexA(cols[2], 0.5));
      G.addColorStop(1, 'rgba(13,7,40,.86)');
      g.fillStyle = G;
      g.fillRect(0, 0, w, h);
      g.save();
      g.translate(X, Y - Z * 0.38);
      g.rotate(t * 0.25);
      g.globalCompositeOperation = 'screen';
      const n = 14;
      for (let i = 0; i < n; i++) {
        g.rotate(TAU / n);
        g.fillStyle = FX.hexA(cols[i % 2], 0.16);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(h, -h * 0.08);
        g.lineTo(h, h * 0.08);
        g.fill();
      }
      g.restore();
    }
    const charge = clamp(t / HIT);
    if (after < 0) {
      g.save();
      g.globalCompositeOperation = 'screen';
      FX.blob(g, cols[0], X, Y - Z * 0.35, Z * (0.35 + charge * 0.5), 0.3 + charge * 0.6);
      g.restore();
      if (q.P.length < 90)
        for (let i = 0; i < 2; i++) {
          const a = Math.random() * TAU,
            R = Z * (0.7 + Math.random() * 0.5);
          q.P.push({a, R, t: 0, T: 0.7, c: cols[(Math.random() * 3) | 0], s: 7 + Math.random() * 9, in: 1});
        }
    }
    g.save();
    g.translate(X, Y);
    g.scale(1, 0.3);
    g.globalCompositeOperation = 'screen';
    FX.blob(g, cols[0], 0, 0, Z * 0.5, 0.7);
    g.strokeStyle = cols[0];
    g.lineWidth = 4;
    g.globalAlpha = 0.8;
    g.beginPath();
    g.arc(0, 0, Z * 0.36, 0, TAU);
    g.stroke();
    g.restore();
    if (q.w) {
      if (after < 0) {
        const flick = Math.sin(t * t * 13) > 0,
          src = q.old && !(t > 0.9 && flick) ? q.old : q.im,
          white = q.old ? clamp((t - 0.55) / 0.5) : 1,
          s = 1 + charge * 0.08 + (t > 1 ? sin(t * 40) * 0.012 : 0);
        if (q.old && white < 1) sprite(g, src, 0, (t * 7) % 6, X, Y, Z * s);
        silhouette(g, src, 0, (t * 7) % 6, X, Y, Z * s, q.old ? '#ffffff' : t < 1 ? '#1d1048' : '#ffffff', q.old ? white : 1);
      } else {
        const pop = 1 + 0.22 * Math.exp(-after * 5) * cos(after * 14);
        if (q.hd?.ok) {
          const hh = h * 0.92,
            art = q.live?.ready ? q.live.cv : q.hd,
            ww = (hh * 2) / 3,
            z = pop * (1 + sin(t * 1.7) * 0.006),
            yy = h * 0.965;
          g.save();
          g.translate(X, yy);
          g.globalCompositeOperation = 'screen';
          FX.blob(g, cols[0], 0, -hh * 0.5, hh * 0.62, 0.9);
          g.restore();
          if (after < 0.5)
            for (let i = 3; i > 0; i--) {
              g.save();
              g.globalAlpha = 0.22 * (1 - after * 2);
              g.drawImage(art, X - ww / 2 + Math.sin(i * 2.4) * after * 220, yy - hh * (1 + i * 0.05), ww, hh);
              g.restore();
            }
          g.save();
          g.translate(X, yy);
          g.scale(z, z);
          g.drawImage(art, -ww / 2, -hh, ww, hh);
          g.restore();
          sprite(
            g,
            q.im,
            after % 3 < 0.8 ? 1 : 0,
            after % 3 < 0.8 ? ((after % 3) / 0.8) * 6 : (t * 7) % 6,
            Math.min(w * 0.84, X + ww * 0.56),
            yy + 6,
            Math.min(118, Z * 0.36),
            true
          );
        } else
          sprite(
            g,
            q.im,
            after < 1.5 ? 2 : after % 3 < 0.8 ? 1 : 0,
            after < 1.5 ? 1 + ((after * 8) % 5) : after % 3 < 0.8 ? ((after % 3) / 0.8) * 6 : (t * 7) % 6,
            X,
            Y,
            Z * pop * 1.04
          );
      }
    } else {
      const s = Z * 0.2 * (after > 0 ? 1.25 + 0.25 * Math.exp(-after * 5) * cos(after * 14) : 0.6 + charge * 0.5),
        y = Y - Z * 0.36 + sin(t * 3) * 5;
      g.save();
      g.globalCompositeOperation = 'screen';
      FX.blob(g, cols[0], X, y, s * 2.4, 0.9);
      g.restore();
      g.save();
      g.translate(X - s, y - s);
      g.scale(s / 12, s / 12);
      g.lineCap = g.lineJoin = 'round';
      if (iconArt.naturalWidth) {
        const n = PI['m-' + q.o.id],
          cw = iconArt.naturalWidth / 10,
          ch = iconArt.naturalHeight / 7;
        g.imageSmoothingQuality = 'high';
        g.drawImage(iconArt, (n % 10) * cw, ((n / 10) | 0) * ch, cw, ch, -3, -3, 30, 30);
      }
      g.restore();
    }
    if (!q.hit && after >= 0) {
      q.hit = true;
      play('rift', 0.9);
      play('cheer', 0.9);
      play(q.f === 3 || isPath(q.f) ? 'r6' : 'r3', 0.7);
      if (isPath(q.f)) play(q.f === 'demon' ? 'roar' : 'win', 0.6);
      $('show').className = 'on';
      for (let i = 0; i < 90; i++) {
        const a = Math.random() * TAU,
          v = 120 + Math.random() * 420;
        q.P.push({
          x: X,
          y: Y - Z * 0.38,
          vx: cos(a) * v,
          vy: sin(a) * v,
          t: 0,
          T: 0.8 + Math.random() * 0.9,
          c: cols[i % 3],
          s: 6 + Math.random() * 12,
          star: i % 3
        });
      }
    }
    g.globalCompositeOperation = 'screen';
    q.P = q.P.filter(p => (p.t += dt) < p.T);
    for (const p of q.P) {
      const u = p.t / p.T;
      if (p.in) {
        const R = p.R * (1 - u) ** 1.6;
        FX.blob(g, p.c, X + cos(p.a + u) * R, Y - Z * 0.38 + sin(p.a + u) * R, p.s, u);
      } else {
        p.vx *= 0.965;
        p.vy = p.vy * 0.965 + 3;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        FX.blob(g, p.c, p.x, p.y, p.s * (1 - u * 0.5), 1 - u);
        if (p.star) {
          g.fillStyle = '#fff';
          g.globalAlpha = 1 - u;
          g.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
        }
      }
    }
    if (after > -0.12 && after < 0.55) {
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = after < 0 ? (after + 0.12) / 0.12 : 1 - after / 0.55;
      g.fillStyle = '#fff';
      g.fillRect(0, 0, w, h);
    }
    g.globalAlpha = 1;
  }

  /* ---- echoes earned while away ---- */
  function away() {
    const h = clamp((Date.now() - (save.last || Date.now())) / 36e5, 0, B.idleCap),
      n = Math.floor(B.idle(save.best) * sales() * h);
    if (n < 1) return;
    save.last = Date.now();
    save.echo += n;
    keep();
    hud();
    if (h > 0.2 && mode === 'home' && $('sheet').hidden) {
      play('gift', 0.8);
      sheet(
        `<h2>Your fans kept singing</h2><p class="earn">${ic('echo')}<b>${fmt(n)}</b> echoes while you were away</p><p class="sub">They earn ${fmt(B.idle(save.best) * sales())} an hour for up to ${B.idleCap} hours. A better best wave earns more.</p><button class="go wide" data-do="close">Collect</button>`
      );
    } else if (mode === 'home') drawCards();
  }
  setInterval(() => {
    if (!document.hidden) away();
  }, 60000);
  if (!save.last) save.last = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (ac) document.hidden ? ac.suspend() : ac.resume();
    if (!document.hidden) {
      away();
      last = 0;
    } else keep();
  });

  /* ---- taps ---- */
  // Tapping a fighter opens their upgrades. Moving only happens after the Move button.
  const fing = new Map();
  let drag = null,
    pinch = null;
  cv.addEventListener('pointerdown', ev => {
    const p = spot(ev);
    slide = glide = null;
    handAt = T;
    fing.set(ev.pointerId, p);
    try {
      cv.setPointerCapture(ev.pointerId);
    } catch {}
    if (fing.size === 2) {
      const [a, b] = [...fing.values()];
      pinch = {d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: zm};
      drag = null;
    } else drag = {id: ev.pointerId, p, l: p, ox, oy, on: false, vx: 0, vy: 0, t: performance.now()};
  });
  cv.addEventListener('pointermove', ev => {
    if (!fing.has(ev.pointerId)) return;
    const p = spot(ev);
    fing.set(ev.pointerId, p);
    if (pinch && fing.size === 2) {
      const [a, b] = [...fing.values()];
      zoom((pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1])) / pinch.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      return;
    }
    if (!drag || ev.pointerId !== drag.id) return;
    handAt = T;
    const dx = p[0] - drag.p[0],
      dy = p[1] - drag.p[1];
    if (!drag.on && Math.hypot(dx, dy) < 9) return;
    drag.on = true;
    const n = performance.now(),
      q = Math.max(1, n - drag.t);
    drag.vx = 0.6 * drag.vx + (0.4 * (p[0] - drag.l[0])) / q;
    drag.vy = 0.6 * drag.vy + (0.4 * (p[1] - drag.l[1])) / q;
    drag.l = p;
    drag.t = n;
    look2(drag.ox + dx, drag.oy + dy);
  });
  cv.addEventListener('pointercancel', ev => {
    fing.delete(ev.pointerId);
    drag = pinch = null;
  });
  cv.addEventListener(
    'wheel',
    ev => {
      ev.preventDefault();
      zoom(zm * Math.exp(-ev.deltaY * 0.0012), ...spot(ev));
      save.zm = zm;
    },
    {passive: false}
  );
  cv.addEventListener('pointerup', ev => {
    fing.delete(ev.pointerId);
    const d = drag;
    if (pinch) {
      if (!fing.size) {
        pinch = null;
        save.zm = zm;
        keep();
      }
      drag = null;
      return;
    }
    drag = null;
    if (!d) return;
    if (d.on) {
      if (performance.now() - d.t < 70 && !FX.calm) {
        let vx = d.vx * 16,
          vy = d.vy * 16;
        const me = (slide = {});
        const go = () => {
          if (slide !== me || Math.hypot(vx, vy) < 0.3) return;
          look2(ox + vx, oy + vy);
          vx *= 0.92;
          vy *= 0.92;
          requestAnimationFrame(go);
        };
        go();
      }
      return;
    }
    const p = spot(ev);
    if (far && Math.hypot(p[0] - far[0], p[1] - far[1]) < 28) {
      lookTo(far[2].x, far[2].y);
      return;
    }
    const x = (p[0] - ox) / k,
      y = (p[1] - oy) / k,
      crew = S ? S.crew : home;
    let c = null,
      b = 30;
    for (const q of crew) {
      const s = sc(q.y),
        d = Math.hypot((x - q.x) * 1.25, (y - (q.y - 26 * s)) * 0.72);
      if (d < b) {
        b = d;
        c = q;
      }
    }
    if (moving) {
      let to = c && c !== moving ? c.spot : -1;
      if (to < 0) {
        let m = 30;
        Sim.SPOTS.forEach(([a, z], i) => {
          const d = Math.hypot(x - a, y - z);
          if (d < m) {
            m = d;
            to = i;
          }
        });
      }
      if (to < 0) return;
      const who = moving;
      moving = null;
      if (to !== who.spot) goTo(who, to);
      if (S) sel = S.crew.find(q => q.id === who.id);
      tip('');
      drawPanel();
      return;
    }
    if (S && c && S.wake(c)) {
      tip('');
      return;
    }
    const m = Sim.MAP.at;
    if (S && Math.hypot(x - m[0], y - (m[1] - 16)) < 30 && !(c && b < 16)) {
      if (S.tapProp()) return;
      if (!c) {
        tip(`${C.props[Sim.MAP.prop][0]} in ${Math.ceil(S.prop)} seconds: ${C.props[Sim.MAP.prop][1].toLowerCase()}.`, 2.6);
        return;
      }
    }
    if (!c) {
      sel = null;
      drawPanel();
      drawCards();
      return;
    }
    if (!S) {
      play('tap', 0.7);
      fighterSheet(c.id);
      return;
    }
    sel = sel === c ? null : c;
    play('tap', 0.7);
    tip('');
    drawPanel();
    drawCards();
  });
  function goTo(c, to) {
    const other = save.crew.find(id => save.spots[id] === to && id !== c.id),
      was = save.spots[c.id];
    if (S) S.moveTo(c, to);
    save.spots[c.id] = to;
    if (other) save.spots[other] = was;
    keep();
    if (!S) home = standing();
    play('play', 0.6);
    FX.ringWave(...Sim.SPOTS[to], 34, WHO[c.id].colors[0], 5, 0.45, 0.46);
  }
  // hold a card to keep leveling that fighter
  let held = false,
    holdT = 0;
  const letGo = () => {
    clearInterval(holdT);
    clearTimeout(holdT);
    holdT = 0;
  };
  $('app').addEventListener('pointerdown', e => {
    letGo();
    held = false;
    const id = e.target.closest('button')?.dataset.lvl,
      c = S && S.crew.find(c => c.id === id);
    if (!c) return;
    const s = S;
    holdT = setTimeout(() => {
      held = true;
      holdT = setInterval(() => {
        if (S !== s || paused || S.over || !S.level(c)) letGo();
        else play('draw', 0.45);
      }, 110);
    }, 380);
  });
  for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, letGo);
  $('dock').addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) {
      if (e.target.id === 'sheet' && mode === 'home') closeSheet();
      return;
    }
    const d = b.dataset.do,
      id = b.dataset.id;
    if (b.dataset.lvl) {
      if (held) {
        held = false;
        return;
      }
      const c = S && S.crew.find(c => c.id === b.dataset.lvl);
      if (c) {
        S.level(c) ? play('draw', 0.7) : (play('no', 0.5), nudge(b));
        drawPanel();
      }
      return;
    }
    if (b.dataset.big) {
      const c = S && S.crew.find(c => c.id === b.dataset.big);
      if (!c) return;
      if (!S.canBig(c)) {
        sel = c;
        drawPanel();
        drawCards();
        tip(`Buy ${TREE(c.id).ups[0][1][0]} in the left branch to get this move.`, 3);
      } else if (!S.use(c)) play('no', 0.4);
      return;
    }
    if (b.dataset.open) {
      const id = b.dataset.open;
      play('tap', 0.7);
      if (S) {
        const c = S.crew.find(c => c.id === id);
        moving = null;
        sel = sel === c ? null : c;
        tip('');
        drawPanel();
        drawCards();
      } else fighterSheet(id);
      return;
    }
    if (b.dataset.up) {
      if (!S || !sel) return;
      const u = b.dataset.up;
      if (u === 'aim') {
        const ks = Object.keys(AIM);
        sel.aim = save.aim[sel.id] = ks[(ks.indexOf(sel.aim) + 1) % 4];
        keep();
        play('tap', 0.7);
      } else if (!S.buy(sel, +u)) {
        play('no', 0.5);
        nudge(b);
        const y = S.why(sel, +u);
        if (y === 'train') tip(`Train ${nick(WHO[sel.id])} to level ${B.treeOpen[sel.t[+u]]} between shows to open this.`, 3.4);
        else if (!y) tip('Not enough hype yet.', 1.6);
      }
      drawPanel();
      return;
    }
    if (b.id === 'start') {
      closeSheet();
      begin();
    } else if (b.id === 'roster' || b.dataset.empty) {
      if (!S) {
        play('tap', 0.7);
        roster();
      }
    } else if (b.id === 'encore') {
      if (S && !S.crowdAttack()) play('no', 0.4);
    } else if (b.id === 'grp') {
      if (!S) return;
      if (!S.together()) {
        play('no', 0.4);
        if (!S.group) tip(C.feel.need, 3.4);
      }
      drawActs(true);
    } else if (b.dataset.m) {
      if (S) {
        if (!S.cast(b.dataset.m)) play('no', 0.4);
      }
    } else if (b.dataset.w) {
      save.from = +b.dataset.w;
      keep();
      play('tap', 0.7);
      setStage(stageOf(save.from + 1));
      drawDock();
      hud();
    } else if (b.id === 'speed') {
      save.speed = (save.speed % 3) + 1;
      keep();
      chips();
      play('tap', 0.7);
    } else if (b.id === 'gear') settings();
    else if (d === 'close') {
      closeSheet();
      paused = false;
      play('tap', 0.5);
      drawCards();
      if (!S) drawDock();
    } else if (d === 'train') {
      const p = B.trainCost(save.train[id] || 0);
      if (save.echo >= p) {
        save.echo -= p;
        save.train[id] = (save.train[id] || 0) + 1;
        keep();
        hud();
        play('draw', 0.8);
        home = standing();
        fighterSheet(id);
        drawCards();
        const c = home.find(c => c.id === id);
        if (c) FX.ringWave(c.x, c.y, 34, tint(id), 5, 0.5, 0.46);
      }
    } else if (d === 'who') {
      play('tap', 0.6);
      fighterSheet(id);
    } else if (d === 'roster') {
      play('tap', 0.5);
      drawDock();
      roster();
    } else if (d === 'use') {
      save.on[id] = b.dataset.k;
      keep();
      play('magic', 0.7);
      home = standing();
      fighterSheet(id);
      drawDock();
    } else if (d === 'awaken') {
      const k = b.dataset.k,
        own = save.paths[id] || [],
        n = B.evoNeed(k, save.train[id], save.boss, own.length, save.gem, finals());
      if (!n.ok || own.includes(k) || save.forms[id] !== 3) return play('no', 0.5);
      save.gem -= n.gems;
      save.paths[id] = [...own, k];
      save.on[id] = k;
      keep();
      closeSheet();
      due = 0;
      reveal({t: 'path', id, f: k});
    } else if (d === 'in') {
      if (save.crew.length >= Sim.CREW) return fighterSheet(id, true);
      save.crew.push(id);
      changed(id);
    } else if (d === 'out') {
      save.crew = save.crew.filter(o => o !== id);
      changed(id);
    } else if (d === 'swap') {
      const o = b.dataset.out;
      save.spots[id] = save.spots[o];
      save.crew = save.crew.map(q => (q === o ? id : q));
      changed(id);
    } else if (d === 'cards') {
      play('tap', 0.5);
      LINK.back(!!S);
    } else if (d === 'unpick') {
      sel = null;
      play('tap', 0.5);
      drawPanel();
      drawCards();
    } else if (d === 'move') {
      moving = sel;
      play('tap', 0.7);
      drawPanel();
    } else if (d === 'nomove') {
      moving = null;
      play('tap', 0.5);
      drawPanel();
    } else if (d === 'place') {
      closeSheet();
      moving = home.find(c => c.id === id);
      drawPanel();
    } else if (d === 'node') {
      pickNode = b.dataset.k;
      play('tap', 0.5);
      fighterSheet(id);
    } else if (d === 'ftab') {
      ftab = b.dataset.k;
      play('tap', 0.5);
      fighterSheet(id);
    } else if (d === 'book') {
      play('tap', 0.6);
      book();
    } else if (d === 'settings') settings();
    else if (d === 'howto') {
      play('tap', 0.5);
      howto();
    } else if (d === 'follow') {
      save.follow = save.follow === false;
      keep();
      b.setAttribute('aria-checked', save.follow);
      play('tap', 0.5);
    } else if (d === 'mute') {
      const k = b.dataset.k,
        v = lv(k);
      if (v) save.old = {...save.old, [k]: v};
      setVol(k, v ? 0 : save.old?.[k] || VOL[k]);
    } else if (d === 'ups') {
      play('tap', 0.7);
      keepOpen = false;
      upgrades();
    } else if (d === 'tab') {
      tab = b.dataset.k;
      play('tap', 0.5);
      upgrades();
    } else if (d === 'boost') {
      const k = b.dataset.k,
        l = save.boost[k] || 0,
        p = B.boostCost(k, l);
      if (save.echo >= p && l < B.boosts[k][1]) {
        save.echo -= p;
        save.boost[k] = l + 1;
        keep();
        hud();
        play('draw', 0.8);
        upgrades();
        $('sheet').querySelector(`[data-do=boost][data-k=${k}]`)?.focus({preventScroll: true});
      }
    } else if (d === 'perk') {
      perk = b.dataset.k;
      play('tap', 0.6);
      upgrades();
      $('sheet').querySelector('.about')?.scrollIntoView({block: 'nearest'});
    } else if (d === 'getperk') {
      const k = b.dataset.k;
      if (canPerk(k) && discs() >= perkCost(k)) {
        save.pk.push(k);
        if (save.wear.length < B.perkSlots) save.wear.push(k);
        keep();
        play('gift', 0.8);
        play('cheer', 0.5);
        upgrades();
        $('sheet').querySelector('.about')?.scrollIntoView({block: 'nearest'});
      }
    } else if (d === 'wear') {
      const k = b.dataset.k;
      if (wears(k)) save.wear = save.wear.filter(o => o !== k);
      else if (save.wear.length < B.perkSlots) save.wear.push(k);
      keep();
      play('play', 0.7);
      upgrades();
    } else if (d === 'reroll') {
      if (rolls) {
        rolls = 0;
        opts = null;
        play('turn', 0.7);
        showResults();
      }
    } else if (d === 'pick') {
      play('tap', 0.8);
      choose(+b.dataset.i);
    } else if (d === 'home') {
      closeSheet();
      goHome();
    } else if (d === 'next') {
      next();
    } else if (d === 'sfx' || d === 'music') {
      save[d] = !save[d];
      keep();
      if (d === 'music') song(want);
      settings();
    } else if (d === 'quit' && b.dataset.sure === '0') {
      b.dataset.sure = '1';
      b.classList.add('sure');
      b.innerHTML = 'Tap again to give up<small>You keep your echoes</small>';
      play('no', 0.5);
    } else if (d === 'quit') {
      closeSheet();
      paused = false;
      S.over = true;
      handle({k: 'over'});
    } else if (d === 'wipe') {
      if (b.dataset.sure) {
        save = FRESH();
        keep();
        closeSheet();
        goHome();
      } else {
        b.dataset.sure = 1;
        b.textContent = 'Tap again to erase everything';
      }
    }
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (moving) {
        moving = null;
        drawPanel();
      } else if (sel && $('sheet').hidden) {
        sel = null;
        drawPanel();
      } else if (!$('sheet').hidden && mode !== 'pick') {
        closeSheet();
        paused = false;
      } else if (S) settings();
    } else if (S && e.key === 'e') {
      S.crowdAttack();
    } else if (S && e.key === 'g') {
      S.together();
      drawActs(true);
    } else if (S && '123'.includes(e.key)) {
      const m = C.moves[+e.key - 1];
      if (m) S.cast(m.id);
    } else if (S && '456789'.includes(e.key)) {
      const c = S.crew[+e.key - 4];
      if (c) S.use(c);
    }
  });
  document.addEventListener('input', e => {
    const k = e.target.dataset?.vol;
    if (!k) return;
    setVol(k, +e.target.value);
  });
  const setVol = (k, v) => {
    const was = save.music;
    save.vol = {...VOL, ...save.vol, [k]: v};
    volume();
    if (k === 'm' && was !== save.music) song(want);
    if (k === 's') play('tap');
    if (k === 'a') SND.play('a_' + kindOf(save.crew[0]), {gap: 0.25});
    const row = document.querySelector(`[data-row="${k}"]`);
    if (row) {
      row.classList.toggle('off', !v);
      row.style.setProperty('--v', v + '%');
      row.querySelector('output').textContent = v ? v : 'Off';
      row.querySelector('input').value = v;
    }
    keep();
  };
  const nudge = b => {
    b.classList.remove('nope');
    void b.offsetWidth;
    b.classList.add('nope');
  };
  function changed(id) {
    home = standing();
    keep();
    play('play', 0.7);
    drawDock();
    fighterSheet(id);
  }
  function chips() {
    $('speed').innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      [0, 1, 2]
        .slice(0, save.speed)
        .map(i => `<path d="M${[8, 4, 1][save.speed - 1] + i * 7} 5v14l8-7z"/>`)
        .join('') +
      '</svg>';
    $('speed').setAttribute('aria-label', 'Game speed ' + save.speed);
    $('speed').dataset.s = save.speed;
  }
  const slide_ = (k, name, icon) => {
    const v = lv(k);
    return `<label class="vrow${v ? '' : ' off'}" data-row="${k}" style="--v:${v}%"><button data-do="mute" data-k="${k}" aria-label="${name} on or off">${icon}</button><span>${name}</span><output>${v || 'Off'}</output><input type="range" min="0" max="100" value="${v}" data-vol="${k}" aria-label="${name}"></label>`;
  };
  I.song = '<path d="M9 18V5l11-2v12"/><circle cx="6.500" cy="18" r="2.600"/><circle cx="17.500" cy="15" r="2.600"/>';
  I.hit = '<path d="M12 2l2 5 5-2-2 5 5 2-5 2 2 5-5-2-2 5-2-5-5 2 2-5-5-2 5-2-2-5 5 2z"/>';
  I.loud = '<path d="M4 9v6h4l6 4.500v-15L8 9zM17.500 9a4.500 4.500 0 0 1 0 6"/>';
  I.cog =
    '<path d="M12 8.700a3.300 3.300 0 1 0 .01 0M10.300 2.500h3.400l.5 2.700 1.900.8 2.300-1.600 2.400 2.400L19.200 9l.8 1.900 2.700.5v3.300l-2.700.5-.8 1.900 1.600 2.300-2.400 2.400-2.300-1.600-1.900.8-.5 2.700h-3.400l-.5-2.700-1.900-.8-2.300 1.600-2.400-2.400L4.800 17 4 15.200l-2.700-.5v-3.300l2.700-.5.8-1.900-1.600-2.300 2.400-2.400L7.900 6l1.900-.8z"/>';
  I.play = '<path d="M7 4.500v15l12.500-7.500z"/>';
  function settings() {
    paused = !!S;
    sheet(
      `<button class="x" data-do="close" aria-label="Close">${ic('x')}</button><h2>${S ? 'Paused' : 'Settings'}</h2><div class="vols">${slide_('m', 'Music', ic('song'))}${slide_('a', 'Attacks', ic('hit'))}${slide_('s', 'Other sounds', ic('loud'))}<button class="tog" data-do="follow" role="switch" aria-checked="${save.follow !== false}"><span>Camera follows the fight</span><i></i></button></div><div class="acts2">${S ? `<button class="big go" data-do="close">${ic('play')}Keep playing</button><button data-do="quit" data-sure="0" class="bad">Give up<small>End the show, keep your echoes</small></button><button data-do="cards">Leave<small>Back to the cards, the show waits</small></button>` : `<button class="big go" data-do="close">Done</button><button data-do="cards">Leave<small>Back to the cards</small></button>`}<div class="lil"><button data-do="howto">How to play</button><button data-do="book">Demon book</button></div></div>`,
      'pause'
    );
  }
  function howto() {
    sheet(
      `<button class="x" data-do="settings" aria-label="Back">${ic('x')}</button><h3>How to play</h3><ul><li><b>Stop the demons.</b> Each one that reaches the stage steals a soul. No souls left ends the show.</li><li><b>Make the fans sing.</b> Every demon you stop lights up more light sticks. When all three sections sing, <b>Encore</b> glows at the bottom. Tap it: the crowd sends a wave of light up the road, up to 2 souls come back and the Honmoon shuts the Rift for a while.</li><li><b>Fight together.</b> With Rumi, Mira and Zoey on stage, HUNTR/X can attack as one: Zoey stops the demons, Mira pulls them in, Rumi cuts through.</li><li><b>Spend hype.</b> Demons drop it. The green button under a fighter levels them up. Hold it to keep going.</li><li><b>Tap a fighter</b> to open their upgrade tree. One branch can go to the end, a second one to step 2.</li><li><b>Tap moves.</b> The second step on the left branch gives a fighter a move. Its button is right above their face.</li><li><b>Move fighters</b> with the Move button in their upgrades.</li><li><b>Tap the stage prop</b> when it glows, like the neon sign or the road cases.</li><li><b>Every 10 waves</b> Muyeol comes. When he raises his shield, use a crew move to break it. After him the show goes to a new stage.</li><li><b>After a show</b> you keep one new fighter, evolution or crew move. Echoes buy training and boosts. Gold records buy perks, and you can use four at a time.</li><li><b>Beat Muyeol twice</b> to open the final forms: Demon, Robot and God.</li><li><b>Card packs</b> come from beating Muyeol. Two the first time at each stage, one when you beat him again. Every card battle you win sends echoes back here.</li></ul>${S ? '' : '<button class="quiet" data-do="wipe">Start over from nothing</button>'}`.replaceAll(
        'Muyeol',
        esc(C.boss.short)
      )
    );
  }

  /* ---- the clock ---- */
  // if a phone cannot keep up, draw a little softer and with fewer sparks
  let last = 0,
    uiAt = 0,
    lag = 0;
  let asleep = false;
  function loop(ts) {
    requestAnimationFrame(loop);
    if (asleep) {
      last = 0;
      return;
    }
    if (last && S && !paused) {
      const d = ts - last;
      if (d < 200) lag += ((d > 30 ? 1 : 0) - lag) * 0.01;
      if (lag > 0.6 && cap > 1.2) {
        cap = cap > 1.6 ? 1.5 : 1.2;
        lag = 0;
        FX.limit(cap > 1.3 ? 260 : 150);
        size();
      }
    }
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
    last = ts;
    frame(dt);
  }
  function frame(dt) {
    T += dt;
    if (cheer > 0) cheer -= dt;
    if (bossIn > 0) bossIn -= dt;
    if (reading()) {
      for (const e of S.ev.splice(0)) handle(e);
    } else if (S && !paused && mode === 'run') {
      const sp = over > 0 ? 0.3 : save.speed * (slowT > 0 ? 0.28 : 1);
      if (slowT > 0) slowT -= dt;
      let left = dt * sp;
      if (stopT > 0) {
        stopT -= dt;
        left = 0;
      }
      if (!S.over)
        while (left > 1e-4) {
          const h = Math.min(left, 1 / 30);
          S.step(h);
          left -= h;
          if (S.over) break;
        }
      for (const e of S.ev.splice(0)) handle(e);
      for (const c of S.crew) {
        if (c.show > 0) c.show -= dt;
        if (c.lv > 0) c.lv -= dt;
      }
      if (!S.over) {
        if (tipAt < HELP.length && S.t > HELP[tipAt][0]) tip(HELP[tipAt++][1]);
      }
      if (over > 0 && (over -= dt) <= 0) results();
    }
    if (punchT > 0 && (punchT -= dt) <= 0) {
      cv.style.transition = 'scale .45s cubic-bezier(.2,.8,.2,1)';
      cv.style.scale = 1;
    }
    if (tipT && T > tipT) tip('');
    if (S && !paused && !reading()) {
      drawMeet(dt);
      talk();
    }
    FX.step(dt * (S && !paused ? Math.min(2, save.speed) : 1));
    if (!paused && !reading()) follow(dt);
    if (demoC && !$('sheet').hidden && !S) demos($('sheet'), null, demoC);
    if (scene) drawScene(dt);
    else if (reading() && !moving) {
      demos($('panel'), S, sel);
      drawLive(T);
    } else {
      render(T, dt);
      drawLive(T);
    }
    if (scene) return;
    if (T > uiAt) {
      uiAt = T + 0.12;
      if (S) {
        drawMoves();
        drawActs();
        upNext();
        drawCards();
        drawPanel();
        $('cash').querySelector('b').textContent = fmt(S.hype);
        if (S.boss) {
          $('bossbar').querySelector('i').style.width = clamp(S.boss.hp / S.boss.max) * 100 + '%';
        }
      }
    }
  }
  new ResizeObserver(size).observe($('field'));
  $('gear').innerHTML = ic('cog');
  // on a short strip only his short name is shown, so the health bar keeps its place
  $('bossbar').querySelector('b').innerHTML = esc(C.boss.name)
    .replace(esc(C.boss.short), m => `</u>${m}`)
    .replace(/^/, '<u>');
  document.title = C.title;
  chips();
  zm = clamp(save.zm || ZOOM, 1.1, 2.4);
  addEventListener('resize', fit);
  fit();
  setStage(0);
  goHome();
  const need = [...loadCrew(), pic('map-1').ready, demonPic('shade').ready, demonPic('imp').ready];
  let done = 0;
  const OP = FEEL.opening($('load'), pic, () => {
      play('open', 0.7);
    }),
    bar = OP.bar;
  need.push(...C.feel.stars.map(id => pic(`cut-${id}`).ready));
  for (const p of need)
    p.then(() => {
      bar.style.width = (++done / need.length) * 100 + '%';
    });
  Promise.all(need).then(() => {
    OP.ready();
    drawDock();
    away();
    mail();
    setTimeout(() => {
      for (const d of [...Object.keys(C.demons), C.boss.id]) demonPic(d);
      pic(`cut-${C.boss.id}`);
    }, 600);
  });
  requestAnimationFrame(loop);
  // the card game can put this one to sleep and wake it up again
  function nap(on) {
    if (ac) on ? ac.suspend() : ac.resume();
    if (on) {
      asleep = true;
      if (S && $('sheet').hidden) settings();
    } else {
      asleep = false;
      mail();
    }
  }
  // echoes that card battles sent over
  function mail() {
    const n = window.LINK ? LINK.gift() : 0;
    if (!n) return;
    save.echo += n;
    keep();
    hud();
    drawDock();
    tip(`Your card wins sent ${n} echoes.`, 4);
  }
  window.GAME = {
    nap,
    get sel() {
      return sel;
    },
    set sel(v) {
      sel = v;
      drawPanel();
      drawCards();
    },
    get moving() {
      return moving;
    },
    get S() {
      return S;
    },
    get save() {
      return save;
    },
    set save(v) {
      save = clean(v);
    },
    dem(b, t) {
      T = t;
      for (const d of b.children)
        demos(
          d,
          S,
          S.crew.find(c => c.id === d.dataset.id)
        );
    },
    frame,
    fit,
    zoom,
    lookTo,
    goHome,
    begin,
    reveal,
    handle,
    showResults,
    set got(v) {
      got = v;
    },
    get mode() {
      return mode;
    },
    FX,
    setStage,
    size
  };
})();
