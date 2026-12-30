/* Sound. One file (snd/stage.mp3) holds every effect. AT says where each one starts, how long it is and how loud it plays. */
window.SND = (() => {
  const AT = {
    'a_blade': [0.0, 0.527, 0.205],
    'b_blade': [0.587, 2.101, 0.38],
    'a_ring': [2.749, 0.627, 0.18],
    'b_ring': [3.435, 2.44, 0.394],
    'a_drum': [5.936, 0.361, 0.259],
    'b_drum': [6.357, 1.64, 0.41],
    'a_flame': [8.058, 0.735, 0.167],
    'b_flame': [8.853, 2.478, 0.387],
    'a_thorn': [11.391, 0.731, 0.18],
    'b_thorn': [12.182, 2.505, 0.465],
    'a_charge': [14.747, 0.686, 0.265],
    'b_charge': [15.493, 2.598, 0.62],
    'a_frost': [18.151, 0.576, 0.174],
    'b_frost': [18.787, 2.855, 0.364],
    'ice': [21.702, 0.494, 0.208],
    'shatter': [22.256, 0.704, 0.267],
    'a_words': [23.02, 0.335, 0.524],
    'b_words': [23.415, 1.642, 0.58],
    'a_slam': [25.117, 0.607, 0.224],
    'b_slam': [25.784, 2.244, 0.37],
    'a_bolt': [28.088, 0.431, 0.457],
    'b_bolt': [28.579, 2.168, 0.765],
    'a_burst': [30.806, 0.617, 0.302],
    'b_burst': [31.484, 3.252, 0.614],
    'a_pounce': [34.795, 0.594, 0.239],
    'b_pounce': [35.449, 2.35, 0.879],
    'pop': [37.859, 0.103, 0.486],
    'hype': [38.022, 0.457, 0.128],
    'tap': [38.539, 0.033, 0.559],
    'no': [38.633, 0.348, 0.372],
    'level': [39.041, 0.518, 0.332],
    'learn': [39.619, 2.097, 0.334],
    'turn': [41.775, 0.83, 0.193],
    'wake': [42.666, 0.566, 0.362],
    'sing1': [43.292, 2.454, 0.247],
    'sing2': [45.806, 2.495, 0.256],
    'full': [48.361, 3.185, 0.337],
    'quiet': [51.606, 0.961, 0.305],
    'seal': [52.627, 4.238, 0.494],
    'unseal': [56.925, 1.898, 0.368],
    'rescue': [58.883, 2.483, 0.425],
    'steal': [61.426, 1.877, 0.382],
    'low': [63.363, 0.811, 0.672],
    'boss': [64.234, 3.571, 0.827],
    'shield': [67.866, 1.952, 0.498],
    'break': [69.878, 1.939, 0.497],
    'mute': [71.877, 0.561, 0.417],
    'bossdown': [72.498, 4.022, 0.442],
    'trio0': [76.58, 1.053, 0.473],
    'trio1': [77.693, 1.11, 0.321],
    'trio2': [78.862, 2.923, 0.548],
    'move': [81.846, 2.188, 0.373],
    'open': [84.094, 3.268, 0.352],
    'win': [87.422, 3.838, 0.381],
    'lose': [91.32, 3.27, 0.433],
    'h_cut': [94.65, 0.304, 0.347],
    'h_thud': [95.014, 0.293, 0.239],
    'h_spark': [95.367, 0.347, 0.315]
  };
  let ac = null,
    out,
    atk,
    music,
    comp,
    buf = null,
    base = 0,
    live = 0,
    chain = 0,
    chainAt = 0;
  const lastAt = {},
    vol = {s: 0.6, m: 0.8, a: 0.3};
  const GAP = {pop: 0.05, ice: 0.16, shatter: 0.2, hype: 0.08, level: 0.07, steal: 0.25, mute: 0.3},
    MUSIC = 0.9;
  function start(ctx, grab) {
    ac = ctx;
    comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 14;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.2;
    comp.connect(ac.destination);
    out = ac.createGain();
    out.connect(comp);
    atk = ac.createGain();
    const soft = ac.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 2600;
    soft.Q.value = 0.3;
    atk.connect(soft).connect(comp);
    music = ac.createGain();
    {
      const top = ac.createDynamicsCompressor();
      top.threshold.value = -5;
      top.knee.value = 4;
      top.ratio.value = 12;
      top.attack.value = 0.003;
      top.release.value = 0.12;
      top.connect(ac.destination);
      music.connect(top);
      comp.disconnect();
      comp.connect(top);
    }
    levels();
    grab('stage').then(b => {
      if (!b) return;
      const d = b.getChannelData(0);
      let i = 0;
      while (i < d.length && Math.abs(d[i]) < 0.3) i++;
      base = i / b.sampleRate + 0.1 - 0.0005;
      buf = b;
    });
    return music;
  }
  function levels() {
    if (!ac) return;
    out.gain.value = vol.s * 1.1;
    atk.gain.value = vol.a;
    music.gain.cancelScheduledValues(ac.currentTime);
    music.gain.setTargetAtTime(vol.m * MUSIC, ac.currentTime, 0.05);
  }
  // big moments push the music down for a moment, so they land
  function duck(d, k = 0.3) {
    if (!ac) return;
    k = 1 - (1 - k) * 0.3;
    const t = ac.currentTime,
      v = vol.m * MUSIC;
    music.gain.cancelScheduledValues(t);
    music.gain.setTargetAtTime(v * k, t, 0.03);
    music.gain.setTargetAtTime(v, t + d, 0.35);
  }
  function play(n, o = {}) {
    // o: {v, r, x, duck, wait}
    const a = AT[n];
    const hitting = /^([abh]_|pop$|ice$|shatter$|trio)/.test(n),
      to = hitting ? vol.a : vol.s;
    if (!a || !buf || !to || ac.state !== 'running') return;
    const t = ac.currentTime + (o.wait || 0),
      small = n[1] === '_' && n[0] !== 'b',
      gap = o.gap ?? GAP[n] ?? (small ? 0.11 : 0.06);
    if (t - (lastAt[n] ?? -9) < gap) return;
    if (small && live > 9) return;
    lastAt[n] = t;
    const s = ac.createBufferSource(),
      v = ac.createGain();
    s.buffer = buf;
    s.playbackRate.value = (o.r || 1) * (small ? 0.96 + Math.random() * 0.08 : 1);
    v.gain.value = a[2] * (o.v ?? 1) * (small ? 1 / Math.sqrt(1 + live * 0.3) : 1) * (hitting && !small && n !== 'pop' ? 1.5 : 1);
    let end = v;
    s.connect(v);
    if (o.x !== undefined && ac.createStereoPanner) {
      const p = ac.createStereoPanner();
      p.pan.value = Math.max(-0.65, Math.min(0.65, (o.x - 200) / 300));
      v.connect(p);
      end = p;
    }
    end.connect(hitting ? atk : out);
    live++;
    s.onended = () => live--;
    s.start(t, base + a[0], a[1] + 0.02);
    if (o.duck) duck(o.duck);
  }
  // every demon that pops plays the next note of a scale in the key of the song. A pause starts it over
  const MINOR = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24],
    MAJOR = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24],
    note = (song, n) => {
      const Q = window.TRACKS?.[song];
      return Q ? ((Q.key + 2) % 12) - 6 + (Q.minor ? MINOR : MAJOR)[n] : MINOR[n];
    }; // the pop itself is an E
  function pop(x, song) {
    if (!ac) return;
    const t = ac.currentTime;
    if (t - (lastAt.pop ?? -9) < GAP.pop) return;
    chain = t - chainAt < 0.85 ? Math.min(chain + 1, 10) : 0;
    chainAt = t;
    play('pop', {x, r: 2 ** (note(song, chain) / 12), v: 1 + chain * 0.03});
  }
  return {
    AT,
    start,
    play,
    pop,
    duck,
    set(s, m, a = s) {
      vol.s = s;
      vol.m = m;
      vol.a = a;
      levels();
    },
    get ready() {
      return !!buf;
    }
  };
})();
