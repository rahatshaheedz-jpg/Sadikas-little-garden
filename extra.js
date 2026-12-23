// the heart menu, added to every page from one list
const NAMES = { 'index.html': 'For Noor', 'sad.html': 'Is my baby sad?', 'newyear.html': 'Happy New Year', 'moon.html': 'Our moon', 'bloom.html': 'Queen of the night', 'jar.html': 'The love jar', 'eyes.html': 'Your eyes', 'home.html': 'Our home, one day' };
{
  const file = location.pathname.split('/').pop() || 'index.html', here = file === 'locked.html' ? new URLSearchParams(location.search).get('p') : file, m = document.createElement('details'); m.id = 'menu';
  m.innerHTML = '<summary aria-label="Other pages for you"><svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true"><path d="M10 18C-3 9 4 0 10 6 16 0 23 9 10 18z" fill="currentColor"/></svg></summary><nav></nav>';
  const list = () => { m.lastElementChild.innerHTML = Object.entries(NAMES).map(([u, t]) => `<a href="${u}"${u === here ? ' aria-current="page"' : ''}${locked(u) ? ` class="shut"><span>${t}</span><small><svg viewBox="0 0 16 16" width="14" height="14" role="img" aria-label="Locked until"><path d="M4 7V5a4 4 0 0 1 8 0v2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="2.5" y="7" width="11" height="8" rx="2" fill="currentColor"/></svg>${new Date(opensAt(u)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</small>` : `>${t}`}</a>`).join(''); };
  list(); m.addEventListener('toggle', list); // fresh each time, so a page that opened meanwhile loses its lock
  document.body.append(m);
  addEventListener('click', e => { if (!m.contains(e.target)) m.open = false; });
  addEventListener('keydown', e => { if (e.key === 'Escape') m.open = false; });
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
