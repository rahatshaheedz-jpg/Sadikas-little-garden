// When each page opens, in the visitor's own time: 'YYYY-MM-DDTHH:MM'. Change a date here and nowhere else. Remove a line to leave that page open.
const OPENS = {
  'fear.html': '2026-12-24T00:00', // open from the start; the date only makes it show up as new
  'moon.html': '2026-12-24T00:00',
  'bloom.html': '2026-12-25T00:00',
  'letters.html': '2026-12-26T00:00',
  'eyes.html': '2026-12-27T00:00',
  'jar.html': '2026-12-28T00:00',
  'bored.html': '2026-12-30T00:00',
  'train.html': '2026-12-31T00:00',
  'home.html': '2026-12-29T00:00',
  'newyear.html': '2026-12-31T14:00',
  'film.html': 'when I say', // no date: shut until a date goes here. film.html?now opens it at once, on that phone only
};
// To look around early, open index.html?peek=yes once on your own phone. index.html?peek=no locks it again and forgets the jar notes, coupons, wishes and ticks you tried.
// shortcut: the lock trusts the visitor's clock and the files are public, so it is a surprise-keeper, not security; use a server if it must be secret.
const peek = (() => { try { const v = new URLSearchParams(location.search).get('peek'); if (v === 'yes') localStorage.setItem('noor-peek', '1'); if (v === 'no') for (const k of ['noor-peek', 'noor-jar', 'noor-panda', 'noor-choc', 'noor-coupons', 'noor-coupons-used', 'noor-2027', 'noor-seen', 'noor-door', 'noor-letters', 'noor-signed', 'noor-yes', 'noor-bouquet', 'noor-film', 'noor-train', 'noor-post']) localStorage.removeItem(k); return localStorage.getItem('noor-peek') === '1'; } catch { return false; } })();
const opensAt = page => OPENS[page] ? +new Date(OPENS[page]) || Infinity : 0, now = new URLSearchParams(location.search).has('now') && location.pathname.split('/').pop(), locked = page => !peek && page !== now && Date.now() < opensAt(page);
{ const page = location.pathname.split('/').pop(); if (locked(page)) { document.documentElement.style.display = 'none'; location.replace('locked.html?p=' + page); } }
// pages with <html class="loading"> show a beating heart until their first picture is drawn
const loaded = () => document.documentElement.classList.contains('loading') && document.documentElement.classList.replace('loading', 'came');
setTimeout(loaded, 15000); // never leave anyone stuck on the heart
