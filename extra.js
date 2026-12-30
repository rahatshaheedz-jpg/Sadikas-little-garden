// the heart menu, added to every page from one list
const NAMES = { 'index.html': 'For Noor', 'sad.html': 'Is my baby sad?', 'fear.html': 'Scared?', 'newyear.html': 'Happy New Year', 'moon.html': 'Our moon', 'bloom.html': 'Queen of the night', 'jar.html': 'The love jar', 'eyes.html': 'Your eyes', 'home.html': 'Our home, one day', 'bored.html': 'Bored?', 'train.html': 'The last train', 'letters.html': 'Open when…', 'film.html': 'One last thing' };
{
  const file = location.pathname.split('/').pop() || 'index.html', here = file === 'locked.html' ? new URLSearchParams(location.search).get('p') : file, m = document.createElement('details'); m.id = 'menu';
  m.innerHTML = '<summary aria-label="Other pages for you"><svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true"><path d="M10 18C-3 9 4 0 10 6 16 0 23 9 10 18z" fill="currentColor"/></svg></summary><nav></nav>';
  // a page that has opened and that she hasn't been to yet: a dot on the heart, and a note beside it
  let seen = []; try { seen = JSON.parse(localStorage.getItem('noor-seen')) || []; if (file in OPENS && !seen.includes(file)) localStorage.setItem('noor-seen', JSON.stringify(seen = [...seen, file])); } catch {}
  const isNew = u => u in OPENS && Date.now() >= opensAt(u) && !seen.includes(u), note = document.createElement('a'); note.id = 'fresh'; note.hidden = true; let told;
  const tell = () => { const u = Object.keys(OPENS).filter(isNew).sort((a, b) => opensAt(b) - opensAt(a))[0]; if (u === told) return; told = u; m.classList.toggle('new', !!u); note.hidden = !u || (innerWidth < 900 && !/^(index|locked)/.test(file)); if (u) { note.href = u; note.textContent = `New for you: ${NAMES[u]}`; } };
  const list = () => { m.lastElementChild.innerHTML = Object.entries(NAMES).sort(([a], [b]) => opensAt(a) - opensAt(b)).map(([u, t]) => `<a href="${u}"${u === here ? ' aria-current="page"' : ''}${locked(u) ? ` class="shut"><span>${t}</span><small><svg viewBox="0 0 16 16" width="14" height="14" role="img" aria-label="Locked"><path d="M4 7V5a4 4 0 0 1 8 0v2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="2.5" y="7" width="11" height="8" rx="2" fill="currentColor"/></svg>${opensAt(u) < Infinity ? `<span data-at="${opensAt(u)}"></span>` : ''}</small>` : isNew(u) ? ` class="shut fresh"><span>${t}</span><small>new</small>` : `>${t}`}</a>`).join(''); };
  const two = n => String(n).padStart(2, '0');
  const count = () => { if (!m.open) return; for (const c of m.querySelectorAll('[data-at]')) { const s = Math.ceil((c.dataset.at - Date.now()) / 1000); if (s <= 0) return list(), count(); c.textContent = `${s >= 86400 ? Math.floor(s / 86400) + 'd ' : ''}${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`; } };
  list(); m.addEventListener('toggle', () => { list(); count(); }); setInterval(count, 1000); // a page that opens meanwhile loses its lock
  document.body.append(m, note); setTimeout(() => { tell(); setInterval(tell, 1000); }, 2500);
  addEventListener('scroll', () => note.classList.toggle('off', scrollY > 60), { passive: true });
  addEventListener('click', e => { if (!m.contains(e.target)) m.open = false; });
  addEventListener('keydown', e => { if (e.key === 'Escape') m.open = false; });
  addEventListener('click', e => { if (e.target.closest('button,summary')) navigator.vibrate?.(8); }); // a tiny tick under the thumb, on phones that can
  m.addEventListener('toggle', () => { const s = document.createElement('script'); s.type = 'speculationrules'; s.textContent = JSON.stringify({ prefetch: [{ urls: Object.keys(NAMES).filter(u => !locked(u) && u !== here), eagerness: 'eager' }] }); document.head.append(s); }, { once: true }); // fetch the other pages while she chooses
}
// a small arrow on the long pages, until she starts scrolling
if (/^(index|sad|newyear|home|fear)\.html$|^$/.test(location.pathname.split('/').pop())) {
  const d = document.createElement('div'); d.id = 'down'; d.innerHTML = '<svg viewBox="0 0 24 24" width="30" height="30" role="img" aria-label="Scroll down"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; document.body.append(d);
  const see = () => d.classList.toggle('on', scrollY < 60); setTimeout(() => { see(); addEventListener('scroll', see, { passive: true }); }, 4500);
}
// draw everything once, one pixel big, while the loading heart still shows, so nothing stutters the first time it comes into view
async function warmUp(R, scene, cam) {
  R.debug.checkShaderErrors = false; await R.compileAsync(scene, cam).catch(() => {}); const was = [];
  scene.traverse(o => { if (o.isLight || o === scene) return; was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
  R.setViewport(0, 0, 1, 1); try { R.render(scene, cam); } finally { R.setViewport(0, 0, innerWidth, R.domElement.clientHeight || innerHeight); for (const [o, v, f] of was) { o.visible = v; o.frustumCulled = f; } }
}
// phones that can't keep up get a slightly softer picture instead of a stutter
let paceT = 0, paceN = 0, paceP = 0;
function pace(R, ms) {
  if (ms - paceP > 400) { paceT = ms + 1500; paceN = 0; } paceP = ms; // just loaded, or back from another tab
  if (ms < paceT) return; paceN++;
  if (ms - paceT > 1000) { const q = R.getPixelRatio(); if (paceN / (ms - paceT) * 1000 < 45 && q > .8) R.setPixelRatio(Math.max(.8, q * .82)); paceT = ms; paceN = 0; }
}
// the two of us on the jetty, seen from behind, with the light's colour along the edge
function couple(rim) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 560; const x = cv.getContext('2d');
  const us = (fill, dy, legs) => { x.fillStyle = fill; x.save(); x.translate(0, dy); const E = (a, b, c, d, r = 0) => { x.beginPath(); x.ellipse(a, b, c, d, r, 0, 6.2832); x.fill(); };
    x.beginPath(); x.moveTo(372, 432); x.bezierCurveTo(352, 330, 352, 258, 420, 236); x.quadraticCurveTo(446, 228, 448, 206); x.lineTo(484, 206); x.quadraticCurveTo(486, 228, 514, 238); x.bezierCurveTo(572, 262, 566, 350, 556, 432); x.fill(); // him
    E(466, 160, 42, 52); for (const [a, b, r] of [[438, 128, 22], [458, 112, 24], [484, 114, 23], [502, 134, 19], [430, 150, 14], [505, 154, 12]]) E(a, b, r, r * .9); E(424, 170, 8, 13); 
    x.beginPath(); x.moveTo(520, 432); x.bezierCurveTo(512, 350, 528, 292, 568, 280); x.bezierCurveTo(640, 270, 656, 340, 662, 432); x.fill(); // her, leaning in
    x.beginPath(); x.moveTo(518, 214); x.bezierCurveTo(522, 156, 598, 150, 612, 208); x.bezierCurveTo(624, 262, 640, 320, 618, 378); x.quadraticCurveTo(588, 398, 560, 376); x.bezierCurveTo(546, 320, 512, 268, 518, 214); x.fill();
    x.fillRect(0, 428, 1024, 26); for (const a of [70, 330, 694, 954]) x.fillRect(a, 440, 20, 120); x.restore(); };
  us(rim, -3); us('#0a0818', 0); x.globalCompositeOperation = 'destination-in'; const fd = x.createLinearGradient(0, 0, 1024, 0); fd.addColorStop(0, '#0000'); fd.addColorStop(.2, '#000'); fd.addColorStop(.8, '#000'); fd.addColorStop(1, '#0000'); x.fillStyle = fd; x.fillRect(0, 0, 1024, 560);
  return cv;
}
// one looping song per page: a page sets window.SONG first, then says song.play(true or false)
const song = window.SONG && (() => {
  const A = new (window.AudioContext || window.webkitAudioContext)(), G = A.createGain(), b = document.createElement('button'); let buf, src, want = false, mute = false;
  try { mute = localStorage.getItem('noor-mute') === '1'; } catch {}
  G.gain.value = 0; G.connect(A.destination); b.id = 'sound'; b.hidden = true; document.body.append(b);
  A.decodeAudioData(Uint8Array.from(atob(SONG.data), c => c.charCodeAt(0)).buffer).then(x => { buf = x; apply(); }, e => console.error('song could not be read', e));
  const fade = (v, s) => { const t = A.currentTime, g = G.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + s); };
  function apply() {
    const on = want && !mute && A.state === 'running';
    if (on && buf && !src) { src = A.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = .1; src.loopEnd = .1 + SONG.loop; src.connect(G); src.start(); }
    if (on) fade(.85, 1.1); else if (src) { const s = src; src = null; fade(0, 1); s.stop(A.currentTime + 1.05); }
    b.hidden = !want; b.setAttribute('aria-label', on ? 'Turn the song off' : 'Turn the song on');
    b.innerHTML = `<svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 15V5l9-2v10" /><circle cx="5" cy="15" r="2" fill="currentColor"/><circle cx="14" cy="13" r="2" fill="currentColor"/>${on ? '' : '<path d="M2 2l16 16"/>'}</svg>`;
  }
  const wake = () => document.hidden || A.state === 'running' || A.resume();
  A.onstatechange = apply; for (const e of ['pointerup', 'click', 'keydown']) addEventListener(e, wake, true); // browsers stay silent until the first tap
  document.addEventListener('visibilitychange', () => document.hidden ? A.suspend() : A.resume());
  b.onclick = e => { e.stopPropagation(); mute = A.state === 'running' && !!src; try { localStorage.setItem('noor-mute', mute ? '1' : '0'); } catch {} A.resume().then(apply); };
  return { play(v) { if (v !== want) { want = v; apply(); } }, get state() { return { on: !!src, gain: G.gain.value, ctx: A.state, ready: !!buf }; } };
})();
