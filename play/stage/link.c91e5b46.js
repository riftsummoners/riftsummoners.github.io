// Joins Kpop Defenders to the card game. Loads before game.js. Opened on its own, the game still works and keeps the packs for later.
window.LINK = (() => {
  let up = null;
  try {
    if (parent !== window && parent.RIFT) up = parent.RIFT;
  } catch {}
  const get = k => {
      try {
        return JSON.parse(localStorage.getItem(k)) | 0;
      } catch {
        return 0;
      }
    },
    put = (k, v) => {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch {}
    };
  // Saves go through the card game, because only the outer page can reach the player's account. Plain text crosses between the two pages.
  const doc = path => ({
    get: async () => {
      const r = await up.read(path);
      return {exists: r.exists, metadata: {fromCache: r.old}, data: () => JSON.parse(r.text)};
    },
    set: d => up.write(path, JSON.stringify(d))
  });
  const use =
    up && up.read
      ? async n => {
          const id = await up.who();
          return !id ? null : n === 'db' ? {doc} : {id: async () => id};
        }
      : null;
  return {
    use,
    get inside() {
      return !!up;
    },
    // Packs for one show: two for every time Muyeol falls for the first time, one for beating him again
    prize: (beaten, before, from) => (beaten > before ? 2 * (beaten - before) : beaten > Math.floor(from / 10) ? 1 : 0),
    packs(n) {
      if (n > 0) up ? up.packs(n) : put('rift-packs', get('rift-packs') + n);
    },
    // Echoes sent over by card game wins, handed out once
    gift() {
      const n = get('rift-echoes');
      if (n) put('rift-echoes', 0);
      return n;
    },
    back() {
      up ? up.close() : (location.href = '../index.html');
    },
    // the back button of a phone, asked by the card game: true if there was something to close or a show to leave, false on the maps
    step: () => !!window.GAME?.back()
  };
})();
// Pictures: normally one file each. Where they were packed together, the pack is fetched once and shared.
(() => {
  const box = {},
    wait = {};
  window.PACK = o => Object.assign(box, o);
  window.ART = (img, path) => {
    const p = window.PACKED?.[path];
    if (!p) {
      img.src = window.FILES?.[path] || path;
      return;
    }
    (wait[p] ||= new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = p;
      s.onload = ok;
      s.onerror = () => {
        delete wait[p];
        no();
      };
      document.head.append(s);
    })).then(
      () => {
        img.src = box[path];
      },
      () => img.onerror?.()
    );
  };
})();
