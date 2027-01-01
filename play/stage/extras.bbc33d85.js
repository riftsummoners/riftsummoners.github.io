/* Pictures the game can do without. If the detailed figures or the tiger are not in art/, it plays with the pixel ones and without him. Add the pictures and they are used by themselves. */
(() => {
  const has = f => {
    if (window.FILES) return f in window.FILES || 'stage/' + f in window.FILES;
    if (!location.protocol.startsWith('http')) return true;
    try {
      const x = new XMLHttpRequest();
      x.open('HEAD', f, false);
      x.send();
      return x.status >= 200 && x.status < 300;
    } catch {
      return true;
    }
  };
  if (!has('art/hd-sori-1.webp')) {
    CAST.feel.hd = 0;
    document.documentElement.classList.add('plain');
  }
  if (!has('art/tiger-1.webp')) CAST.fighters = CAST.fighters.filter(f => f.id !== 'tiger');
})();
