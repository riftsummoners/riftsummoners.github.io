/* Plays the songs for both games. lead: the song a place starts with. After it the songs change by themselves, the ones heard longest ago first,
   so nothing repeats for a long while. The boss, a song picked in the settings, and the short win and lose songs stay as they are. */
window.jukebox = ({ac, grab, out, tell = () => {}}) => {
  const T = window.TRACKS,
    POOL = ['rooftop', 'skylark', 'backstage', 'tour', 'nightglass', 'front', 'mirrors', 'diner2', 'sleep', 'encore'].filter(k => T[k]),
    CALM = ['main', 'story'].filter(k => T[k]);
  let heard = [],
    lead = '',
    now = '',
    src = null,
    turn = 0,
    nxt = null,
    stay = false,
    after = '',
    firsts = [];
  try {
    heard = JSON.parse(localStorage.getItem('songs-heard') || '[]').filter(k => T[k]);
  } catch {}
  const note = k => {
    heard = [...heard.filter(x => x !== k), k];
    try {
      localStorage.setItem('songs-heard', JSON.stringify(heard));
    } catch {}
  };
  const early = new Map(),
    load = k => {
      const p = early.get(k) || grab(k);
      early.delete(k);
      return p;
    };
  const fade = (o, secs) => {
    if (!o) return;
    const t = ac.currentTime,
      g = o.g.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + secs);
    try {
      o.s.onended = null;
      o.s.stop(t + secs + 0.05);
    } catch {}
  };
  // what comes next: first the songs this place asked for, then the one heard longest ago
  const pick = () => {
    const q = firsts.find(k => k !== now && T[k]);
    if (q) {
      firsts = firsts.filter(k => k !== q);
      return q;
    }
    const L = (CALM.includes(lead) ? CALM : POOL).filter(k => k !== now);
    return L.sort((a, b) => heard.indexOf(a) - heard.indexOf(b))[0] || now;
  };
  async function start(k, buf, soft = 0.8) {
    const me = ++turn;
    now = k;
    tell('wait', k);
    let b = null;
    try {
      b = await (buf || load(k));
    } catch {}
    if (me !== turn) return;
    if (!b) {
      now = lead = '';
      tell('fail', k);
      return;
    }
    const Q = T[k],
      s = ac.createBufferSource(),
      g = ac.createGain(),
      t = ac.currentTime + 0.03;
    s.buffer = b;
    if (!Q.once) {
      s.loop = true;
      s.loopStart = Q.from;
      s.loopEnd = Q.to;
    }
    fade(src, Q.once ? 0.35 : soft);
    s.connect(g).connect(out);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1, t + (Q.once ? 0.02 : soft / 2));
    s.start(t);
    src = {s, g, t, k};
    nxt = null;
    if (POOL.includes(k)) note(k);
    tell('on', k);
    if (Q.once)
      s.onended = () => {
        if (me !== turn) return;
        src = null;
        now = '';
        const a = after;
        after = '';
        lead = '';
        if (a) play(a);
      };
  }
  // more: songs to hear right after this one. only: keep repeating this one
  function play(k, {only = false, more = [], then = ''} = {}) {
    if (!k) {
      if (!lead && !src) return;
      turn++;
      lead = now = '';
      nxt = null;
      fade(src, 0.7);
      src = null;
      tell('');
      return;
    }
    if (k === lead && now) return;
    if (!T[k]) return;
    lead = k;
    stay = only || k === 'boss' || T[k].once;
    after = then;
    firsts = more.filter(x => x !== k);
    // a place whose own song was just on starts with a fresh one instead
    let q = k;
    if (!stay && POOL.includes(k) && heard.slice(-3).includes(k)) {
      firsts = [...firsts, k];
      const f = firsts.shift();
      q = heard.slice(-3).includes(f) ? pick() : f;
    }
    if (q === now && src) return;
    start(q);
  }
  setInterval(() => {
    if (!src || stay || ac.state !== 'running' || T[src.k].once) return;
    const Q = T[src.k],
      left = Q.to - (ac.currentTime - src.t);
    if (left < 9 && !nxt) {
      const k = pick();
      if (k === src.k) return;
      nxt = {k, p: load(k)};
    }
    if (left < 1.6 && nxt) {
      const n = nxt;
      nxt = null;
      start(n.k, n.p, 1.6);
    }
  }, 300);
  return {
    play,
    get now() {
      return now;
    },
    get lead() {
      return lead;
    },
    ready: k => {
      if (T[k] && k !== now && !early.has(k)) {
        early.set(k, grab(k));
        if (early.size > 1) early.delete(early.keys().next().value);
      }
    },
    // where the song is, counted in beats. Nothing in a fight waits for it: only the crowd, the lights and a small bounce use it
    beat: () => {
      const Q = src && T[src.k];
      return Q && !Q.once && ac.state === 'running' ? ((Math.max(0, ac.currentTime - src.t - Q.from) % (Q.to - Q.from)) * Q.beat) / 60 : null;
    }
  };
};
