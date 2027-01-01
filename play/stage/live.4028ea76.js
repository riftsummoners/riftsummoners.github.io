/* Moving HD characters. Each clip holds the picture on top and its see-through mask below; the graphics chip puts them together.
   art/id-NAME-FORM.mp4: the calm loop. art/act-NAME-FORM.mp4: the longer one with personality, played in turn with the calm loop.
   art/cut-NAME-FORM.mp4: the full-screen transformation into that form.
   Clips that exist are listed in live-list.js. Where no clip exists, or the phone will not play it, the still picture stays. */
(() => {
  const L = window.LIVE_LIST || {id: [], act: []},
    has = {id: new Set(L.id), act: new Set(L.act)},
    W = 512,
    H = 768,
    on = new Map();
  let gl = null,
    glc = null,
    tex,
    tried = false;
  function start() {
    if (tried) return gl;
    tried = true;
    glc = document.createElement('canvas');
    glc.width = W;
    glc.height = H;
    gl = glc.getContext('webgl', {premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true, antialias: false});
    if (!gl) return null;
    const sh = (t, s) => {
        const o = gl.createShader(t);
        gl.shaderSource(o, s);
        gl.compileShader(o);
        return o;
      },
      p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(
      p,
      sh(
        gl.FRAGMENT_SHADER,
        'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){vec3 c=texture2D(t,vec2(v.x,v.y*.5)).rgb;float m=texture2D(t,vec2(v.x,.5+max(v.y,.0015)*.5)).g;m=clamp((m-.035)/.93,0.,1.);gl_FragColor=vec4(c*m,m);}'
      )
    );
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return (gl = null);
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [k, q] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, q);
    glc.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      gl = null;
    });
    return gl;
  }
  const file = (kind, k) => {
    const f = `art/${kind}-${k}.mp4`;
    return window.FILES?.[f] || f;
  };
  function clip(kind, k) {
    const v = document.createElement('video');
    v.muted = v.defaultMuted = v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('muted', '');
    v.preload = 'auto';
    v.disableRemotePlayback = true;
    v.crossOrigin = 'anonymous';
    v.src = file(kind, k);
    return v;
  }
  // one character that moves. first: which clip to begin with
  function open(k, first) {
    let q = on.get(k);
    if (q) {
      q.refs++;
      clearTimeout(q.bye);
      return q;
    }
    if (!has.id.has(k) && !has.act.has(k)) return null;
    if (!start()) return null;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const g = cv.getContext('2d');
    q = {k, cv, refs: 1, ready: false, views: new Set(), dead: false};
    on.set(k, q);
    const list = first === 'act' ? ['act', 'id'] : ['id', 'act'],
      V = list.filter(z => has[z].has(k)).map(z => clip(z, k));
    let i = 0,
      last = -1,
      rounds = 0;
    const go = () => {
      const v = V[i];
      try {
        v.currentTime = 0;
      } catch {}
      last = -1;
      v.play()?.catch(() => {});
    };
    V.forEach((v, n) => {
      v.loop = V.length < 2;
      v.addEventListener('ended', () => {
        if (q.dead || V[i] !== v) return;
        i = (i + 1) % V.length;
        go();
      });
      if (n) v.load();
    });
    const draw = () => {
      if (q.dead) return;
      requestAnimationFrame(draw);
      const v = V[i];
      if (!gl || v.readyState < 2 || v.currentTime === last || document.hidden) return;
      if (v.paused && !v.ended && rounds++ < 40) v.play()?.catch(() => {});
      last = v.currentTime;
      try {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        g.globalCompositeOperation = 'copy';
        g.drawImage(glc, 0, 0);
      } catch {
        q.dead = true;
        return;
      }
      if (!q.ready && v.currentTime > 0) {
        q.ready = true;
      }
      if (q.ready) for (const e of q.views) e.show(cv);
    };
    q.stop = () => {
      q.dead = true;
      for (const v of V) {
        v.pause();
        v.removeAttribute('src');
        v.load();
      }
      on.delete(k);
    };
    go();
    requestAnimationFrame(draw);
    return q;
  }
  // a transformation: one full-screen clip, played once
  const early = new Map();
  function movie(k) {
    const c = L.cut?.[k];
    if (!c) return null;
    const v = early.get(k) || clip('cut', k);
    early.delete(k);
    return {v, k, dur: c[0], burst: c[1], t: 0, begun: false, done: false};
  }
  const soon = k => {
    if (L.cut?.[k] && !early.has(k) && !navigator.connection?.saveData) {
      const v = clip('cut', k);
      v.load();
      early.set(k, v);
      if (early.size > 3) {
        const [a, b] = early.entries().next().value;
        b.removeAttribute('src');
        b.load();
        early.delete(a);
      }
    }
  };
  const close = q => {
    if (q && --q.refs <= 0) q.bye = setTimeout(() => q.refs <= 0 && q.stop(), 1200);
  };
  class HdLive extends HTMLElement {
    connectedCallback() {
      if (this.q) return;
      this.q = open(this.getAttribute('k'), this.getAttribute('first'));
      if (!this.q) return;
      this.cv = document.createElement('canvas');
      this.cv.width = W;
      this.cv.height = H;
      this.g = this.cv.getContext('2d');
      this.append(this.cv);
      this.q.views.add(this);
    }
    show(c) {
      this.g.globalCompositeOperation = 'copy';
      this.g.drawImage(c, 0, 0);
      if (!this.lit) {
        this.lit = true;
        this.parentElement?.classList.add('live');
      }
    }
    disconnectedCallback() {
      if (!this.q) return;
      this.q.views.delete(this);
      close(this.q);
      this.q = null;
      this.lit = false;
      this.replaceChildren();
    }
  }
  if (window.customElements && !customElements.get('hd-live')) customElements.define('hd-live', HdLive);
  window.LIVE = {
    open,
    close,
    movie,
    soon,
    tag: (k, first) => (has.id.has(k) || has.act.has(k) ? `<hd-live k="${k}"${first ? ` first="${first}"` : ''}></hd-live>` : ''),
    has: k => has.id.has(k) || has.act.has(k)
  };
})();
