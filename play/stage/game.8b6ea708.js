/* Kpop Defenders: drawing, screens, saving and sound. Rules are in sim.js, effects in fx.js, characters in cast.js. */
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
  const hyp = n => (n < 1e4 ? String(Math.floor(n)) : fmt(n)); // hype, to the last one, because it is compared with prices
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
    last: Date.now(),
    t: 0,
    sfx: true,
    music: true,
    speed: 1,
    picks: 0,
    // the six maps: how many are open, the best wave and the wins on each, and the one picked on the start screen
    open: 1,
    mapBest: [0, 0, 0, 0, 0, 0],
    mapWins: [0, 0, 0, 0, 0, 0],
    map: 0,
    wait: false,
    auto: true,
    paths: {},
    on: {},
    boost: {},
    pk: [],
    wear: [],
    met: {},
    gem: 0,
    // picks that were earned and not taken yet, the three on the table, and one swap
    due: 0,
    opts: null,
    rolls: 0,
    // light sticks: the hardest show won on each map, 1 to 3
    lit: [0, 0, 0, 0, 0, 0],
    // the shows that wait, one for each map at most: {id, tab: the window it runs in, tier, w: the wave that will start, souls, hype, crew, c: waves cleared, b: last Gwi-Ma beaten,
    // won, endless, fell: lost and may try again, again: the second chance is used, deal: what it has paid}. The show itself is a text of its own, see store()
    shows: {}
  });
  const NUM = L => o => Object.fromEntries(L.map(k => [k, Math.max(0, Number(o[k]) || 0)])),
    counts = NUM(['w', 'souls', 'hype', 'crew', 'c', 'b', 'won', 'endless', 'fell', 'again']),
    paid = NUM(['first', 'won', 'best', 'discs', 'scout', 'e', 'gems', 'packs', 'due']);
  const clean = d => {
    const f = FRESH(),
      o = {...f, ...(d && typeof d === 'object' ? d : {})};
    for (const k of ['forms', 'train', 'moves', 'paths', 'on', 'boost', 'met']) o[k] = {...(d?.[k] || f[k])};
    for (const id in o.forms) if (!WHO[id]) delete o.forms[id];
    if (d && d.gem === undefined) o.gem = 3 * Math.min(6, o.boss || 0);
    for (const id of TRIO) o.forms[id] ||= 1;
    for (const id in o.on) if (!(o.paths[id] || []).includes(o.on[id])) delete o.on[id];
    o.pk = (Array.isArray(d?.pk) ? d.pk : []).filter((k, i, a) => ALLPERKS.includes(k) && a.indexOf(k) === i);
    o.wear = (Array.isArray(d?.wear) ? d.wear : []).filter((k, i, a) => o.pk.includes(k) && a.indexOf(k) === i).slice(0, B.perkSlots);
    const six = L => Array.from({length: 6}, (_, i) => Math.max(0, L?.[i] | 0));
    o.mapBest = six(o.mapBest);
    o.mapWins = six(o.mapWins);
    if (d && d.open === undefined) {
      // A save from before maps were picked: ten waves were one map. Every map the player has reached stays open, with the waves cleared there
      o.open = 1 + Math.floor(Math.max(o.boss || 0, (o.best || 0) / 10, (d.from || 0) / 10));
      o.mapBest = o.mapBest.map((_, i) => clamp((o.best || 0) - 10 * i, 0, i > 4 ? 30 : 10));
      o.map = Math.floor((d.from || 0) / 10);
    }
    o.open = clamp(o.open | 0, 1, 6);
    o.due = clamp(o.due | 0, 0, 99);
    o.opts = Array.isArray(o.opts) ? o.opts : null;
    o.rolls = o.rolls ? 1 : 0;
    o.map = clamp(o.map | 0, 0, o.open - 1);
    // maps won before there were difficulties were won on what is a Live show now
    o.lit = d && Array.isArray(d.lit) ? six(d.lit).map(n => Math.min(3, n)) : o.mapWins.map(n => (n > 0 ? 2 : 0));
    o.shows = {};
    for (let i = 0; i < 6; i++) {
      const h = d?.shows?.[i];
      if (h && typeof h.id === 'string' && h.id && [0, 1, 2].includes(h.tier))
        o.shows[i] = {...counts(h), id: h.id, tab: String(h.tab), tier: h.tier, deal: h.deal && typeof h.deal === 'object' ? paid(h.deal) : null};
    }
    return o;
  };
  const look = id => save.on[id] || save.forms[id] || 1,
    isPath = f => typeof f === 'string',
    PA = C.paths,
    formName = (w, f) => (isPath(f) ? w.finals[f][0] : w.forms[f - 1]),
    formDoes = (w, f) => (isPath(f) ? w.finals[f][1] : w.perks[f - 1]),
    tint = (id, f = look(id)) => (isPath(f) ? PA[f].color : WHO[id].colors[0]);
  // never below zero: two devices may have bought different perks with the same records, and both keep theirs
  const discs = (z = save) => Math.max(0, B.records(z.best, z.boss) - z.pk.reduce((n, k) => n + perkCost(k), 0)),
    wears = k => save.wear.includes(k),
    sales = () => 1 + B.boosts.sales[0] * (save.boost.sales || 0);
  const KEY = 'hold-the-stage',
    TAB = Math.random().toString(36).slice(2, 8); // this window
  let save = FRESH(),
    raw = '', // the text in the storage that this window knows
    written = true, // did the last write work? If not, ours is the newest save
    cloud = null,
    sending = false,
    more = false;
  try {
    raw = SaveBox.text(KEY) || ''; // the last good copy, if this one can't be read (../save.js)
    save = clean(JSON.parse(raw || 'null'));
  } catch {}
  SaveBox.born(save);
  // The save as it is now. Another window may have written it since: without this look, keep() would wipe out what was earned there
  const stored = () => {
    try {
      const t = localStorage.getItem(KEY);
      if (written && t && t !== raw) {
        const z = clean(JSON.parse(t));
        raw = t;
        return z;
      }
    } catch {}
    return save;
  };
  // Always before something is earned, spent or changed. True if there was something new
  function sync() {
    const was = save;
    save = stored();
    return save !== was;
  }
  function write() {
    const t = JSON.stringify(save);
    written = SaveBox.put(KEY, t);
    if (written) raw = t;
  }
  async function send() {
    if (!cloud) return;
    if (sending) {
      more = true;
      return;
    }
    sending = true;
    try {
      // running shows belong to this device
      const {shows, ...all} = save;
      await cloud.set(JSON.parse(JSON.stringify(all)));
    } catch {}
    sending = false;
    if (more) {
      more = false;
      send();
    }
  }
  let sendAt = 0;
  function keep() {
    save.t = Date.now();
    write();
    clearTimeout(sendAt);
    sendAt = setTimeout(send, 1500);
  }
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
        // both become one, field by field. What belongs to this device stays: its shows, sound and speed
        sync();
        const o = clean({...SaveBox.joinStage(save, s.data()), shows: save.shows, opts: save.opts, sfx: save.sfx, music: save.music, vol: save.vol});
        if (!SaveBox.same(o, save)) {
          save = o;
          write();
          if (!S) {
            goHome();
            away();
          }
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
    piece = (g, n, x, y, w, h = w) => {
      const c = stageArt.width / 4;
      g.drawImage(stageArt, (n % 4) * c, ((n / 4) | 0) * c, c, c, x - w / 2, y - h / 2, w, h);
    };
  // the detailed figure of a form. Falls back to the painting of the fighter if a picture is missing
  const hdSrc = (id, f) => (C.feel.hd ? file(`art/hd-${id}-${f}.webp`) : pic(`cut-${id}`).src);
  // the tiger's head is low in his picture: on a small card he is moved, so that his face is in the middle
  const catAt = (id, f, cls) => {
    const at = id === 'tiger' && /bust/.test(cls) && C.heads?.tiger?.[isPath(f) ? {demon: 3, robot: 4, god: 5}[f] : f - 1];
    return at ? `--hx:${-at[0] / 3.4}%;--hy:${-at[1] / 5.1}%;` : '';
  };
  const hd = (id, f, cls = '') =>
    `<span class="hd ${cls}${id === 'tiger' ? ' cat' : ''}" style="${catAt(id, f, cls)}--c:${tint(id, f)};--i:${(id.charCodeAt(0) + id.charCodeAt(1)) % 7}"><img src="${hdSrc(id, f)}" alt="" draggable="false" onerror="this.onerror=null;this.src='${pic(`cut-${id}`).src}'">${C.feel.hd && window.LIVE && /bust|full|pop/.test(cls) && !/dark/.test(cls) ? LIVE.tag(`${id}-${f}`, /pop/.test(cls) ? 'act' : '') : ''}</span>`;
  const eyes = (id, f) => {
    const e = C.feel.hd && pic(`eye-${id}-${f}`);
    return e && !e.bad ? {im: e, eyes: 0.5, wide: 1} : {im: pic(`cut-${id}`), eyes: WHO[id].eyes};
  };
  const formOf = c => (c.form > 3 ? c.path : c.form);
  const formPic = (id, f) => {
      const i = pic(`${id}-${f}`);
      return i.bad && isPath(f) ? pic(`${id}-3`) : i;
    },
    demonPic = k => pic(`demon-${k}`);
  LOOKS.use(formPic); // what the upgrades of a show do to a figure
  // one frame of a 6 x 4 sheet, feet at x, y; h is the height of the whole cell
  function sprite(g, im, row, col, x, y, h, flip, al = 1) {
    if (!im.ok) return;
    const cw = im.naturalWidth / (im.room.cols || 6),
      ch = im.naturalHeight / (im.room.rows || 4),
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
    const cw = im.naturalWidth / (im.room.cols || 6),
      ch = im.naturalHeight / (im.room.rows || 4);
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
            z = c * 0.28,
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
  // The whole game is drawn sideways on a page at least 372 high (500 on a computer), then scaled to the screen. On a phone held upright it is turned a quarter.
  // STRIP: on a phone the map starts this far down, so the counters lie on the sky and not on the first demons
  const STRIP = 22;
  const app = $('app'),
    TV = {z: 1, x: 0, y: 0, rot: false, w: 0, h: 0, side: 0};
  function fit() {
    const w = innerWidth,
      h = innerHeight,
      touch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window,
      rot = h > w * 1.04 && touch,
      L = rot ? h : w,
      s = rot ? w : h,
      roomy = clamp((Math.min(s, L / 1.72) - 450) / 250),
      z = Math.max(0.5, Math.min(s / (372 + 128 * roomy), L / (640 + 160 * roomy))),
      aw = Math.min(L / z, (s / z) * 2.62),
      ah = Math.min(s / z, aw / 1.3),
      dx = (L - aw * z) / 2,
      dy = (s - ah * z) / 2,
      slim = aw < 740,
      // the shop gets what the map leaves over
      side = Math.round(clamp(aw - 720 * Math.min(1, (ah < 440 ? ah - STRIP : ah) / 405), slim ? 142 : 158 + 8 * roomy, 210));
    Object.assign(TV, {z, rot, x: rot ? w - dy : dx, y: rot ? dx : dy, w: aw, h: ah, side});
    app.style.width = aw + 'px';
    app.style.height = ah + 'px';
    app.style.setProperty('--w', aw + 'px');
    app.style.setProperty('--h', ah + 'px');
    app.style.setProperty('--side', side + 'px');
    app.style.transform = `translate(${TV.x}px,${TV.y}px)${rot ? ' rotate(90deg)' : ''} scale(${z})`;
    document.body.classList.toggle('turned', rot);
    document.body.classList.toggle('slim', slim);
    document.body.classList.toggle('tall', ah >= 440);
    size();
    shopSize();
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
    bg = null,
    soft = null,
    taken = null, // where the counters and messages lie, for mayStand
    stage = -1;
  // The whole map is always on the screen. What is left over goes to the counters above it and the buttons under it
  function size() {
    const f = $('field'),
      w = f.clientWidth,
      h = f.clientHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    dpr = Math.min(cap, (window.devicePixelRatio || 1) * TV.z);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    k = Math.min(W / 720, H / 405);
    if (H - 405 * k < STRIP) k = Math.min(W / 720, (H - STRIP) / 405);
    const left = H - 405 * k;
    ox = (W - 720 * k) / 2;
    oy = left < 40 ? left : left < 112 ? left * 0.5 : 46 + (left - 112) * 0.4;
    taken = null;
    // figures are drawn bigger on a small screen
    const fig = clamp(1.17 / (k * TV.z), 1.1, 1.3);
    Sim.scaleAt = () => 0.655 * fig;
    document.body.classList.toggle('over', left < 40); // the counters lie on the map
  }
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
        if (stage === i && im.ok) {
          bg = paintBg(i);
          soft = null;
        }
      });
    return c;
  }
  function setStage(i) {
    if (!S) Sim.setMap(i);
    document.body.dataset.map = i;
    if (stage === i) return;
    stage = i;
    bg = paintBg(i);
    soft = null;
  }
  // the same picture, dark and out of focus, around the map
  function around(g) {
    if (!soft && bg) {
      soft = document.createElement('canvas');
      soft.width = 40;
      soft.height = 24;
      const q = soft.getContext('2d');
      q.imageSmoothingQuality = 'high';
      q.drawImage(bg, 0, 0, 40, 24);
      q.fillStyle = 'rgba(10,6,28,.62)';
      q.fillRect(0, 0, 40, 24);
    }
    g.imageSmoothingQuality = 'high';
    if (soft) g.drawImage(soft, 0, 0, cv.width, cv.height);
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
      case 'hired':
        return s('turn', {v: 0.9, r: 1.2});
      case 'sold':
        return s('hype', {v: 1.2});
      case 'final':
        return s('r6', {duck: 1.6});
      case 'won':
        return s('win', {x: 200, duck: 3});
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
        s('sing1', {x: 200, v: 0.8});
        return s('sing2', {x: 200, v: 0.9, wait: 0.7 / (save.speed || 1), duck: 2});
      case 'shut':
        return victory() ? 0 : s('seal', {x: 200, v: 0.85, duck: 2});
      case 'unseal':
        return victory() ? 0 : s('unseal', {x: 200});
      case 'trio':
        return s(e.g === 'sj' ? ['b_ring', 'move', 'b_flame'][e.i] : 'trio' + e.i, {duck: e.i === 2 ? 1.6 : 0.8});
    }
  }
  const blip = () => {};

  /* ---- a run ---- */
  let S = null,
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
    // everybody the player owns, the cheapest first: the order in the shop
    owned = () =>
      C.fighters
        .map(w => w.id)
        .filter(id => save.forms[id])
        .sort((a, b) => B.price[a] - B.price[b]);
  // Every line of text that could still stand there from the last show
  function hush() {
    for (const id of ['banner', 'say', 'meet', 'newscv']) $(id).className = '';
    meets.length = meetT = tipT = saidT = soon = ban = 0;
    waitLine = cutin = dash = null;
    $('bossbar').hidden = true;
    document.body.classList.remove('shielded', 'dim', 'wins');
    tip('');
  }
  // the curtain, for every way in and out. It opens when the picture of the map is there
  const curtain = f => HOME.curtain(f, () => S && pic(`map-${S.map + 1}`).ready);
  // The maps. Every visit starts here, and every show ends here
  function goHome() {
    sync();
    picking = false;
    S = run = null;
    tidy();
    mode = 'home';
    sel = hold = null;
    wonT = 0;
    document.body.className = document.body.className.replace(/\b(picked|holding|building|calls)\b/g, '');
    setStage(save.map);
    document.body.dataset.mode = 'home';
    hush();
    nextKey = '';
    song('main');
    arrive();
    size();
  }
  // A new show on the picked map, or one that waits. tier: 0 to 2, how hard. from: what saved() gives. fresh: {souls, hype}, for the second chance.
  // It does not end a show that waits on this map: startOver() does. False if the saved show could not be read
  function begin({tier = 1, from = null, fresh} = {}) {
    sync();
    const auto = save.auto !== false;
    let next = null;
    if (from) {
      // to the letter, or if that goes wrong as after an update: fighters, hype, souls and wave
      for (const rules of [from.d.rules, ''])
        try {
          next ||= Sim.resume({...from.d, rules}, {auto, fresh});
        } catch {}
      if (!next) {
        end(from.d.S.map);
        goHome();
        return false;
      }
      save.map = next.map;
    }
    // nothing on the screen comes along from the last show
    flying = cheer = bossIn = stopT = slowT = punchT = red = 0;
    press = handTo = null;
    thieves = {};
    faceKey = actKey = shownMoves = '';
    document.body.dataset.hint = '';
    showHand();
    cv.style.transition = 'none';
    cv.style.scale = 1;
    FX.clear();
    S =
      next ||
      Sim.start({
        map: save.map,
        tier,
        roster: owned().map(id => ({id, kind: kindOf(id), form: save.forms[id], path: save.on[id], train: save.train[id] || 0, aim: 'first'})),
        moves: save.moves,
        seed: Math.random() * 1e9,
        boost: save.boost,
        perks: save.wear,
        auto
      });
    const h = from && save.shows[S.map];
    run = h ? {id: h.id, had: true, text: !from.loose, lost: false} : {id: `${Date.now().toString(36)}-${TAB}`, had: false, text: false, lost: false};
    if (h) h.tab = TAB;
    S.onWave = store;
    hush();
    rookie = green();
    flow();
    for (const d of [...Object.keys(C.demons), C.boss.id]) demonPic(d);
    pic(`cut-${C.boss.id}`);
    for (const {id, form, path} of S.roster) {
      pic(`cut-${id}`);
      for (const f of path ? [form, path] : [form]) {
        formPic(id, f);
        if (C.feel.hd) pic(`eye-${id}-${f}`);
      }
    }
    for (const m of C.moves) if (m.face && S.moves[m.id]) pic(`cut-${m.face}`);
    mode = 'run';
    over = wonT = 0;
    sel = hold = null;
    paused = false;
    nextKey = '';
    warned = {};
    hint = -1;
    document.body.dataset.mode = 'run';
    setStage(save.map);
    song(C.stages[stage].song);
    fit();
    buildShop();
    drawPanel();
    drawGo();
    hud();
    drawMoves(true);
    drawActs(true);
    upNext();
    keep();
    play('open', 0.8);
    if (!from) {
      banner(C.stages[stage].name, C.tiers[S.tier].name);
      soon = 6;
    } else if (S.back >= 1) tip(`The show was updated. ${Math.round(S.back)} hype came back.`, 5);
    // demons are on the road already: the player says when it goes on
    if (S.phase === 'wave') pause();
    return true;
  }
  // Does the next wave start by itself? As the switch says, but not before wave 5 for somebody who has never come that far: a breath to look and to buy
  let rookie = false;
  const green = () => save.best < 5 && save.open === 1;
  function flow() {
    S.auto = save.auto !== false && !(rookie && S.wave < 5);
  }
  /* ---- shows that wait. One for each map: a line in the save, and the whole show as a text of its own ---- */
  // The text only counts if its number is the one in the save. So the pay and the end of a show are one single write of the save, and nothing is ever paid twice
  const SHOW = map => `${KEY}-show-${map}`,
    kept = {}; // the last text of each map in this window, for when the storage is full or switched off
  // the running show: {id, had: it is in the save, text: its text is in the storage, lost: it goes on in another window}
  let run = null;
  // the saved show of a map, or null. loose: only in this window, not in the storage
  function saved(map) {
    const h = save.shows[map],
      read = (t, loose) => {
        try {
          const o = JSON.parse(t);
          return o.v === 1 && o.id === h.id && o.d.S.map === map ? {...o, loose} : null;
        } catch {
          return null;
        }
      };
    if (!h) return null;
    let t = null;
    try {
      t = localStorage.getItem(SHOW(map));
    } catch {}
    const a = read(t, 0),
      b = read(kept[map], 1);
    return a && !(b?.at > a.at) ? a : b;
  }
  function forget(map) {
    delete kept[map];
    try {
      localStorage.removeItem(SHOW(map));
    } catch {}
  }
  // a show whose text is gone or broken cannot go on. It is paid and leaves the map
  function tidy() {
    for (let i = 0; i < 6; i++) if (save.shows[i] && !saved(i)) end(i);
  }
  // is the running show still ours? Another window may have ended it or gone on with it. Always after sync()
  function mine() {
    if (!S || !run || run.lost) return false;
    const h = save.shows[S.map];
    if (!written || (run.had ? h?.id === run.id && h.tab === TAB : !h)) return true;
    run.lost = true; // frame() takes the player to the maps
    return false;
  }
  function lose() {
    closeSheet();
    paused = false;
    goHome();
    HOME.plus('This show goes on in the other window.');
  }
  // nothing is going on: before a wave, and in the short rest between two that start by themselves
  const calm = () => !!S && !S.over && (S.phase === 'build' || (S.cleared >= S.wave && !S.foes.length && !S.queue.length && !S.born.length));
  // Keeps the running show. Called right before every wave, after everything that is bought or sold on an empty road, and when leaving. An empty stage is not kept
  function store() {
    if (!S || S.over || !(S.crew.length || run.had)) return;
    sync();
    if (!mine()) return;
    const map = S.map,
      t = JSON.stringify({v: 1, id: run.id, at: Date.now(), d: S.pack()});
    let ok = true;
    kept[map] = t;
    try {
      localStorage.setItem(SHOW(map), t);
    } catch {
      ok = false; // no room: the text of an earlier wave stays, and the line in the save has to fit it
    }
    if (ok || !run.text)
      save.shows[map] = {
        fell: 0,
        again: 0,
        deal: null,
        ...save.shows[map],
        id: run.id,
        tab: TAB,
        tier: S.tier,
        w: S.wave + 1,
        souls: S.voices,
        hype: Math.floor(S.hype),
        crew: S.crew.length,
        c: S.cleared,
        b: S.beat,
        won: +S.won,
        endless: +S.endless
      };
    else Object.assign(save.shows[map], {c: S.cleared, b: S.beat}); // what it has earned counts all the same
    run.had = true;
    run.text ||= ok;
    write();
  }

  /* ---- pay. Only pay() gives echoes, picks, crystals and packs for a show ---- */
  let got = null; // what the last show has paid, for the windows at its end
  // the line of a show in the save, up to this moment if it is running here
  const upTo = map => {
      const h = save.shows[map];
      return h && S && S.map === map && run.id === h.id ? {...h, c: S.cleared, b: S.beat, won: +S.won} : h;
    },
    newDeal = map => ({
      first: 0,
      won: 0,
      best: save.mapBest[map],
      discs: B.records(save.best, save.boss),
      scout: +(wears('scout') && (save.runs + 1) % 3 === 0),
      e: 0,
      gems: 0,
      packs: 0,
      due: 0
    }),
    wage = (map, h) => SaveShow.wage(B, map, h, {boss: save.boss, sales: sales(), prize: window.LINK && LINK.prize});
  // What a show would still pay now: {e, gems, packs, due, paid: it has paid something already}. Changes nothing
  function due(map) {
    const h = upTo(map);
    return h ? {...wage(map, {...h, deal: h.deal || newDeal(map)}), paid: !!h.deal} : {e: 0, gems: 0, packs: 0, due: 0, paid: false};
  }
  // Pays what a show has earned since it was last paid. Gives back the card packs: the caller does one keep() and hands them over only then
  function pay(map) {
    sync();
    const h = save.shows[map] && Object.assign(save.shows[map], upTo(map));
    if (!h?.c) return 0; // nothing cleared: no pay, and it does not count as a show
    if (!h.deal) {
      h.deal = newDeal(map);
      save.runs++;
      if (wears('reroll')) save.rolls = 1;
    }
    const d = h.deal,
      x = wage(map, h),
      disc = B.records(save.best, save.boss),
      best = save.mapBest[map];
    d.first = x.first;
    for (const k of ['e', 'gems', 'packs', 'due']) d[k] += x[k];
    save.echo += x.e;
    save.gem += x.gems;
    save.due += x.due;
    save.boss = Math.max(save.boss, x.boss);
    save.best = Math.max(save.best, B.rank(h.c, map));
    save.mapBest[map] = Math.max(save.mapBest[map], h.c);
    let stick = 0;
    if (h.won && !d.won) {
      d.won = 1;
      save.mapWins[map]++;
      if (save.lit[map] <= h.tier) stick = save.lit[map] = h.tier + 1;
    }
    got = {
      id: h.id,
      map,
      tier: h.tier,
      w: h.c,
      won: !!h.won,
      due: d.due,
      // only what has come since the show was last paid: that is what the window at its end says
      now: {e: x.e, gems: x.gems, packs: x.packs, due: x.due, discs: B.records(save.best, save.boss) - disc},
      isBest: h.c > best,
      stick: got?.id === h.id ? got.stick || stick : stick // the light stick that is new, 1 to 3
    };
    return x.packs;
  }
  // the end of a show, running or waiting: paid and gone in one write
  function end(map) {
    const packs = pay(map);
    if (run && save.shows[map]?.id === run.id) run.had = false;
    delete save.shows[map];
    keep();
    forget(map);
    if (packs) LINK.packs(packs);
  }
  // the end of the running show, if it is still ours
  function finish() {
    sync();
    if (mine() && run.had) end(S.map);
  }
  // The last soul is gone. Paid at once, not after the pause: the page may be closed in between. With a second chance left the show stays
  function fell() {
    sync();
    if (!mine() || !run.had) return;
    const map = S.map,
      h = save.shows[map],
      z = !h.again && !S.won && saved(map);
    if (!z) return end(map);
    const packs = pay(map);
    save.shows[map].fell = 1;
    save.shows[map].w = z.d.S.cleared + 1;
    keep();
    if (packs) LINK.packs(packs);
  }
  // The second chance of a lost show: {w: the wave that starts, souls: how many there will be, hype: how much comes on top}, or null
  function chance(map) {
    const h = save.shows[map],
      z = h?.fell && !h.again && saved(map),
      s = z && z.d.S;
    if (!z) return null;
    const w = (s.cleared | 0) + 1;
    return {w, souls: Math.max(s.voices | 0, Math.ceil(s.full * B.again.souls)), hype: B.again.hype * w};
  }

  /* ---- in and out of a show ---- */
  // the show that waits on a map goes on: a normal one, a lost one with its second chance, or a won one without an end
  function resume(map) {
    sync();
    const h = save.shows[map],
      z = saved(map),
      c = chance(map);
    closeSheet();
    paused = false;
    if (!z) {
      goHome();
      return false;
    }
    if (c) {
      h.fell = 0;
      h.again = 1;
    }
    if (!begin({from: z, fresh: c || undefined})) return false;
    if (c) store();
    if (S.won && !S.endless) onward();
    return true;
  }
  const again = resume; // "Try wave 14 again"
  // the old show of this map is paid and ends, a new one begins on an empty stage
  function startOver(map, tier = 1) {
    S && S.map === map ? finish() : end(map);
    save.map = map;
    closeSheet();
    paused = false;
    return begin({tier});
  }
  // To the maps, the show waits. On an empty road as it is now, in a wave from the start of it
  function leave() {
    if (calm()) store();
    closeSheet();
    paused = false;
    goHome();
  }
  // To the maps, the show is over
  function quit() {
    finish();
    closeSheet();
    paused = false;
    goHome();
  }
  function onward() {
    if (!S.onward()) return;
    store();
    song(C.stages[stage].song);
    banner('Endless waves', 'Stronger and faster now.');
    drawGo();
    hud();
  }
  // The back button of a phone: one step out. False if we are on the maps already
  function back() {
    if (scene) {
      // the picture jumps to its end first
      if (!hurry()) {
        $('show').hidden = true;
        endScene();
        goHome();
      }
      return true;
    }
    const open = !$('sheet').hidden;
    if (open && mode !== 'pick' && !$('sheet').querySelector('.g-won, .g-lost')) return stepOut();
    // at the end of a show the second chance, or the choice after a win, waits on the map
    if (!open && !S) return false;
    leave();
    return true;
  }
  // One window back. A page inside the pause goes back to the pause, so the demons never start by surprise
  function stepOut() {
    const e = $('sheet').querySelector('.x, .g-ask .yes'),
      x = e?.dataset.do;
    if (S && !$('sheet').querySelector('.g-pause')) pause();
    else if (x && x !== 'close') e.click();
    else {
      closeSheet();
      paused = false;
      if (!S) drawHome();
    }
    return true;
  }
  // What the player keeps when a show is ended: "You keep its 686 echoes and 1 reward."
  function keeps(map) {
    const p = due(map),
      n = p.due;
    return p.e ? `You keep its ${fmt(p.e)} echoes${n ? ` and ${n} reward${n > 1 ? 's' : ''}` : ''}.` : p.paid ? 'Its pay is already yours.' : '';
  }
  // the wave that comes, or the one that is running
  const waveNow = () => Math.max(1, calm() ? S.wave + 1 : S.wave);
  addEventListener('storage', ev => {
    if (ev.key !== KEY || !sync()) return;
    if (S) !S.over && mine();
    else if (mode === 'home') {
      hud();
      drawHome();
    }
  });

  // The first show: one line at a time. Each one stays until it has been done. [done, ready, words, what glows]
  const HINTS = [
    [() => S.crew.length > 0, () => true, () => `Drag ${nick(WHO[S.roster[0].id])} from the right onto the map, close to the road.`, 'shop'],
    [() => S.crew.length > 1 || S.wave > 0, () => true, () => 'Good! There is enough hype for a second fighter.', 'shop'],
    [() => S.wave > 0, () => true, () => 'Now press the green button. The demons are coming!', 'go'],
    [
      () => S.crew.length > 2 || S.crew.some(c => c.t.some(Boolean)),
      () => S.roster.some(r => !S.whyNot(r.id)),
      () => 'Beaten demons give hype. Green means you can buy it.',
      'shop'
    ],
    [() => !!sel, () => S.t > 25, () => 'Tap a fighter on the map to make them stronger.', '']
  ];
  let hint = -1,
    hintAt = 0;
  function teach() {
    if (save.met._shop || !S || S.over || hold || performance.now() < ban) return;
    let i = 0;
    while (i < HINTS.length && HINTS[i][0]()) i++;
    if (i >= HINTS.length) {
      save.met._shop = 1;
      document.body.dataset.hint = '';
      showHand();
      tip('');
      return keep();
    }
    if (!HINTS[i][1]()) {
      // the last one is done and the next one has to wait: say nothing
      if (hint >= 0 && hint < i) {
        hint = -1;
        hintAt = 0;
        document.body.dataset.hint = '';
        showHand();
        tip('');
      }
      return;
    }
    if (i !== hint || (T > hintAt && !$('tip').className && !$('meet').className)) {
      hint = i;
      hintAt = T + 9;
      document.body.dataset.hint = HINTS[i][3];
      showHand(i === 0);
      tip(HINTS[i][2](), S.wave ? 6 : 0);
    }
  }
  // a finger that carries the first fighter from her card to a good place, again and again until it is done
  let handTo = null; // the good place, for the ring on the ground
  function showHand(on) {
    handTo = null;
    const h = $('hand'),
      card = on && shop.querySelector(`[data-buy="${S.roster[0].id}"]`);
    h.hidden = !card;
    h.getAnimations?.().forEach(a => a.cancel());
    for (const e of shop.children) e.classList.toggle('first', e === card);
    if (!card || !h.animate) return;
    let to = null,
      most = -1;
    for (let x = 60; x < 560; x += 20)
      for (let y = 130; y < 340; y += 15) {
        if (mayStand(S.roster[0].id, x, y)) continue;
        let n = 0;
        for (let d = 40; d < Sim.LEN * 0.8; d += 20) {
          const [a, b] = Sim.at(d);
          if (Math.hypot(a - x, b - y) < 95) n++;
        }
        n -= Math.abs(x - 330) / 60;
        if (n > most) {
          most = n;
          to = [x, y];
        }
      }
    if (!to) return;
    const c = [TV.w - TV.side + card.offsetLeft + card.offsetWidth / 2, $('side').offsetTop + card.offsetTop + card.offsetHeight * 0.45],
      z = [ox + to[0] * k, oy + to[1] * k],
      at = (p, o, q = 1) => ({transform: `translate(${p[0]}px,${p[1]}px) scale(${q})`, opacity: o});
    h.animate(
      FX.calm
        ? [at(c, 1), at(c, 1)]
        : [
            {...at(c, 0, 1.2), offset: 0},
            {...at(c, 1), offset: 0.14},
            {...at(c, 1, 0.9), offset: 0.24},
            {...at(z, 1, 0.9), offset: 0.7},
            {...at(z, 1, 1.1), offset: 0.82},
            {...at(z, 0, 1.1), offset: 1}
          ],
      {duration: 2600, iterations: Infinity, easing: 'ease-in-out'}
    );
    handTo = to;
  }
  let tipT = 0;
  // While Gwi-Ma is here a tip takes the place of his name, so his health always stays in sight
  const BOSSNAME = esc(C.boss.name)
    .replace(esc(C.boss.short), `</u>${esc(C.boss.short)}`)
    .replace(/^/, '<u>');
  function tip(s, secs = 0) {
    if (S?.over) s = ''; // the lights are out: nobody talks
    const e = $('tip'),
      bar = $('bossbar'),
      fight = !!(S && S.boss && !bar.hidden);
    put(bar.querySelector('b'), fight && s ? esc(s) : BOSSNAME);
    bar.classList.toggle('talks', fight && !!s);
    if (fight) {
      e.className = '';
      tipT = s && secs ? T + secs : s ? T + 4 : 0;
      return;
    }
    if (s) {
      $('banner').className = '';
      ban = 0;
    }
    e.textContent = s;
    e.className = s ? 'on' : '';
    tipT = secs ? T + secs : 0;
  }
  let ban = 0; // until when the banner stands there. Nothing that comes by itself talks over it
  function banner(a, b = '', c = '') {
    if (c === 'small' && (cutin || $('tip').className === 'on' || $('meet').className === 'on' || (S && S.boss))) return;
    ban = performance.now() + (c === 'small' ? 1250 : c === 'win' ? 3350 : 1950);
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
    cs = c => (c.form > 3 ? FX.PATH[c.path] : FX.skinOf(c)?.c) || WHO[c.id]?.colors || PROPC,
    sc = y => Sim.scaleAt(y);
  // hired, sold, upgraded, final form: one short effect on the figure itself. Sounds, panels and words are somewhere else
  function figure(e) {
    const c = e.c,
      s = sc(c.y);
    if (e.k === 'hired') {
      c.putT = T;
      FEEL.placed(c, s);
    } else if (e.k === 'sold') {
      FEEL.sold(c, s);
      for (let i = 0; i < 3; i++) hypeStar(c.x + (i - 1) * 16, c.y - 10, 1, i * 0.07);
    } else {
      LOOKS.change(c);
      c.newT = T;
      FEEL.better(c, s, e.k === 'final' ? 6 : e.step);
    }
  }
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
    if (e.k === 'hired' || e.k === 'sold' || e.k === 'level' || e.k === 'final') figure(e);
    if (e.k === 'hit') {
      // a white flash, a squash and a nudge. Fire that keeps burning does not shake anybody
      const q = e.e;
      if (T - (q.hitT ?? -9) > 0.25 && !(q.burn > 0 && e.d < q.burnP * 0.9)) {
        q.hitT = T;
        q.hitD = e.by ? Math.sign(q.x - e.by.x) || 1 : 0;
      }
      if (e.by) FX.hitArt(e, e.by, s);
    } else if (e.k === 'kill') {
      const K = B.kinds[e.kind],
        size = e.boss ? 2 : K.big || K.tough ? 1 : 0,
        h = 92 * s * (K.size || 1);
      FEEL.popped(e.kind, e.x, e.y - h * 0.32 - (K.fly ? 34 * s : 0), h, size);
      if (size && !FX.calm && T - stop1 > (size > 1 ? 0 : 0.9)) {
        stop1 = T;
        stopT = size > 1 ? 0.25 : 0.06;
        FX.shake(size > 1 ? 8 : K.big ? 4 : 2);
      }
      if (e.pay !== 0) hypeStar(e.x, e.y, size, 0.07);
      if (e.boss) {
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
      punch(c.x, c.y, 1.04);
      cutin = {...eyes(c.id, formOf(c)), t: 0, T: 1.3, c: cs(c)[0], name: n, sub: WHO[c.id].name};
      FX.ringWave(c.x, c.y, 70, cs(c)[0], 8, 0.5, 0.5);
      cheer = Math.max(cheer, 1.4);
    } else if (e.k === 'finale' || e.k === 'quake' || e.k === 'iceage' || e.k === 'vines' || e.k === 'rewind') {
      const c = e.c;
      FX.events[e.k]?.(e, cs(c), s);
      if (e.k === 'quake') {
        blip('slam', 3);
        play('slam', 0.7);
      } else if (e.k === 'iceage') play('magic', 0.6);
      else if (e.k === 'rewind') play('turn', 0.7);
      else if (e.k === 'finale') play('cheer', 0.6);
    } else if (e.k === 'meet') save.met[e.kind] = 1;
    else if (['hired', 'sold', 'level', 'final', 'cleared', 'won'].includes(e.k)) {
      changed(e);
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
    } else if (e.k === 'saved') {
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
      thieves = {};
      flow();
      hud();
      drawGo();
      forewarn();
      $('where').animate?.(
        [
          {scale: 1.35, filter: 'brightness(1.6)'},
          {scale: 1, filter: 'none'}
        ],
        {duration: 420, easing: 'ease-out'}
      );
      if (!S.boss) song(C.stages[stage].song);
      if (e.w % 10 === 8) ready('boss');
      if (e.w % 10 === 0) ready(C.stages[stage].song);
    } else if (e.k === 'boss') {
      bossIn = 2.6;
      cutin = {
        im: pic(`cut-${C.boss.id}`),
        t: 0,
        T: 2.4,
        c: '#8a2be2',
        name: C.boss.short,
        sub: `He takes ${Sim.B.bossSouls(S.wave)} souls if he gets through`,
        eyes: C.boss.eyes || 0.23
      };
      say('boss', 1, 2.5);
      play('boss', 1);
      FX.shake(7);
      song('boss');
      tip('');
      $('meet').className = '';
      meetT = 0;
      $('bossbar').hidden = false;
    } else if (e.k === 'bossdown') {
      tip('');
      slowT = 0.5;
      punch(e.x, e.y, 1.05);
      $('bossbar').hidden = true;
      cheer = 5;
      bossGone(e);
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
      const wait = Math.min(...Object.values(S.moves).map(m => m.cd), ...S.crew.filter(S.canBig).map(c => c.big), S.group ? S.gcd : Infinity);
      tip(wait === Infinity ? 'His shield is up.' : wait <= 0 ? 'Shield! Tap a move.' : `Shield! Move ready in ${Math.ceil(wait)}.`, 4);
    } else if (e.k === 'break') {
      slowT = 0.4;
      punch(e.x, e.y, 1.04);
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
    else if (e.k === 'steal') {
      if (e.e) {
        const q = (thieves[e.e.kind] ||= {n: 0, souls: 0});
        q.n++;
        q.souls += e.n;
      }
      // the last soul: no red light and no shaking, the lamps go out instead
      if (S.over) return hud();
      FEEL.hurt();
      if (S.voices > 0 && S.voices <= 9) say('low', 1);
      play('hurt', 0.8);
      FX.shake(5);
      red = 0.5;
      for (let i = 0; i < e.n; i++)
        FX.add('note', 180 + Math.random() * 40, 420, {c: '#ff6d92', s: 11, vy: -60, vx: (Math.random() - 0.5) * 60, T: 1});
      hud();
      if (e.e?.boss && !S.boss) {
        // he got what he wanted and leaves
        $('bossbar').hidden = true;
        if (S.voices > 0) {
          song(C.stages[stage].song);
          banner(`${C.boss.short} took ${e.n} soul${e.n > 1 ? 's' : ''}`, 'Next time he must not reach the stage.', 'lose');
        }
      }
    } else if (e.k === 'again') {
      play('rift', 0.6);
      if (S.saved && S.voices === B.pk.back) return;
      banner(`${C.boss.short} comes back!`, 'He is weaker now. Finish him.', 'lose');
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
      FX.shake(2);
      cheer = Sim.B.crowd.t;
      banner('Encore!', 'Here come the fans', 'win');
      hud();
    } else if (e.k === 'fright' || e.k === 'swept') STORM.event(e);
    else if (e.k === 'shut') {
      STORM.event(e);
      hud();
      // the show was won by this very Encore: that message stays
      if (victory()) return;
      banner('The Rift is shut', e.home > 0 ? `${e.home} soul${e.home > 1 ? 's' : ''} came home` : '', 'win');
      if (e.home) say('rescue');
    } else if (e.k === 'unseal') {
      if (victory()) return;
      play('rift', 0.4);
      banner('The Rift opens again', '', 'small');
    } else if (e.k === 'leap') {
      if (e.show) e.c.pop = {x: e.x, y: e.y, t: S.t};
    } else if (e.k === 'claw') {
      FEEL.claw(e);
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
          punch(e.x, e.y, 1.04);
        }
      }
      cheer = Math.max(cheer, 2.5);
      cutin = {...eyes(who.id, formOf(who)), t: 0, T: e.i === 2 ? 1.15 : 0.85, c: cs(who)[0], name: q.replace('{n}', nick(WHO[who.id]))};
      drawActs(true);
    } else if (e.k === 'over') {
      over = DARK;
      wonT = 0;
      fell();
      song(S.won ? 'win' : 'lose', 'main');
      hold = sel = null;
      drawPanel();
      ready('main');
      tip('');
      $('meet').className = $('say').className = $('banner').className = '';
      $('bossbar').hidden = true;
      document.body.classList.toggle('dim', !S.won);
      if (S.won) {
        cheer = 5;
        paper(90, 120);
      }
    }
  }
  const DARK = 1.8; // how long the lamps take to go out
  let thieves = {}, // who got through since the wave began: {kind: {n, souls}}
    flying = 0,
    bumpAt = -9,
    starAt = -9,
    purseAt = -9,
    purse = null;
  // where the hype counter is, in the measure of the map. Works wherever the top bar puts it
  function counter() {
    if (T - purseAt < 0.5) return purse;
    purseAt = T;
    const a = $('cash'),
      mid = e => {
        const r = e.getBoundingClientRect();
        return r.width ? spot({clientX: r.left + r.width / 2, clientY: r.top + r.height / 2}) : null;
      },
      i = mid(a.querySelector('svg,img,i') || a) || mid(a),
      f = $('field');
    let x = 0,
      y = 0;
    for (let e = f; e && e !== app; e = e.offsetParent) {
      x += e.offsetLeft;
      y += e.offsetTop;
    }
    return (purse = i && k ? [(i[0] - x - ox) / k, (i[1] - y - oy) / k] : null);
  }
  // one star flies to the counter. Never more than six, so the map stays calm
  function hypeStar(x, y, big, wait = 0) {
    if (FX.calm || (!big && (flying > 5 || T - starAt < 0.1))) return;
    const to = counter();
    if (!to) return;
    starAt = T;
    flying++;
    const [X, Y] = to,
      sx = x + (Math.random() - 0.5) * 30,
      sy = y - 30 - Math.random() * 16,
      R = big ? 9 : 6.5,
      D = 0.52 + wait;
    let hit = false;
    FX.show(D, (g, _, t) => {
      const u = (t - wait) / (D - wait);
      if (u < 0) return;
      const z = u < 0.28 ? 1 - (1 - u / 0.28) ** 2 : ((u - 0.28) / 0.72) ** 2,
        [ax, ay, bx, by] = u < 0.28 ? [x, y - 18, sx, sy] : [sx, sy, X, Y],
        px = ax + (bx - ax) * z,
        py = ay + (by - ay) * z;
      FX.starAt(g, px, py, R + 2.4, u * 7, '#160722');
      FX.starAt(g, px, py, R, u * 7, '#ffd75a');
      if (u > 0.9 && !hit) {
        hit = true;
        flying--;
        if (T - bumpAt > 0.16) {
          bumpAt = T;
          $('cash').animate?.([{scale: 1.1}, {scale: 1}], {duration: 150, easing: 'ease-out'});
          if (save.sfx) SND.play('hype', {v: 0.35, x: 270, gap: 0.4});
        }
      }
    });
  }
  let stop1 = -9,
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
      r = 0;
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
      }
    }
    // hired: drops in from a little above and lands on both feet
    if (!FX.calm && T - (c.putT ?? -9) < 0.42) {
      const q = (T - c.putT) / 0.42,
        w = q < 0.36 ? 0 : Math.exp(-(q - 0.36) * 6) * cos((q - 0.36) * 14);
      y -= q < 0.36 ? 34 * (1 - (q / 0.36) ** 2) : 0;
      sy -= 0.2 * w;
      sx += 0.16 * w;
    }
    // somebody painted in a single picture breathes a little
    if (im.still && !FX.calm && c.act <= 0) sy += 0.012 * sin(T * 2.7 + c.x);
    // a new upgrade: down in the old clothes, white for a blink, up in the new ones
    const nw = LOOKS.snap(c, T - (c.newT ?? -9), c.form > 3);
    sx *= nw.sx;
    sy *= nw.sy;
    if (nw.old) [im, row, fr] = nw.old;
    g.save();
    g.translate(c.x + x, c.y + y);
    if (r) g.rotate(r);
    g.scale(sx, sy);
    sprite(g, im, row, fr, 0, 0, h, fl);
    if (nw.white) shade(g, im, row, fr, 0, 0, h, '#ffffff', nw.white, fl);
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
      if (q.hand && !FX.calm && FX.shows() < 40 && T - (c.fl0 ?? -9) > 0.2) {
        c.fl0 = T;
        const d = c.face < 0 ? -1 : 1,
          X = c.x + d * 21 * s,
          Y = c.y - 33 * s,
          A = cs(c);
        FX.show(0.1, (g, u) => {
          const z = 1 - (1 - u) ** 2,
            a = 1 - u;
          g.translate(X, Y);
          g.rotate(d * 0.3);
          g.fillStyle = A[1];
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
  // a frame of a figure in one flat color. The last 140 are kept, because painting them again every time is slow
  const SHADES = new Map();
  let ims = 0;
  function shade(g, im, row, col, x, y, h, color, al = 1, flip) {
    if (!im.ok || al <= 0) return;
    const f = (col % 6) | 0,
      id = `${(im.nr ??= ++ims)}/${row}/${f}/${color}`;
    let e = SHADES.get(id);
    if (e) SHADES.delete(id);
    else {
      const cw = im.naturalWidth / (im.room.cols || 6),
        ch = im.naturalHeight / (im.room.rows || 4),
        z = Math.min(1, 170 / ch);
      e = document.createElement('canvas');
      e.width = Math.ceil(cw * z);
      e.height = Math.ceil(ch * z);
      const q = e.getContext('2d');
      q.imageSmoothingQuality = 'high';
      q.drawImage(im, f * cw, row * ch, cw, ch, 0, 0, e.width, e.height);
      q.globalCompositeOperation = 'source-in';
      q.fillStyle = color;
      q.fillRect(0, 0, e.width, e.height);
      if (SHADES.size > 140) SHADES.delete(SHADES.keys().next().value);
    }
    SHADES.set(id, e);
    h /= im.room.size;
    const w = (h * im.naturalWidth * (im.room.rows || 4)) / (im.naturalHeight * (im.room.cols || 6));
    g.save();
    g.globalAlpha *= al;
    g.translate(x, y);
    if (flip) g.scale(-1, 1);
    g.drawImage(e, -w / 2, -h * im.room.feet, w, h);
    g.restore();
  }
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
          h = (c.form > 3 ? 126 : 114) * s,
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
        sprite(
          g,
          ...LOOKS.frame(c, im, there ? 1 : 0, there ? clamp(((u - 0.16) / 0.68) * 6, 0, 5.99) : 0, t),
          X,
          Y + (1 - up) * 62 * s,
          h,
          c.face < 0
        );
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
          h = (c.form > 3 ? 126 : 114) * s,
          im = formPic(c.id, c.form > 3 ? c.path : c.form);
        FX.floor(g, c, sc(c.y), t, cs(c)[0]);
        for (let i = 3; i--;) {
          const q = Math.max(0, z - i * 0.16);
          silhouette(g, ...LOOKS.frame(c, im, 1, 3, 0), c.x + (dash.x - 26 - c.x) * q, c.y + (dash.y + 6 - c.y) * q, h, cs(c)[0], 0.16);
        }
        sprite(g, ...LOOKS.frame(c, im, 1, clamp(u * 7.5, 0, 5.99), t), x, y, h, dash.x < c.x);
        return;
      }
    }
    const f4 = c.form > 3;
    let im = formPic(c.id, f4 ? c.path : c.form);
    const s = sc(c.y),
      h = (f4 ? 126 : 114) * s,
      col = cs(c),
      f = c.form;
    let row = 0,
      fr = (t * 7 + (c.uid || 0) * 1.7) % 6;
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
    if (S) [im, row, fr] = LOOKS.frame(c, im, row, fr, t);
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
    // what was inside another demon is a little too big for a moment, then settles in
    if (e.pop > 0) e.inT ??= T;
    const fresh = e.inT === undefined || FX.calm ? 1 : 1 + 0.16 * clamp(1 - (T - e.inT) / 0.13);
    const hop = e.fly
      ? 34 * s + sin(t * 3 + e.id) * 5
      : e.fly2 && (!e.fly2.slow || e.fly2.fans)
        ? sin(Math.min(1, e.fly2.t) * Math.PI) * (e.fly2.fans ? 78 : 54) * s
        : e.up > 0
          ? sin(Math.min(1, e.up / 1.1) * Math.PI) * 40 * s
          : e.dance > 0
            ? Math.abs(sin(t * 9 + e.id)) * 11 * s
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
    const since = T - (e.hitT ?? -9);
    g.save();
    if (!FX.calm) {
      const big = e.boss ? 0.3 : B.kinds[e.kind].big ? 0.5 : 1,
        w = since < 0.24 ? Math.exp(-since * 13) * cos(since * 24) * big : 0,
        go = row === 0 && !e.fly && !(e.stun > 0 || e.ice > 0 || e.nap > 0) ? 1 : 0,
        a = (((t - e.born) * sp * Math.PI) / 3) * (slow ? 0.45 : 1),
        Y = e.y + 2 - hop;
      g.translate(e.x + (e.hitD || 0) * 3 * Math.abs(w), Y - go * Math.abs(sin(a)) * 2.2 * s);
      g.rotate(go * sin(a) * 0.055 + (e.hitD || 0) * 0.06 * w + STORM.tilt(e) * (e.face < 0 ? -0.9 : 0.9));
      g.scale((1 + 0.12 * w) * fresh, (1 - 0.12 * w) * fresh);
      g.translate(-e.x, -Y);
    }
    sprite(g, im, row, fr, e.x, e.y + 2 - hop, h * (0.4 + 0.6 * rise), fl, rise * hid);
    const tc = FX.tint(e);
    if (tc) shade(g, im, row, fr, e.x, e.y + 2 - hop, h, tc[0], tc[1] * rise, fl);
    if (e.ally) shade(g, im, row, fr, e.x, e.y + 2 - hop, h, '#ff5fae', 0.38, fl);
    if (since < 0.08) shade(g, im, row, fr, e.x, e.y + 2 - hop, h, '#ffffff', (FX.calm ? 0.25 : e.boss ? 0.35 : 0.62) * hid, fl);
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
  }
  function rift(t) {
    let big = (S && S.seal > 0 ? 0.45 + 0.55 * STORM.open() : 1) + (bossIn > 0 ? 0.5 : 0) + (S && S.queue.length ? 0.12 : 0);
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
      n = Math.ceil((S ? S.voices / S.full : 1) * all),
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
  // out: the show is lost, the light sticks go out in three steps
  function crowd(t, out) {
    g.save();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    FEEL.crowd(g, {
      W,
      H,
      t,
      b: bn,
      fans: out ? Math.min(S.fans, Math.max(0, 3 - Math.ceil(out * 4))) : S.fans,
      seal: !out && (S.seal > 0 || wonT > 0)
    });
    g.restore();
  }
  // the dark comes from the stage and runs over the whole map
  function dark(u) {
    const [x, y] = Sim.MAP.goal,
      X = (ox + x * k) * dpr,
      Y = (oy + y * k) * dpr,
      far = Math.hypot(cv.width, cv.height),
      r = far * u * u * (3 - 2 * u) * 1.5 + 1,
      G = g.createRadialGradient(X, Y, 0, X, Y, r);
    G.addColorStop(0, 'rgba(8,3,26,.68)');
    G.addColorStop(0.62, 'rgba(8,3,26,.62)');
    G.addColorStop(1, 'rgba(8,3,26,0)');
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = G;
    g.fillRect(0, 0, cv.width, cv.height);
    g.restore();
  }
  // before the first wave: three soft lights run from the Rift to the stage and show the way
  function roadLights(t) {
    const u = (t / 2) % 1;
    g.save();
    // the first one is the biggest, the others follow it
    for (let i = 2; i >= 0; i--) {
      const v = u * 1.12 - i * 0.04;
      if (v <= 0 || v >= 1) continue;
      const [x, y] = Sim.at(v * Sim.LEN),
        m = (a, b) => Math.round(a + (b - a) * v),
        // violet at the Rift, gold at the stage
        c = '#' + [m(150, 255), m(70, 190), m(255, 40)].map(n => n.toString(16).padStart(2, '0')).join(''),
        z = (1 - i * 0.22) * sc(y) * Math.min(1, v * 9, (1 - v) * 9);
      const G = g.createRadialGradient(x, y, 0, x, y, 30 * z + 0.1);
      G.addColorStop(0, FX.hexA(c, 0.95));
      G.addColorStop(0.35, FX.hexA(c, 0.6));
      G.addColorStop(1, FX.hexA(c, 0));
      g.fillStyle = G;
      g.beginPath();
      g.arc(x, y, 30 * z, 0, TAU);
      g.fill();
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(x, y, 6 * z, 0, TAU);
      g.fill();
    }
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
    around(g);
    const mw = 720 * k * dpr,
      mh = 405 * k * dpr,
      mx = ox * dpr + jx,
      my = oy * dpr + jy;
    g.drawImage(bg, mx, my, mw, mh);
    // the lights over the hall only come on when something big happens
    if (!FX.calm && cheer > 0) {
      const on = Math.min(1, cheer);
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
        G.addColorStop(0, FX.hexA(c, (0.1 + 0.04 * bt) * on));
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
    STORM.tick(S, mode === 'run' && !paused ? dt * save.speed : 0);
    rift(t);
    if (S && S.seal > 0) FEEL.stitches(g, t, Math.min(1, S.seal * 2) * (1 - STORM.open()));
    g.save();
    g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 15; i++) {
      const d = ((i / 15 + t * 0.035) % 1) * Sim.LEN,
        [x, y] = Sim.at(d, i);
      FX.blob(g, C.stages[stage].glow[0], x, y, 5 * sc(y), 0.5);
    }
    g.restore();
    if (S && !S.wave && S.phase === 'build' && !FX.calm) roadLights(t);
    if (handTo && !hold) {
      // the first show: a good place for the first fighter
      const u = (t * 0.8) % 1;
      g.save();
      g.strokeStyle = '#fff';
      for (const [r, a] of [
        [26, 0.9],
        [26 + 20 * u, 0.8 * (1 - u)]
      ]) {
        g.globalAlpha = a;
        g.lineWidth = 3;
        g.beginPath();
        g.ellipse(...handTo, r, r / 1.6, 0, 0, TAU);
        g.stroke();
      }
      g.restore();
    }
    const crew = S ? S.crew : [];
    if (sel) {
      const R = Math.min(460, S.rangeOf(sel)),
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
    FX.draw(g, 0);
    if (S)
      for (const p of S.pools) {
        g.save();
        (p.thorn ? FX.thicket : FX.pool)(g, p, cs(p.c), sc(p.y), t);
        g.restore();
      }
    if (S) for (const r of S.ropes) FX.rope(g, r, t);
    // lost: how far the lights are out, 0 to 1. Won: the Honmoon closes over the map
    const out = S && S.over && !S.won ? (over > 0 ? clamp(1 - over / DARK) : 1) : 0,
      safe = S && wonT > 0 ? Math.max(0.6, B.crowd.t - 2.8 + wonT) : 0;
    if (out) FEEL.torn(g, out, t);
    else if (S) FEEL.honmoon(g, {t, fans: S.fans, seal: safe || S.seal});
    if (safe) FEEL.stitches(g, t, 1);
    theStage(t);
    if (safe) FEEL.victory(g, 1 - wonT / (FX.calm ? 1.6 : 2.8), t);
    STORM.ground(g);
    const L = crew.map(c => [c.y - (Math.max(...c.t) > 4 ? 6 : 0), 0, c]); // big wings and capes go behind a neighbor's face
    STORM.join(L);
    if (S) for (const e of S.foes) if (e.d >= 0 && !e.dead) L.push([e.y, 1, e]);
    L.push([Sim.MAP.at[1], 2, 0]);
    L.sort((a, b) => a[0] - b[0]);
    for (const [, q, o] of L)
      q === 3
        ? STORM.fan(g, o)
        : q === 2
          ? STAGE.prop(g, !!S && S.prop <= 0 && !(wonT > 0), t, S ? S.prop / S.propCd : 0)
          : q
            ? demon(o, S.t)
            : fighter(o, t);
    if (S && S.prop <= 0 && !(wonT > 0)) STAGE.sign(g, t);
    STORM.sky(g);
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
    if (S && (safe || S.seal > 0) && !out) FEEL.honmoon(g, {t, fans: 0, seal: safe || S.seal, front: 1});
    FX.draw(g, 1);
    if (hold) drawHold(t);
    weather(t);
    if (out) dark(out);
    crowd(t, out);
    glow();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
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
  let shown = save.echo, // the echoes on the counter, and while it runs up: {from, now, t}
    tally = null;
  function countUp(dt) {
    if (!tally) return;
    tally.t += dt;
    const u = clamp(tally.t / 0.8);
    tally.now = Math.round(tally.from + (save.echo - tally.from) * (1 - (1 - u) ** 3));
    if (!S) $('cash').querySelector('b').textContent = fmt(tally.now);
    if (u >= 1) tally = null;
  }
  function hud() {
    document.body.classList.toggle('rich', !!S && S.hype >= 1000);
    if (!S && save.echo !== shown) {
      // more echoes than the last time: they are counted up
      tally = save.echo > shown && mode === 'home' && !FX.calm ? {from: tally ? tally.now : shown, now: tally ? tally.now : shown, t: -0.3} : null;
      shown = save.echo;
    }
    $('cash').innerHTML = S ? ic('spark') + `<b>${hyp(S.hype)}</b>` : ic('echo') + `<b>${fmt(tally ? tally.now : save.echo)}</b>`;
    $('cash').setAttribute('aria-label', S ? 'Hype' : 'Echoes');
    if (S) {
      // on an empty road the wave that comes, the same number as on the maps and on the button
      const w = Math.max(1, S.phase === 'build' && !(S.won && !S.endless) ? S.wave + 1 : S.wave),
        n = (w - 1) % 10;
      $('where').innerHTML =
        `<b>Wave ${w}${S.endless ? '' : `<small>/${S.goal}</small>`}</b><i class="track" aria-label="Boss in ${9 - n} waves">${Array.from({length: 10}, (_, i) => `<u class="${i < n ? 'on' : i === n ? 'now' : ''}${i === 9 ? ' boss' : ''}"></u>`).join('')}</i>`;
      const v = $('voices'),
        q = STORM.souls(S);
      v.innerHTML = ic('note') + `<b>${q}</b>`;
      v.setAttribute('aria-label', `${q} ${C.voiceWord} left`);
      v.classList.toggle('low', q <= 9);
    } else $('where').innerHTML = `<b class="logo">${esc(C.title)}</b>`;
  }

  /* ---- the maps: six posters, what waits on them, and what is yours for good. The boxes are in home.js ---- */
  // nobody has come as far as wave 5 here: one tap and the show begins, on Rehearsal
  const newcomer = () => green() && !Object.keys(save.shows).length;
  let opened = 0; // the map that has opened since the last visit: its lock bursts
  function ribbon(i) {
    const h = save.shows[i];
    if (h) return h.won && !h.endless ? {ribbon: 'Won', kind: 'won'} : {ribbon: `Wave ${h.w}`, kind: 'wait'};
    if (newcomer()) return i ? {} : {ribbon: 'Start here', kind: 'first'};
    return i < save.open && !save.mapBest[i] ? {ribbon: 'New', kind: 'new'} : {};
  }
  // Redrawn every minute and when another window saves: then nothing may move. stick: {map, n}, a light stick that is new. lock: a map that has just opened
  function drawHome({stick, lock} = {}) {
    put(
      $('maps'),
      HOME.maps(
        C.stages.map((q, i) => ({
          name: q.name,
          short: q.short,
          pic: file(`art/mini-${i + 1}.webp`),
          open: i < save.open,
          lit: save.lit[i],
          fresh: stick?.map === i ? stick.n : 0,
          opens: !!lock && lock === i,
          ...ribbon(i)
        }))
      )
    );
    put($('menu'), HOME.menu({due: save.due, news: news()}));
    face($('menu').querySelector('[data-face]'), TRIO[0], look(TRIO[0]));
  }
  // Coming to the maps: the posters pop in, then what the last show brought: the light stick, the new map, the gift
  let visit = 0;
  function arrive() {
    const n = ++visit,
      z = got && !got.seen ? got : {},
      lock = opened,
      later = (ms, f) => setTimeout(() => n === visit && mode === 'home' && $('load').hidden && f(), ms);
    if (got) got.seen = true;
    opened = 0;
    drawHome({stick: z.stick && {map: z.map, n: z.stick}, lock: !FX.calm && lock});
    hud();
    const box = $('maps');
    box.classList.remove('comes');
    $('menu').classList.remove('hop');
    if (!FX.calm) {
      void box.offsetWidth;
      box.classList.add('comes');
    }
    if (z.stick)
      later(620, () => {
        play('gift', 0.8);
        spray(box.children[z.map]?.querySelectorAll('.wand')[z.stick - 1], 7);
      });
    if (lock) later(560, () => play('shatter', 0.5));
    if (z.due && save.due) later(z.stick || lock ? 1100 : 600, () => $('menu').classList.add('hop'));
    // the first gift ever: a finger shows where it is
    $('hand').hidden = true;
    if (save.due && !save.met._gift) later(1500, pointGift);
  }
  function pointGift() {
    const b = $('dues'),
      h = $('hand');
    if (!b || !$('sheet').hidden) return;
    save.met._gift = 1;
    keep();
    const x = $('menu').offsetLeft + b.offsetLeft + b.offsetWidth * 0.6,
      y = $('menu').offsetTop + b.offsetTop + b.offsetHeight * 0.55,
      at = (d, o) => ({transform: `translate(${x + d}px,${y + d}px)`, opacity: o});
    h.hidden = false;
    h.getAnimations?.().forEach(a => a.cancel());
    h.animate?.(FX.calm ? [at(0, 1), at(0, 1)] : [at(14, 1), at(0, 1), at(14, 1)], {duration: 900, iterations: Infinity, easing: 'ease-in-out'});
  }
  // a tap on a poster: the show that waits there, or how hard the new one shall be
  function tapPoster(b, i) {
    if (i >= save.open) {
      play('no', 0.4);
      nudge(b);
      const e = $('maps').children[save.open - 1];
      e.classList.add('look');
      setTimeout(() => e.classList.remove('look'), 1500);
      return HOME.plus(`Beat ${C.boss.short} on ${C.stages[save.open - 1].name} first. He comes on wave 10.`, 1);
    }
    play('tap', 0.7);
    save.map = i;
    pic(`map-${i + 1}`);
    if (save.shows[i] && !saved(i)) end(i);
    if (save.shows[i]) showWait(i);
    else if (newcomer()) curtain(() => startOver(i, 0));
    else showTiers(i);
  }
  const put = (e, h) => {
    if (e.dataset.h !== h) {
      e.dataset.h = h;
      e.innerHTML = h;
    }
  };
  let cashAt = 0;
  // Moves to tap, bottom left: the crew's moves, then one button for every kind of fighter on the map who has a move
  function drawMoves(force) {
    if (!S) return;
    const box = $('moves'),
      own = [...new Set(S.crew.filter(S.canBig).map(c => c.id))],
      L = C.moves.filter(m => S.moves[m.id]),
      key = L.map(m => m.id).join() + '/' + own.join();
    if (key !== shownMoves || force) {
      shownMoves = key;
      box.innerHTML =
        L.map(
          m =>
            `<button data-m="${m.id}" style="--c:${m.color}" aria-label="${esc(m.name)}"><i>${pi('m-' + m.id)}</i><b>${esc(m.short || m.name)}</b><em></em></button>`
        ).join('') +
        own
          .map(
            id =>
              `<button data-big="${id}" style="--c:${WHO[id].colors[0]}"><i>${pi(kindOf(id) + 0)}</i><b>${esc(nick(WHO[id]))}</b><em></em></button>`
          )
          .join('');
    }
    for (const e of box.children) {
      let cd, all;
      if (e.dataset.m) {
        cd = S.moves[e.dataset.m].cd;
        all = B.moves[e.dataset.m].cd;
      } else {
        const c = mover(e.dataset.big);
        if (!c) continue;
        cd = c.big;
        all = S.bigCd(c);
        e.setAttribute('aria-label', `${WHO[c.id].name}: ${bigName(c)}`);
      }
      dial(e, cd, all);
    }
  }
  // the one of this kind whose move is ready first
  const mover = id => S.crew.filter(c => c.id === id && S.canBig(c)).sort((a, b) => a.big - b.big)[0];
  function dial(e, cd, all) {
    const t = cd > 0 ? String(Math.ceil(cd)) : '',
      em = e.querySelector('em');
    e.style.setProperty('--u', clamp(cd / all) * 100 + '%');
    e.classList.toggle('ready', cd <= 0);
    e.classList.toggle('cool', cd > 0);
    if (em.textContent !== t) em.textContent = t;
  }

  /* ---- the shop at the side, and putting fighters on the map ---- */
  const shop = $('shop'),
    AIM = {first: 'First', last: 'Last', strong: 'Strongest', close: 'Closest'},
    WHYNOT = {
      road: 'Not on the road.',
      near: 'Too close to something else.',
      edge: 'Too close to the edge.',
      head: 'Their head would hide the road here.'
    };
  const LIFT = 30; // a dragged fighter floats this far above the finger, or the hand would hide them
  let hold = null; // the fighter being placed: {id, x, y, why, by: 'drag' or 'tap', seen}
  function buildShop() {
    shop.innerHTML = S.roster
      .map(
        ({id}) =>
          `<button class="sc" data-buy="${id}" style="--c:${WHO[id].colors[0]}"><canvas></canvas><small>${esc(nick(WHO[id]))}</small><span class="job">${esc(WHO[id].job)}</span><i class="eye"></i><i class="have"></i><b class="p"></b></button>`
      )
      .join('');
    shop.scrollTop = 0;
    shopSize();
    for (const e of shop.children) face(e.querySelector('canvas'), e.dataset.buy, S.roster.find(r => r.id === e.dataset.buy).form);
    drawShop();
  }
  // Cards share the height. When there are too many, half a row stays in sight, so it is clear that there is more
  function shopSize() {
    if (!S || !shop.children.length) return;
    const h = TV.h - ($('play').offsetHeight || 60) - 24,
      rows = Math.ceil(shop.children.length / 2),
      gap = 7,
      each = (h + gap) / rows - gap;
    let c = Math.min(104, each);
    if (each < (document.body.classList.contains('tall') ? 62 : 74)) {
      const n = Math.max(2, Math.floor((h - 30) / (72 + gap)));
      c = (h - gap * n) / (n + 0.45);
    }
    shop.style.setProperty('--ch', c.toFixed(1) + 'px');
  }
  // Hidden and armoured ones: as long as nobody on the map can answer them, the shop and the upgrades mark who could
  const SOLVED = {sneak: c => c.f.see || c.f.radar, bell: c => c.f.pierce || c.kind === 'slam' || c.kind === 'bolt'};
  let asked = [];
  const asks = () =>
      Object.keys(SOLVED).filter(
        q => (S.plan?.n[q] || S.queue.some(e => e.k === q) || S.foes.some(e => e.kind === q && !e.dead)) && !S.crew.some(SOLVED[q])
      ),
    answer = id =>
      asked.some(q => {
        const by = C.demonAsk[q][1][id];
        return by === '' || (by && !S.crew.some(c => c.id === id));
      }),
    // the step of this branch that answers, or 0
    wanted = (c, i) => Math.max(0, ...asked.map(q => C.demonAsk[q][1][c.id]).map(by => (by && by[0] === i && c.t[i] < by[1] ? by[1] : 0)));
  function drawShop() {
    asked = asks();
    for (const e of shop.children) {
      const id = e.dataset.buy,
        y = S.whyNot(id),
        n = S.crew.filter(c => c.id === id).length;
      e.className = `sc${y ? ' ' + y : ' can'}${hold?.id === id ? ' hold' : ''}${e.classList.contains('first') ? ' first' : ''}`;
      put(e.querySelector('.eye'), answer(id) ? ic('target') : '');
      put(e.querySelector('.p'), y === 'max' ? 'All 3 here' : y === 'full' ? 'Full' : ic('spark') + S.price(id));
      put(e.querySelector('.have'), '<u></u>'.repeat(n));
      e.setAttribute('aria-label', `${WHO[id].name}, ${WHO[id].job}, ${S.price(id)} hype`);
    }
  }
  function take(id, by) {
    const y = S.whyNot(id),
      w = WHO[id];
    if (y) {
      play('no', 0.5);
      nudge(shop.querySelector(`[data-buy=${id}]`));
      tip(
        y === 'max'
          ? `You have three of ${nick(w)} already.`
          : y === 'full'
            ? 'The map is full. Sell somebody first.'
            : `${nick(w)} costs ${S.price(id)} hype. ${w.does}`,
        3
      );
      return false;
    }
    sel = null;
    drawPanel();
    const q = S.roster.find(r => r.id === id);
    hold = {
      id,
      by,
      seen: false,
      why: 'edge',
      x: 0,
      y: 0,
      R: Sim.attack({kind: q.kind, form: q.form, t: [0, 0, 0]}).range * (1 + B.boosts.reach[0] * (S.boost.reach || 0))
    };
    play('tap', 0.7);
    if (by === 'tap') tip(S.boss ? `Tap the map to place ${nick(w)}.` : `${nick(w)}, ${w.job.toLowerCase()}. ${w.does} Tap the map to place.`, 5);
    drawGo();
    drawShop();
    return true;
  }
  // may somebody stand here? The rules decide, and nobody may hide behind the buttons, or behind the counters where those lie on the map
  function mayStand(id, x, y) {
    const why = S.canPlace(id, x, y);
    if (why) return why;
    // the counters, the messages and the buttons that lie on the map, in the game's own measure
    taken ||= ['voices', 'cash', 'box', 'right', 'acts'].map(id => {
      const r = $(id).getBoundingClientRect(),
        a = spot({clientX: r.left, clientY: r.top}),
        b = spot({clientX: r.right, clientY: r.bottom});
      return r.width > 6 ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])] : null;
    });
    const X = ox + x * k,
      Y = oy + y * k,
      up = 80 * sc(y) * k;
    return taken.some(q => q && X + 12 > q[0] && X - 12 < q[2] && Y > q[1] + 4 && Y - up < q[3] - 5) ? 'edge' : '';
  }
  // p: the finger, in the game's own measure. A free place right next to it is good enough
  function holdAt(p, up = 0) {
    const x = (p[0] - ox) / k,
      y = (p[1] - up - oy) / k;
    taken = null;
    Object.assign(hold, {x, y, seen: p[0] < W, why: mayStand(hold.id, x, y)});
    if (hold.why)
      for (const r of [4, 8, 12])
        for (let i = 0; i < 8; i++) {
          const X = x + cos((i * TAU) / 8) * r,
            Y = y + sin((i * TAU) / 8) * r;
          if (!mayStand(hold.id, X, Y)) return Object.assign(hold, {x: X, y: Y, why: ''});
        }
  }
  function letGo() {
    hold = null;
    drawGo();
    drawShop();
  }
  // let the fighter down here. After a drag a bad place gives them back, after a tap the player may try again
  function drop() {
    const {id, x, y, why, by, seen} = hold;
    if (seen && !why && S.hire(id, x, y)) {
      tip('');
      return letGo();
    }
    if (seen) {
      play('no', 0.5);
      tip(WHYNOT[why] || 'Not here.', 2.4);
    }
    if (by === 'drag' || !seen) letGo();
  }
  function drawHold(t) {
    if (!hold.seen) return;
    const {id, x, y, why, R} = hold,
      f = save.forms[id],
      s = sc(y);
    g.save();
    g.fillStyle = why ? 'rgba(255,60,90,.28)' : 'rgba(255,255,255,.17)';
    g.strokeStyle = why ? '#ff5a78' : '#fff';
    g.lineWidth = 2.4;
    g.beginPath();
    g.ellipse(x, y, R, R / Sim.FLAT, 0, 0, TAU);
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(10,4,30,.45)';
    g.beginPath();
    g.ellipse(x, y, 22 * s, 10 * s, 0, 0, TAU);
    g.fill();
    g.globalAlpha = why ? 0.6 : 1;
    sprite(g, formPic(id, f), 0, (t * 7) % 6, x, y, 114 * s);
    g.restore();
  }
  // Fingers and mouse on the shop. Up and down scrolls, sideways picks a fighter up. A mouse always picks up, it has a wheel to scroll
  let press = null,
    shutAt = -999; // when the upgrades closed
  shop.addEventListener('pointerdown', ev => {
    if (!S || S.over || press || ev.button > 0 || performance.now() - shutAt < 350) return;
    const p = spot(ev);
    press = {
      id: ev.target.closest('[data-buy]')?.dataset.buy,
      n: ev.pointerId,
      p,
      last: p,
      top: shop.scrollTop,
      how: '',
      v: 0,
      touch: ev.pointerType !== 'mouse'
    };
    try {
      shop.setPointerCapture(ev.pointerId);
    } catch {}
  });
  shop.addEventListener('pointermove', ev => {
    const q = press;
    if (!q || q.n !== ev.pointerId || !S) return;
    const p = spot(ev),
      dx = p[0] - q.p[0],
      dy = p[1] - q.p[1];
    if (!q.how) {
      if (Math.hypot(dx, dy) < 9) return;
      const long = shop.scrollHeight > shop.clientHeight + 4;
      if (q.touch && long && Math.abs(dy) > Math.abs(dx)) q.how = 'scroll';
      else q.how = q.id && take(q.id, 'drag') ? 'drag' : 'no';
    }
    if (q.how === 'scroll') {
      shop.scrollTop = q.top - dy;
      q.v = 0.6 * q.v + 0.4 * (q.last[1] - p[1]);
      // the finger leaves the shop for the map: that is a drag after all
      if (q.id && p[0] < W - 8) q.how = take(q.id, 'drag') ? 'drag' : 'no';
    }
    if (q.how === 'drag' && hold) holdAt(p, q.touch ? LIFT : 0);
    q.last = p;
  });
  shop.addEventListener('pointerup', ev => {
    const q = press;
    if (!q || q.n !== ev.pointerId) return;
    press = null;
    if (!S) return;
    if (q.how === 'drag' && hold) drop();
    else if (q.how === 'scroll') glideShop(q.v);
    else if (!q.how && q.id) tapCard(q.id);
  });
  shop.addEventListener('pointercancel', () => {
    if (press?.how === 'drag' && hold) letGo();
    press = null;
  });
  // the keyboard has no pointer
  shop.addEventListener('click', ev => {
    const b = ev.target.closest('[data-buy]');
    if (b && S && !ev.detail) tapCard(b.dataset.buy);
  });
  const tapCard = id => (hold?.id === id ? letGo() : take(id, 'tap'));
  function glideShop(v) {
    if (Math.abs(v) < 0.6 || press || FX.calm) return;
    shop.scrollTop += v;
    requestAnimationFrame(() => glideShop(v * 0.93));
  }

  /* ---- the big button: start, speed, next wave ---- */
  const TRI = n =>
    `<svg viewBox="0 0 ${10 + n * 11} 24" class="tri" aria-hidden="true">${Array.from({length: n}, (_, i) => `<path d="M${4 + i * 11} 4v16l12-8z"/>`).join('')}</svg>`;
  function drawGo() {
    if (!S) return;
    const e = $('go'),
      n = $('skip'),
      how = hold ? 'drop' : S.phase === 'build' || choosing() ? 'start' : 'speed';
    e.className = how;
    put(e, how === 'drop' ? ic('x') + '<span>Cancel</span>' : how === 'start' ? TRI(1) : TRI(save.speed));
    e.setAttribute(
      'aria-label',
      how === 'drop' ? 'Cancel' : how === 'start' ? (S.phase === 'build' ? 'Start the wave' : 'Go on') : 'Game speed ' + save.speed
    );
    n.hidden = how !== 'speed';
    n.disabled = !S.canGo();
    document.body.classList.toggle('building', S.phase === 'build');
    // in the very first show the next wave waits for the green button, so it glows
    document.body.classList.toggle('calls', rookie && S.phase === 'build' && S.wave > 0 && S.wave < 5);
    document.body.classList.toggle('holding', !!hold);
    document.body.classList.toggle('wins', wonT > 0);
  }
  function pressGo() {
    if (wonT > 0) return; // everybody cheers, the window comes by itself
    if (hold) return letGo();
    // the show waits while somebody is picked: the button means go on
    if (choosing()) {
      sel = null;
      drawPanel();
      if (S.phase !== 'build') return drawGo();
    }
    if (S.phase === 'build') {
      if (S.won && !S.endless) return showWin();
      if (!S.crew.length) {
        play('no', 0.4);
        return tip('Put a fighter on the map first.', 2.6);
      }
      if (S.go()) play('open', 0.5);
    } else {
      save.speed = (save.speed % 3) + 1;
      keep();
      play('tap', 0.7);
    }
    drawGo();
  }

  /* ---- what happened in the shop, and winning ---- */
  function changed(e) {
    const c = e.c;
    if (e.k === 'cleared') {
      coins();
      if (calm()) store();
      return;
    }
    if (e.k === 'won') return won();
    if (e.k === 'sold') {
      if (sel === c) sel = null;
      drawPanel();
    } else {
      const col = cs(c);
      if (e.k !== 'hired') c.show = 1;
      if (e.k === 'level') play(e.step > 3 ? 'r3' : 'gift', 0.6);
      if (e.step === 5 || e.k === 'final') {
        const f = formOf(c);
        cutin = {
          ...eyes(c.id, f),
          t: 0,
          T: 1.8,
          c: col[0],
          name: e.k === 'final' ? formName(WHO[c.id], f) : TREE(c.id).ups[e.path][4][0],
          sub: e.k === 'final' ? formDoes(WHO[c.id], f) : WHO[c.id].name
        };
        punch(c.x, c.y, 1.04);
        cheer = Math.max(cheer, 2);
      }
      drawPanel();
      if (sel === c && e.k !== 'hired') {
        const b = $('panel').querySelector(`[data-up="${e.k === 'final' ? 'final' : e.path}"]`);
        bump(b, 1.05);
        spray(b?.querySelector('.cost'), 8);
      }
    }
    hud();
    drawShop();
    drawMoves();
    drawActs(true);
    if (calm()) store();
  }
  function coins() {
    hud();
    drawGo();
    $('cash').animate?.(
      [
        {scale: 1.1, filter: 'brightness(1.5)'},
        {scale: 1, filter: 'none'}
      ],
      {duration: 380, easing: 'ease-out'}
    );
  }
  // after a win: the next map, if this show has opened it
  const nextMap = () => (S && S.won && opened === S.map + 1 ? opened : 0);
  // the first Gwi-Ma on a map opens the next one, right away, so nothing is lost if the page is closed
  function bossGone(e) {
    sync();
    const next = S.map + 1,
      fresh = next < C.stages.length && save.open <= next;
    if (fresh) {
      opened = next;
      save.open = next + 1;
      keep();
    }
    if (e.w === S.goal) return;
    banner(`${C.boss.short} ran away!`, fresh ? `New map: ${C.stages[next].name}` : '3 souls come home.', 'win');
  }
  const paper = (n, y = 60) => {
    for (let i = 0; i < n; i++)
      FX.add('paper', Math.random() * 720, 10 + Math.random() * y, {
        vy: 40 + Math.random() * 60,
        vx: (Math.random() - 0.5) * 40,
        vr: 5,
        T: 3 + Math.random() * 1.5,
        s: 5,
        c: ['#ffd75a', '#ff7ad9', '#7fe9ff', '#fff'][i % 4]
      });
  };
  let wonT = 0;
  const victory = () => wonT > 0 || !!(S && S.won && !S.endless);
  function won() {
    // everything earned so far is paid and saved now, so nothing is lost if the page is closed on the next sheet
    sync();
    if (!mine()) return;
    const packs = pay(S.map);
    store();
    keep();
    if (packs) LINK.packs(packs);
    hold = null;
    sel = null;
    wonT = FX.calm ? 1.6 : 2.8;
    drawPanel();
    drawGo();
    hush();
    document.body.classList.add('wins');
    $('bravo').querySelector('span').textContent = `${C.stages[S.map].name} is safe.`;
    cheer = 7;
    for (const c of S.crew) c.show = 4;
    song('win', 'main');
    paper(120, 120);
    FX.ringWave(...Sim.MAP.goal, 420, '#ffd75a', 12, 1, 0.9);
  }
  /* ---- the windows around a show. The words and boxes are in home.js, here they get their data ---- */
  const win = (n, d) => {
    // a new window does not listen for a moment: the second tap of a hurried finger was meant for the button before it
    const same = !$('sheet').hidden && $('sheet').querySelector('.g-' + HOME.cls[n].split('g-')[1]),
      e = sheet(HOME[n](d), HOME.cls[n]);
    if (!same) quiet(450);
    for (const c of e.querySelectorAll('canvas[data-tall]')) {
      demonPic(c.dataset.demon);
      live.add({cv: c, demon: c.dataset.demon, tall: +c.dataset.tall, feet: +c.dataset.feet, n: +c.dataset.n || 1});
    }
    return e;
  };
  const pays = q => {
    const r = q?.now;
    return r && {e: r.e ? fmt(r.e) : 0, due: r.due, packs: r.packs, gems: r.gems, discs: r.discs, pack: file('../art/pack/1.webp')};
  };
  // the fighter who beat most demons in this show, and the figure for the end windows
  const starOf = () => S.crew.reduce((a, c) => (!a || c.pops > a.pops ? c : a), null),
    figOf = c => (c ? hd(c.id, formOf(c), 'full') : '');
  function showWin() {
    const map = S.map,
      star = starOf(),
      next = nextMap(),
      r = got?.id === run.id ? got : null;
    wonT = 0;
    drawGo();
    paused = true;
    win('won', {
      lit: save.lit[map],
      fresh: r?.stick,
      text: `${C.stages[map].name}, ${C.tiers[S.tier].name}. ${S.voices} of ${S.full} ${C.voiceWord} saved.`,
      star: star && {name: nick(WHO[star.id]), n: fmt(star.pops)},
      fig: figOf(star),
      pay: pays(r),
      next: next && {name: C.stages[next].name, pic: file(`art/mini-${next + 1}.webp`)}
    });
    calmDown();
    if (r?.stick) setTimeout(() => $('sheet').querySelector('.g-won') && play('gift', 0.8), 500);
  }
  // who got through, and who is good against them
  function blame() {
    const [k, q] = Object.entries(thieves).sort((a, b) => b[1].souls - a[1].souls)[0] || [];
    if (!k) return {demon: 'shade', n: 1, text: ''};
    const boss = k === C.boss.id,
      name = C.demons[k],
      all = Object.keys(C.demonAsk[k]?.[1] || {}),
      mine = all.filter(id => save.forms[id]),
      // naming everybody the player has helps nobody
      L = mine.length >= owned().length ? [] : (mine.length ? mine : all).slice(0, 4).map(id => nick(WHO[id]));
    return {
      demon: k,
      n: boss ? 0 : Math.min(3, q.n),
      text:
        (boss ? C.boss.short : `${q.n} ${name}${q.n > 1 ? (/s$/.test(name) ? 'es' : 's') : ''}`) +
        ' got through.' +
        (L.length ? ` Good against ${boss ? 'him' : q.n > 1 ? 'them' : 'it'}: ${L.join(', ')}.` : '')
    };
  }
  // lost: why, what it paid, and the second chance if there is one left
  function showLost() {
    const map = S.map,
      c = chance(map),
      n = S.cleared,
      name = C.stages[map].name,
      r = got?.id === run.id ? got : null;
    paused = true;
    if (S.won)
      win('lost', {
        title: 'What a show!',
        where: name + '.',
        text: `You cleared ${n} waves${r?.isBest ? ', your best so far.' : `. Your best is ${save.mapBest[map]}.`}`,
        fig: figOf(starOf()),
        pay: pays(r)
      });
    else
      win('lost', {
        title: 'The lights went out',
        where: `${name}, wave ${c ? c.w : n + 1}.`,
        ...blame(),
        best: r?.isBest,
        pay: pays(r),
        tip: !B.picks(n) && !r?.due && 'Clear wave 8 for a reward.',
        again: c && `Try wave ${c.w} again`,
        small: c && `${c.souls} souls, ${c.hype} extra hype`
      });
    calmDown();
  }
  // The map a window asks about, and the show that waited there. save.map is not enough: another window may have picked another map since
  let about = {map: 0};
  // Did another window change this map in the meantime? Then the question is asked again with what is true now
  function stale() {
    if (S || save.shows[about.map]?.id === about.id) return false;
    saved(about.map) ? showWait(about.map) : showTiers(about.map);
    return true;
  }
  // a show waits on this map: continue or start over
  function showWait(map) {
    about = {map, id: save.shows[map].id};
    const h = save.shows[map],
      c = chance(map),
      won = h.won && !h.endless,
      name = C.tiers[h.tier].name,
      e = win('wait', {
        name: C.stages[map].name,
        pic: file(`art/map-${map + 1}.webp`),
        tier: h.tier,
        line: c ? `The lights went out in wave ${c.w}.` : won ? `${name}, won!` : `${name}, wave ${h.w}${h.endless ? ', endless' : ` of ${B.goal}`}`,
        souls: c ? undefined : h.souls,
        hype: hyp(h.hype),
        big: c ? `Try wave ${c.w} again` : won ? 'Keep going' : '',
        small: c ? `${c.souls} souls, ${c.hype} extra hype` : won ? 'Endless waves' : ''
      });
    drawCrew(e.querySelector('[data-crew]'), saved(map));
  }
  // your own fighters where they stand
  function drawCrew(cv, z) {
    const L = (z?.d.crew || []).slice(0, z.d.n).sort((a, b) => a.y - b.y),
      ims = L.map(c => formPic(c.id, c.form > 3 ? c.path : c.form)),
      draw = () => {
        if (!cv.isConnected) return;
        const w = cv.clientWidth,
          h = cv.clientHeight,
          d = Math.min(3, Math.max(2, (window.devicePixelRatio || 1) * TV.z)),
          q = w / 720,
          g = cv.getContext('2d');
        cv.width = w * d;
        cv.height = h * d;
        g.scale(d, d);
        g.imageSmoothingQuality = 'high';
        L.forEach((c, i) => {
          g.fillStyle = 'rgba(8,4,28,.45)';
          g.beginPath();
          g.ellipse(c.x * q, c.y * q, 11, 4, 0, 0, TAU);
          g.fill();
          sprite(g, LOOKS.dressed(c, 0, 0) || ims[i], 0, 0, c.x * q, c.y * q, 62); // in the clothes of their upgrades
        });
      };
    LOOKS.load(L);
    draw();
    Promise.all([...ims, ...Object.values(LOOKS.files)].map(i => i.ready)).then(draw);
  }
  // how hard. over: a show on this map ends for it
  function showTiers(map, over) {
    const h = save.shows[map],
      p = over && keeps(map);
    about = {map, id: h?.id};
    win('tiers', {
      title: over ? 'Start over' : C.stages[map].name,
      note: over && `${h.won && !h.endless ? 'Your won show' : `Your show at wave ${h.w}`} ends. ${p}`.trim(),
      back: over && 'map',
      cards: C.tiers.map((q, i) => ({
        ...q,
        souls: Math.round(B.maps[map].souls * B.tiers[i].souls),
        echoes: fmt(Math.round(B.echoes(B.goal, map) * B.tiers[i].pay * sales())),
        lit: save.lit[map] > i
      }))
    });
  }
  // the show stands still
  function pause() {
    if (!S) return;
    paused = true;
    hold = null;
    drawGo();
    const any = S.crew.length || run.had,
      won = S.won && !S.endless;
    win('pause', {
      line: `${C.stages[S.map].name}, ${C.tiers[S.tier].name}, ${won ? 'won' : `wave ${waveNow()}${S.endless ? '' : ` of ${S.goal}`}`}`,
      keep: !any
        ? ''
        : calm()
          ? 'Maps keeps your show as it is now.'
          : `Maps keeps your show. You come back at the start of wave ${save.shows[S.map]?.w || S.wave}.`,
      give: S.won ? 'Finish' : ''
    });
  }
  // one question before a show is ended. On a stage where nobody stands yet there is nothing to ask
  function ask(quits) {
    const map = S.map;
    if (!S.crew.length && !run.had) return curtain(quits ? quit : () => startOver(map, S?.tier));
    const p = keeps(map);
    win('ask', {
      title: quits ? (S.won ? 'Finish?' : 'Give up?') : 'Start over?',
      text: quits
        ? `The show ends here. ${p}`.trim()
        : `This show ends at wave ${waveNow()}. ${p} The stage starts empty, your fighters keep their training.`.replace('  ', ' '),
      yes: quits ? (S.won ? 'Finish' : 'Give up') : 'Start over',
      red: quits
    });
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
  /* ---- a fighter on the map: the upgrades take the place of the shop ---- */
  // Only with the setting "Wait while I choose" does the show stop while somebody is being placed or upgraded
  const choosing = () => !!(S && save.wait && !(wonT > 0) && (sel || hold) && mode === 'run' && !S.over);
  const panel = $('panel');
  panel.innerHTML =
    '<div class="who"><button class="face" data-do="use-move"><canvas></canvas><i></i><em></em></button><div><small></small><b></b></div><button class="x" data-do="unpick" aria-label="Back to the shop"></button></div>' +
    [0, 1, 2]
      .map(
        i =>
          `<button class="br" data-up="${i}"><span class="pic"><canvas data-dm="${i}"></canvas></span><i class="ico"></i><canvas class="nx"></canvas><b></b><span class="tx"></span><i class="pips"><u></u><u></u><u></u><u></u><u></u></i><span class="cost"></span></button>`
      )
      .join('') +
    '<button class="br fin" data-up="final"><i class="ico"></i><b></b><span class="tx"></span><span class="cost"></span></button><div class="foot"><button data-up="aim"><small>Aims at</small><b></b></button><button data-up="sell"><small>Sell</small><b></b></button></div>';
  const PQ = q => panel.querySelector(q),
    BRS = [...panel.querySelectorAll('.br')];
  let faceKey = '';
  // the words for a branch: the short name, the whole line, and why it cannot be bought
  function branch(c, i) {
    const l = c.t[i],
      why = S.why(c, i),
      u = UPS.of(WHO[c.id].attack, i, why === 'max' ? 4 : Math.min(4, l));
    return {
      l,
      why,
      u,
      z: S.stepCost(c, i),
      line:
        why === 'shut'
          ? l
            ? 'Closed. One branch goes past step 2.'
            : 'Closed. You picked the other two.'
          : why === 'taken'
            ? `Another ${nick(WHO[c.id])} has this last step.`
            : why === 'train'
              ? `${u.text}. Train ${nick(WHO[c.id])} to level ${B.treeOpen[l]} between shows to open it.`
              : u.text + '.'
    };
  }
  function finalStep(c) {
    const why = S.whyFinal(c),
      path = c.path || S.roster.find(r => r.id === c.id)?.path;
    if (why === 'none') return null;
    const [name, does] = WHO[c.id].finals[path];
    return {
      why,
      path,
      z: S.finalCost(c),
      name: PA[path].name + ' form',
      line: why === 'step' ? `${name}: buy a step 3 first.` : why === 'taken' ? `Another ${nick(WHO[c.id])} has the final form.` : `${name}. ${does}.`
    };
  }
  function drawPanel() {
    const c = S && sel;
    if (!c && document.body.classList.contains('picked')) shutAt = performance.now();
    document.body.classList.toggle('picked', !!c);
    if (S) LOOKS.tidy(S.crew, c);
    if (!c) return;
    const w = WHO[c.id],
      f = formOf(c),
      sharp = Math.min(3, Math.max(2, (window.devicePixelRatio || 1) * TV.z));
    if (faceKey !== c.uid + '/' + f) {
      faceKey = c.uid + '/' + f;
      panel.style.setProperty('--c', tint(c.id, f));
      PQ('.face canvas').dataset.look = '';
      if (!c.t.some(Boolean)) face(PQ('.face canvas'), c.id, f);
      PQ('.face i').innerHTML = pi(w.attack + 0);
      for (const k of ['shade', 'brolly', 'brolly2', 'sneak', 'hyper']) demonPic(k);
    }
    // with the first upgrade the figure takes the place of the painted face, because that is what changes
    if (c.t.some(Boolean)) LOOKS.paint(PQ('.face canvas'), c, 'bust', sharp);
    put(PQ('.who small'), esc(w.job));
    put(PQ('.who b'), esc(nick(w)));
    PQ('.who b').className = nick(w).length > 6 ? 'long' : '';
    const mv = S.canBig(c),
      fb = PQ('.face');
    fb.classList.toggle('has', mv);
    fb.disabled = !mv;
    dial(fb, mv ? c.big : 0, S.bigCd(c));
    fb.setAttribute('aria-label', mv ? bigName(c) : w.name);
    for (const i of [0, 1, 2]) {
      const e = BRS[i],
        q = branch(c, i);
      const want = q.why ? 0 : wanted(c, i);
      e.className = 'br' + (q.z && S.hype >= q.z ? ' can' : '') + (q.why ? ' ' + q.why : '') + (want ? ' want' : '');
      // how they will look with it
      e.classList.toggle('seen', !q.why);
      if (!q.why) LOOKS.paint(e.querySelector('.nx'), LOOKS.after(c, i), 'next', sharp);
      e.style.setProperty('--k', UPS.COL[q.u.type]);
      put(e.querySelector('.ico'), pi(w.attack + i));
      put(e.querySelector('b'), esc(q.u.short));
      put(e.querySelector('.tx'), esc(q.line));
      [...e.querySelectorAll('.pips u')].forEach((p, n) => (p.className = n < q.l ? 'on' : n === want - 1 ? 'aim' : ''));
      put(e.querySelector('.cost'), q.why === 'max' ? ic('check') : q.why ? ic('lock') : ic('spark') + hyp(q.z));
    }
    const fin = finalStep(c),
      e = BRS[3];
    // the final form shows up once a step 3 is bought, so it is not in the way before
    e.hidden = !fin || fin.why === 'step';
    panel.classList.toggle('four', !e.hidden);
    if (!e.hidden) {
      e.className = 'br fin' + (fin.z && S.hype >= fin.z ? ' can' : '') + (fin.why ? ' ' + fin.why : '');
      e.style.setProperty('--k', PA[fin.path].color);
      put(e.querySelector('.ico'), ic(fin.path));
      put(e.querySelector('b'), esc(fin.name));
      put(e.querySelector('.tx'), esc(fin.line));
      put(e.querySelector('.cost'), fin.why === 'done' ? ic('check') : fin.why ? ic('lock') : ic('spark') + hyp(fin.z));
    }
    put(PQ('[data-up=aim] b'), AIM[c.aim]);
    put(PQ('[data-up=sell] b'), ic('spark') + hyp(S.sellValue(c)));
  }
  // the whole line of an upgrade, in the top row
  const explain = u => {
    if (!S || !sel) return;
    const q = u === 'final' ? finalStep(sel) : branch(sel, +u),
      l = sel.t[+u],
      then = u !== 'final' && !q.why && l < 4 ? UPS.of(WHO[sel.id].attack, +u, l + 1).short : '';
    if (q) tip(q.line + (then ? ` Then: ${then}.` : ''), 4);
  };
  function upgrade(u, b) {
    const c = sel;
    if (u === 'aim') {
      const ks = Object.keys(AIM);
      c.aim = ks[(ks.indexOf(c.aim) + 1) % 4];
      // the next one of this kind does the same, for this show only
      for (const r of S.roster) if (r.id === c.id) r.aim = c.aim;
      if (calm()) store();
      play('tap', 0.7);
    } else if (u === 'sell') {
      const sure = b.dataset.sure === c.uid + '';
      // somebody who got upgrades, or cost a lot, asks once more
      if ((c.paid < 120 && !c.t.some(Boolean)) || sure) S.sell(c);
      else {
        b.dataset.sure = c.uid;
        setTimeout(() => (b.dataset.sure = ''), 4000);
        play('tap', 0.6);
        tip(`Tap Sell again to let ${nick(WHO[c.id])} go for ${fmt(S.sellValue(c))} hype.`, 4);
      }
    } else if (!(u === 'final' ? S.goFinal(c) : S.buy(c, +u))) {
      play('no', 0.5);
      nudge(b);
      const q = u === 'final' ? finalStep(c) : branch(c, +u);
      tip((q.why ? '' : 'Not enough hype yet. ') + (q.why === 'max' || q.why === 'done' ? 'This one is finished.' : q.line), 3.5);
    }
    drawPanel();
  }
  // hold a finger on an upgrade, or rest the mouse on it, to read what it does
  let readT = 0,
    readIt = false;
  panel.addEventListener('pointerdown', ev => {
    const u = ev.target.closest('.br')?.dataset.up;
    readIt = false;
    clearTimeout(readT);
    if (u)
      readT = setTimeout(() => {
        readIt = true;
        explain(u);
      }, 420);
  });
  for (const n of ['pointerup', 'pointercancel']) panel.addEventListener(n, () => clearTimeout(readT));
  panel.addEventListener('pointerover', ev => {
    const u = ev.pointerType === 'mouse' && !document.body.classList.contains('tall') && ev.target.closest('.br')?.dataset.up;
    if (u) explain(u);
  });

  /* ---- the crowd's Encore, the group attack, and what comes next ---- */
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
    const G3 = C.feel.group[S.group],
      ids = G3
        ? S.crew
            .filter(c => WHO[c.id].crew === G3.crew)
            .map(c => c.id)
            .filter((id, i, a) => a.indexOf(id) === i)
            .slice(0, 3)
        : [],
      key = S.group + ids.join();
    gb.hidden = !G3;
    if (force || key !== actKey) {
      actKey = key;
      const fs = gb.querySelector('i');
      fs.innerHTML = ids.map(() => '<canvas></canvas>').join('');
      [...fs.children].forEach((cv, i) => face(cv, ids[i], save.forms[ids[i]]));
      put(gb.querySelector('b'), G3 ? esc(G3.crew) : '');
      if (G3) gb.setAttribute('aria-label', G3.crew + ' attack');
    }
    dial(gb, S.gcd, S.groupCd);
    const on = !!G3 && S.gcd <= 0 && S.phase === 'wave';
    if (on && !save.met._trio && S.foes.length > 2) {
      save.met._trio = 1;
      tip(C.feel.group[S.group].hint, 4.5);
    }
    document.body.classList.toggle('shielded', !!S.boss && S.boss.shield > 0);
    const a = $('acts'),
      w = en.firstElementChild;
    document.body.classList.toggle('lift', a.offsetLeft + a.offsetWidth > en.offsetLeft - en.offsetWidth / 2 + w.offsetLeft - 4);
  }
  let nextKey = '';
  function upNext() {
    if (!S || !S.plan) return;
    const p = S.plan,
      key = p.w + p.top.join() + document.body.classList.contains('rich');
    if (key === nextKey && $('next').querySelector('canvas')) return;
    nextKey = key;
    const boss = p.top[0] === C.boss.id,
      slim = document.body.classList.contains('slim');
    $('next').innerHTML =
      `<small>Next</small>` +
      p.top
        .slice(0, boss ? 1 : slim ? 2 : 3)
        .map(
          k =>
            `<span class="${boss ? 'boss' : ''}"><canvas></canvas>${boss ? `<b>${slim ? 'Next' : esc(C.boss.short) + ' is coming'}</b>` : `<b>${p.n[k]}</b>`}${!boss && !save.met[k] ? '<em>New</em>' : ''}</span>`
        )
        .join('');
    // up to the wave counter and no further
    const box = $('next');
    box.style.right = 'auto';
    box.style.width = Math.max(60, $('where').offsetLeft - $('news').offsetLeft - 8) + 'px';
    if (boss && box.scrollWidth > box.clientWidth + 1) box.querySelector('b').textContent = 'Next';
    while (box.children.length > 2 && box.scrollWidth > box.clientWidth + 1) box.lastElementChild.remove();
    [...box.querySelectorAll('canvas')].forEach((cv, i) => {
      demonPic(p.top[i]);
      live.add({cv, demon: p.top[i], row: 0});
    });
  }
  // Something new in the next wave: say what it does, and who of the player's fighters is good against it
  let warned = {};
  function forewarn() {
    if (!S.plan) return;
    for (const kind of S.plan.top.concat(Object.keys(S.plan.n))) {
      if (save.met[kind] || warned[kind] || !C.demonAsk[kind]) continue;
      warned[kind] = 1;
      const [does, by] = C.demonAsk[kind],
        good = Object.keys(by).filter(id => save.forms[id]),
        L = good.slice(0, 3).map(id => nick(WHO[id]) + (by[id] ? ` (${['first', 'second', 'third'][by[id][0]]} upgrade ${TIMES[by[id][1]]})` : ''));
      // when everybody is good against it, there is nothing to say
      meets.push([kind, does + (L.length && (good.length < owned().length || good.some(id => by[id])) ? ` Good: ${L.join(', ')}.` : '')]);
      return;
    }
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
    if (S.boss) return tip(`${nick(WHO[id])}: ${txt}`, 3);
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
      if (q.tall) {
        // a demon who walks on the spot in a window: its size and its feet are given
        const dm = demonPic(q.demon);
        for (let i = q.n - 1; i >= 0; i--) {
          // two more stand behind the first one, smaller and in the shadow
          z.globalAlpha = i ? 0.72 : 1;
          sprite(
            z,
            dm,
            0,
            FX.calm ? 0 : (t * 6 + i * 2) % (dm.room.walk || 6),
            w * [0.5, 0.2, 0.8][i],
            h - q.feet - (i ? 52 : 0),
            ((q.tall * (i ? 0.66 : 1)) / 0.65) * dm.room.size,
            i === 2
          );
        }
        z.globalAlpha = 1;
        continue;
      }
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
    if (!S) $('hand').hidden = true;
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
  // Sheets that open by themselves under a busy finger wait a moment before they listen, and a tap that began before them is ignored
  let openedAt = -9999,
    quietTo = 0,
    downAt = 0;
  addEventListener('pointerdown', () => (downAt = performance.now()), {capture: true, passive: true});
  const quiet = ms => {
      openedAt = performance.now();
      quietTo = openedAt + ms;
    },
    calmDown = () => {
      quiet(800);
      $('sheet').firstElementChild.classList.add('comes');
    },
    tooSoon = e => e.detail > 0 && !$('sheet').hidden && (performance.now() < quietTo || downAt < openedAt);
  const closeSheet = () => {
    quietTo = 0;
    openedAt = -9999;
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
  // what a step costs in a show, for the first copy
  const five = n => Math.max(5, Math.round(n / 5) * 5),
    stepPrice = (id, p, i) => five(B.stepCost(id, kindOf(id), p, i));
  function fighterSheet(id) {
    const w = WHO[id],
      f = save.forms[id] || 0,
      own = save.paths[id] || [],
      on = save.on[id],
      now = look(id),
      tr = save.train[id] || 0,
      p = B.trainCost(tr),
      more = t => `+${Math.round(100 * (B.form[f || 1] * B.train(t) - 1))}%`;
    const fig = (k, has, name, does, cls = '') =>
      `<figure class="${k === now && f ? 'now' : ''} ${cls}" ${isPath(k) ? `style="--c:${PA[k].color}"` : ''}>${hd(id, k, has ? '' : 'dark')}<figcaption>${isPath(k) ? `<i class="tag">${esc(PA[k].name)}</i>` : stars(k)}<b>${esc(name)}</b><small>${esc(does)}</small>${isPath(k) && has ? (k === on ? '<em>For your shows</em>' : `<button class="use" data-do="use" data-id="${id}" data-k="${k}">Use this</button>`) : isPath(k) && f === 3 && B.evoNeed(k, tr, save.boss, own.length, save.gem, finals()).ok ? `<button class="use" data-do="awaken" data-id="${id}" data-k="${k}">Awaken ${ic('gem')}${B.evoNeed(k, tr, save.boss, own.length, 0, finals()).gems}</button>` : ''}</figcaption></figure>`;
    const T = TREE(id),
      node = (p, i) => {
        const u = T.ups[p][i],
          open = tr >= B.treeOpen[i],
          k = p + '-' + i;
        return `<button class="tn${open ? ' open' : ''}${i === 1 && p === 0 ? ' mv' : ''}" style="--k:${UPS.COL[UPS.of(w.attack, p, i).type]}" data-do="node" data-id="${id}" data-k="${k}" aria-pressed="${pickNode === k}">${UPS.icon(UPS.of(w.attack, p, i).type)}<b>${esc(UPS.of(w.attack, p, i).short)}</b>${open ? '' : `<span>${ic('lock')}${B.treeOpen[i]}</span>`}</button>`;
      };
    const [np, ni] = pickNode.split('-').map(Number),
      nu = T.ups[np][ni],
      tree = `<div class="ttree" style="--c:${w.colors[0]}">${T.branches.map((b, p) => `<div><h3>${pi(w.attack + p)}${esc(b)}</h3>${[0, 1, 2, 3, 4].map(i => node(p, i)).join('')}</div>`).join('')}</div><div class="about"><span class="pic"><canvas data-dm="${np}" data-st="${ni}"></canvas></span><div><b>${esc(UPS.of(w.attack, np, ni).text)}</b><small>${esc(T.branches[np])}, step ${ni + 1}: ${esc(nu[0])}</small><small class="pay">${ic('spark')}${fmt(stepPrice(id, np, ni))} hype in a show${tr >= B.treeOpen[ni] ? '' : `<i>${ic('lock')}Needs training ${B.treeOpen[ni]}</i>`}</small></div></div><p class="sub">You buy these with hype during a show. One branch can go all the way, a second one to step 2. Training to level ${B.treeOpen[4]} opens the last steps for good.</p>`;
    const looks = `<div class="forms" style="--c:${w.colors[0]}">${[1, 2, 3].map(i => fig(i, i <= f, i <= f ? w.forms[i - 1] : f && i === f + 1 ? needText(id, i) : 'Not yet', w.perks[i - 1])).join('')}</div><h3>${own.length > 2 ? 'Final forms' : f < 3 ? 'Final forms: open after evolution 3' : `Final forms: ${esc(needText(id, 'demon'))}`}</h3>${own.length ? `<p class="sub">In a show you buy the final form for ${fmt(five(B.base(id) * B.finalCost))} hype, after a step 3.</p>` : ''}<div class="forms">${Object.keys(
      PA
    )
      .map(k => fig(k, own.includes(k), own.includes(k) ? w.finals[k][0] : PA[k].about, w.finals[k][1]))
      .join('')}</div>`;
    const old = $('sheet').querySelector('.card-in.fighter'),
      at = old?.dataset.id === id ? old.scrollTop : 0,
      e = sheet(
        `<button class="x" data-do="${rosterOpen ? 'roster' : 'close'}" aria-label="Back">${ic('x')}</button><div class="fhead" style="--c:${tint(id)}">${hd(id, now, f ? 'full' : 'full dark')}<canvas data-id="${id}" data-f="${now}" data-row="mix" data-dark="${f ? 0 : 1}"></canvas><div><h2>${esc(f ? formName(w, now) : w.name)}</h2><p class="jobs"><b>${esc(w.job)}</b>${ic('spark')}${B.price[id]}</p><p class="sub">${esc(on ? formDoes(w, on) + '.' : w.does)}</p></div></div>${f ? `<div class="train"><div><b>Training level ${tr}</b><small>${more(tr)} damage, next ${more(tr + 1)}</small></div><button class="go" data-do="train" data-id="${id}" ${save.echo < p ? 'disabled' : ''}>Train ${ic('echo')}${fmt(p)}</button></div>${road(id)}` : '<p class="sub">Unlock new fighters with the pick you get after a show.</p>'}<div class="tabs" role="tablist"><button role="tab" data-do="ftab" data-id="${id}" data-k="tree" aria-selected="${ftab === 'tree'}">Upgrade tree</button><button role="tab" data-do="ftab" data-id="${id}" data-k="looks" aria-selected="${ftab === 'looks'}">Evolutions</button></div>${ftab === 'tree' ? tree : looks}`,
        'fighter'
      );
    demoC = {id, form: on ? 4 : f || 1, path: on, t: [0, 0, 0], raw: B.attacks[w.attack].dmg * B.form[f || 1] * B.train(tr)};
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
      `<button class="x" data-do="close" aria-label="Close">${ic('x')}</button><h2>Your fighters</h2><p class="line">Tap one to train them, or to see their upgrades and forms.</p><div class="scrl ros">${C.fighters
        .map(w => {
          const f = save.forms[w.id];
          return `<button class="card${f ? '' : ' none'}" data-do="who" data-id="${w.id}" style="--c:${tint(w.id)}">${hd(w.id, f ? look(w.id) : 1, f ? 'bust' : 'bust dark')}${f ? (save.on[w.id] ? `<i class="pt">${ic(save.on[w.id])}</i>` : stars(f)) : `<i class="lk">${ic('lock')}</i>`}<b>${esc(nick(w))}</b><span>${f ? `${esc(w.job)}, level ${save.train[w.id] || 0}` : 'Locked'}</span></button>`;
        })
        .join('')}</div>`,
      HOME.cls.fighters
    );
    for (const c of $('sheet').querySelectorAll('canvas[data-face]'))
      face(c, c.dataset.face, isNaN(c.dataset.k) ? c.dataset.k : +c.dataset.k, !!c.dataset.off);
  }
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
  // Small boosts are sold four levels at a time, so that every purchase can be felt: [levels, price]
  const boostBuy = k => {
    const l = save.boost[k] || 0,
      [each, max] = B.boosts[k],
      n = Math.min(max - l, each < 0.01 ? 4 - (l % 4) : 1);
    let p = 0;
    for (let i = 0; i < n; i++) p += B.boostCost(k, l + i);
    return [n, p];
  };
  const news = () =>
    ALLPERKS.some(k => canPerk(k) && discs() >= perkCost(k)) ||
    Object.keys(B.boosts).some(k => (save.boost[k] || 0) < B.boosts[k][1] && save.echo >= boostBuy(k)[1]);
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
        fans: 'Demons pay more',
        sales: 'Earn more echoes',
        encore: 'Faster moves',
        last: 'Longer effects'
      },
      row = k => {
        const l = save.boost[k] || 0,
          max = B.boosts[k][1],
          [n, p] = boostBuy(k),
          full = l >= max;
        return `<li>${pi('b-' + k)}<b>${SAY[k]}</b><p>${full ? `<em>+${pct(k, l)}%</em>` : `${l ? '+' + pct(k, l) + '%' : '0%'}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg><em>+${pct(k, l + n)}%</em>`}</p><button class="go" data-do="boost" data-k="${k}" ${full || save.echo < p ? 'disabled' : ''} aria-label="${SAY[k]}, ${p} echoes">${full ? 'Max' : ic('echo') + fmt(p)}</button></li>`;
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
    const at = $('sheet').querySelector('.ups .scrl')?.scrollTop || 0,
      e = sheet(
        `<button class="x" data-do="close" aria-label="Close">${ic('x')}</button><h2>Upgrades</h2><div class="tabs" role="tablist"><button role="tab" data-do="tab" data-k="boosts" aria-selected="${tab === 'boosts'}">Boosts <span>${ic('echo')}${fmt(save.echo)}</span></button><button role="tab" data-do="tab" data-k="perks" aria-selected="${tab === 'perks'}">Perks <span class="disc">${ic('disc')}${discs()}</span></button></div><div class="scrl">${
          tab === 'boosts'
            ? `<ul class="boosts">${Object.keys(B.boosts).map(row).join('')}</ul>`
            : `<p class="sub">Use up to four in a show: ${save.wear.length}/4. Earn gold records with new best waves and new wins over ${esc(C.boss.short)}. Harder maps count for more.</p><div class="tree">${Object.entries(
                B.perks
              )
                .map(([b, L]) => `<div><h3>${esc(C.branches[b])}</h3>${L.map(node).join('')}</div>`)
                .join('')}</div>${side}`
        }</div>`,
        HOME.cls.ups
      );
    e.querySelector('.card-in').style.animation = at || keepOpen ? 'none' : '';
    e.querySelector('.scrl').scrollTop = at;
    keepOpen = true;
  }
  let keepOpen = false;
  function book() {
    const L = [...Object.keys(C.demons), C.boss.id];
    sheet(
      `<button class="x" data-do="settings" aria-label="Back">${ic('x')}</button><h2>Demon book</h2><p class="line">${L.filter(k => save.met[k]).length} of ${L.length} met. New ones join in as the waves go up.</p><ul class="scrl book">${L.map(
        k => {
          const m = save.met[k],
            boss = k === C.boss.id;
          return `<li class="${m ? '' : 'no'}"><canvas data-demon="${k}" data-dark="${m ? 0 : 1}"></canvas><div><b>${m ? esc(boss ? C.boss.name : C.demons[k]) : 'Not met yet'}</b><small>${m ? esc(boss ? C.boss.does : C.demonDoes[k]) : ''}</small></div></li>`;
        }
      ).join('')}</ul>`,
      HOME.cls.book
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
    if (meetT > 0 || !meets.length || bossIn > 0 || !S || S.boss || performance.now() < ban) return;
    const [k, txt] = meets.shift(),
      name = k === C.boss.id ? C.boss.short : C.demons[k];
    e.innerHTML = `<canvas></canvas><p><b>Next: ${esc(name)}.</b> ${esc(txt)}</p>`;
    live.add({cv: e.querySelector('canvas'), demon: k, row: 0});
    e.className = 'on';
    meetT = 6;
    play('foe', 0.5);
    tip('');
    $('say').className = '';
  }
  let table = '', // the picks that are on the screen
    picking = false, // the picks are being taken, one after another
    chosen = -1;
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
    // the first three evolutions of somebody who has no final form yet come first
    const near = q => !save.on[q.id],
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
    const few = Object.keys(save.forms).length < 6;
    for (const k of few ? 'TEMTEMTE' : 'EETMEETE') {
      if (out.length > N - 1) break;
      const a = {T, E, M}[k];
      if (a.length) out.push(k === 'E' ? pickE() : rnd(a));
    }
    while (out.length < N && (T.length || E.length || M.length)) out.push(E.length ? pickE() : rnd(T.length ? T : M));
    while (out.length < N) out.push({t: 'echo', n: 200 + save.best * 40 + out.length * 60});
    return out;
  }
  // picks from an older page may not fit any more, for example after a save came from another phone
  const fits = o =>
    o &&
    (o.t === 'echo'
      ? o.n > 0
      : o.t === 'new'
        ? WHO[o.id] && !save.forms[o.id]
        : o.t === 'evolve'
          ? save.forms[o.id] === o.f - 1
          : o.t === 'move' && MOVE[o.id] && (save.moves[o.id] || 0) === o.l - 1);
  // the rewards that wait: one pick after the other
  function showResults() {
    let extra = 0;
    chosen = -1;
    if (save.opts && !(save.opts.length && save.opts.every(fits))) save.opts = null;
    if (save.due > 0 && !save.opts) {
      save.opts = options();
      // everybody and every move is already there: all that is left to pick is echoes, so they come at once
      if (save.opts.every(o => o.t === 'echo')) {
        extra = save.due * save.opts[save.opts.length - 1].n;
        save.echo += extra;
        save.picks += save.due;
        save.due = 0;
        save.opts = null;
        hud();
      }
      keep();
    }
    table = JSON.stringify(save.opts);
    const due = save.due,
      opts = save.opts;
    if (due > 0) {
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
      due > 0
        ? `<div class="hd2"><h2>Your rewards</h2><p class="line"><b>Pick one.</b>${due > 1 ? ` ${due - 1} more after this.` : ''}</p></div><div class="pk"><div class="picks${opts.length > 3 ? ' four' : ''}">${opts.map(card).join('')}</div></div><div class="takes"><button class="yes" data-do="take" disabled>Tap one</button>${save.rolls ? '<button class="alt" data-do="reroll">Swap</button>' : ''}<button class="alt" data-do="later">Later</button></div>`
        : `<i class="gft"></i><h2>Your rewards</h2><p class="line mid">${extra ? `<b>+${fmt(extra)} echoes</b>, because you have everybody.` : 'Nothing waits for you right now.'}</p><button class="yes" data-do="home">Done</button>`,
      due > 0 ? HOME.cls.picks : HOME.cls.done
    );
  }
  function choose(i) {
    const o = save.opts?.[i];
    if (!o) return;
    save.opts = null;
    save.due--;
    save.picks++;
    if (o.t === 'new') {
      save.forms[o.id] = 1;
    } else if (o.t === 'path') {
      save.paths[o.id] = [...(save.paths[o.id] || []), o.f];
      save.on[o.id] = o.f;
    } else if (o.t === 'evolve') save.forms[o.id] = o.f;
    else if (o.t === 'move') save.moves[o.id] = o.l;
    else save.echo += o.n;
    keep();
    closeSheet();
    if (o.t === 'new' || o.t === 'evolve' || o.t === 'path') reveal(o);
    else if (o.t === 'move') revealMove(o);
    else next();
  }
  function next() {
    $('show').hidden = true;
    endScene();
    if (picking && save.due > 0) {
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
      `<small>${o.t === 'new' ? 'New fighter' : isPath(f) ? PA[f].name + ' form' : f === 3 ? 'Rift evolution' : 'Evolution'}</small><b>${esc(formName(w, f))}</b><span>${esc(o.t === 'new' ? w.does : formDoes(w, f))}${isPath(f) ? '. Super: ' + esc(PA[f].super) : ''}</span><button class="go wide" data-do="next">${picking && save.due > 0 ? 'Next pick' : 'Back to the maps'}</button>`;
    play('magic', 0.8);
  }
  function revealMove(o) {
    const m = MOVE[o.id];
    scene = {o, m, t: 0, P: [], hit: false};
    $('show').hidden = false;
    $('show').className = '';
    $('showtx').innerHTML =
      `<small>${o.l > 1 ? 'Stronger move' : 'New move'}</small><b>${esc(m.name)}</b><span>${esc(m.does[o.l - 1])}. Tap its button during a show.</span><button class="go wide" data-do="next">${picking && save.due > 0 ? 'Next pick' : 'Back to the maps'}</button>`;
    play('magic', 0.8);
  }
  // The Kling cutscene fills the screen, lands on the new outfit, then the usual reveal takes over with a flash. Tap to skip.
  function movieStep(q, g, w, h, dt) {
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
  const HIT = 1.75; // the moment of the flash
  // A tap anywhere jumps to the end of the scene. False if it is there already
  function hurry() {
    if (!scene || scene.hit) return false;
    if (scene.cut?.begun && !scene.cut.done) scene.cut.skip = true;
    else scene.cut = null;
    scene.t = Math.max(scene.t, HIT - 0.05);
    return true;
  }
  $('show').addEventListener('pointerdown', hurry);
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
      Z = Math.min(h * 0.86, w * 0.95);
    g.setTransform(d, 0, 0, d, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.fillStyle = '#0d0728';
    g.fillRect(0, 0, w, h);
    if (q.cut && !q.cut.done && movieStep(q, g, w, h, dt)) return;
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
    sync();
    const h = clamp((Date.now() - (save.last || Date.now())) / 36e5, 0, B.idleCap),
      n = Math.floor(B.idle(save.best) * sales() * h);
    if (n < 1) return;
    save.last = Date.now();
    save.echo += n;
    keep();
    hud();
    if (mode !== 'home') return;
    if (h > 0.2) HOME.plus(`+${fmt(n)} while you were away`);
    drawHome();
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
    } else {
      sync();
      keep();
    }
  });

  /* ---- taps ---- */
  // On the map: put down the fighter who was picked in the shop, wake a silenced one, tap the thing on the stage, or open somebody's upgrades
  let down = null;
  cv.addEventListener('pointerdown', ev => {
    if (!S || S.over || down || wonT > 0) return;
    down = {n: ev.pointerId, p: spot(ev)};
    try {
      cv.setPointerCapture(ev.pointerId);
    } catch {}
    if (hold) holdAt(down.p);
  });
  cv.addEventListener('pointermove', ev => {
    if (hold && hold.by === 'tap' && (down ? down.n === ev.pointerId : ev.pointerType === 'mouse')) holdAt(spot(ev));
  });
  cv.addEventListener('pointerleave', ev => {
    // a finger that lifts also leaves: the red figure of a wrong tap has to stay
    if (ev.pointerType === 'mouse' && hold?.by === 'tap' && !down) hold.seen = false;
  });
  cv.addEventListener('pointercancel', () => {
    down = null;
    if (hold) hold.seen = false;
  });
  cv.addEventListener('contextmenu', ev => {
    ev.preventDefault();
    if (hold) letGo();
  });
  cv.addEventListener('pointerup', ev => {
    const d = down;
    if (!d || d.n !== ev.pointerId) return;
    down = null;
    if (!S || S.over) return;
    const p = spot(ev);
    if (hold) {
      const [c, z] = whoAt((p[0] - ox) / k, (p[1] - oy) / k);
      if (hold.by === 'tap' && c && z < 20) {
        letGo();
        tip('');
        sel = c;
        play('tap', 0.7);
        return drawPanel();
      }
      holdAt(p);
      return drop();
    }
    if (Math.hypot(p[0] - d.p[0], p[1] - d.p[1]) < 16) tapMap((p[0] - ox) / k, (p[1] - oy) / k);
  });
  // the fighter at this place, and how far from the middle of the body it is
  function whoAt(x, y) {
    let c = null,
      b = 30;
    for (const q of S.crew) {
      const s = sc(q.y),
        d = Math.hypot((x - q.x) * 1.25, (y - (q.y - 26 * s)) * 0.72);
      if (d < b) {
        b = d;
        c = q;
      }
    }
    return [c, b];
  }
  function tapMap(x, y) {
    const [c, b] = whoAt(x, y);
    if (c && S.wake(c)) return tip('');
    const m = Sim.MAP.at,
      P = C.props[Sim.MAP.prop];
    if (Math.hypot(x - m[0], y - (m[1] - 16)) < 34 && !(c && b < 16)) {
      if (S.tapProp()) return;
      if (!c && !S.boss)
        return tip(
          S.phase === 'build' ? `${P[0]}: ${P[1]}. Ready during a wave.` : `${P[0]} in ${Math.ceil(S.prop)} seconds: ${P[1].toLowerCase()}.`,
          2.6
        );
    }
    if (!c && !sel) return;
    sel = sel === c ? null : c;
    play('tap', 0.7);
    if (sel) tip('');
    drawPanel();
  }
  document.addEventListener('click', e => {
    sync();
    const b = e.target.closest('button');
    if (tooSoon(e)) return;
    // the rewards have changed in another window: show the new ones first
    if (mode === 'pick' && /^(pick|take|reroll)$/.test(b?.dataset.do) && table !== JSON.stringify(save.opts)) return showResults();
    if (!b) {
      if (e.target.id === 'sheet' && mode === 'home') closeSheet();
      return;
    }
    if (b.dataset.buy) return;
    const d = b.dataset.do,
      id = b.dataset.id;
    if (b.dataset.big) {
      const c = S && mover(b.dataset.big);
      if (c && !S.use(c)) notNow();
      return;
    }
    if (b.dataset.up) {
      if (!S || !sel || S.over) return;
      if (readIt) readIt = false;
      else upgrade(b.dataset.up, b);
      return;
    }
    if (b.dataset.map) return tapPoster(b, +b.dataset.map);
    if (b.id === 'roster') {
      play('tap', 0.7);
      roster();
    } else if (b.id === 'encore') {
      if (S && !S.crowdAttack()) play('no', 0.4);
    } else if (b.id === 'grp') {
      if (S && !S.together()) notNow();
      drawActs(true);
    } else if (b.dataset.m) {
      if (S && !S.cast(b.dataset.m)) notNow();
    } else if (b.id === 'go') {
      if (S && !S.over) pressGo();
    } else if (b.id === 'skip') {
      if (S && S.go()) play('open', 0.5);
      drawGo();
    } else if (b.id === 'gear') {
      play('tap', 0.7);
      S ? pause() : settings();
    } else if (d === 'close') {
      closeSheet();
      paused = false;
      play('tap', 0.5);
      if (!S) drawHome();
    } else if (d === 'train') {
      const p = B.trainCost(save.train[id] || 0);
      if (save.echo >= p) {
        save.echo -= p;
        save.train[id] = (save.train[id] || 0) + 1;
        keep();
        hud();
        play('draw', 0.8);
        fighterSheet(id);
      }
    } else if (d === 'who') {
      play('tap', 0.6);
      fighterSheet(id);
    } else if (d === 'roster') {
      play('tap', 0.5);
      roster();
    } else if (d === 'use') {
      save.on[id] = b.dataset.k;
      keep();
      play('magic', 0.7);
      fighterSheet(id);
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
      picking = false;
      reveal({t: 'path', id, f: k});
    } else if (d === 'cards') {
      play('tap', 0.5);
      LINK.back();
    } else if (d === 'unpick') {
      sel = null;
      play('tap', 0.5);
      drawPanel();
    } else if (d === 'use-move') {
      if (S && sel && !S.use(sel)) notNow();
    } else if (d === 'maps' || d === 'giveup-now') {
      // the end of a show: to the maps
      play('tap', 0.7);
      curtain(quit);
    } else if (d === 'leave') {
      play('tap', 0.7);
      curtain(leave);
    } else if (d === 'map') {
      play('tap', 0.5);
      saved(about.map) ? showWait(about.map) : closeSheet();
    } else if (d === 'continue' || d === 'again') {
      const map = S ? S.map : about.map;
      if (!stale()) curtain(() => resume(map));
    } else if (d === 'tier') {
      const map = about.map,
        n = +b.dataset.t;
      if (!stale()) curtain(() => startOver(map, n));
    } else if (d === 'over' || d === 'giveup') {
      play('tap', 0.7);
      if (S) ask(d === 'giveup');
      else if (!stale()) showTiers(about.map, true);
    } else if (d === 'over-now') {
      const {map, tier} = S || {map: about.map, tier: 1};
      curtain(() => startOver(map, tier));
    } else if (d === 'onward') {
      closeSheet();
      paused = false;
      onward();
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
    } else if (d === 'settings' || d === 'pause') {
      play('tap', 0.5);
      S ? pause() : settings();
    } else if (d === 'sound') {
      play('tap', 0.5);
      settings();
    } else if (d === 'howto') {
      play('tap', 0.5);
      howto(b.dataset.p);
    } else if (d === 'flip') {
      const q = b.dataset.k;
      save[q] = q === 'auto' ? save.auto === false : !save[q];
      if (S) flow();
      keep();
      b.setAttribute('aria-checked', save[q]);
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
        [n, p] = boostBuy(k);
      if (save.echo >= p && l < B.boosts[k][1]) {
        save.echo -= p;
        save.boost[k] = l + n;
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
      if (save.rolls) {
        save.rolls = 0;
        save.opts = null;
        play('turn', 0.7);
        showResults();
      }
    } else if (d === 'pick') {
      // the first tap chooses, the button keeps it
      play('tap', 0.8);
      chosen = +b.dataset.i;
      for (const e of $('sheet').querySelectorAll('[data-do=pick]')) e.setAttribute('aria-pressed', e === b);
      const o = save.opts[chosen],
        t = $('sheet').querySelector('[data-do=take]');
      t.disabled = false;
      t.textContent = o.t === 'evolve' ? 'Evolve' : 'Keep this one';
    } else if (d === 'take') {
      play('play', 0.8);
      choose(chosen);
    } else if (d === 'dues') {
      save.met._gift = 1;
      play('gift', 0.7);
      mode = 'pick';
      picking = true;
      showResults();
    } else if (d === 'home' || d === 'later') {
      closeSheet();
      goHome();
    } else if (d === 'next') {
      next();
    } else if (d === 'sfx' || d === 'music') {
      save[d] = !save[d];
      keep();
      if (d === 'music') song(want);
      settings();
    } else if (d === 'wipe') {
      play('tap', 0.7);
      win('ask', {
        title: 'Erase everything?',
        text: 'Fighters, evolutions, training, echoes, light sticks and waiting shows are gone for good. Nobody can bring them back.',
        yes: 'Erase',
        no: 'Keep it',
        red: true,
        doit: 'wipe-now',
        back: 'howto',
        page: 3
      });
    } else if (d === 'wipe-now') {
      // over: how often everything was erased, so another device or an old copy can't bring it back by itself
      save = {...FRESH(), kin: save.kin, over: (save.over || 0) + 1};
      for (let i = 0; i < 6; i++) forget(i);
      keep();
      closeSheet();
      goHome();
    }
  });
  addEventListener('keydown', e => {
    const busy = !$('sheet').hidden || !$('show').hidden || paused;
    if (e.key === 'Escape') {
      if (hold) letGo();
      else if (sel && $('sheet').hidden) {
        sel = null;
        drawPanel();
      } else if ($('sheet').querySelector('.g-won, .g-lost')) return;
      else if (!$('sheet').hidden && mode !== 'pick') stepOut();
      else if (S && !S.over && !(wonT > 0)) pause();
    } else if (!S || S.over || busy || wonT > 0) return;
    else if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      pressGo();
    } else if (e.key === 'e') {
      S.crowdAttack();
    } else if (e.key === 'g') {
      S.together();
      drawActs(true);
    } else if ('123'.includes(e.key)) {
      const m = C.moves[+e.key - 1];
      if (m) S.cast(m.id);
    } else if ('456789'.includes(e.key)) $('moves').querySelectorAll('[data-big]')[+e.key - 4]?.click();
  });
  document.addEventListener('input', e => {
    const k = e.target.dataset?.vol;
    if (!k) return;
    setVol(k, +e.target.value);
  });
  // On an upright phone the page is turned, and there the browser's own slider does not follow a finger
  document.addEventListener('pointerdown', e => {
    const i = e.target.dataset?.vol && e.target;
    if (!i || !TV.rot) return;
    e.preventDefault();
    const r = i.getBoundingClientRect(),
      n = e.pointerId,
      go = q => {
        if (q.pointerId !== n) return;
        const v = Math.round(clamp((q.clientY - r.top - 14) / (r.height - 28)) * 100);
        if (v !== lv(i.dataset.vol)) setVol(i.dataset.vol, v);
      },
      end = q => {
        if (q.pointerId !== n) return;
        removeEventListener('pointermove', go);
        removeEventListener('pointerup', end);
        removeEventListener('pointercancel', end);
      };
    try {
      i.setPointerCapture(n);
    } catch {}
    addEventListener('pointermove', go);
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
    go(e);
  });
  const setVol = (k, v) => {
    sync();
    const was = save.music;
    save.vol = {...VOL, ...save.vol, [k]: v};
    volume();
    if (k === 'm' && was !== save.music) song(want);
    if (k === 's') play('tap');
    if (k === 'a') SND.play('a_' + kindOf(TRIO[0]), {gap: 0.25});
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
  const notNow = () => {
    play('no', 0.4);
    if (S.phase === 'build') tip('Start the wave first.', 2);
  };
  const slide_ = (k, name, icon) => {
    const v = lv(k);
    return `<label class="vrow${v ? '' : ' off'}" data-row="${k}" style="--v:${v}%"><button data-do="mute" data-k="${k}" aria-label="${name} on or off">${icon}</button><span>${name}</span><output>${v || 'Off'}</output><input type="range" min="0" max="100" value="${v}" data-vol="${k}" aria-label="${name}"></label>`;
  };
  I.song = '<path d="M9 18V5l11-2v12"/><circle cx="6.500" cy="18" r="2.600"/><circle cx="17.500" cy="15" r="2.600"/>';
  I.hit = '<path d="M12 2l2 5 5-2-2 5 5 2-5 2 2 5-5-2-2 5-2-5-5 2 2-5-5-2 5-2-2-5 5 2z"/>';
  I.loud = '<path d="M4 9v6h4l6 4.500v-15L8 9zM17.500 9a4.500 4.500 0 0 1 0 6"/>';
  I.cog =
    '<path d="M12 8.700a3.300 3.300 0 1 0 .01 0M10.300 2.500h3.400l.5 2.700 1.900.8 2.300-1.600 2.400 2.400L19.200 9l.8 1.900 2.700.5v3.300l-2.700.5-.8 1.900 1.600 2.300-2.400 2.400-2.300-1.600-1.900.8-.5 2.700h-3.400l-.5-2.700-1.900-.8-2.300 1.600-2.400-2.400L4.800 17 4 15.200l-2.700-.5v-3.300l2.700-.5.8-1.900-1.600-2.300 2.400-2.400L7.900 6l1.900-.8z"/>';
  const flip = (k, words) =>
    `<button class="tog" data-do="flip" data-k="${k}" role="switch" aria-checked="${k === 'auto' ? save.auto !== false : !!save[k]}"><span>${words}</span><i></i></button>`;
  // the knobs and switches: Sound in a show, Settings on the maps
  function settings() {
    win('sound', {
      title: S ? 'Sound' : 'Settings',
      back: S ? 'pause' : '',
      vols: slide_('m', 'Music', ic('song')) + slide_('a', 'Attacks', ic('hit')) + slide_('s', 'Other sounds', ic('loud')),
      flips: flip('wait', 'Wait while I choose') + flip('auto', 'Next wave starts by itself'),
      more: !S
    });
  }
  function howto(page = 0) {
    win('howto', {
      page: +page,
      wipe: !S,
      boss: C.boss.short,
      goal: B.goal,
      trio: TRIO.map(id => WHO[id].name)
        .join(', ')
        .replace(/, ([^,]*)$/, ' and $1'),
      crew: WHO[TRIO[0]].crew,
      boys: C.fighters[3].crew
    });
  }

  /* ---- the clock ---- */
  // if a phone cannot keep up, draw a little softer and with fewer sparks
  let last = 0,
    uiAt = 0,
    lag = 0;
  function loop(ts) {
    requestAnimationFrame(loop);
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
    if (run?.lost) lose();
    T += dt;
    if (cheer > 0) cheer -= dt;
    if (bossIn > 0) bossIn -= dt;
    if (choosing()) {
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
      if (wonT > 0 && (wonT -= dt) <= 0) showWin();
      if (over > 0 && (over -= dt) <= 0) showLost();
    }
    if (punchT > 0 && (punchT -= dt) <= 0) {
      cv.style.transition = 'scale .45s cubic-bezier(.2,.8,.2,1)';
      cv.style.scale = 1;
    }
    if (tipT && T > tipT) tip('');
    if (ban && performance.now() > ban) {
      ban = 0;
      $('banner').className = '';
    }
    if (S && !S.over && !paused && mode === 'run') {
      teach();
      drawMeet(dt);
      talk();
    }
    countUp(dt);
    FX.step(dt * (S && !paused ? Math.min(2, save.speed) : 1));
    if (demoC && !$('sheet').hidden && !S) demos($('sheet'), null, demoC);
    if (scene) drawScene(dt);
    else {
      if (S) {
        render(T, dt);
        if (sel && document.body.classList.contains('tall')) demos(panel, S, sel);
      }
      drawLive(T);
    }
    if (scene) return;
    if (T > uiAt) {
      uiAt = T + 0.12;
      if (S) {
        drawMoves();
        drawActs();
        upNext();
        drawShop();
        drawPanel();
        drawGo();
        $('cash').querySelector('b').textContent = hyp(S.hype);
        document.body.classList.toggle('rich', S.hype >= 1000);
        if (S.boss) {
          $('bossbar').querySelector('i').style.width = clamp(S.boss.hp / S.boss.max) * 100 + '%';
        }
      }
    }
  }
  new ResizeObserver(size).observe($('field'));
  $('gear').innerHTML = ic('cog');
  PQ('.x').innerHTML = ic('x');
  put($('bossbar').querySelector('b'), BOSSNAME);
  document.title = C.title;
  $('skip').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v16l11-8z"/><path d="M17 4h3.500v16H17z"/></svg><span>Next</span>';
  addEventListener('resize', fit);
  fit();
  goHome();
  const need = [
    ...TRIO.map(id => formPic(id, save.forms[id]).ready),
    pic(`map-${save.map + 1}`).ready,
    demonPic('shade').ready,
    demonPic('imp').ready
  ];
  let done = 0;
  const OP = FEEL.opening($('load'), () => {
      arrive();
      away();
      mail();
    }),
    bar = OP.bar;
  need.push(...C.feel.stars.map(id => pic(`cut-${id}`).ready));
  for (const p of need)
    p.then(() => {
      bar.style.width = (++done / need.length) * 100 + '%';
    });
  Promise.all(need).then(() => {
    OP.ready();
    // a damaged save. Inside the card game the start page has already said so (saveui.js)
    if (SaveBox.news.length)
      HOME.plus(
        SaveBox.news[0].back ? 'Your save couldn’t be read. The last good copy is back.' : 'Your save couldn’t be read, and there was no good copy.'
      );
    setTimeout(() => {
      for (const d of [...Object.keys(C.demons), C.boss.id]) demonPic(d);
      pic(`cut-${C.boss.id}`);
    }, 600);
  });
  requestAnimationFrame(loop);
  // echoes that card battles sent over
  function mail() {
    sync();
    const n = window.LINK ? LINK.gift() : 0;
    if (!n) return;
    save.echo += n;
    keep();
    hud();
    S ? tip(`Your card wins sent ${n} echoes.`, 4) : HOME.plus(`+${fmt(n)} from card wins`);
  }
  STORM.use({sprite, pic, demonPic, sc});
  window.GAME = {
    get sel() {
      return sel;
    },
    set sel(v) {
      sel = v;
      drawPanel();
    },
    get hold() {
      return hold;
    },
    // where a place on the map is in the window, for the tests
    at(x, y) {
      const X = (ox + x * k) * TV.z,
        Y = (oy + y * k) * TV.z;
      return TV.rot ? [TV.x - Y, TV.y + X] : [TV.x + X, TV.y + Y];
    },
    mayStand,
    // how far under the figure a dragging finger is, in the window
    lift: up => (up ? (TV.rot ? [-LIFT * TV.z, 0] : [0, LIFT * TV.z]) : [0, 0]),
    get S() {
      return S;
    },
    get save() {
      return save;
    },
    set save(v) {
      save = clean(v);
    },
    frame,
    fit,
    goHome,
    begin,
    reveal,
    handle,
    showResults,
    // shows that wait, and the ways in and out. The card game calls leave() before it closes this page, and back() for the back button of a phone
    saved,
    store,
    due,
    chance,
    resume,
    again,
    startOver,
    leave,
    quit,
    back,
    sync,
    // a new window does not listen yet
    get quiet() {
      return !$('sheet').hidden && performance.now() < quietTo + 30;
    },
    get got() {
      return got;
    },
    get mode() {
      return mode;
    },
    FX,
    setStage,
    size
  };
})();
