// "Your save": the window in the settings, the copy to carry away, the Backstage Pass, and what the game says when something is wrong with a save.
// The rules are in save.js, the internet is in online.js. game.js hands over what this needs and calls home() on the start page.
// t: {sheet, opt, close: the Close button, icon, pic, esc, tickets, play, calm(): nothing is going on, reread(): game.js reads its saves again, playing(): a match is running}
function SaveUI(t) {
  const {sheet, opt, close, esc, play} = t,
    S = SaveBox,
    $ = i => document.getElementById(i),
    ic = n => `<i class="h-ic">${t.icon(n)}</i>`,
    say = text => `<p class="sv-say" role="status">${text}</p>`,
    link = SaveUI.link,
    day = d => new Date(d).toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'}),
    PART = {[S.KEY.bag]: 'Your cards and story', [S.KEY.decks]: 'Your own decks', [S.KEY.stage]: 'Your save of Kpop Defenders'};
  const keeps = S.works(); // does this browser keep anything at all?

  /* ---- online: one object for the whole page ---- */
  const O = OnlineSave(S, {
    server: location.protocol === 'file:' ? '' : RIFT_SERVER, // the game in one file keeps its saves on the computer: the server only talks to the website
    calm: t.calm,
    learned: t.reread,
    up: window.SITE_UP,
    say: () => $('sv-now') && ($('sv-now').innerHTML = where())
  });
  S.watch(k => O.touch(k));
  addEventListener('storage', e => e.key === S.KEY.stage && O.touch(e.key)); // Kpop Defenders writes in a page of its own
  addEventListener('online', () => O.back());
  document.addEventListener('visibilitychange', () => (document.hidden ? O.leave() : O.back()));
  O.back();

  const WHY = {
    none: 'There is no online save with this pass. Look at every sign again. If the save was deleted, nobody can bring it back.',
    offline: 'The server doesn’t answer. Check your internet, or try again later. Your cards are safe on this device.',
    away: 'Online saving takes a break right now and comes back by itself. Your cards are safe on this device.',
    queue: 'Many players here are making a pass right now. Try again in a minute. Your cards are safe on this device.',
    full: 'Online saving takes a break until tomorrow. Your cards are safe on this device.',
    crowd: 'So many new passes were made today that there is no more until tomorrow. Your cards are safe on this device.',
    packed: 'The server has no room right now. Your cards are safe on this device, and the game keeps trying.',
    big: 'Your save is too big to keep online. Delete some of your own decks and try again.',
    slow: 'That was a lot at once. Wait a minute and try again.',
    broken: 'The server has a problem right now. Try again later. Your cards are safe on this device.',
    newer: 'This save comes from a newer version of the game. Close the game, open it again and try once more.',
    old: 'This browser is too old to open the save. Update it first.',
    cut: 'The online save can’t be read. Your cards are safe on this device.',
    room: 'This browser has no room left. Delete something from it and try again.',
    waits: 'Something new is waiting online. It comes in when your match is over.',
    gone: 'The online save was deleted. Your cards are still on this device.'
  };
  const ago = at => {
    const m = Math.round((Date.now() - at) / 6e4);
    return !at ? '' : m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `on ${day(at)}`;
  };
  // Where the save is, in one line
  function where() {
    if (!keeps) return '<b class="sv-bad">Nowhere.</b> This browser keeps nothing.';
    const s = O.known();
    if (!O.on() || !s) return 'On this device, with a spare copy.';
    const x = O.state;
    if (x === 'ok' || (x === 'busy' && !s.at)) return `On this device and online${s.at ? ', saved ' + ago(s.at) : ''}.`;
    if (x === 'busy') return 'Saving online …';
    if (x === 'offline') return `On this device. The server doesn’t answer right now${s.at ? `, online it is from ${ago(s.at)}` : ''}.`;
    return `On this device. ${WHY[x] || WHY.broken}`;
  }
  const line = () => (!keeps ? 'This browser keeps nothing' : O.on() && O.known() ? 'On this device and online' : 'Copy it, or bring one back');

  /* ---- what is inside a save ---- */
  const ROWS = [
    ['Story', a => (a.stop ? `${a.stop} of ${a.stops} stops done` : 'Not begun')],
    ['Hero', a => a.hero], // no line for a story from before the heroes
    ['Cards', a => a.cards],
    ['Tickets', a => a.tickets],
    ['Packs to open', a => a.packs],
    ['Own decks', a => a.decks],
    ['Kpop Defenders', a => (a.wave ? `Wave ${a.wave}` : 'Not begun')],
    ['Light sticks', a => a.sticks]
  ];
  const inside = p => {
    const a = S.about(p);
    return `<dl class="sv-in">${ROWS.map(([n, f]) => (f(a) === '' ? '' : `<div><dt>${n}</dt><dd>${esc(f(a))}</dd></div>`)).join('')}</dl>`;
  };
  // Two saves next to each other. What is higher stands out
  const beside = (here, there, name) => {
    const a = S.about(here),
      b = S.about(there);
    return `<table class="sv-two"><tr><td></td><th scope="col">Here now</th><th scope="col">${name}</th></tr>${ROWS.map(([n, f]) => {
      const x = f(a),
        y = f(b);
      if (x === '' && y === '') return '';
      return `<tr${x === y && n !== 'Story' ? ' class="same"' : ''}><th scope="row">${n}</th><td>${esc(x)}</td><td${x !== y ? ' class="new"' : ''}>${esc(y)}</td></tr>`;
    }).join('')}</table>`;
  };

  /* ---- a copy to carry away ---- */
  // Asks the browser not to throw the save away when it needs room. Firefox asks the player, so there only when the player is busy with saves anyway
  const FOX = /firefox/i.test(navigator.userAgent),
    APPLE = /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let asked = false;
  async function hold() {
    if (asked) return;
    asked = true;
    try {
      if (!(await navigator.storage.persisted())) await navigator.storage.persist();
    } catch {}
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const e = document.createElement('textarea');
      e.value = text;
      e.className = 'sv-off';
      $('sheet').append(e);
      e.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {}
      e.remove();
      return ok;
    }
  }
  async function saveCopy() {
    hold();
    const p = S.take(),
      code = await S.encode(p),
      name = `rift-summoners-save-${new Date().toLocaleDateString('en-CA')}.txt`,
      text = `Rift Summoners: a copy of your save from ${day(Date.now())}.\nTo bring it back: open the settings, "Your save", "Bring it back".\nChoose this file there, or paste everything below.\n\n${code}\n`;
    await sheet(
      `<h2>Save a copy</h2><p>Keep it where you find it again: in your files, or in a message to yourself. It opens on any phone or computer.</p>${inside(p)}<div class="opts"><button class="opt go" type="button" id="sv-file">${ic('h-i-down')}<span>Save it as a file</span></button><button class="opt" type="button" id="sv-code">${ic('h-i-copy')}<span>Copy it as a code<small>${code.length.toLocaleString('en-US')} letters, to paste into a message</small></span></button></div>${say('')}${close}`,
      () => {
        const done = m => ($('sheet').querySelector('.sv-say').textContent = m);
        $('sv-file').onclick = async () => {
          play('tap');
          const f = new File([text], name, {type: 'text/plain'});
          // in the Home Screen version of a phone a download leads nowhere, the share window does
          if (APPLE && navigator.canShare?.({files: [f]}))
            try {
              await navigator.share({files: [f]});
              return done('Done.');
            } catch (e) {
              if (e.name === 'AbortError') return;
            }
          const a = document.createElement('a');
          a.href = URL.createObjectURL(f);
          a.download = name;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 30000);
          done(`Saved as ${name}. You find it in your downloads.`);
        };
        $('sv-code').onclick = async () => {
          play('tap');
          done((await copy(code)) ? 'Copied. Now paste it where you want to keep it.' : 'This browser doesn’t let the game copy. Save it as a file.');
        };
      }
    );
  }

  /* ---- bring it back ---- */
  const BADCODE = {
    none: 'There is no save in there. A copy has a code that starts with RIFT1.',
    cut: 'Part of the code is missing. Copy all of it, from RIFT1 to the last letter.',
    newer: WHY.newer,
    old: WHY.old
  };
  async function bringBack() {
    let pack = null;
    await sheet(
      `<h2>Bring it back</h2><p>Choose the file you saved, or paste the code. You see what is inside before anything changes.</p><div class="opts"><button class="opt go" type="button" id="sv-pick">${ic('h-i-up')}<span>Choose the file</span></button><input type="file" id="sv-f" accept=".txt,text/plain" hidden></div><label class="sv-lab" for="sv-t">Or paste the code here</label><textarea id="sv-t" rows="3" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="RIFT1 …"></textarea><p class="sv-say sv-bad" role="alert"></p>${close}`,
      () => {
        const look = async text => {
          const r = await S.decode(text);
          if (r.pack) {
            pack = r.pack;
            return $('sv-t') && t.shut();
          }
          const e = $('sheet').querySelector('.sv-say');
          if (e) e.textContent = BADCODE[r.why];
        };
        $('sv-pick').onclick = () => {
          play('tap');
          $('sv-f').click();
        };
        $('sv-f').onchange = async e => {
          const f = e.target.files[0];
          e.target.value = '';
          if (f) look(f.size > 4e6 ? '' : await f.text());
        };
        let wait = 0;
        $('sv-t').oninput = e => {
          clearTimeout(wait);
          $('sheet').querySelector('.sv-say').textContent = '';
          if (e.target.value.trim()) wait = setTimeout(() => look(e.target.value), 350);
        };
      }
    );
    if (pack) await choose(pack);
  }
  async function choose(pack) {
    const now = S.take(),
      none = S.empty(now),
      v = await sheet(
        `<h2>Is this your save?</h2><p>${pack.at ? `The copy is from <b>${day(pack.at)}</b>.` : 'This is what is inside.'}</p>${none ? inside(pack) : beside(now, pack, 'The copy')}<div class="opts">${
          none
            ? opt('only', 'Bring it back', '', ic('h-i-up'), 'go')
            : opt('both', 'Put both together', 'Nothing from either one gets lost', ic('h-i-plus'), 'go') +
              opt(
                'only',
                'Take only the copy',
                O.known()
                  ? 'It counts for your online save, too. You can go one step back'
                  : 'What is here now is set aside. You can go one step back',
                ic('h-i-up')
              )
        }${opt('', 'Leave everything as it is', '', '', 'sub')}</div>`
      );
    if (!v) return;
    const ok = v === 'both' ? S.add(pack) : S.replace(pack);
    t.reread();
    if (!ok) return sheet(`<h2>That didn’t fit</h2><p>${WHY.room} Nothing here was lost.</p>${close}`);
    play('gift');
    const w = await sheet(
      `<h2>Your save is back</h2>${inside(S.take())}<div class="opts">${opt('', 'Good', '', '', 'go')}${opt('undo', 'One step back', 'As it was a moment ago', ic('h-i-back'))}</div>`
    );
    if (w === 'undo') await stepBack();
    else O.back();
  }
  async function stepBack() {
    const b = S.beforePack();
    if (!b) return;
    // A pass was typed in since then. The step back must not reach the online save, so this device leaves it
    const has = O.known(),
      leaves = has && has.since >= b.at;
    const v = await sheet(
      `<h2>One step back?</h2><p>This is what was here on ${day(b.at)}. <b>Everything you won since then goes away.</b> ${
        leaves
          ? 'This device stops using your Backstage Pass. The online save stays as it is.'
          : has
            ? 'With your Backstage Pass that counts for your online save and all your devices, too.'
            : ''
      }</p>${beside(S.take(), b, 'Before')}<div class="opts">${opt('y', 'Go back to that', '', '', 'go')}${opt('', 'Stay here', '', '', 'sub')}</div>`
    );
    if (v !== 'y') return;
    const ok = S.undo();
    if (ok && leaves) O.stop();
    t.reread();
    await sheet(
      ok
        ? `<h2>Everything is as it was</h2><p>Changed your mind? For a week, “One step back” brings the other save here again.</p>${inside(S.take())}${close}`
        : `<h2>That didn’t fit</h2><p>${WHY.room}</p>${close}`
    );
  }

  /* ---- the Backstage Pass ---- */
  const card = pass =>
    `<div class="sv-pass"><span>Backstage Pass</span><b>${BackstagePass.show(pass)
      .split('-')
      .map(g => `<i>${g}</i>`)
      .join('<u>-</u>')}</b><small>All access. Keep it safe</small></div>`;
  const RULES = `<ul class="sv-rules"><li><b>Write it down.</b> If you lose the pass and your device, your save is gone. Nobody can send you the pass again.</li><li><b>Keep it to yourself.</b> Whoever has your pass has your save, and can change or delete it.</li></ul>`;
  const showPass = (pass, first) =>
    sheet(
      `<h2>${first ? 'Here is your pass' : 'Your Backstage Pass'}</h2>${card(pass)}${RULES}<div class="opts">${first ? opt('', 'I wrote it down', '', '', 'go') : ''}<button class="opt" type="button" id="sv-cp">${ic('h-i-copy')}<span>Copy it</span></button></div>${say('')}${first ? '' : close}`,
      () => {
        $('sv-cp').onclick = async () => {
          play('tap');
          $('sheet').querySelector('.sv-say').textContent = (await copy(BackstagePass.show(pass)))
            ? 'Copied. Paste it where only you can see it.'
            : 'This browser doesn’t let the game copy. Write it down.';
        };
      },
      !first
    );
  // Shows that something is on its way until the work is done
  async function during(words, work) {
    const shown = sheet(`<h2>${words}</h2><div class="sv-wait" data-must role="status" aria-label="One moment"><i></i></div>`, null, false),
      r = await work;
    t.shut();
    await shown;
    return r;
  }
  async function make() {
    const r = await during('Making your pass …', O.create());
    if (r.pass) {
      play('gift');
      await showPass(r.pass, true);
    } else if (
      (await sheet(
        `<h2>No pass yet</h2><p>${WHY[r.why] || WHY.broken}</p><div class="opts">${opt('again', 'Try again', '', '', 'go')}</div>${close}`
      )) === 'again'
    )
      await make();
  }
  const typed = {
    sign: 'That sign is in no pass. There are only letters and numbers, without U.',
    long: 'That is too long. A pass has 24 signs.',
    typo: 'There is a typing mistake in it. Compare every sign.'
  };
  async function enter(text = '', wrong = '') {
    let pass = null;
    const v = await sheet(
      `<h2>Type your pass</h2><p>24 signs. Big or small letters don’t matter, and you can leave the lines out.</p><input id="sv-p" class="sv-type" value="${esc(text)}" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" aria-label="Your Backstage Pass" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="60" enterkeyhint="go">${`<p class="sv-say" role="status">${wrong}</p>`}<div class="opts"><button class="opt go" type="button" id="sv-go" disabled><span>Open it</span></button></div>${close}`,
      () => {
        const e = $('sv-p'),
          s = $('sheet').querySelector('.sv-say');
        const look = () => {
          const r = BackstagePass.read(e.value);
          pass = r.pass || null;
          $('sv-go').disabled = !pass;
          s.classList.toggle('sv-bad', !!typed[r.why]);
          s.textContent = pass ? 'That is a whole pass.' : typed[r.why] || (r.left && r.left < 24 ? `${r.left} to go.` : '');
        };
        e.oninput = () => {
          // the lines come by themselves while somebody types at the end
          if (e.selectionStart === e.value.length && !/-$/.test(e.value))
            e.value = BackstagePass.show(e.value.toUpperCase().replace(/[^0-9A-Z]/g, ''));
          look();
        };
        e.addEventListener('keydown', k => k.key === 'Enter' && pass && $('sv-go').click());
        $('sv-go').onclick = () => {
          play('tap');
          t.shut('go');
        };
        if (text) {
          look();
          if (wrong) s.textContent = wrong;
          s.classList.toggle('sv-bad', !!wrong);
        }
        if (matchMedia('(hover: hover)').matches) e.focus();
      }
    );
    if (v !== 'go' || !pass) return;
    const r = await during('Looking for your save …', O.peek(pass));
    if (!r.pack) return enter(BackstagePass.show(pass), WHY[r.why] || WHY.broken);
    const now = S.take(),
      none = S.empty(now),
      go = await sheet(
        `<h2>Found it</h2><p>${none ? 'This is your online save.' : 'Both are put together. Nothing from either one gets lost, and of the tickets the higher number counts.'}</p>${none ? inside(r.pack) : beside(now, r.pack, 'Online')}<div class="opts">${opt('y', none ? 'Go on with it' : 'Put both together', '', '', 'go')}${opt('', 'Not now', '', '', 'sub')}</div>`
      );
    if (go !== 'y') return;
    if (!none) S.setAside();
    const x = await during('One moment …', O.use(pass));
    if (x === 'ok') play('gift');
    await sheet(
      x === 'ok'
        ? `<h2>You are in</h2><p>From now on this device and the others with your pass share one save.</p>${inside(S.take())}${close}`
        : `<h2>${O.known() ? 'Almost' : 'Not yet'}</h2><p>${WHY[x] || WHY.broken}</p>${close}`
    );
  }
  async function manage() {
    for (;;) {
      const s = O.known();
      if (!s) return;
      const v = await sheet(
        `<h2>Your Backstage Pass</h2><p id="sv-now" role="status">${where()}</p><div class="opts h-rows">${opt('show', 'Show my pass', 'To write it down, or for another device', ic('h-i-pass'))}${opt('now', 'Save now', '', ic('h-i-up'))}${opt('stop', 'Stop on this device', 'The online save stays where it is', ic('h-i-off'))}${opt('del', 'Delete my online save', 'For every device', ic('h-i-bin'))}</div>${close}`
      );
      if (!v) return;
      if (v === 'show') await showPass(s.pass);
      if (v === 'now') await during('Saving …', O.sync({look: true, now: !t.playing()}));
      if (v === 'stop') {
        const w = await sheet(
          `<h2>Stop on this device?</h2><p>Your cards stay here, and the online save stays too. To go on with it later you need your pass, so write it down first.</p>${card(s.pass)}<div class="opts">${opt('y', 'Stop on this device')}${opt('', 'Go on as before', '', '', 'go')}</div>`
        );
        if (w === 'y') return O.stop();
      }
      if (v === 'del') {
        const w = await sheet(
          `<h2>Delete your online save?</h2><p>It is gone for good, and the pass no longer works on any device. The cards on this device stay.</p><div class="opts">${opt('y', 'Delete it')}${opt('', 'Keep it', '', '', 'go')}</div>`
        );
        if (w !== 'y') continue;
        const r = await during('Deleting …', O.erase());
        await sheet(
          r === true
            ? `<h2>It is deleted</h2><p>Nothing of it is left online. Your cards are still on this device.</p>${close}`
            : `<h2>It is still there</h2><p>${WHY[r] || WHY.broken}</p>${close}`
        );
        if (r === true) return;
      }
    }
  }

  /* ---- the window in the settings ---- */
  async function open() {
    if (FOX) hold();
    for (;;) {
      const has = O.known(),
        b = S.before(),
        away = t.playing();
      const v = await sheet(
        `<h2>Your save</h2><p id="sv-now" role="status">${where()}</p><div class="opts h-rows">${
          !O.on() || !keeps
            ? ''
            : has
              ? opt('pass', 'Your Backstage Pass', 'Show it, stop it or delete the online save', ic('h-i-pass'))
              : opt('make', 'Keep your cards safe online', 'Get a Backstage Pass and play on any device', ic('h-i-pass')) +
                (away ? '' : opt('enter', 'I have a Backstage Pass', 'Your cards come to this device', ic('h-i-in')))
        }${opt('copy', 'Save a copy', 'As a file, or as a code', ic('h-i-down'))}${away || !keeps ? '' : opt('back', 'Bring it back', 'From a file or a code', ic('h-i-up'))}${b && !away ? opt('step', 'One step back', `As it was here on ${day(b.at)}`, ic('h-i-back')) : ''}</div>${
          away ? '<p class="sv-note">To bring a copy back, leave the match first.</p>' : ''
        }${APPLE && !navigator.standalone && !has ? '<p class="sv-note">On an iPhone or iPad, Safari may clear a game nobody has opened for a week. Save a copy now and then.</p>' : ''}${link}${close}`
      );
      if (!v) return;
      if (v === 'copy') await saveCopy();
      if (v === 'back') await bringBack();
      if (v === 'step') await stepBack();
      if (v === 'make') await make();
      if (v === 'enter') await enter();
      if (v === 'pass') await manage();
    }
  }

  /* ---- what the game says by itself, on the start page, one thing at a time and never twice ---- */
  let told = false,
    full = false;
  async function home() {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    if (home.busy) return;
    home.busy = true;
    // first the logo flies to its corner
    do await wait(window.WARP ? 60 : 900);
    while (!$('menu').hidden && $('menu').matches('.h-wait, .h-boot'));
    if (!t.calm()) return (home.busy = false);
    try {
      const lost = S.news.splice(0);
      // Nothing good is left here, but there is an online save: it has everything
      if (lost.some(n => !n.back) && O.on() && O.known()) {
        const what = lost
            .splice(0)
            .map(n => PART[n.key])
            .join(' and ')
            .replace(/ and Your/g, ' and your'),
          x = await during('Asking your online save …', O.sync({look: true, now: true}));
        await sheet(
          x === 'ok'
            ? `<h2>All good again</h2><p>${what} couldn’t be read on this device, so the game took everything from your online save.</p>${inside(S.take())}<div class="opts">${opt('', 'Go on', '', '', 'go')}</div>`
            : `<h2>Your save is online</h2><p>${what} couldn’t be read on this device. Nothing is lost: it comes back from your online save as soon as that answers. You can play on until then, and both are put together.</p>${WHY[x] && x !== 'offline' ? `<p>${WHY[x]}</p>` : ''}<div class="opts">${opt('', 'Play on', '', '', 'go')}</div>`
        );
      }
      for (const n of lost) {
        const what = PART[n.key];
        if (n.back)
          await sheet(
            `<h2>All good again</h2><p>${what} couldn’t be read, so the game went back to the last good copy.</p><div class="opts">${opt('', 'Go on', '', '', 'go')}</div>`
          );
        else if (
          (await sheet(
            `<h2>Something is missing</h2><p>${what} couldn’t be read, and there was no good copy on this device. If you saved one, you can bring it back now.</p><div class="opts">${opt('back', 'Bring it back', 'From a file or a code', ic('h-i-up'), 'go')}${opt('', 'Go on without it', '', '', 'sub')}</div>`
          )) === 'back'
        )
          await bringBack();
      }
      if ((!keeps || S.full) && !told) {
        told = true;
        const v = await sheet(
          keeps
            ? `<h2>No room left</h2><p>This browser has no room to save what you do now. Delete something from it, or save a copy before you close the page.</p><div class="opts">${opt('copy', 'Save a copy', '', ic('h-i-down'))}${opt('', 'Play on', '', '', 'go')}</div>`
            : `<h2>This browser keeps nothing</h2><p>When you close the page, your cards are gone. Allow this page to store data (it may be called cookies), or save a copy before you go. You find that in the settings.</p><div class="opts">${opt('', 'Play on', '', '', 'go')}</div>`
        );
        if (v === 'copy') await saveCopy();
      }
      if (O.gone())
        await sheet(
          `<h2>Your online save was deleted</h2><p>That happened on another device. Your cards are still on this one.</p><div class="opts">${opt('', 'Go on', '', '', 'go')}</div>`
        );
      const p = S.take();
      if (S.empty(p)) return;
      if (!FOX) hold();
      if (!O.on() || !keeps || O.known() || !p.bag?.opened || S.get('rift-asked')) return;
      S.set('rift-asked', '1');
      const v = await sheet(
        `<h2>Keep your cards safe online?</h2><p>You get a <b>Backstage Pass</b>, a code of 24 signs. With it you find your cards, story and decks on any phone or computer. It’s free, and nobody asks for your name.</p><div class="opts">${opt('make', 'Make my pass', '', ic('h-i-pass'), 'go')}${opt('enter', 'I already have one', '', ic('h-i-in'))}${opt('', 'Not now', 'You find it in the settings, under Your save', '', 'sub')}</div>${link}`
      );
      if (v === 'make') await make();
      if (v === 'enter') await enter();
    } finally {
      home.busy = false;
    }
  }
  return {open, home, line, online: O};
}
SaveUI.link = '<a class="sv-link" href="privacy.html" target="_blank" rel="noopener">Privacy: what the game saves</a>';
// the end of Help
SaveUI.about = `<div><h3>About this game</h3><p>This is a free game made by fans, inspired by KPop Demon Hunters. It isn’t official, and the makers of the film have nothing to do with it.</p>${SaveUI.link}</div>`;
