// Every scene of Home, Sad and Happy New Year. A page only builds the scenes whose <section> it has.
// A plain script, not a module, so the pages also open by double-click.
(async () => {
const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js');

// Photos live in photos.js. Without one, the word picture is a lily.
const PHOTOS = window.PHOTOS ?? {}, PHOTO = PHOTOS.her;

const LOVE = ['I love you','আমি তোমাকে ভালোবাসি','Je t’aime','Te amo','Ti amo','Ich liebe dich','أحبك','मुझे तुमसे प्यार है','مجھے تم سے پیار ہے','愛してる','사랑해','我爱你','Я тебя люблю','Seni seviyorum','دوستت دارم','Eu te amo','Ik hou van jou','Jag älskar dig','Jeg elsker deg','Jeg elsker dig','Minä rakastan sinua','Kocham cię','Miluji tě','Ľúbim ťa','Szeretlek','Te iubesc','Обичам те','Volim te','Ljubim te','Σ’ αγαπώ','Я тебе кохаю','Es tevi mīlu','Aš tave myliu','Ma armastan sind','Ég elska þig','Mahal kita','Aku cinta kamu','Saya sayang awak','Anh yêu em','ฉันรักเธอ','நான் உன்னை காதலிக்கிறேன்','నేను నిన్ను ప్రేమిస్తున్నాను','ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു','ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ','હું તને પ્રેમ કરું છું','ਮੈਨੂੰ ਤੇਰੇ ਨਾਲ ਪਿਆਰ ਹੈ','माझं तुझ्यावर प्रेम आहे','म तिमीलाई माया गर्छु','මම ඔයාට ආදරෙයි','Nakupenda','Ek het jou lief','Ngiyakuthanda','Mo nífẹ̀ẹ́ rẹ','Ina son ki','Të dua','Mi amas vin','T’estimo','Maite zaitut','Quérote','Rwy’n dy garu di','Mən səni sevirəm','Мен сені сүйемін','მიყვარხარ','Ես սիրում եմ քեզ','Ez ji te hez dikim','Aloha wau iā ʻoe','Mwen renmen ou','እወድሻለሁ','Би чамд хайртай'];

const $ = id => document.getElementById(id), $$ = s => [...document.querySelectorAll(s)];
if ($('count')) $('count').textContent = LOVE.length;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const small = Math.min(innerWidth, innerHeight) < 600;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = h => new THREE.Color(h), TAU = Math.PI * 2;

/* ---------- worlds: every background the page passes through ---------- */
const WORLDS = [
  { bg: '#16061a', ink: '#ffe9ef' },
  { bg: '#0c4a3d', ink: '#f4fff6', name: 'Lilies', tab: 'White roses', petal: ['#ffffff', '#fff3df', '#e9f5e4'] },
  { bg: '#ffcf3f', ink: '#4a2500', name: 'Sunflowers', petal: ['#ff9d0a', '#fff0a8', '#f47a00'] },
  { bg: '#5a46b8', ink: '#f6f1ff', name: 'Lavender', petal: ['#b59cff', '#7a5ae6', '#e8deff'] },
  { bg: '#ff9f86', ink: '#5a0f16', name: 'Tulips', petal: ['#ff5a3d', '#ffd3b8', '#e8303a'] },
  { bg: '#fbd3df', ink: '#6b0f33', name: 'Peonies', petal: ['#ff7fa8', '#ffffff', '#e94c80'] },
  { bg: '#16061a', ink: '#ffe9ef' },
  { bg: '#7d0f35', ink: '#fff0f3', petal: ['#ffffff', '#ff9dbd', '#ffd9e2'] },
  { bg: '#ffb3c7', ink: '#5a0f2c' },
  { bg: '#2b0a24', ink: '#ffe9dc' },
  { bg: '#0d1330', ink: '#fff6ea' },
  { bg: '#ffe3da', ink: '#7a0f33', petal: ['#e01440', '#ff7fa8', '#ff9d5c'] },
  { bg: '#f8f5f2', ink: '#4a3226' },
  { bg: '#2b1a35', ink: '#fff3ea' },
  { bg: '#40587a', ink: '#f3f8ff' },
  { bg: '#ffd29b', ink: '#5a2410' },
  { bg: '#070a22', ink: '#fff4e2' },
  { bg: '#f3e4d3', ink: '#6b1631' },
  { bg: '#ffdbe3', ink: '#6b0f33' },
  { bg: '#140c33', ink: '#f8eeff' },
  { bg: '#dfe9d8', ink: '#24452f', petal: ['#ffffff', '#ffd3dc', '#f7f3d8'] },
];
let world = -1;

/* ---------- 1 September ---------- */
function daysToBirthday(d) { // whole local days; UTC sums so clock changes can't shift them
  const day = (y, m, n) => Date.UTC(y, m, n) / 864e5, now = day(d.getFullYear(), d.getMonth(), d.getDate()), b = day(d.getFullYear(), 8, 1);
  return b >= now ? b - now : day(d.getFullYear() + 1, 8, 1) - now;
}
console.assert(daysToBirthday(new Date(2027, 8, 1, 23)) === 0 && daysToBirthday(new Date(2027, 7, 31)) === 1 && daysToBirthday(new Date(2027, 8, 2)) === 365, 'birthday countdown');
const left = daysToBirthday(new Date()), bday = left === 0;
if ($('bday')) $('bday').textContent = bday ? 'Happy birthday, my Noor' : '1 September gave me you';
if ($('days')) $('days').textContent = bday ? 'It’s your day. Make a wish.' : `${left} ${left === 1 ? 'day' : 'days'} until your birthday. Practise your wish now.`;
function setWorld(i) {
  if (i === world) return;
  const w = WORLDS[i], el = $('wipe'), base = $('base');
  if (world >= 0) base.style.background = WORLDS[world].bg;
  el.classList.remove('go'); el.style.background = w.bg; void el.offsetWidth; el.classList.add('go');
  if (world < 0) base.style.background = w.bg;
  world = i;
  document.documentElement.style.setProperty('--ink', w.ink);
  $('ghost').classList.toggle('on', !!w.name); if (w.name) { $('ghost').textContent = w.name; $('ghost').style.fontSize = 165 / w.name.length + 'vw'; }
  $$('#bouquets .world').forEach((a, k) => a.classList.toggle('on', k === i - 1));
  $$('#pick button').forEach((b, k) => b.setAttribute('aria-current', k === i - 1));
  $('pick')?.classList.toggle('off', i < 1 || i > 5);
  bouquetTo?.(i >= 1 && i <= 5 ? i - 1 : -1, w.petal);
}
let bouquetTo = null;

/* ---------- petals: one surface, used as GLSL for the word rose and JS for the flowers ---------- */
// A petal is a profile that leaves the centre at angle a and bends by k along its length.
function petal(o, phi, t, s, u, v) {
  const a = mix(o.a[0], o.a[1], t); let k = mix(o.k[0], o.k[1], t); if (Math.abs(k) < .02) k = .02;
  const L = mix(o.L[0], o.L[1], t), ve = v * (1 - (o.round ?? .2) * Math.abs(u) ** 3), e = a + k * ve;
  let r = mix(o.r[0], o.r[1], t) + L * (Math.cos(a) - Math.cos(e)) / k + .02 * s;
  let y = L * (Math.sin(e) - Math.sin(a)) / k;
  const taper = o.point ? Math.sin(Math.PI * clamp(.16 + v * .84)) ** .7 : mix(.5, 1, ss(0, .55, v));
  r += .1 * t * Math.abs(u) ** 3 * v;
  y += (o.ruf ?? .03) * Math.sin(u * 6 + s * 6) * v * v * (.5 + t);
  const f = phi + u * mix(o.W[0], o.W[1], t) * taper;
  return [r * Math.cos(f), y, r * Math.sin(f)];
}
const GLSL_SURF = `
uniform float uBloom,uForm,uTime;
vec3 petalP(float phi,float t,float s,float u,float v){
  float o=smoothstep(0.,1.,clamp(uBloom*1.6-(1.-t)*.6,0.,1.));
  float a=mix(.75+.25*t,.35+1.05*t,o), k=mix(-1.25-.25*t,-.75+1.15*t,o); if(abs(k)<.02)k=.02;
  float L=mix(.72,1.15,t), ve=v*(1.-.2*pow(abs(u),3.)), e=a+k*ve;
  float r=.02+.1*t+L*(cos(a)-cos(e))/k+.02*s, y=L*(sin(e)-sin(a))/k;
  r+=.12*t*o*pow(abs(u),3.)*v; y+=.035*sin(u*6.+s*6.)*v*v*(.5+t);
  y-=.07*o*t*smoothstep(.8,1.,v);
  float f=phi+u*mix(1.5,.74,t)*mix(.5,1.,smoothstep(0.,.55,v));
  return vec3(r*cos(f),y,r*sin(f));
}
vec3 stemC(float s){return vec3(.3*sin(s*2.4)*s,-3.1*s,0.);}
vec3 surf(vec4 p,vec2 l,float u,float v){ // p.w: 0 petal, 1 stem, 2 leaf
  if(p.w<.5) return petalP(p.x,p.y,p.z,u,v);
  if(p.w<1.5) return stemC(v)+vec3(0.,-.06,0.)+vec3(cos(u),0.,sin(u))*mix(.05,.035,v);
  float w=u*l.y*pow(sin(3.1416*pow(clamp(v,0.,1.),.75)),.8);
  vec3 d=vec3(cos(p.y),0.,sin(p.y)), n=vec3(-d.z,0.,d.x);
  float up=p.x<.01?-.3*v:.75*v-.7*v*v;
  return stemC(p.x)+vec3(0.,p.x<.01?-.05:0.,0.)+d*l.x*v+vec3(0.,l.x*up+abs(w)*.35,0.)+n*w;
}`;

/* ---------- renderer ---------- */
const canvas = $('gl');
const R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !$('newyear'), powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(devicePixelRatio, $('newyear') ? 1.25 : small ? 1.75 : 2)); // fireworks are soft light, extra pixels only cost speed
 R.setClearColor(0, 0);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const cam = new THREE.PerspectiveCamera(35, 1, .05, 200);
let W = 1, H = 1, asp = 1;
const shift = (x, y) => cam.setViewOffset(W, H, -x * W, -y * H, W, H);

await Promise.race([Promise.all([document.fonts.load('200px "Pinyon Script"', 'Noor'), document.fonts.load('40px Gloock', 'I love')]), new Promise(r => setTimeout(r, 2500))]).catch(() => {});

/* ---------- word atlas ---------- */
const night = !!$('newyear'); // that page has no flowers and no words, so it skips building them
const atlas = !night && (() => {
  const c = document.createElement('canvas'); c.width = c.height = 2048;
  const g = c.getContext('2d'), cells = []; g.fillStyle = '#fff'; g.textBaseline = 'middle';
  LOVE.forEach((w, i) => {
    let px = 44; const font = () => g.font = `${px}px Gloock,"Noto Serif","Nirmala UI",serif`; font();
    while (g.measureText(w).width > 496 && px > 14) { px -= 2; font(); }
    const x = (i % 4) * 512, y = (i >> 2) * 64, wd = g.measureText(w).width + 12;
    g.direction = 'ltr'; g.textAlign = 'left'; g.fillText(w, x + 6, y + 33);
    cells.push({ uv: [x / 2048, 1 - (y + 64) / 2048, wd / 2048, 64 / 2048], asp: wd / 64 });
  });
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = R.capabilities.getMaxAnisotropy(); tex.generateMipmaps = true;
  return { tex, cells };
})();
console.assert(LOVE.length <= 128, 'word atlas holds 128 phrases');
// "I love you" and the Bangla line come up more often, so close-ups always find one
const pickWord = () => rnd() < .14 ? (rnd() < .5 ? 0 : 1) : Math.floor(rnd() * LOVE.length);

function wordGeo(n, attrs, segs) {
  const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1, segs, 1);
  g.index = b.index; g.attributes.position = b.attributes.position; g.attributes.uv = b.attributes.uv; g.instanceCount = n;
  for (const [k, [a, s]] of Object.entries(attrs)) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), s));
  return g;
}

/* ---------- scene 1: the rose of words ---------- */
const rose = $('rose') && (() => {
  const scene = new THREE.Scene(), g = new THREE.Group(); scene.add(g);
  const N = 36, GA = 2.39996, open = { a: [.35, 1.4], k: [-.75, .4], L: [.72, 1.15], r: [.02, .12], W: [1.5, .74] };
  const P = [], Q = [], U = [], K = [], S = [], Ls = []; let n = 0;
  const add = (p, q, l, col) => {
    const c = atlas.cells[q[4]]; P.push(...p); Q.push(q[0], q[1], q[2], q[3]); U.push(...c.uv); K.push(col.r, col.g, col.b); Ls.push(...l);
    const a = rnd() * TAU, r = 2.5 + rnd() * 4; S.push(Math.cos(a) * r, (rnd() - .5) * 7, Math.sin(a) * r); n++;
  };
  const deep = C('#d01450'), hot = C('#ff5e93'), pale = C('#ffd3e0'), gold = C('#fff3b8'), grn = C('#5fe0a8'), grn2 = C('#2a9c78'), col = C('#fff');
  const h = small ? .042 : .037, petals = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), phi = i * GA, s = rnd(), L = mix(.72, 1.15, t); petals.push([phi, t, s]);
    for (let v = .1; v < .97; v += h / L) {
      const p = petal(open, 0, t, s, 0, v), rad = Math.max(.16, p[0]), half = rad * mix(1.5, .74, t) * mix(.5, 1, ss(0, .55, v));
      let u = 1 - rnd() * .1;
      while (u > -1) {
        let w = pickWord(), du = atlas.cells[w].asp * h / half; if (u - du < -1.04) { w = 0; du = atlas.cells[0].asp * h / half; if (u - du < -1.04) break; }
        col.copy(deep).lerp(hot, ss(.2, .75, v)).lerp(pale, ss(.7, 1, v) * .85 + rnd() * .12); if (w < 2) col.lerp(gold, .75);
        add([phi, t, s, 0], [u - du / 2, v, -du, -h / L, w], [0, 0], col); u -= du + .25 * h / half;
      }
    }
  }
  for (let a = 0; a < 7; a++) for (let v = rnd() * .05; v < .98;) {
    const w = pickWord(), dv = atlas.cells[w].asp * .034 / 3.1; add([0, 0, 0, 1], [a / 7 * TAU, v + dv / 2, .55, -dv, w], [0, 1], col.copy(grn2).lerp(grn, rnd())); v += dv + .003;
  }
  const leaves = [[.3, .35, 1.05, .3], [.47, 2.85, .95, .27], [.68, .1, .7, .2]]; for (let i = 0; i < 5; i++) leaves.push([0, i / 5 * TAU + .3, .52, .085]);
  leaves.forEach(([s, az, len, wid]) => {
    const lh = .036; for (let u = -.92; u < .95; u += lh / wid) for (let v = .06 + Math.abs(u) * .2; v < .97 - Math.abs(u) * .3;) {
      const w = pickWord(), dv = atlas.cells[w].asp * lh / len; add([s, az, 0, 2], [u, v + dv / 2, lh / wid, dv, w], [len, wid], col.copy(grn2).lerp(grn, .3 + rnd() * .7)); v += dv + .012;
    }
  });
  const uni = { uBloom: { value: 0 }, uForm: { value: 0 }, uTime: { value: 0 }, uT: { value: atlas.tex }, uBack: { value: 0 } };
  const words = new THREE.Mesh(wordGeo(n, { aP: [P, 4], aQ: [Q, 4], aU: [U, 4], aK: [K, 3], aS: [S, 3], aL: [Ls, 2] }, 5), new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false, side: 2,
    vertexShader: `attribute vec4 aP,aQ,aU;attribute vec3 aK,aS;attribute vec2 aL;varying vec2 vU;varying vec3 vK;${GLSL_SURF}
    void main(){ vU=aU.xy+uv*aU.zw; vK=aK;
      float along=position.x, up=position.y; vec2 q=aP.w<.5?vec2(aQ.x+along*aQ.z,aQ.y+up*aQ.w):vec2(aQ.x+up*aQ.z,aQ.y+along*aQ.w);
      vec3 p=surf(aP,aL,q.x,q.y); float d=fract(aS.x*7.31+aS.y*3.7); float f=smoothstep(0.,1.,clamp(uForm*1.7-d*.7,0.,1.));
      vec3 loose=aS+vec3(position.x*aU.z*7.,position.y*.09,0.)+.25*vec3(sin(uTime*.5+d*40.),cos(uTime*.4+d*60.),0.);
      float an=(1.-f)*2.2; p.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*p.xz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(mix(loose,p,f),1.); }`,
    fragmentShader: `uniform sampler2D uT;varying vec2 vU;varying vec3 vK;void main(){float a=texture2D(uT,vU).a; if(a<.02)discard; gl_FragColor=vec4(vK*1.15,min(1.,a*1.7));
#include <colorspace_fragment>
    }` }));
  words.frustumCulled = false; words.renderOrder = 2;
  // solid petals sit behind the words so near petals hide far ones
  const pp = [], pl = []; petals.forEach(p => { pp.push(...p, 0); pl.push(0, 0); }); leaves.forEach(l => { pp.push(l[0], l[1], 0, 2); pl.push(l[2], l[3]); });
  const bg = new THREE.InstancedBufferGeometry(), pg = new THREE.PlaneGeometry(2, 1, 14, 12); bg.index = pg.index; bg.attributes.position = pg.attributes.position; bg.instanceCount = pl.length / 2;
  bg.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(pp), 4)); bg.setAttribute('aL', new THREE.InstancedBufferAttribute(new Float32Array(pl), 2));
  const back = new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: uni, side: 2, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 6,
    vertexShader: `attribute vec4 aP;attribute vec2 aL;varying float vv,vk;${GLSL_SURF}void main(){vv=position.y+.5;vk=aP.w;gl_Position=projectionMatrix*modelViewMatrix*vec4(surf(aP,aL,position.x,vv),1.);}`,
    fragmentShader: `uniform float uBack;varying float vv,vk;void main(){vec3 c=vk>1.?mix(vec3(.004,.03,.022),vec3(.01,.09,.06),vv):mix(vec3(.012,.0005,.006),vec3(.105,.004,.03),vv*vv)+vec3(.42,.03,.13)*pow(vv,14.); gl_FragColor=vec4(mix(vec3(.008,.002,.0105),c,uBack),1.);
#include <colorspace_fragment>
    }` }));
  back.frustumCulled = false; back.renderOrder = 1; g.add(back, words);
  // dust
  const sp = new Float32Array(900).map(() => (rnd() - .5) * 16);
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(sp, 3)), new THREE.PointsMaterial({ color: '#ffc4d8', size: .022, transparent: true, opacity: .7, depthWrite: false })); scene.add(dust);
  // a warm light behind the flower, and sparks of gold rising through it
  const gu = { uA: { value: 0 }, uT: uni.uTime, uPx: { value: 1 } }, halo = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShaderMaterial({ uniforms: gu, transparent: true, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uA,uT;varying vec2 v;void main(){float d=length(v),a=pow(max(0.,1.-d),2.2)*(.62+.05*sin(uT*.8));a+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/160.;gl_FragColor=vec4(mix(vec3(.62,.05,.3),vec3(.98,.3,.42),exp(-d*5.)),clamp(a*uA,0.,1.));}' })); halo.position.set(0, .1, -1.7); scene.add(halo);
  const mp = new Float32Array(150).map(() => Math.random()), motes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(mp, 3)), new THREE.ShaderMaterial({ uniforms: gu, transparent: true, depthWrite: false, vertexShader: 'uniform float uT,uA,uPx;varying float a;void main(){float y=fract(position.y+uT*(.012+.02*position.z));vec4 m=modelViewMatrix*vec4((position.x-.5)*4.6+sin(uT*.35+position.z*30.)*.25,y*5.4-3.3,(position.z-.5)*3.,1.);a=uA*sin(y*3.1416)*pow(.5+.5*sin(uT*(.8+position.x)+position.x*50.),2.);gl_Position=projectionMatrix*m;gl_PointSize=uPx*(26.+46.*position.x)/-m.z;}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,.8,.5,a*(exp(-d*d*22.)+.28*exp(-d*d*4.))*smoothstep(1.,.7,d));}' })); motes.frustumCulled = false; motes.renderOrder = 3; scene.add(motes);

  const keys = [ // p, camera xyz, target xyz, bloom, fit-to-phone
    [0, 0, .5, 7.6, 0, -.85, 0, .08, 1], [.16, 0, .8, 7, 0, -.6, 0, .3, 1], [.36, 0, 2.6, 5.2, 0, .1, 0, .85, 1], [.52, 0, 4.4, 2.7, 0, .2, 0, 1, 1],
    [.66, .05, 1.35, 1.62, 0, .3, .72, 1, 0], [.78, .22, 1.2, 1.55, .15, .28, .74, 1, 0], [1, 0, 1.9, 7.2, 0, -.55, 0, 1, 1]];
  let t0 = -1;
  return { scene, form: 0, draw(p, now) {
    if (t0 < 0) t0 = now; const form = this.form = still ? 1 : clamp((now - t0) / 3.6 + p * 8);
    let i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], t = ss(a[0], b[0], p), k = a.map((x, j) => mix(x, b[j], t));
    const f = mix(1, Math.max(1, .82 / asp), k[8]), wide = asp > 1 ? (1 - ss(.1, .3, p)) * .2 + ss(.84, .97, p) * .2 : 0;
    cam.fov = 35; cam.position.set(mix(k[4], k[1], f), mix(k[5], k[2], f), mix(k[6], k[3], f)); shift(wide, asp < 1 ? .1 * (1 - ss(.1, .3, p)) : 0); cam.lookAt(k[4], k[5], k[6]);
    uni.uBloom.value = k[7]; uni.uForm.value = form; uni.uTime.value = still ? 0 : now; uni.uBack.value = ss(.75, 1, form); back.visible = form > .75;
    gu.uA.value = ss(.35, 1, form) * (1 - ss(.5, .64, p)) + ss(.86, .98, p); gu.uPx.value = R.getPixelRatio() * H / 800; halo.visible = motes.visible = gu.uA.value > .01;
    g.rotation.y = still ? 0 : Math.sin(now * .25) * .16 * k[8]; dust.rotation.y = still ? 0 : now * .012;
  } };
})();

/* ---------- solid flowers ---------- */
class Mesh3 { // collects coloured grids into one geometry
  p = []; c = []; i = [];
  grid(nu, nv, f, col) {
    const b = this.p.length / 3;
    for (let y = 0; y <= nv; y++) for (let x = 0; x <= nu; x++) { const u = x / nu, v = y / nv, q = f(u, v), k = col(u, v); this.p.push(...q); this.c.push(k.r, k.g, k.b); }
    for (let y = 0; y < nv; y++) for (let x = 0; x < nu; x++) { const a = b + y * (nu + 1) + x, d = a + nu + 1; this.i.push(a, d, a + 1, a + 1, d, d + 1); }
    return this;
  }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeVertexNormals(); return g; }
}
const tmp = C('#fff');
function flower(o) {
  const m = new Mesh3(), dk = C(o.col[0]), md = C(o.col[1]), tip = C(o.col[2]);
  for (let i = 0; i < o.n; i++) {
    const t = o.n > 1 ? i / (o.n - 1) : 0, phi = i * (o.step ?? 2.39996), s = rnd(), sh = .9 + rnd() * .16;
    m.grid(o.nu ?? 6, o.nv ?? 7, (u, v) => petal(o, phi, t, s, u * 2 - 1, v), (u, v) => tmp.copy(dk).lerp(md, ss(.12, .68, v)).lerp(tip, ss(.68, 1, v) * .8 + Math.abs(u * 2 - 1) ** 4 * .2).multiplyScalar(sh * mix(o.core ?? .75, 1, t)));
  }
  if (o.disc) { // seed head
    const d1 = C(o.disc[1]), d2 = C(o.disc[2]), R0 = o.disc[0];
    m.grid(30, 10, (u, v) => { const r = R0 * (1 - v), b = .02 * Math.sin(u * TAU * 15 + v * 30); return [r * Math.cos(u * TAU), .16 * Math.sqrt(1 - (r / R0) ** 2 * .98) + b, r * Math.sin(u * TAU)]; }, (u, v) => tmp.copy(d1).lerp(d2, .5 + .5 * Math.sin(u * TAU * 15 + v * 30)));
  }
  if (o.stamen) for (let i = 0; i < 7; i++) { // lily: six anthers round one pistil
    const f = i * TAU / 6, q = i < 6 ? .2 : 0, h = i < 6 ? .98 : 1.12, g = C('#cfe3a0'), a = C(i < 6 ? '#c4570f' : '#b9cf7a');
    m.grid(4, 4, (u, v) => [q * v * Math.cos(f) + .014 * Math.cos(u * TAU), h * v, q * v * Math.sin(f) + .014 * Math.sin(u * TAU)], () => g); ball(m, q * Math.cos(f), h, q * Math.sin(f), .048, a, 1.7);
  }
  return m.done();
}
const ball = (m, x, y, z, r, col, sq = 1) => m.grid(5, 4, (u, v) => { const a = u * TAU, b = v * Math.PI; return [x + r * Math.sin(b) * Math.cos(a), y - r * sq * Math.cos(b), z + r * Math.sin(b) * Math.sin(a)]; }, (u, v) => tmp.copy(col).multiplyScalar(.6 + .45 * v));
const roseO = { nu: 8, n: 34, a: [.3, 1.3], k: [-.7, .15], L: [.7, 1.05], r: [.02, .14], W: [1.5, .78] };
const peonyO = { n: 46, a: [.3, 1.4], k: [-.8, -.75], L: [.75, 1.15], r: [.02, .2], W: [1, .72], ruf: .05, core: .88, nu: small ? 8 : 10, nv: 9 };
const F = night ? {} : {
  rose: flower({ ...roseO, col: ['#3d0210', '#c00a2e', '#f0355a'], core: .7 }),
  wrose: flower({ ...roseO, col: ['#dcd3a4', '#fff5e6', '#ffffff'], core: .94 }),
  lily: flower({ n: 6, step: Math.PI / 3, a: [.3, .34], k: [1.15, 1.25], L: [1.5, 1.45], r: [.05, .07], W: [.8, .66], point: 1, ruf: .05, nu: 8, nv: 14, col: ['#b9d68c', '#fffdf5', '#ffffff'], core: 1, stamen: 1 }),
  pink: flower({ ...roseO, col: ['#c22c63', '#ff7ba5', '#ffd0de'] }),
  peony: flower({ ...peonyO, col: ['#d01a62', '#ff6fa3', '#ffc9da'] }),
  white: flower({ ...peonyO, col: ['#ff9fb4', '#fff0f2', '#ffffff'], core: 1 }),
  marigold: flower({ ...peonyO, col: ['#c93a00', '#ff8412', '#ffc04a'] }),
  tulip: flower({ n: 6, step: Math.PI / 3 * 2.0001 + .52, a: [1.05, 1.15], k: [-1.45, -1.4], L: [1.35, 1.35], r: [.02, .06], W: [.74, .74], round: .42, col: ['#ffb27a', '#f4452f', '#ff8a62'], nv: 12, nu: 8, core: 1 }),
  sun: flower({ n: 40, a: [1.15, 1.42], k: [.15, .1], L: [.72, .8], r: [.36, .4], W: [.13, .13], point: 1, col: ['#d86a00', '#ffb300', '#ffd83d'], nu: 4, nv: 6, core: .95, disc: [.46, '#2a1004', '#7a3c10'] }),
  daisy: flower({ n: 22, a: [1.2, 1.4], k: [.2, .1], L: [.75, .75], r: [.2, .2], W: [.16, .16], point: 1, col: ['#d9d4ff', '#ffffff', '#ffffff'], nu: 4, nv: 5, core: .97, disc: [.26, '#d98200', '#ffd02e'] }),
  lav: (() => { const m = new Mesh3(), a = C('#6a48d8'), b = C('#c3a8ff'), g = C('#5d8a4a'); m.grid(5, 2, (u, v) => [.018 * Math.cos(u * TAU), -1 + v * 1.9, .018 * Math.sin(u * TAU)], () => g);
    for (let i = 0; i < 78; i++) { const k = i / 78, y = k * 1.25, r = .13 * (1 - k * .75) + .02, f = i * 2.4; ball(m, r * Math.cos(f), y, r * Math.sin(f), .062 * (1.15 - k * .55), tmp.clone().copy(a).lerp(b, rnd()), 1.35); } return m.done(); })(),
  breath: (() => { const m = new Mesh3(), w = C('#ffffff'), g = C('#8fb07a'); for (let i = 0; i < 16; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * .45, y = .5 + rnd() * .35, x = r * Math.cos(a), z = r * Math.sin(a); ball(m, x, y, z, .05, w); m.grid(1, 1, (u, v) => [x * v + (u - .5) * .012, y * v, z * v], () => g); } return m.done(); })(),
  leaf: new Mesh3().grid(6, 10, (u, v) => { const w = (u * 2 - 1) * .24 * Math.sin(Math.PI * v ** .8) ** .9; return [w, v * 1.1 - .1 * v * v, Math.abs(w) * .35 - .35 * v * v]; }, (u, v) => tmp.set('#1f4d2b').lerp(C('#6fa65a'), v * .6 + Math.abs(u * 2 - 1) * .3)).done(),
  grass: (() => { const m = new Mesh3(); for (let i = 0; i < 46; i++) { const x = (rnd() - .5) * 1.5, h = .8 + rnd() * 1.1, b = (rnd() - .5) * .9, z = rnd() * .3; m.grid(1, 6, (u, v) => [x + b * v * v + (u - .5) * .055 * (1 - v), h * v - .9, z], (u, v) => tmp.set('#14351a').lerp(C(i % 3 ? '#5f9440' : '#93b551'), v)); } return m.done(); })(),
};
const flowerMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: .62 });
const lights = (sc, shadow) => {
  const s = new THREE.DirectionalLight('#fff6ec', 2.7); s.position.set(-2.6, 4.2, 4.4); const sky = new THREE.HemisphereLight('#ffffff', '#ff9db8', 2.1); sc.add(s, sky);
  if (shadow) { s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.normalBias = .025; s.shadow.bias = -.0006; s.shadow.radius = 4; Object.assign(s.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.8, near: 1, far: 12 }); }
  return sky;
};

// a picture that fills the screen behind a scene
const NOISE = 'float hh(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.3;a*=.5;}return s;}\n';
const backdrop = (sc, uniforms, body) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: 'varying vec2 v;' + NOISE + body.replace(/}\s*$/, 'gl_FragColor.rgb+=(hh(gl_FragCoord.xy)-.5)/200.;}') })); m.frustumCulled = false; m.renderOrder = -9; sc.add(m); return m; };

// sunlight through a window, with leaves moving outside it. Drawn first and see-through, so the page colour stays
let dappled; const dapple = () => dappled ??= (() => { let z = 5; const r = () => (z = z * 16807 % 2147483647) / 2147483647; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#000'; for (let b = 0; b < 7; b++) { let X = 128 + r() * 8, Y = -8 + b * 15, a = Math.PI * (.82 + r() * .22); for (let i = 0; i < 13; i++) { X += Math.cos(a) * 7; Y += Math.sin(a) * 7 + .5; a -= .035; for (const s of [-1, 1]) { x.save(); x.translate(X, Y); x.rotate(a + s * .8); x.globalAlpha = .75; x.beginPath(); x.ellipse(6, 0, 7, 2.5, 0, 0, TAU); x.fill(); x.restore(); } } } const q = document.createElement('canvas'); q.width = q.height = 64; const y = q.getContext('2d'); y.drawImage(c, 0, 0, 64, 64); return new THREE.CanvasTexture(q); })();
const PANES = `float pane(float x,float n,float g){float i=clamp(floor(x),0.,n-1.),f=x-i;return smoothstep(g-.05,g+.05,f)*smoothstep(1.-g+.05,1.-g-.05,f);}
float sunny(vec2 u,sampler2D leaf,float T){vec2 s=vec2(u.x+u.y*.42,u.y+u.x*.10);float L=pane((s.x+.62)/.40,3.,.06)*pane((s.y+.50)/.36,3.,.06);vec2 q=vec2(s.x*.72+.52,s.y*.9+.55)+.010*vec2(sin(T*.7+s.y*3.),sin(T*.9+s.x*4.));float l=texture2D(leaf,q).r*.65+texture2D(leaf,q*.93+vec2(.05,.02)+.006*sin(T*1.1)).r*.35;l=mix(1.,l,step(0.,q.x)*step(q.x,1.)*step(q.y,1.));return L*mix(.18,1.,l);}
`;
const sunlight = sc => { const u = { T: { value: 0 }, asp: { value: 1 }, lit: { value: .15 }, shade: { value: .06 }, lamps: { value: 0 }, dusk: { value: 0 }, leaf: { value: dapple() } }; backdrop(sc, u, `uniform float T,asp,lit,shade,lamps,dusk;uniform sampler2D leaf;` + PANES + `
vec3 lamp(vec2 p,float s){vec2 i=floor(p),f=fract(p)-.5;float a=hh(i+s),b=hh(i+s+5.),c=hh(i+s+9.),r=.09+.15*b,d=length(f-(vec2(b,c)-.5)*.5);return mix(vec3(1.,.66,.30),vec3(1.,.86,.66),c)*smoothstep(r,r-.025,d)*(.55+.45*smoothstep(0.,r,d))*(.65+.35*sin(T*(.5+b)+a*40.))*step(.42,a);}
void main(){vec2 u=vec2((v.x-.5)*asp,v.y-.5);float s=sunny(u,leaf,T),l=s*lit,d=shade*(1.-s)*(.6+.8*length(u));vec3 k=vec3(1.,.95,.86)*l+vec3(.30,.10,.12)*d*(1.-l);float a=l+d*(1.-l);
if(dusk>0.){vec3 n=mix(vec3(.62,.30,.36),mix(vec3(.25,.13,.29),vec3(.07,.06,.17),smoothstep(.3,1.,v.y)),smoothstep(-.1,.42,v.y));vec2 g=u*34.,f=fract(g)-.5,i=floor(g);float h=hh(i);n+=step(.8,h)*smoothstep(.10,.0,length(f-(vec2(hh(i+3.),hh(i+7.))-.5)*.7))*(.5+.5*sin(T*1.4+h*90.))*smoothstep(.35,.7,v.y)*.8;k=mix(k,n,dusk);a=mix(a,1.,dusk);}
if(lamps>0.)k+=lamps*(lamp(u*3.1+vec2(0.,T*.006),0.)*.20+lamp(u*4.9+7.,30.)*.14)*smoothstep(1.05,.2,v.y);gl_FragColor=vec4(k,max(a,max(k.r,max(k.g,k.b))));}`); return u; };

/* ---------- scene 2: bouquets ---------- */
const bouquets = !night && (() => {
  const scene = new THREE.Scene(), sky = lights(scene, true);
  const UP = V(0, 1, 0), M = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v3 = V(0, 0, 0), sc = V(1, 1, 1);
  const dome = (n, max, R0, spin = 0) => Array.from({ length: n }, (_, i) => { const th = Math.sqrt((i + .4) / n) * max, f = i * 2.39996 + spin; return V(Math.sin(th) * Math.cos(f) * R0, Math.cos(th) * R0 * .82, Math.sin(th) * Math.sin(f) * R0); });
  function build({ main, extra = [], paper, ribbon }) {
    const g = new THREE.Group(), parts = [];
    const put = (geo, spots, size, out = 0) => {
      const im = new THREE.InstancedMesh(geo, flowerMat, spots.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im);
      parts.push({ im, items: spots.map(p => ({ p, d: p.clone().setY(p.y + .55).normalize(), s: size * (.9 + rnd() * .2), spin: rnd() * TAU, w: rnd() * .55, out })) });
    };
    main.forEach(a => put(...a)); extra.forEach(a => put(...a));
    put(F.leaf, Array.from({ length: 13 }, (_, i) => { const f = i / 13 * TAU; return V(Math.cos(f) * .85, -.12 + .12 * Math.sin(i * 5), Math.sin(f) * .85); }), .72);
    const m = new Mesh3(), grn = C('#4d7a3a');
    for (let i = 0; i < 18; i++) { const a = i * 2.4, r = .05 + .1 * rnd(); m.grid(5, 3, (u, v) => { const k = v * 2 - 1, x = Math.cos(a) * r * (k < 0 ? 1 - k * 1.5 : 1 + k * 2), z = Math.sin(a) * r * (k < 0 ? 1 - k * 1.5 : 1 + k * 2); return [x + .022 * Math.cos(u * TAU), -1.35 + k * .95, z + .022 * Math.sin(u * TAU)]; }, (u, v) => tmp.copy(grn).multiplyScalar(.6 + .6 * (1 - v))); }
    const pa = C(paper[0]), pb = C(paper[1]);
    for (let k = 0; k < 2; k++) m.grid(72, 8, (u, v) => { const f = u * TAU, fr = Math.sin(f), r = mix(.17, 1.12 + k * .1, v ** .85) * (1 + .055 * Math.sin(f * 7 + k * 2) * v); return [r * Math.cos(f), mix(-1.32, -.12 - fr * .3 + .1 * Math.sin(f * 4 + k * 3) - k * .16, v), r * fr]; }, (u, v) => tmp.copy(k ? pa : pb).multiplyScalar(.72 + .28 * v));
    const body = new THREE.Mesh(m.done(), flowerMat); body.castShadow = body.receiveShadow = true; g.add(body);
    const rb = new Mesh3(), rc = C(ribbon), rcol = (u, v) => tmp.copy(rc).multiplyScalar(.82 + .3 * Math.sin(v * 9 + u * 3));
    for (const s of [-1, 1]) {
      rb.grid(3, 26, (u, v) => { const w = (u - .5) * (.1 + .3 * Math.sin(Math.PI * v)); return [s * .68 * Math.sin(Math.PI * v) * (1 - .1 * w), w + .24 * Math.sin(Math.PI * v), .2 * Math.sin(TAU * v)]; }, rcol);
      rb.grid(3, 20, (u, v) => [s * (.04 + .34 * v + .05 * Math.sin(v * 8)) + (u - .5) * .17, -1.05 * v, .06 + .1 * Math.sin(v * 7 + s)], rcol);
    }
    ball(rb, 0, 0, .05, .11, rc);
    const bow = new THREE.Mesh(rb.done(), new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: .32, metalness: .08 })); bow.position.set(0, -1.28, .22); bow.castShadow = true; g.add(bow);
    g.visible = false; scene.add(g); return { g, parts, bow, t: 9, out: 9 };
  }
  const B = [
    build({ main: [[F.wrose, dome(21, 1.95, 1), .4], [F.lily, dome(11, 1.65, 1.02, 1.1), .52]], extra: [[F.breath, dome(12, 1.8, 1, .5), .6]], paper: ['#fffdf6', '#dfe8cf'], ribbon: '#e9c46a' }),
    build({ main: [[F.sun, dome(17, 1.9, 1.04), .47]], extra: [[F.daisy, dome(15, 1.95, 1.1, .7), .25], [F.marigold, dome(10, 1.9, 1.02, 2), .24]], paper: ['#fffaf0', '#e9cf9a'], ribbon: '#ffffff' }),
    build({ main: [[F.lav, dome(84, 1.75, .66), .8]], extra: [[F.breath, dome(14, 1.95, .9, .5), .6]], paper: ['#e9defd', '#b7a0ec'], ribbon: '#c9a6ff' }),
    build({ main: [[F.tulip, dome(27, 1.9, .84), .47]], extra: [[F.breath, dome(14, 1.9, .95, .5), .55]], paper: ['#fff6ee', '#ffd2bd'], ribbon: '#fff0e0' }),
    build({ main: [[F.peony, dome(16, 1.95, 1), .5], [F.white, dome(9, 1.8, 1.03, 1.3), .42]], extra: [[F.pink, dome(11, 1.95, 1.06, 2.2), .3]], paper: ['#ffffff', '#f4c2d2'], ribbon: '#f06a96' }),
  ];
  // the one she ties herself: every flower she picks takes the next place, and the bunch grows as it fills
  const KINDS = [[F.wrose, .42, 1], [F.lily, .52, 1.02], [F.sun, .45, 1.04], [F.lav, .84, .68], [F.tulip, .48, .86], [F.peony, .5, 1]], ROOM = 19, spots = dome(ROOM, 1.9, 1);
  const my = build({ main: [], paper: ['#fffaf2', '#f6d9d2'], ribbon: '#f2a0b8' }), own = { list: [], knot: -1, room: ROOM, k: 0, busy: 2, nod: 0 };
  my.leaves = my.parts[0]; my.hands = KINDS.map(([geo]) => { const im = new THREE.InstancedMesh(geo, flowerMat, ROOM); im.count = 0; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; my.g.add(im); return im; });
  own.add = (k, t = 0) => { if (own.list.length >= ROOM) return; own.list.push({ k, t, spin: rnd() * TAU, s: .92 + rnd() * .16 }); own.busy = 1.4; own.nod = 1; }; own.clear = () => { own.list = []; own.knot = -1; own.busy = 1.4; };
  const arrange = dt => { own.busy -= dt; const n = own.list.length; own.wide = mix(own.wide ?? .5, .5 + .5 * Math.min(1, n / 13), Math.min(1, dt * 5)); my.hands.forEach(h => h.count = 0);
    own.list.forEach((f, i) => { f.t += dt; const [, s, far] = KINDS[f.k], e = still ? 1 : back(f.t / .8), p = spots[i], im = my.hands[f.k]; dir.copy(p).multiplyScalar(own.wide).setY(p.y); up.copy(dir).setY(dir.y + .55).normalize(); q.setFromUnitVectors(UP, up).multiply(q2.setFromAxisAngle(UP, f.spin)); v3.copy(dir).multiplyScalar(far).addScaledVector(up, (1 - e) * 1.8); M.compose(v3, q, sc.setScalar(Math.max(.001, s * f.s * e))); im.setMatrixAt(im.count++, M); im.instanceMatrix.needsUpdate = true; });
    my.leaves.items.forEach((f, j) => { q.setFromUnitVectors(UP, f.d).multiply(q2.setFromAxisAngle(UP, f.spin)); M.compose(v3.copy(f.p).setY(f.p.y - .3), q, sc.setScalar(f.s * ss(.5, .75, own.wide) + .001)); my.leaves.im.setMatrixAt(j, M); }); my.leaves.im.instanceMatrix.needsUpdate = true; };
  const dir = V(0, 0, 0), up = V(0, 0, 0);
  // loose petals in the air
  const NP = small ? 60 : 110, air = new THREE.InstancedMesh(new Mesh3().grid(5, 6, (u, v) => { const w = (u * 2 - 1) * .5 * Math.sin(Math.PI * (.1 + v * .8)); return [w, v - .5, .35 * w * w * 2 + .3 * (v - .5) ** 2]; }, () => tmp.set('#fff')).done(), new THREE.MeshStandardMaterial({ side: 2, roughness: .6 }), NP);
  air.frustumCulled = false; scene.add(air);
  const ps = Array.from({ length: NP }, () => ({ x: (rnd() - .5) * 8, y: (rnd() - .5) * 6, z: mix(-2.6, 3.4, rnd()), s: .07 + rnd() * .12, r: rnd() * TAU, a: V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), v: .25 + rnd() * .5, c: C('#e01440'), to: C('#e01440') }));
  let cur = -1, gust = 0;
  bouquetTo = (i, cols) => {
    if (cols) ps.forEach((p, k) => p.to.set(cols[k % cols.length]));
    if (i === cur) return;
    if (cur >= 0) B[cur].out = 0; cur = i; sky.groundColor.set(i ? '#ff9db8' : '#d5dccb'); if (i >= 0) { B[i].t = still ? 9 : -.3; B[i].out = 9; } if (!still) gust = 1;
  };
  const back = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
  let yaw = 0; const day = sunlight(scene), LIT = { bouquets: [.17, .05], tie: [.5, .06], us: [.10, .10], letter: [.42, .05] };
  let sway = 0; return { scene, build, dome, own, shake() { if (!still) gust = sway = 1; }, draw(p, now, dt) { day.T.value = still ? 0 : now; day.asp.value = asp; [day.lit.value, day.shade.value] = LIT[here] ?? [0, 0];
    const tall = asp < 1; cam.fov = 35; cam.position.set(0, .7, tall ? Math.min(12.5, 5.1 / asp) : 7.2); shift(tall ? 0 : .17, tall ? .1 : -.01); cam.lookAt(0, -.38, 0);
    yaw = mix(yaw, mouse.x * .4, .06); sway = Math.max(0, sway - dt * .7); own.nod = Math.max(0, own.nod - dt * 1.6); const lean = Math.sin(now * 9) * sway * sway * .09;
    { own.k = clamp(own.k + (here === 'tie' ? dt : -dt * 2) * 2.2); my.g.visible = own.k > 0; if (my.g.visible) { if (own.busy > 0) arrange(dt); if (own.knot >= 0) own.knot += dt; my.g.scale.setScalar(Math.max(.001, ss(0, 1, own.k)) * (asp < 1 ? .8 : 1)); my.g.rotation.set(.34 + Math.sin(own.nod * 7) * own.nod * .05, yaw + (still ? 0 : Math.sin(now * .5) * .16) + (still || own.knot < 0 ? 0 : ss(0, 1.6, own.knot) * TAU), lean); my.g.position.y = asp < 1 ? -.34 : .1; my.bow.scale.setScalar(own.knot < 0 ? .001 : Math.max(.001, back((own.knot - .2) / .7))); } }
    B.forEach((b, i) => {
      b.t += dt; b.out += dt; const leaving = i !== cur, k = leaving ? 1 - ss(0, .42, b.out) : 1; b.g.visible = k > 0 && (!leaving || b.out < .5) && b.t > 0; if (!b.g.visible) return;
      b.g.scale.setScalar(Math.max(k, .001)); b.g.rotation.set(.3, yaw + (still ? 0 : Math.sin(now * .5) * .16) + (1 - k) * 1.6 + (1 - ss(0, 1.5, b.t)) * -1.3, lean);
      b.bow.scale.setScalar(Math.max(.001, back((b.t - .75) / .7)));
      for (const { im, items } of b.parts) {
        if (b.t > 2.2 && b.done) break;
        items.forEach((f, j) => { const e = back((b.t - f.w) / .85); q.setFromUnitVectors(UP, f.d).multiply(q2.setFromAxisAngle(UP, f.spin)); v3.copy(f.p).addScaledVector(f.d, (1 - e) * 1.9); M.compose(v3, q, sc.setScalar(Math.max(.001, f.s * e))); im.setMatrixAt(j, M); });
        im.instanceMatrix.needsUpdate = true;
      }
      b.done = b.t > 2.2;
    });
    gust = Math.max(0, gust - dt * .85); const g2 = gust * gust;
    if (!still || !air.ready) ps.forEach((o, i) => {
      o.r += dt * (.6 + g2 * 7) * o.v * 2; o.y -= dt * o.v * .55; o.x += dt * (o.v * .3 + g2 * 9 * o.v + Math.sin(now * .7 + i) * .12); o.y += dt * g2 * Math.sin(i * 3.1) * 3.2;
      const lim = 3 + (3.4 - o.z) * .5; if (o.y < -3.4) o.y = 3.4; if (o.y > 3.6) o.y = -3.4; if (o.x > lim) o.x = -lim;
      o.c.lerp(o.to, Math.min(1, dt * 3.5)); q.setFromAxisAngle(o.a, o.r); M.compose(v3.set(o.x, o.y, o.z), q, sc.setScalar(o.s * (1 + g2 * .9))); air.setMatrixAt(i, M); air.setColorAt(i, o.c);
    });
    air.ready = true; air.instanceMatrix.needsUpdate = true; air.instanceColor.needsUpdate = true;
  } };
})();

/* ---------- flower pictures, photographed once from the 3D flowers ---------- */
const shots = !night && (() => {
  const s = new THREE.Scene(); lights(s); const c = new THREE.PerspectiveCamera(26, 1, .1, 50), m = new THREE.Mesh(F.rose, flowerMat); s.add(m);
  const rt = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const snap = (t, geo, x, y, z, elev, dist, cy) => { m.geometry = geo; c.position.set(0, cy + Math.sin(elev) * dist, Math.cos(elev) * dist); c.lookAt(0, cy, 0); t.viewport.set(x, y, z, z); t.scissor.set(x, y, z, z); t.scissorTest = true; R.setRenderTarget(t); R.render(s, c); };
  const px = R.getPixelRatio(); const sheet = rt(2048, 1536);
  const list = [[F.rose, .75, 6, .25], [F.pink, .65, 6, .25], [F.peony, .6, 6, .3], [F.wrose, .75, 6, .25], [F.marigold, .7, 6, .3], [F.tulip, .15, 5.2, .55], [F.sun, 1, 6, .05], [F.daisy, .85, 5, .05], [F.lily, .75, 6.4, .45], [F.lav, .1, 5.4, .2], [F.grass, .05, 4.6, 0], [F.leaf, .3, 3.4, .4]];
  list.forEach(([g, e, d, y], i) => snap(sheet, g, (i % 4) * 512, (i >> 2) * 512, 512, e, d, y));
  const one = rt(1024, 1024); snap(one, F.lily, 0, 0, 1024, 1.05, 6.6, .5); R.setRenderTarget(null);
  // a small picture of one flower, for a button
  const icon = (i, c2) => { const [geo, e, d, y] = list[i], z = 96; m.geometry = geo; c.position.set(0, y + Math.sin(e) * d, Math.cos(e) * d); c.lookAt(0, y, 0); R.setViewport(0, 0, z, z); R.clear(); R.render(s, c); const w = z * canvas.width / W; c2.width = c2.height = 140; c2.getContext('2d').drawImage(canvas, 0, canvas.height - w, w, w, 0, 0, 140, 140); R.setViewport(0, 0, W, H); };
  return { sheet: sheet.texture, one: one.texture, icon };
})();

/* ---------- scene 3: the picture written in words ---------- */
const portrait = $('portrait') && await (async () => {
  const scene = new THREE.Scene(); let img = shots.one, ratio = 1;
  if (PHOTO) try { img = await new THREE.TextureLoader().loadAsync(PHOTO); img.colorSpace = THREE.SRGBColorSpace; ratio = img.image.width / img.image.height; $('became').textContent = 'until the words became you'; } catch { /* keep the lily */ }
  const h = 4, w = h * ratio, rows = small ? 110 : 140, rh = h / rows, A = [], U = [], K = []; let n = 0; const cs = ['#ffd9a0', '#ff9cc0', '#d9b8ff', '#fff0f4'].map(C);
  for (let r = 0; r < rows; r++) for (let x = -w / 2 - rnd() * .2; x < w / 2;) { let k = pickWord(); if (r === rows >> 1 && Math.abs(x) < .1) k = 0; const c = atlas.cells[k], ww = c.asp * rh * 1.12; A.push(x + ww / 2, h / 2 - (r + .5) * rh, ww, rh * 1.12); U.push(...c.uv); const q = cs[Math.floor(rnd() * 4)]; K.push(q.r, q.g, q.b); x += ww + rh * .12; n++; }
  const uni = { uT: { value: atlas.tex }, uI: { value: img }, uS: { value: new THREE.Vector2(w, h) }, uR: { value: 0 }, uM: { value: new THREE.Vector2() }, uPhoto: { value: PHOTO ? 1 : 0 } };
  const words = new THREE.Mesh(wordGeo(n, { aA: [A, 4], aU: [U, 4], aK: [K, 3] }, 1), new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `attribute vec4 aA,aU;attribute vec3 aK;uniform vec2 uS;varying vec2 vU,vI,vW;varying vec3 vK;void main(){vU=aU.xy+uv*aU.zw;vK=aK;vW=aA.xy+position.xy*aA.zw;vI=vW/uS+.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(vW,0.,1.);}`,
    fragmentShader: `uniform sampler2D uT,uI;uniform float uR,uPhoto;uniform vec2 uM;varying vec2 vU,vI,vW;varying vec3 vK;
    void main(){float a=min(1.,texture2D(uT,vU).a*1.6);if(a<.02||vI.x<0.||vI.x>1.)discard;vec3 c=texture2D(uI,vI).rgb;c=mix(c,pow(c,vec3(.72))*1.45,uPhoto);float l=dot(c,vec3(.3,.59,.11));
      vec3 mono=vec3(1.,.9,.93)*pow(l,.8)*1.5; float s=smoothstep(1.1,.1,distance(vW,uM)); vec3 pic=mix(mix(c*1.7,mono,uPhoto*.75),c*2.1+vK*.04,s);
      vec2 ed=smoothstep(vec2(0.),vec2(.13),vI)*smoothstep(vec2(0.),vec2(.13),1.-vI);float vg=mix(1.,ed.x*ed.y,uPhoto*uR);vec3 o=mix(vK,pic,uR); gl_FragColor=vec4(o,a*vg*mix(1.,smoothstep(.0,.05,l),uR));
#include <colorspace_fragment>
    }` })); words.frustumCulled = false;
  const under = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthTest: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D uI;uniform float uR,uPhoto;varying vec2 v;void main(){vec4 c=texture2D(uI,v);vec2 ed=smoothstep(vec2(0.),vec2(.13),v)*smoothstep(vec2(0.),vec2(.13),1.-v);gl_FragColor=vec4(c.rgb,mix(.3,.85*ed.x*ed.y,uPhoto)*uR*c.a);
#include <colorspace_fragment>
    }` }));
  scene.add(under, words); under.renderOrder = 0; words.renderOrder = 1;
  const spot = V(0, 0, 0);
  return { scene, draw(p, now) {
    const far = Math.max(h * 1.08, w * 1.06 / asp) / 2 / Math.tan(17.5 * Math.PI / 180), z = .42 * Math.pow(far / .42, ss(.05, .8, p)); const side = asp > 1.2 ? .15 * ss(.45, .8, p) : 0; cam.fov = 35; shift(side, 0);
    cam.position.set(.1 * (1 - ss(.3, .8, p)), 0, z); cam.lookAt(cam.position.x, 0, 0); uni.uR.value = ss(.22, .55, p);
    if (mouse.used) spot.set((mouse.x - side * 2) * z * Math.tan(.305) * asp, mouse.y * z * Math.tan(.305), 0); else spot.set(Math.sin(now * .5) * w * .3, Math.cos(now * .37) * h * .3, 0);
    uni.uM.value.lerp(spot, still ? 1 : .08);
  } };
})();

/* ---------- scene: the table of her favourite things ---------- */
const sweets = $('sweets') && (() => {
  const scene = new THREE.Scene(), table = new THREE.Group(); scene.add(table);
  // a small softbox room, so foil and gloss have something to reflect
  const room = new THREE.Scene(); room.background = C('#b58f98');
  for (const [x, y, z, w, h, k] of [[-4, 4, 3, 3, 3, 9], [5, 2, 2, 1.5, 5, 5], [0, 6, -2, 6, 1.5, 7], [0, -5, 0, 9, 9, .8]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: C('#fff1ea').multiplyScalar(k), side: 2 })); b.position.set(x, y, z); b.lookAt(0, 0, 0); room.add(b); }
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(room, .03).texture; pm.dispose();
  const sun = new THREE.DirectionalLight('#fff3e2', 2.3); sun.position.set(-3, 6, 6.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = .02; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -4.6, right: 4.6, top: 4.6, bottom: -4.6, near: 1, far: 16 }); scene.add(sun);
  const mat = (color, roughness = .5, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, side: 2, ...o });
  const vm = (roughness, metalness = 0, o) => mat('#fff', roughness, metalness, { vertexColors: true, ...o });
  const add = (g, geo, m, x = 0, y = 0, z = 0, s = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.setScalar(s); o.castShadow = !m.transparent; o.receiveShadow = true; g.add(o); return o; };
  const lathe = (pts, n = 48) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);
  const disc = (r, h, b = h / 2) => { const p = [[0, 0]]; for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI / 2; p.push([r - b + b * Math.cos(a), b + b * Math.sin(a)]); } for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; p.push([r - b + b * Math.cos(a), h - b + b * Math.sin(a)]); } p.push([0, h]); return lathe(p); };
  const drip = (r, h, len, n, geoM, seg = 120) => geoM.grid(seg, 8, (u, v) => { const f = u * TAU, d = len * (.35 + .65 * Math.max(0, Math.sin(f * n) * .6 + Math.sin(f * (n - 3) + 1) * .5)), k = Math.max(0, v * 2 - 1), a = Math.min(1, v * 2); return [(r * a + .018 * Math.sin(Math.PI * Math.min(1, k + .3))) * Math.cos(f), h + .02 * (1 - k) - d * k, (r * a + .018 * Math.sin(Math.PI * Math.min(1, k + .3))) * Math.sin(f)]; }, () => tmp.set('#fff'));
  const china = mat('#fff8f4', .22), choco = mat('#3b1809', .28), milk = mat('#6b3216', .3), berry = mat('#d3122e', .28), G = [];
  const strawberry = (g, x, y, z, s, tilt = 0) => { const b = add(g, lathe([[0, -.5], [.16, -.42], [.33, -.12], [.4, .15], [.3, .34], [0, .38]], 20), berry, x, y, z, s); b.rotation.z = tilt; const l = add(b, F.daisy, mat('#4f9a3c', .6), 0, .36, 0, .3); l.scale.y = .1; };

  { // hot cakes
    const g = new THREE.Group(); G.push(g); add(g, lathe([[0, .02], [.55, .02], [.86, .1], [.88, .12], [.55, .06], [0, .06]]), china);
    for (let i = 0; i < 6; i++) { const m = new Mesh3(), r = .62 - i * .012 + rnd() * .03, prof = v => v < .3 ? [r * v / .3 * .93, 0] : v < .7 ? [r * (.93 + .07 * Math.sin((v - .3) / .4 * Math.PI)), .13 * (v - .3) / .4] : [r * (1 - v) / .3 * .93, .13 + .01 * Math.sin((1 - v) * 9)];
      m.grid(48, 20, (u, v) => { const [q, y] = prof(v), w = 1 + .02 * Math.sin(u * TAU * 3 + i); return [q * w * Math.cos(u * TAU), y, q * w * Math.sin(u * TAU)]; }, (u, v) => tmp.set('#f3c677').lerp(C('#a9561c'), v > .3 && v < .7 ? .12 : .85)); add(g, m.done(), vm(.7), (rnd() - .5) * .07, .07 + i * .145, (rnd() - .5) * .07); }
    add(g, drip(.5, .955, .55, 7, new Mesh3()).done(), mat('#a84a08', .08, 0, { transparent: true, opacity: .86 })); const b = add(g, new THREE.BoxGeometry(.24, .1, .24), mat('#ffe27a', .35), .08, 1.03, .05); b.rotation.y = .5;
    strawberry(g, -.22, 1.12, .14, .32, .5); strawberry(g, .62, .22, .45, .3, 1.2); for (const [x, y, z] of [[-.2, 1.04, -.16], [.3, 1.03, -.15], [-.66, .17, .4], [-.52, .17, .54], [.42, .17, .66]]) add(g, new THREE.SphereGeometry(.07, 16, 12), mat('#2c2f6e', .4), x, y, z);
  }
  // printed wrappers: lettering drawn on a canvas, laid flat across a shape by its x/y
  const print = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const say = (x, s, px, X, Y, fill, o = {}) => { x.save(); x.translate(X, Y); x.rotate(o.r ?? 0); x.font = `${o.w ?? 900} ${px}px ${o.f ?? '"Arial Rounded MT Bold","Trebuchet MS",Arial,sans-serif'}`; if (o.line) { x.strokeStyle = o.line; x.lineWidth = o.lw ?? px * .22; x.strokeText(s, 0, 0); } x.fillStyle = fill; x.fillText(s, 0, 0); x.restore(); };
  const bead = (x, X, Y, r) => { const g = x.createRadialGradient(X - r * .35, Y - r * .4, r * .05, X, Y, r); g.addColorStop(0, '#e2a878'); g.addColorStop(.35, '#a55a2c'); g.addColorStop(1, '#5e2a10'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); };
  const wave = (x, w, y, h, amp) => { x.beginPath(); x.moveTo(0, h); x.lineTo(0, y); x.bezierCurveTo(w * .2, y - amp, w * .28, y + amp, w * .45, y + amp * .2); x.bezierCurveTo(w * .6, y - amp * .6, w * .7, y + amp * 1.5, w, y - amp * .5); x.lineTo(w, h); x.closePath(); };
  const flat = (geo, w, h, y0) => { const p = geo.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / w + .5; uv[i * 2 + 1] = (p.getY(i) - y0) / h; } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo; };
  const pillow = (w, h, d, side) => { // a sealed flow-pack: puffy middle, zigzag crimped ends
    const g = new THREE.PlaneGeometry(w, h, 44, 60), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w * 2, v = p.getY(i) / h * 2, e = Math.max(0, 1 - Math.abs(v) ** 8), crimp = Math.abs(v) > .92; p.setZ(i, side * (d * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 6)) * e ** .5 + (crimp ? .008 * Math.sin(u * 60) : .008 * Math.sin(v * 13 + u * 6)))); if (Math.abs(v) > .999) p.setY(i, p.getY(i) + (i % 2 ? .022 : 0)); } g.computeVertexNormals(); return g; };
  const pack = (parent, w, h, d, tex, backCol, ...at) => { const b = new THREE.Group(); parent.add(b); b.position.set(...at); add(b, pillow(w, h, d, 1), mat('#ffffff', .27, .12, { map: tex })); add(b, pillow(w, h, d, -1), mat(backCol, .3, .2)); return b; };
  const dome = new THREE.SphereGeometry(.142, 24, 12, 0, TAU, 0, Math.PI / 2);

  { // gold-foil hazelnut chocolates, one unwrapped
    const g = new THREE.Group(); G.push(g); add(g, disc(1.02, .06), china); const m = new THREE.IcosahedronGeometry(.27, 12), p = m.attributes.position, v = V(0, 0, 0);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(), k = 1 + .035 * Math.sin(n.x * 17 + Math.sin(n.y * 13) * 2) * Math.sin(n.z * 15 + n.y * 11) + .02 * Math.sin(n.y * 31 + n.x * 23); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); } m.computeVertexNormals();
    const foil = mat('#ffc44d', .28, 1, { flatShading: true }), cup = new Mesh3().grid(130, 14, (u, w) => { const r = (.17 + .115 * w) * (1 + .05 * Math.sin(u * TAU * 26)); return [r * Math.cos(u * TAU), .2 * w, r * Math.sin(u * TAU)]; }, (u, w) => tmp.set(Math.round(w * 14) % 4 === 2 ? '#e8b34a' : '#3a190b')).done(), paper = vm(.6);
    const seal = mat('#fff', .35, 0, { map: print(256, 160, (x, w, h) => { x.fillStyle = '#d9a441'; x.fillRect(0, 0, w, h); x.fillStyle = '#fffaf0'; x.beginPath(); x.ellipse(w / 2, h / 2, w * .46, h * .44, 0, 0, TAU); x.fill(); say(x, 'FERRERO', 38, w / 2, h * .37, '#4a2410', { f: 'Gloock,Georgia,serif', w: 400 }); say(x, 'ROCHER', 38, w / 2, h * .64, '#4a2410', { f: 'Gloock,Georgia,serif', w: 400 }); }) }), oval = new THREE.CircleGeometry(.12, 32).scale(1, .64, 1);
    const put = (x, y, z) => { add(g, cup, paper, x, y, z); const o = add(g, m, foil, x, y + .3, z); o.rotation.y = rnd() * 6; const s = add(g, oval, seal, x, y + .3 + .285 * Math.sin(.85), z + .285 * Math.cos(.85)); s.rotation.x = -.85; };
    for (let i = 0; i < 6; i++) put(.57 * Math.cos(i / 6 * TAU), .06, .57 * Math.sin(i / 6 * TAU)); put(0, .06, 0); for (let i = 0; i < 3; i++) put(.32 * Math.cos(i / 3 * TAU + .52), .5, .32 * Math.sin(i / 3 * TAU + .52)); put(0, .94, 0);
    const bare = new THREE.Group(); g.add(bare); bare.position.set(.98, .24, .66); add(bare, new THREE.SphereGeometry(.23, 32, 24), choco); const bits = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.042), mat('#4d2410', .32), 150), M = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < 150; i++) { const y = 1 - 2 * (i + .5) / 150, r = Math.sqrt(1 - y * y), a = i * 2.4; bits.setMatrixAt(i, M.compose(V(r * Math.cos(a), y, r * Math.sin(a)).multiplyScalar(.236), q.setFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, 0)), V(.7 + rnd() * .6, .7 + rnd() * .5, .7 + rnd() * .6))); } bits.castShadow = true; bits.frustumCulled = false; bare.add(bits);
    const nut = lathe([[0, 0], [.07, .01], [.115, .07], [.11, .14], [.05, .21], [0, .235]], 24); for (const [x, z, c, t] of [[.52, 1.02, '#a8602a', .9], [.1, 1.12, '#e9c58f', -.5]]) { const n = add(g, nut, mat(c, .4), x, .07, z); n.rotation.z = t; }
  }
  { // Dairy Milk Silk Bubbly
    const g = new THREE.Group(); G.push(g);
    const tex = print(560, 1064, (x, w, h) => { const b = x.createLinearGradient(0, 0, w, h); b.addColorStop(0, '#6a2bb0'); b.addColorStop(.5, '#4a148c'); b.addColorStop(1, '#6b2cb4'); x.fillStyle = b; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff18'; for (let i = 0; i < 40; i++) x.fillRect(i * 14, 0, 6, 46), x.fillRect(i * 14, h - 46, 6, 46);
      say(x, 'Dairy Milk', 84, w / 2, 190, '#fff', { f: 'Gloock,Georgia,serif', w: 400 });
      x.lineCap = 'round'; for (const [c, lw] of [['#9a6414', 70], ['#f3cf7a', 58], ['#fff0bd', 16]]) { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(385, 300); x.bezierCurveTo(300, 225, 165, 300, 215, 405); x.bezierCurveTo(255, 480, 405, 480, 375, 590); x.bezierCurveTo(345, 675, 215, 660, 180, 600); x.stroke(); }
      say(x, 'SILK', 60, w / 2, 452, '#fff', { w: 700, line: '#3b0f70', lw: 16 }); say(x, 'Bubbly', 118, w / 2, 735, '#fff', { r: -.05, line: '#3b0f70', lw: 26 });
      for (const [X, Y, r] of [[110, 610, 26], [70, 690, 14], [470, 560, 34], [505, 640, 16], [130, 520, 13], [440, 660, 12], [180, 935, 74], [290, 890, 92], [400, 945, 66], [90, 960, 24], [490, 900, 20]]) bead(x, X, Y, r); });
    const b = pack(g, 1.06, 2.0, .12, tex, '#4a148c', 0, 1.0, 0); b.rotation.set(-.16, -.1, -.1);
    for (const [x, z, n] of [[.84, .42, 2], [-.86, .4, 1], [.62, .74, 1]]) for (let i = 0; i < n; i++) { const c = add(g, new THREE.BoxGeometry(.29, .09, .29), milk, x + i * .3, .05, z - i * .05); c.rotation.y = x * .6; add(g, dome, milk, x + i * .3, .09, z - i * .05); }
    for (const [x, y, z, r] of [[-.52, .1, .74, .1], [-.3, .06, .86, .06], [.2, .075, .84, .075]]) add(g, new THREE.SphereGeometry(r, 24, 18), milk, x, y, z);
  }
  { // Kinder Joy, pink edition, with an open half beside it
    const g = new THREE.Group(); G.push(g); const prof = Array.from({ length: 41 }, (_, i) => { const t = i / 40 * Math.PI; return [.56 * Math.sin(t) * (1 + .13 * Math.cos(t)), .76 - .76 * Math.cos(t)]; });
    const paint = (x, w, h) => { const b = x.createLinearGradient(0, 0, 0, h); for (const [k, c] of [[0, '#c2187a'], [.16, '#e85fae'], [.31, '#ffffff'], [1, '#ffffff']]) b.addColorStop(k, c); x.fillStyle = b; x.fillRect(0, 0, w, h); x.fillStyle = '#8fd3f5'; wave(x, w, h * .655, h, 22); x.fill(); x.fillStyle = '#e3231b'; wave(x, w, h * .685, h, 22); x.fill(); };
    const face = print(640, 760, (x, w, h) => { paint(x, w, h); say(x, 'PINK', 38, w / 2, 84, '#fff', { w: 700 }); say(x, 'EDITION', 38, w / 2, 124, '#fff', { w: 700 }); say(x, 'K', 118, w / 2 - 142, 306, '#161616'); say(x, 'inder', 100, w / 2 + 32, 312, '#e3231b'); say(x, 'JOY', 136, w / 2, 425, '#ffd21f', { r: -.05, line: '#4a1d08', lw: 26 }); for (const [X, Y, r] of [[250, 590, 13], [285, 614, 7]]) { x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); } }), edge = print(64, 760, paint);
    const e = new THREE.Group(); g.add(e); e.position.set(-.26, .09, -.05); e.rotation.set(-.1, .05, .07);
    const front = flat(lathe(prof, 72), 1.24, 1.52, 0); front.scale(1, 1, .72); add(e, front, mat('#fff', .16, 0, { map: face }));
    const s = new THREE.Shape(prof.map(([r, y]) => new THREE.Vector2(r * 1.13, .76 + (y - .76) * 1.09)).concat(prof.slice(1, -1).reverse().map(([r, y]) => new THREE.Vector2(-r * 1.13, .76 + (y - .76) * 1.09)))), rim = flat(new THREE.ExtrudeGeometry(s, { depth: .03, bevelSize: .015, bevelThickness: .015, bevelSegments: 3 }), 1.4, 1.52, 0); add(e, rim, mat('#fff', .2, 0, { map: edge }), 0, 0, -.02);
    const tab = add(e, new THREE.CapsuleGeometry(.09, .22, 8, 16).scale(1, 1, .3), mat('#e3231b', .22), -.44, .1, 0); tab.rotation.z = -.75;
    const o = new THREE.Group(); g.add(o); o.position.set(.68, .06, .46); o.rotation.x = .5; const bowl = lathe(prof.filter((_, i) => i <= 20).map(([r, y]) => [r * .82, y * .42]), 48); add(o, bowl, mat('#e3231b', .22)); add(o, lathe([[.4, .3], [.5, .315], [.5, .335], [.42, .33]]), mat('#fff', .25)); add(o, lathe([[0, .27], [.44, .29]]), mat('#fff3df', .45)); add(o, lathe([[0, .28], [.2, .283], [.27, .284]]), mat('#6b3216', .55));
    for (const x of [-.15, .16]) { const m = new THREE.IcosahedronGeometry(.135, 5), p = m.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .035 * Math.sin(p.getX(i) * 90) * Math.sin(p.getY(i) * 80 + p.getZ(i) * 70); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } m.computeVertexNormals(); add(o, m, choco, x, .36, .02); }
  }
  { // Kinder Bueno
    const g = new THREE.Group(); G.push(g);
    const tex = print(900, 600, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#bfe4f7'; wave(x, w, h * .69, h, 26); x.fill(); x.fillStyle = '#e3231b'; wave(x, w, h * .73, h, 26); x.fill(); say(x, 'K', 92, w / 2 - 118, 128, '#161616'); say(x, 'inder', 78, w / 2 + 18, 133, '#e3231b'); say(x, 'bueno', 196, w / 2, 285, '#5b2a10', { r: -.05 }); say(x, 'crispy, creamy, all yours', 36, w / 2, 505, '#fff', { w: 700 }); });
    const b = pack(g, 1.95, 1.3, .13, tex, '#ffffff', 0, .68, -.28); b.rotation.x = -.2;
    const bar = (n, x, z, ry, y = .02) => { const o = new THREE.Group(); g.add(o); o.position.set(x, y, z); o.rotation.y = ry; const L = n * .34, hump = u => .1 + .13 * Math.abs(Math.sin(u * n * Math.PI)) ** .55;
      add(o, new Mesh3().grid(n * 22, 14, (u, v) => { const a = v * Math.PI, k = hump(u) * (u === 0 || u === 1 ? .6 : 1); return [(u - .5) * L, k * Math.sin(a) ** .8, -.17 * Math.cos(a)]; }, () => tmp.set('#fff')).done(), milk);
      const pts = []; for (let i = 0; i <= n * 60; i++) { const u = i / (n * 60), a = Math.PI * (.5 + .4 * Math.sin(u * n * TAU * 1.5)); pts.push(V((u - .5) * L * .96, hump(mix(.02, .98, u)) * Math.sin(a) ** .8 + .004, -.17 * Math.cos(a))); } add(o, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 90, .0095, 6), choco);
      return o; };
    bar(4, -.12, .42, .1); const half = bar(2, .38, .84, -.28); for (const [r, c, dx] of [[.15, '#d9a566', 0], [.115, '#fff0d8', .006]]) { const cut = add(half, new THREE.CircleGeometry(r, 28, 0, Math.PI), mat(c, .6), -.344 - dx, 0, 0); cut.rotation.y = -Math.PI / 2; }
    const other = bar(1, -.36, .86, .35); const cream = add(other, new THREE.CircleGeometry(.12, 28, 0, Math.PI), mat('#fff0d8', .6), .176, 0, 0); cream.rotation.y = Math.PI / 2;
  }
  { // lip gloss
    const g = new THREE.Group(); G.push(g); const glass = mat('#ffd9e6', .04, 0, { transparent: true, opacity: .34, depthWrite: false }), gold = mat('#ffc9ae', .22, .75);
    const tube = (x, z, col, tilt) => { const t = new THREE.Group(); g.add(t); t.position.set(x, 0, z); t.rotation.z = tilt; add(t, disc(.17, .82, .05), mat(col, .06), 0, .05, 0); add(t, disc(.215, .92, .06), glass); add(t, disc(.16, .1, .02), gold, 0, .91, 0); return t; };
    const a = tube(-.34, 0, '#ff3f7f', 0); add(a, disc(.2, .68, .05), gold, 0, .99, 0); const c = tube(.62, -.12, '#ff8f7a', 0); add(c, disc(.2, .68, .05), gold, 0, .99, 0);
    tube(.16, .28, '#e0184f', 0); const w = new THREE.Group(); g.add(w); w.position.set(.2, .1, .78); w.rotation.set(0, .35, -Math.PI / 2 + .04); add(w, disc(.17, .6, .05), gold, 0, .1, 0); add(w, new THREE.CylinderGeometry(.022, .022, .62, 12), mat('#fff', .2), 0, -.2, 0); add(w, new THREE.CapsuleGeometry(.05, .16, 6, 14), mat('#e0184f', .08), 0, -.55, 0);
  }
  const flames = [];
  { // Belgian chocolate cake, white roses and a lily on top
    const g = new THREE.Group(); G.push(g); add(g, lathe([[0, 0], [.42, 0], [.4, .04], [.1, .1], [.09, .24], [.3, .3], [1.02, .32], [1.04, .36], [0, .36]]), china);
    add(g, disc(.82, .72, .05), mat('#5a2a12', .42), 0, .36, 0); add(g, drip(.83, 1.075, .42, 11, new Mesh3(), 200).done(), choco);
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; add(g, lathe([[0, 0], [.09, 0], [.1, .04], [.07, .08], [.04, .12], [0, .15]], 12), i % 2 ? milk : mat('#fff0dd', .5), .85 * Math.cos(a), .36, .85 * Math.sin(a)); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2; add(g, lathe([[0, 0], [.11, 0], [.12, .05], [.075, .09], [.05, .14], [0, .18]], 14), choco, .64 * Math.cos(a), 1.09, .64 * Math.sin(a)); strawberry(g, .64 * Math.cos(a + .35), 1.17, .64 * Math.sin(a + .35), .2); }
    const wf = vm(.6); [[-.2, .2, .2, F.wrose], [.2, .22, .19, F.wrose], [0, -.08, .23, F.lily]].forEach(([x, z, s, f]) => { const o = add(g, f, wf, x, 1.1, z, s); o.rotation.x = .45; });
    const fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uL: { value: 1 }, uTime: { value: 0 } }, vertexShader: 'varying vec2 v;uniform float uTime;void main(){v=uv;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*vec2(1.,1.+.08*sin(uTime*9.+modelMatrix[3].x*30.));gl_Position=projectionMatrix*m;}', fragmentShader: `uniform float uL;varying vec2 v;void main(){vec2 p=v*2.-1.;float y=(p.y+.42)/.85,w=.2*sqrt(max(0.,y))*(1.-y)*2.1;float f=smoothstep(w,w*.35,abs(p.x))*step(0.,y)*step(y,1.);float g=exp(-dot(p,p)*5.5)*smoothstep(1.,.6,length(p));gl_FragColor=vec4(vec3(1.,.72,.25)*f*1.3+vec3(1.,.95,.7)*f*(1.-y)+vec3(1.,.45,.12)*g*.5,(f+g*.6)*uL);}` });
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .45, x = .44 * Math.cos(a), z = .44 * Math.sin(a); add(g, new THREE.CylinderGeometry(.024, .024, .42, 12), mat(i % 2 ? '#ff9dbd' : '#fff6ea', .4), x, 1.28, z); add(g, new THREE.CylinderGeometry(.005, .005, .05, 6), choco, x, 1.51, z); const f = new THREE.Mesh(new THREE.PlaneGeometry(.42, .42), fm); f.position.set(x, 1.59, z); g.add(f); flames.push(f); }
    flames.mat = fm;
  }
  const RAD = 2.35; G.forEach((g, j) => { const a = j / G.length * TAU; g.position.set(Math.sin(a) * RAD, 0, Math.cos(a) * RAD); table.add(g); });
  const cloth = new Mesh3().grid(180, 12, (u, v) => { const f = u * TAU, k = Math.max(0, v - .6) / .4, r = v < .6 ? 3.55 * v / .6 : 3.55 + .1 * k + .07 * Math.sin(f * 36) * k; return [r * Math.cos(f), v < .6 ? 0 : -.62 * k - .07 * k * Math.abs(Math.sin(f * 18)), r * Math.sin(f)]; }, (u, v) => tmp.set('#f3dedb').multiplyScalar(v > .97 ? .9 : 1)).done(); add(table, cloth, vm(.85)).castShadow = false;
  const glow = new THREE.PointLight('#ff9a4a', 0, 9, 1.4); scene.add(glow); glow.position.set(0, 2.5, RAD);
  let rot = 0, dim = 0, lit = 1, spin = 0; const day = sunlight(scene);
  return { scene, lit: true, draw(p, now, dt) {
    const j = Math.min(6, Math.floor(p * 7)), e = still ? 1 : 1 - Math.exp(-dt * 4.2); rot = mix(rot, -j / G.length * TAU, e); dim = mix(dim, j === 6 ? 1 : 0, e); lit = mix(lit, this.lit ? 1 : 0, still ? 1 : 1 - Math.exp(-dt * 7));
    day.T.value = still ? 0 : now; day.asp.value = asp; day.lit.value = .34 * (1 - dim); day.shade.value = .09 * (1 - dim); day.lamps.value = dim * mix(1.5, 1, lit);
    table.rotation.y = rot; G.forEach((g, i) => { g.scale.setScalar(mix(g.scale.x, i === j ? 1.16 : .7, e)); g.rotation.y = -rot + (still ? 0 : Math.sin(now * .55 + i) * .38); });
    sun.intensity = mix(2.3, .5 + (1 - lit) * .5, dim); scene.environmentIntensity = mix(.85, .3, dim); glow.intensity = dim * lit * (9 + (still ? 0 : Math.sin(now * 11) + Math.sin(now * 17)));
    flames.mat.uniforms.uL.value = lit * mix(.6, 1, dim); flames.mat.uniforms.uTime.value = still ? 0 : now;
    const tall = asp < 1, d = tall ? Math.max(5.6, 3.75 / asp) : 5.6; cam.fov = 35; cam.position.set(0, tall ? 2.9 : 2.35, RAD + d); shift(tall ? 0 : .235, tall ? .1 : .02); cam.lookAt(0, .72, RAD);
  } };
})();

/* ---------- scene: the ring ---------- */
function dayRoom() { // daylight room: neutral, so white stays white; a few dark strips give the metal contrast
    const room = new THREE.Scene(); room.background = C('#d9d6d0'); for (const [x, y, z, w, h, k] of [[-4, 4, 3, 4, 4, 4], [5, 3, 2, 2, 5, 3], [0, 7, 0, 7, 4, 2.4], [2.5, 1, 6, 1.2, 5, .12], [-6, -1, 1, 2, 5, .2], [0, -5, 0, 12, 12, .75]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: C('#fffdf9').multiplyScalar(k), side: 2 })); b.position.set(x, y, z); b.lookAt(0, 0, 0); room.add(b); }
    const pm = new THREE.PMREMGenerator(R); const t = pm.fromScene(room, .03).texture; pm.dispose(); return t;
}
const ring = $('forever') && (() => {
  const scene = new THREE.Scene(), g = new THREE.Group(); scene.add(g); const box = new THREE.Group(); g.add(box); scene.environmentIntensity = .92;
  scene.environment = dayRoom();
  const sun = new THREE.DirectionalLight('#fff6ec', 1.5); sun.position.set(-4.4, 3.8, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .02; sun.shadow.radius = 6; Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 14 }); scene.add(sun);
  const mat = (color, roughness, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, side: 2, ...o });
  const gold = mat('#ffd08a', .13, 1), brass = mat('#e6bf62', .27, 1, { envMapIntensity: 1.25 }), glass = mat('#dfeceb', .03, .1, { transparent: true, opacity: .2, depthWrite: false, envMapIntensity: 1.6 });
  const add = (p, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = !m.transparent; o.receiveShadow = !m.transparent; p.add(o); return o; };
  const UP = V(0, 1, 0), inst = (p, geo, m, list) => { const o = new THREE.InstancedMesh(geo, m, list.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(); list.forEach(([x, y, z, s, dir, spin = rnd() * TAU], i) => { q.setFromUnitVectors(UP, V(...dir).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(UP, spin)); o.setMatrixAt(i, M.compose(V(x, y, z), q, V(s, s, s))); }); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; p.add(o); return o; };

  // hexagonal glass box in a brass frame, flat side to the front
  const HX = .98, BH = .64, BZ = HX * Math.cos(Math.PI / 6), hex = Array.from({ length: 6 }, (_, i) => [HX * Math.cos(i * TAU / 6), HX * Math.sin(i * TAU / 6)]);
  const rod = (p, a, b, w = .05) => { const d = V(...b).sub(V(...a)), o = add(p, new THREE.BoxGeometry(w, d.length() + w * .6, w), brass); o.position.set(...a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(UP, d.normalize()); return o; };
  const pane = (p, pts) => add(p, new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts.slice(1, -1).flatMap((_, i) => [...pts[0], ...pts[i + 1], ...pts[i + 2]]), 3)), glass).geometry.computeVertexNormals();
  hex.forEach(([x, z], i) => { const [X, Z] = hex[(i + 1) % 6]; rod(box, [x, .03, z], [X, .03, Z]); rod(box, [x, BH, z], [X, BH, Z]); rod(box, [x, .03, z], [x, BH, z]); pane(box, [[x, .03, z], [X, .03, Z], [X, BH, Z], [x, BH, z]]); });
  add(box, new THREE.CylinderGeometry(HX * .97, HX * .97, .02, 6).rotateY(Math.PI / 6), mat('#f3ece2', .8), 0, .03, 0);
  const lid = new THREE.Group(); lid.position.set(0, BH + .05, -BZ); box.add(lid);
  hex.forEach(([x, z], i) => { const [X, Z] = hex[(i + 1) % 6]; rod(lid, [x, 0, z + BZ], [X, 0, Z + BZ]); }); pane(lid, hex.map(([x, z]) => [x, 0, z + BZ]));
  add(lid, new THREE.SphereGeometry(.055, 24, 18), brass, 0, 0, BZ * 2 + .065); const hinge = add(box, new THREE.CylinderGeometry(.034, .034, .5, 16).rotateZ(Math.PI / 2), brass, 0, BH + .025, -BZ - .02);
  const NL = 30, chain = new THREE.InstancedMesh(new THREE.TorusGeometry(.017, .0045, 6, 14).scale(.7, 1.25, 1), brass, NL); chain.frustumCulled = false; box.add(chain);

  // inside: a wooden slot for the ring in a bed of white hydrangea
  const wood = mat('#cfa27c', .62); add(box, new THREE.CapsuleGeometry(.13, .5, 8, 24).rotateZ(Math.PI / 2), wood, 0, .2, .085); add(box, new THREE.CapsuleGeometry(.13, .5, 8, 24).rotateZ(Math.PI / 2), wood, 0, .2, -.105); add(box, new THREE.BoxGeometry(.7, .2, .34), wood, 0, .14, 0);
  const m = new Mesh3(); for (let k = 0; k < 4; k++) { const a = k / 4 * TAU; m.grid(6, 7, (u, v) => { const w = (u * 2 - 1) * .5 * Math.sin(Math.PI * (.1 + .86 * v)) ** .6, l = .06 + v * .94, y = .3 * v * v - .12 * v + .22 * w * w; return [l * Math.cos(a) - w * Math.sin(a), y, l * Math.sin(a) + w * Math.cos(a)]; }, (u, v) => tmp.set('#e9dcbc').lerp(C('#fffdf8'), ss(0, .45, v))); }
  const floret = m.done(), petals = vm(.7), bed = []; function vm(r) { return mat('#fff', r, 0, { vertexColors: true }); }
  for (let i = 0; i < 74; i++) { const a = i * 2.39996, r = .5 + .33 * Math.sqrt((i % 37) / 37), low = i >= 37, x = r * Math.cos(a) * .98, z = r * Math.sin(a) * .9; bed.push([x, low ? .1 + rnd() * .14 : .26 + rnd() * .12, z, .15 + rnd() * .05, [x * .7 + rnd() * .5 - .25, low ? .35 : 1, z * .7 + rnd() * .5 - .25]]); }
  inst(box, floret, petals, bed); inst(box, F.breath, petals, [[-.62, .1, -.3, .5, [-.2, 1, 0]], [.64, .1, -.22, .5, [.2, 1, 0]], [.5, .1, .5, .42, [.2, 1, .2]]]);

  // draped white cloth, fading into the page
  const cg = new THREE.PlaneGeometry(13, 11, 220, 180).rotateX(-Math.PI / 2), cp = cg.attributes.position, cc = [];
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), z = cp.getZ(i), R0 = Math.hypot(x, z), out = ss(.95, 2, R0), t = x * .8 + z * .55 + .5 * Math.sin(z * .9 + x * .3); cp.setY(i, -.005 + out * (.3 * Math.pow(.5 + .5 * Math.sin(t * 3.4), 2.6) + .05 * Math.sin(x * 1.1 - z * 2.1) + .03 * Math.sin(t * 6 + z))); cc.push(1, 1, 1, 1 - ss(2.2, 4.4, Math.hypot(x, z * 1.15))); }
  cg.setAttribute('color', new THREE.Float32BufferAttribute(cc, 4)); cg.computeVertexNormals(); const cloth = add(box, cg, mat('#d3cec8', .95, 0, { vertexColors: true, transparent: true, envMapIntensity: .62 })); cloth.receiveShadow = true; cloth.renderOrder = -1;

  // flowers lying around it
  inst(box, F.wrose, petals, [[-1.5, .2, .35, .4, [-.35, 1, .55]], [-1.95, .2, -.35, .34, [-.6, 1, .4]], [1.55, .2, .1, .42, [.3, 1, .55]], [2.05, .18, .62, .3, [.5, 1, .6]], [-.98, .2, -1.35, .36, [-.2, 1, .5]], [1.0, .2, -1.4, .38, [.2, 1, .5]], [-1.0, .16, 1.12, .3, [-.2, 1, .7]], [.98, .17, 1.2, .33, [.2, 1, .7]], [.42, .13, 1.42, .2, [.1, 1, .8]]]);
  inst(box, F.lily, petals, [[-1.75, .16, -1.05, .5, [-.35, .8, .6]], [1.72, .14, -.75, .52, [.35, .8, .6]], [1.5, .1, .85, .4, [.4, .8, .7]], [-.5, .06, 1.4, .34, [-.25, .8, .9]], [-2.15, .12, .55, .38, [-.6, .8, .6]]]);
  inst(box, F.breath, petals, [[-1.35, .05, -.55, .75, [-.4, 1, .2]], [1.35, .05, -.35, .7, [.4, 1, .2]], [2.2, .05, -.2, .7, [.7, 1, .2]], [-2.35, .05, -.1, .6, [-.7, 1, .2]], [.1, .05, -1.5, .8, [0, 1, -.1]]]);
  inst(box, F.leaf, petals, [[-1.3, .1, .3, .7, [-1, .3, .6]], [-1.7, .1, -.7, .75, [-1, .35, -.2]], [1.4, .1, .2, .75, [1, .3, .35]], [1.5, .1, -.7, .7, [1, .4, -.4]], [1.2, .08, .7, .55, [.7, .2, 1]], [-1.1, .08, .85, .5, [-.6, .2, 1]], [-.9, .1, -1.4, .6, [-.8, .5, -.4]], [.95, .1, -1.45, .6, [.8, .5, -.4]]]);
  inst(box, floret, petals, Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, q = 1.25 + rnd() * 1.5; return [q * Math.cos(a), .1 + rnd() * .1, q * Math.sin(a) * .8 + .15, .12 + rnd() * .06, [rnd() - .5, 1.2, rnd() - .5]]; }));
  // the chain hangs from the side of the lid to the rim, so it is laid out again as the lid turns
  const A = V(0, 0, 0), B = V(-HX * .8, BH + .02, -.3), cm = new THREE.Matrix4(), cq = new THREE.Quaternion(), P0 = V(0, 0, 0), P1 = V(0, 0, 0), D = V(0, 0, 0), one = V(1, 1, 1), tw = new THREE.Quaternion();
  const hang = () => { lid.updateMatrix(); A.set(-HX * .8, 0, BZ + .3).applyMatrix4(lid.matrix); const sag = .04 + .5 * Math.max(0, 1.05 - A.distanceTo(B)); const at = (o, t) => { o.lerpVectors(A, B, t); o.y -= sag * 4 * t * (1 - t) * .5; o.x -= sag * 4 * t * (1 - t) * .35; };
    for (let i = 0; i < NL; i++) { at(P0, i / NL); at(P1, (i + 1) / NL); D.subVectors(P1, P0).normalize(); cq.setFromUnitVectors(UP, D).multiply(tw.setFromAxisAngle(UP, i % 2 * Math.PI / 2)); chain.setMatrixAt(i, cm.compose(P0, cq, one)); } chain.instanceMatrix.needsUpdate = true; };

  // the ring: long antique cushion stone on a plain milgrain band, stacked with a band of small diamonds
  const r = new THREE.Group(); g.add(r); r.rotation.order = 'YXZ';
  const L = [[.5, .8, .4], [-.7, .5, .5], [.1, .3, .95], [-.2, .95, -.2], [.9, .1, .3], [-.4, -.3, .8], [.3, -.7, .6], [-.9, .2, -.3], [.6, .5, -.6]].map(a => V(...a).normalize());
  const du = { uL: { value: L }, uTime: { value: 0 } }, gem = new THREE.ShaderMaterial({ uniforms: du, side: 2, vertexShader: 'varying vec3 p,q,e;void main(){mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);p=w.xyz;q=position;e=(inverse(m)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `uniform vec3 uL[9];varying vec3 p,q,e;
    float lit(vec3 d){float s=.05+.22*max(0.,d.y);for(int i=0;i<9;i++)s+=pow(max(0.,dot(d,uL[i])),30.)*2.+pow(max(0.,dot(d,uL[i])),6.)*.2;return s;}
    float hash(vec2 k){return fract(sin(dot(k,vec2(12.99,78.23)))*437.5);}
    void main(){vec3 n=normalize(cross(dFdx(q),dFdy(q))),v=normalize(q-e),W=normalize(cross(dFdx(p),dFdy(p))),X=normalize(p-cameraPosition);if(dot(n,v)>0.)n=-n;if(dot(W,X)>0.)W=-W;vec3 c;
      for(int i=0;i<3;i++){ // follow the ray to the back of the stone and see which facet it lands on; each colour bends slightly differently
        vec3 d=refract(v,n,1./(2.1+float(i)*.07)); vec2 h=(q.xz+d.xz*.17/max(.35,-d.y))/vec2(.2,.27);
        float R=length(h), a=atan(h.y,h.x)*1.27324, s=floor(a+.5), f=abs(a-s)*2.; float ring=R<.34+.12*f?0.:R<.68-.16*f?1.:2.; float sub=ring>1.?floor(a*2.):ring>0.?s:floor(a);
        float t=sub*(ring>1.?.3927:.7854)+(ring>1.?.19:0.); vec3 k=normalize(vec3(cos(t),-.9-.35*ring,sin(t))); float z=hash(vec2(sub+3.,ring+1.));
        c[i]=.2+.72*z*z+.75*pow(max(0.,sin(dot(reflect(d,k),vec3(5.,3.,4.))+z*6.)),3.);}
      float f=.07+.93*pow(1.-max(0.,-dot(W,X)),5.);c=c*vec3(1.16,1.,.7)+min(1.2,lit(reflect(X,W)))*f; gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
    }` });
  const cushion = (() => { // stacked outlines, each turned half a step so the sides break into triangles
    const n = 16, P = [], out = (i, k, s, y) => { const a = (i + (k % 2) / 2) / n * TAU, c = Math.cos(a), z = Math.sin(a), e = 2 / 2.9; return [.2 * s * Math.sign(c) * Math.abs(c) ** e, y, .27 * s * Math.sign(z) * Math.abs(z) ** e]; };
    const lay = [[.56, .092], [.82, .062], [1, .012], [1, -.012], [.62, -.1], [.08, -.17]].map(([s, y], k) => Array.from({ length: n }, (_, i) => out(i, k, s, y)));
    for (let k = 0; k < lay.length - 1; k++) for (let i = 0; i < n; i++) { const A = lay[k], B = lay[k + 1], j = (i + 1) % n; k % 2 ? P.push(...A[i], ...B[j], ...B[i], ...A[i], ...A[j], ...B[j]) : P.push(...A[i], ...A[j], ...B[i], ...A[j], ...B[j], ...B[i]); }
    for (let i = 0; i < n; i++) P.push(0, .092, 0, ...lay[0][(i + 1) % n], ...lay[0][i]);
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); })();
  const cut = new THREE.LatheGeometry([[0, .105], [.115, .105], [.19, .035], [.2, .01], [.19, -.01], [0, -.17]].map(a => new THREE.Vector2(...a)), 10).toNonIndexed(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Z = V(0, 0, 1), SY = .535;
  const many = (geo, m, list) => { const o = new THREE.InstancedMesh(geo, m, list.length); list.forEach((x, i) => o.setMatrixAt(i, x)); o.frustumCulled = false; r.add(o); return o; };
  const head = new THREE.Group(); head.scale.setScalar(.84); head.position.y = .37 * .16; r.add(head); head.add(many(cushion, gem, [M.clone().makeTranslation(0, SY, 0)]));
  gold.color.set('#ffcf86'); gold.envMapIntensity = 1.5;
  const hoop = new THREE.LatheGeometry([[.336, -.036], [.345, -.043], [.366, -.043], [.372, -.036], [.374, 0], [.372, .036], [.366, .043], [.345, .043], [.336, .036], [.336, -.036]].map(a => new THREE.Vector2(...a)), 160).rotateX(Math.PI / 2); add(r, hoop, gold);
  const round = (N, R, z, s, off = 0) => Array.from({ length: N }, (_, i) => { const a = (i + off) / N * TAU; return new THREE.Matrix4().compose(V(Math.sin(a) * R, Math.cos(a) * R, z), q.setFromAxisAngle(Z, -a), s); });
  many(new THREE.SphereGeometry(.0052, 6, 5), gold, [...round(190, .3715, .038, V(1, 1, 1)), ...round(190, .3715, -.038, V(1, 1, 1))]);
  const zb = .108; add(r, new THREE.TorusGeometry(.35, .013, 12, 140), gold, 0, 0, zb); many(cut, gem, round(18, .377, zb, V(.215, .215, .215), .5)); many(new THREE.SphereGeometry(.03, 18, 12), gold, round(18, .36, zb, V(1.35, .62, .8)));
  many(new THREE.TorusGeometry(.04, .006, 6, 20).rotateX(Math.PI / 2), gold, round(18, .372, zb, V(1, 1, 1), .5));
  // four claws and the little basket under the stone
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const c = new THREE.CatmullRomCurve3([V(x * .03, .37, z * .02), V(x * .1, .42, z * .13), V(x * .158, SY - .02, z * .218), V(x * .16, SY + .035, z * .22), V(x * .132, SY + .062, z * .185)]); add(head, new THREE.TubeGeometry(c, 24, .0125, 10), gold); add(head, new THREE.SphereGeometry(.018, 14, 10), gold, x * .134, SY + .061, z * .187).scale.set(1, .8, 1.2); }
  add(head, new THREE.TorusGeometry(.1, .009, 8, 50).scale(1, 1.35, 1).rotateX(Math.PI / 2), gold, 0, .435, 0);
  // glints
  const n = 70, pos = [], sd = []; for (let i = 0; i < n; i++) { const a = rnd() * TAU, q = i < 9 ? rnd() * .2 : .5 + rnd() * 1.6; pos.push(Math.cos(a) * q, (i < 9 ? .56 : .2) + (rnd() - .5) * (i < 9 ? .2 : 1.9), Math.sin(a) * q * .7); sd.push(rnd()); }
  const gu = { uTime: du.uTime, uA: { value: 0 }, uPx: { value: 1 } }, glint = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('s', new THREE.Float32BufferAttribute(sd, 1)), new THREE.ShaderMaterial({ uniforms: gu, transparent: true, depthWrite: false, 
    vertexShader: 'attribute float s;uniform float uTime,uPx;varying float b;void main(){b=pow(max(0.,sin(uTime*(.8+s)+s*60.)),6.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=uPx*(14.+34.*s)*b;}',
    fragmentShader: 'uniform float uA;varying float b;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float a=max(0.,1.-(p.x*p.y*60.+max(p.x,p.y)))+exp(-dot(p,p)*14.)*.6;gl_FragColor=vec4(.86,.62,.22,min(1.,a*b*uA));}' })); glint.frustumCulled = false; g.add(glint);
  // when she says yes: evening, a wreath of her white flowers around the ring, petals coming down
  const day = sunlight(scene), wreath = new THREE.Group(), WN = small ? 20 : 26, sets = []; scene.add(wreath); { const put = (geo, n, size, off, out, tilt) => { const im = new THREE.InstancedMesh(geo, flowerMat, n); im.frustumCulled = false; wreath.add(im); sets.push({ im, items: Array.from({ length: n }, (_, i) => { const a = (i + off + (rnd() - .5) * .5) / n * TAU, o = out + (rnd() - .5) * .2, d = V(Math.sin(a) * tilt, Math.cos(a) * tilt, 1 - tilt * .45).add(V(rnd() - .5, rnd() - .5, 0).multiplyScalar(.35)).normalize(); return { p: V(Math.sin(a) * (1 + o), Math.cos(a) * (1 + o), (rnd() - .5) * .1 + (tilt > .8 ? -.08 : .05)), q: new THREE.Quaternion().setFromUnitVectors(UP, d).multiply(new THREE.Quaternion().setFromAxisAngle(UP, rnd() * TAU)), s: size * (.8 + rnd() * .4), w: .15 + Math.abs(((a / TAU + .5) % 1) - .5) * 2 * .62 + rnd() * .08 }; }) }); };
    put(F.wrose, WN, .185, 0, 0, .5); put(F.lily, WN / 2 | 0, .2, .3, .06, .8); put(F.leaf, WN * 2, .42, 0, .02, 1.25); put(F.leaf, WN, .34, .5, -.1, -1.1); put(F.breath, WN, .3, .2, .1, 1); }
  const PN = small ? 34 : 70, fall = new THREE.InstancedMesh(new Mesh3().grid(5, 6, (u, v) => { const w = (u * 2 - 1) * .5 * Math.sin(Math.PI * (.1 + v * .8)); return [w, v - .5, .7 * w * w + .3 * (v - .5) ** 2]; }, () => tmp.set('#fff')).done(), new THREE.MeshStandardMaterial({ color: '#fff4ee', side: 2, roughness: .6 }), PN), bits = Array.from({ length: PN }, () => ({ x: rnd() * 2 - 1, y: rnd(), z: rnd() * 5 - 2.6, s: .07 + rnd() * .09, v: .05 + rnd() * .05, a: V(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), r: rnd() * TAU })); fall.frustumCulled = false; scene.add(fall);
  const wq = new THREE.Quaternion(), wm = new THREE.Matrix4(), ws = V(1, 1, 1), wp = V(0, 0, 0), spring = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; let grown = -1;
  // the space between the headline and the promise, so the wreath never sits behind words
  let gap = [0, 1], seen = 0; const look = () => { gap = [$('ask').getBoundingClientRect().bottom + 6, $('vow').getBoundingClientRect().top - 6]; }, room = d => Math.max(60, Math.min((gap[1] - gap[0]) / 2, W * .47)) / 1.4 * 2 * d * Math.tan(cam.fov * Math.PI / 360) / H;
  const celebrate = (y, now, tall, d) => { const T = still ? 0 : now; wreath.visible = fall.visible = y > .004; if (!wreath.visible) return; const rad = room(d); wreath.position.set(0, r.position.y - .02, 0); wreath.quaternion.copy(cam.quaternion); wreath.rotateZ(Math.sin(T * .3) * .05); wreath.scale.setScalar(rad);
    if (Math.abs(y - grown) > .0004) { grown = y; for (const { im, items } of sets) { items.forEach((f, i) => im.setMatrixAt(i, wm.compose(f.p, f.q, ws.setScalar(Math.max(.0001, f.s * spring((y - f.w * .8) / .3)))))); im.instanceMatrix.needsUpdate = true; } }
    bits.forEach((b, i) => { const t = (b.y + T * b.v) % 1; wq.setFromAxisAngle(b.a, b.r + T * (.7 + b.v * 9)); fall.setMatrixAt(i, wm.compose(wp.set(b.x * (tall ? 2 : 4.6) + Math.sin(T * .7 + i) * .22, 4.6 - t * 7, b.z), wq, ws.setScalar(b.s * ss(0, .4, y) * ss(0, .06, t)))); }); fall.instanceMatrix.needsUpdate = true; };
  let yes = 0, since = 0;
  return { scene, yes: false, wreath, day, draw(p, now, dt) { const said = this.yes && p > .55; since = still ? +said : clamp(since + (said ? dt / 4.2 : -dt)); day.T.value = still ? 0 : now; day.asp.value = asp;
    const open = ss(.16, .46, p), up = ss(.4, .72, p), tall = asp < 1; yes = mix(yes, said ? 1 : 0, still ? 1 : 1 - Math.exp(-dt * 2.5));
    lid.rotation.x = -1.82 * open; hang(); r.position.y = .35 + up * 1.22 - yes * (tall ? -.12 : -.08); box.position.y = -4 * yes * yes; box.visible = yes < .97; r.rotation.y = (still ? .5 : up * Math.sin(now * .6) * .36 + yes * TAU); r.rotation.x = up * 1.02; r.scale.setScalar(.55 + up * 1.05 - yes * .28); day.lit.value = .5 * (1 - yes); day.shade.value = .11 * (1 - yes); day.dusk.value = yes; day.lamps.value = yes; sun.intensity = mix(1.5, 1.15, yes); scene.environmentIntensity = mix(.92, .56, yes); glint.position.z = up * .5; glint.position.y = r.position.y - .1; gu.uA.value = up * (.85 + yes * .15); gu.uPx.value = R.getPixelRatio() * (1 + yes * .4); du.uTime.value = still ? 0 : now;
    g.rotation.y = still ? .2 : mix(.45, 0, open) + Math.sin(now * .4) * .1; r.rotation.y -= g.rotation.y;
    const d = (tall ? Math.max(7, 4.5 / asp) : 9) - up * .4 - yes * (tall ? .5 : .8); cam.fov = 35; if (this.yes && !(seen++ % 20)) look(); shift(0, mix(tall ? .02 : .09, (gap[0] + gap[1]) / 2 / H - .5, yes)); cam.position.set(0, d * .43, d * .94); cam.lookAt(0, mix(mix(.75, 1.32, up), r.position.y, yes), 0); r.scale.multiplyScalar(mix(1, room(d) / .98, yes)); celebrate(since, now, tall, d);
  } };
})();

/* ---------- scene: the garden ---------- */
const garden = $('garden') && (() => {
  const scene = new THREE.Scene();
  const uni = { uT: { value: shots.sheet }, uTime: { value: 0 }, uN: { value: 0 }, uTint: { value: C('#fff') }, uTop: { value: C('#fff') }, uLow: { value: C('#fff') }, uAsp: { value: 1 }, uHor: { value: .5 }, uMoon: { value: new THREE.TextureLoader().load(MOONFACE) } }; uni.uMoon.value.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: uni, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `uniform sampler2D uMoon;uniform vec3 uTop,uLow;uniform float uN,uAsp,uHor,uTime;varying vec2 v;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    void main(){float y=clamp((v.y-uHor)/(1.-uHor),0.,1.);vec3 c=mix(uLow,uTop,pow(y,.75));vec2 q=vec2(v.x*uAsp,v.y);
      vec2 g=q*46.,f=fract(g)-.5;float r=h(floor(g));c+=uN*step(.86,r)*smoothstep(.09,.0,length(f-(vec2(h(floor(g)+3.),h(floor(g)+7.))-.5)*.7))*(.5+.5*sin(uTime*1.5+r*90.))*vec3(.9,.92,1.);
      vec2 m=vec2(uAsp*.82,mix(uHor,.87,uN));float d=distance(q,m);c+=vec3(.5,.55,.8)*uN*.22*exp(-d*7.);vec4 l=texture2D(uMoon,clamp((q-m)/.106+.5,0.,1.));c=mix(c,l.rgb/max(l.a,.01)*1.12,l.a*uN*step(d,.0525));
      vec2 s=vec2(uAsp*.5,mix(uHor+.16,uHor-.12,clamp(uN*2.,0.,1.)));c+=vec3(1.,.5,.22)*(1.-uN)*.55*exp(-distance(q,s)*4.);
      gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
    }` })); sky.frustumCulled = false; sky.renderOrder = -2; scene.add(sky);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 160).rotateX(-Math.PI / 2).translate(0, 0, -70), new THREE.ShaderMaterial({ uniforms: uni, depthTest: false, depthWrite: false, vertexShader: 'varying float d;void main(){vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}', fragmentShader: `uniform vec3 uTint,uLow;varying float d;void main(){gl_FragColor=vec4(mix(vec3(.03,.075,.025)*uTint,uLow,smoothstep(14.,58.,d)),1.);
#include <colorspace_fragment>
    }` })); ground.renderOrder = -1; ground.frustumCulled = false; scene.add(ground);
  const N = small ? 3200 : 5200, it = [];
  for (let i = 0; i < N; i++) {
    const z = 1.5 - 62 * Math.pow(i / N, 1.5), x = (rnd() - .5) * (9 + -z * 1.9), k = rnd(), grass = k < .36, leaf = !grass && k < .42;
    // drifts of the same flower read as planted beds
    const bed = Math.floor((Math.sin(x * .55 + z * .3) + Math.sin(z * .7 - x * .25) + 2) * 2.5 + rnd() * 2.6) % 10;
    const size = grass ? 1.5 + rnd() * .7 : leaf ? .9 : bed === 9 ? 1.25 : 1 + rnd() * .5; it.push([x, grass ? .42 : leaf ? .35 : .45 + rnd() * .42, z, size, grass ? 10 : leaf ? 11 : bed, rnd()]);
  }
  it.sort((a, b) => a[2] - b[2]);
  const field = new THREE.Mesh(wordGeo(N, { aA: [it.flatMap(a => a.slice(0, 4)), 4], aB: [it.flatMap(a => a.slice(4)), 2] }, 1), new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `attribute vec4 aA;attribute vec2 aB;uniform float uTime;varying vec2 v;varying float d,vy,vr,vg;void main(){float c=mod(aB.x+.1,4.),r=floor((aB.x+.1)/4.);vec2 q=uv;if(aB.y>.5)q.x=1.-q.x;v=(vec2(floor(c),r)+mix(vec2(.006),vec2(.994),q))/vec2(4.,3.);
      vec3 p=aA.xyz;float ro=(aB.y-.5)*.5+sin(uTime*.9+aA.x*.8+aA.z*.5)*.05;vec2 k=mat2(cos(ro),-sin(ro),sin(ro),cos(ro))*position.xy*aA.w;vec4 m=modelViewMatrix*vec4(p,1.);d=-m.z;m.xy+=k;vy=position.y+.5;vr=aB.y;vg=step(9.5,aB.x);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform sampler2D uT;uniform vec3 uTint,uLow;uniform float uN;varying vec2 v;varying float d,vy,vr,vg;void main(){vec4 t=texture2D(uT,v);float a=t.a*smoothstep(.5,1.3,d);if(a<.02)discard;vec3 c=t.rgb/max(t.a,.001);c*=mix(.45,1.12,smoothstep(.1,.75,vy))*(.85+.3*vr);
      c=c*uTint+uN*(1.-vg)*pow(c,vec3(1.6))*vec3(.55,.4,.7);c=mix(c,uLow,smoothstep(16.,70.,d)*.62);gl_FragColor=vec4(c,a);
#include <colorspace_fragment>
    }` })); field.frustumCulled = false; scene.add(field);

  // fireflies find their places from lettering drawn on a canvas
  const cw = 1000, ch = 620, tc = document.createElement('canvas'); tc.width = cw; tc.height = ch; const g = tc.getContext('2d', { willReadFrequently: true });
  g.fillStyle = g.strokeStyle = '#fff'; g.textAlign = 'center'; g.font = '110px "Pinyon Script",cursive'; g.fillText(bday ? 'happy birthday' : 'for you, my', cw / 2, 190); g.font = '270px "Pinyon Script",cursive'; g.fillText('Sadika', cw / 2 - 10, 450, 800);
  g.lineWidth = 5; for (const [x, y, s] of [[110, 130, 40], [890, 250, 46], [800, 95, 28], [120, 480, 32], [905, 520, 26]]) { g.beginPath(); for (let a = 0; a <= TAU + .1; a += .1) g.lineTo(x + s * Math.sin(a) ** 3, y - s / 16 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))); g.stroke(); }
  const d = g.getImageData(0, 0, cw, ch).data, pts = []; for (let y = 0; y < ch; y += 3) for (let x = 0; x < cw; x += 3) if (d[(y * cw + x) * 4 + 3] > 120) pts.push([(x / cw - .5), -(y - ch / 2) / cw]);
  const NF = small ? 2600 : 4200, tg = [], wd = []; for (let i = 0; i < NF; i++) { const p = pts[Math.floor(rnd() * pts.length)]; tg.push(p[0] + (rnd() - .5) * .003, p[1] + (rnd() - .5) * .003, rnd()); wd.push((rnd() - .5) * 15, -2.2 + rnd() ** 2 * 5.5, -6 - rnd() * 9); }
  const fu = { uTime: uni.uTime, uN: uni.uN, uF: { value: 0 }, uW: { value: 5 }, uY: { value: 1 }, uPx: { value: 1 } };
  const flies = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(wd, 3)).setAttribute('aT', new THREE.Float32BufferAttribute(tg, 3)), new THREE.ShaderMaterial({ uniforms: fu, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aT;uniform float uTime,uF,uW,uY,uPx;varying float b;void main(){float f=smoothstep(0.,1.,clamp(uF*1.6-aT.z*.6,0.,1.))*step(.12,fract(aT.z*77.));vec3 w=position+vec3(sin(uTime*.5+aT.z*50.),cos(uTime*.6+aT.z*70.)*.6,0.)*.5;vec3 t=vec3(aT.x*uW,aT.y*uW+uY,-10.);vec3 p=mix(w,t,f);p.y+=sin(f*3.1416)*1.1*(aT.z-.3);
      b=mix(.35+.65*sin(uTime*1.7+aT.z*200.),.75+.25*sin(uTime*3.+aT.z*90.),f);vec4 m=projectionMatrix*vec4(p,1.);gl_Position=m;gl_PointSize=uPx*mix(5.,3.6,f)*(.7+aT.z*.7);}`,
    fragmentShader: `uniform float uN;varying float b;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(mix(vec3(1.,.72,.3),vec3(1.,.97,.82),a*a),a*a*max(0.,b)*uN);}` })); flies.frustumCulled = false; scene.add(flies);

  const T = { top: ['#f2a65e', '#c8325a', '#0b1236'].map(C), low: ['#ffdf9e', '#ff8a5c', '#43407e'].map(C), tint: ['#fff4e0', '#ffc2a4', '#5a5fae'].map(C) };
  const tri = (o, a, p) => { const t = p < .5 ? ss(0, .5, p) : ss(.5, 1, p); p < .5 ? o.copy(a[0]).lerp(a[1], t) : o.copy(a[1]).lerp(a[2], t); };
  return { scene, draw(p, now) {
    const day = ss(.1, .68, p); tri(uni.uTop.value, T.top, day); tri(uni.uLow.value, T.low, day); tri(uni.uTint.value, T.tint, day);
    const tall = asp < 1; cam.fov = tall ? 58 : 42; shift(0, 0);
    const y = mix(4.4, 1.75, ss(0, .4, p)), z = mix(4.5, -17, p), pitch = mix(-.17, .13, ss(.1, .75, p)) + (tall ? .06 : 0);
    cam.position.set(Math.sin(p * 5) * .8 + (still ? 0 : mouse.x * .15), y, z); cam.rotation.set(pitch, 0, 0);
    const half = Math.tan(cam.fov * Math.PI / 360); uni.uHor.value = .5 - Math.tan(pitch) / half / 2; uni.uAsp.value = asp; uni.uTime.value = still ? 0 : now; uni.uN.value = ss(.45, .72, p);
    fu.uF.value = ss(.66, .9, p); fu.uW.value = Math.min(20 * half * asp * .92, 8.4); fu.uY.value = 10 * half * (tall ? .32 : .36); fu.uPx.value = R.getPixelRatio() * clamp(H / 760, .8, 1.5);
  } };
})();

/* ---------- scene: is my baby sad ---------- */
seed = small ? 435235428 : 1853750013; const sad = $('sad') && (() => {
  const scene = new THREE.Scene(), g = new THREE.Group(); scene.add(g);
  const hemi = new THREE.HemisphereLight('#dfeaff', '#6d7fa0', 1.5), sun = new THREE.DirectionalLight('#fff', 1.6); sun.position.set(-2.5, 5, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = .03; sun.shadow.radius = 6; Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 4, bottom: -2, near: 1, far: 12 });
  const rim = new THREE.DirectionalLight('#cfe0ff', 1.4); rim.position.set(3, 3, -4); scene.add(hemi, sun, rim); scene.environment = dayRoom(); scene.environmentIntensity = .35;
  const mat = (color, roughness, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });
  const add = (p, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const furM = new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: .95 }), ORB = new THREE.SphereGeometry(1, 32, 24);
  // plush: every tuft is one triangle that keeps the normal of the skin under it
  const plush = (p, x, y, z, rx, ry, rz, den = 1, a = '#b9763f', b = '#f0bd84', len = .075) => {
    const n = Math.round((small ? 5200 : 9000) * (rx * ry + ry * rz + rx * rz) * den) + 200, P = [], N = [], K = [], ca = C(a), cb = C(b), c = C('#fff');
    for (let i = 0; i < n; i++) {
      const v = 1 - 2 * (i + .5) / n, f = i * 2.39996, s = Math.sqrt(1 - v * v), d = V(s * Math.cos(f), v, s * Math.sin(f)), q = V(d.x * rx, d.y * ry, d.z * rz), nn = V(d.x / rx, d.y / ry, d.z / rz).normalize();
      const t = V(rnd() - .5, rnd() - .5, rnd() - .5).cross(nn).normalize().multiplyScalar(.011 + rnd() * .008), tip = q.clone().addScaledVector(nn, len * (.6 + rnd() * .6)).add(V(rnd() - .5, rnd() - .9, rnd() - .5).multiplyScalar(len * .75));
      P.push(q.x - t.x, q.y - t.y, q.z - t.z, q.x + t.x, q.y + t.y, q.z + t.z, tip.x, tip.y, tip.z);
      for (let k = 0; k < 3; k++) { N.push(nn.x, nn.y, nn.z); c.copy(ca).lerp(cb, (k === 2 ? .8 : .3) + rnd() * .2); K.push(c.r, c.g, c.b); }
    }
    const geo = new THREE.BufferGeometry(); for (const [k, v] of [['position', P], ['normal', N], ['color', K]]) geo.setAttribute(k, new THREE.Float32BufferAttribute(v, 3));
    const o = new THREE.Group(); o.position.set(x, y, z); p.add(o); add(o, ORB, mat(ca.clone().lerp(cb, .3), 1)).scale.set(rx, ry, rz); const h = add(o, geo, furM); h.castShadow = false; return o;
  };
  const pale = ['#e9c79c', '#fff0d8'], bear = new THREE.Group(); g.add(bear);
  plush(bear, 0, .64, 0, .54, .62, .48); plush(bear, 0, .6, .2, .37, .43, .33, 1, ...pale);
  for (const s of [-1, 1]) { const l = plush(bear, s * .36, .2, .52, .22, .21, .42); l.rotation.y = s * .28; plush(l, 0, .02, .33, .16, .165, .1, 1.4, ...pale, .04); }
  const head = new THREE.Group(); head.position.set(0, 1.2, .06); bear.add(head); plush(head, 0, .4, 0, .57, .5, .5);
  plush(head, 0, .27, .41, .235, .18, .17, 1.4, ...pale, .045);
  const ears = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * .4, .72, -.02); head.add(e); plush(e, s * .05, .1, 0, .19, .2, .11, 1.3); plush(e, s * .05, .09, .07, .12, .13, .06, 1.6, '#d98d86', '#ffd0c4', .04); return e; });
  const dark = new THREE.MeshPhysicalMaterial({ color: '#1c0f0b', roughness: .12, clearcoat: 1 }), wht = new THREE.MeshBasicMaterial({ color: '#fff' });
  const eyes = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * .215, .47, .465); head.add(e); add(e, ORB, dark).scale.set(.066, .078, .045); add(e, ORB, wht, -.02, .03, .042).scale.setScalar(.018); add(e, ORB, wht, .022, -.026, .04).scale.setScalar(.009); return e; });
  const brows = [-1, 1].map(s => { const b = add(head, new THREE.CapsuleGeometry(.017, .1, 4, 10).rotateZ(Math.PI / 2), mat('#6b3a1c', .9), s * .215, .625, .47); return b; });
  add(head, ORB, dark, 0, .35, .592).scale.set(.075, .052, .04);
  const mouth = add(head, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.1, .05, -.02), V(-.055, .008, .005), V(0, -.008, .012), V(.055, .008, .005), V(.1, .05, -.02)]), 24, .0125, 8), dark, 0, .21, .622);
  const blush = [-1, 1].map(s => { const b = add(head, new THREE.CircleGeometry(.085, 24), new THREE.MeshBasicMaterial({ color: '#ff6f7f', transparent: true, opacity: 0, depthWrite: false }), s * .36, .3, .47); b.rotation.y = s * .72; b.castShadow = b.receiveShadow = false; return b; });
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .43, 1.0, .1); a.rotation.order = 'YXZ'; bear.add(a); plush(a, 0, -.33, 0, .165, .4, .165, 1.2); return a; });
  const silk = mat('#e0224f', .45), bow = new THREE.Group(); bow.position.set(0, 1.16, .5); bear.add(bow); for (const s of [-1, 1]) { const w = add(bow, ORB, silk, s * .13, 0, 0); w.scale.set(.13, .085, .05); w.rotation.z = s * .3; const t = add(bow, ORB, silk, s * .07, -.13, -.01); t.scale.set(.035, .12, .018); t.rotation.z = s * .4; } add(bow, ORB, silk, 0, 0, .03).scale.setScalar(.05);
  const tear = add(head, ORB, new THREE.MeshPhysicalMaterial({ color: '#bfe6ff', roughness: .02, transparent: true, opacity: .85, clearcoat: 1, emissive: '#6fb8e8', emissiveIntensity: .25 })); tear.castShadow = false;
  // its own small raincloud
  const cloudM = mat('#93a1b8', 1), cloud = new THREE.Group(), PUFF = new THREE.SphereGeometry(1, 18, 12); g.add(cloud); [[0, 0, 0, .55], [-.55, -.08, .05, .42], [.55, -.06, 0, .45], [-.95, -.18, 0, .28], [1, -.17, .03, .3], [-.25, .24, -.05, .42], [.3, .28, -.08, .38], [.15, -.12, .22, .4], [-.3, -.14, .2, .38]].forEach(([x, y, z, r]) => { add(cloud, ORB, cloudM, x, y, z).scale.set(r, r * .82, r * .8); for (let i = 0; i < 11; i++) { const f = i * 2.4 + x * 9, h = .15 + .75 * (i / 11), s = Math.sqrt(1 - h * h), q = r * (.44 + .1 * Math.sin(i * 5.1 + x * 7)); add(cloud, PUFF, cloudM, x + Math.cos(f) * s * r * .84, y + (h * 1.1 - .2) * r * .74, z + Math.sin(f) * s * r * .7).scale.set(q, q * .86, q); } });
  // umbrella
  const um = new Mesh3(), red = C('#d81e4a'), hot = C('#ff6f8f'), UR = 1.28; um.grid(96, 14, (u, v) => { const a = u * TAU, rib = Math.abs(Math.sin(a * 4)), e = v * 1.22; return [Math.sin(e) / .94 * UR * Math.cos(a) * (1 - .045 * rib * v), Math.cos(e) * .78 + .07 * rib * v * v, Math.sin(e) / .94 * UR * Math.sin(a) * (1 - .045 * rib * v)]; }, u => tmp.copy(red).lerp(hot, Math.floor(u * 8) % 2 ? .55 : 0));
  const umb = new THREE.Group(); g.add(umb); add(umb, um.done(), new THREE.MeshStandardMaterial({ vertexColors: true, side: 2, roughness: .5 })); const steel = mat('#f3e3c8', .35); add(umb, new THREE.CylinderGeometry(.018, .018, 2.3, 10), steel, 0, -.36, 0); add(umb, ORB, steel, 0, .8, 0).scale.setScalar(.04); add(umb, new THREE.TorusGeometry(.09, .026, 10, 24, Math.PI).rotateZ(Math.PI), silk, .09, -1.5, 0);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#0a1428', opacity: .32 })); floor.receiveShadow = true; scene.add(floor);
  // rain that the umbrella stops, and hearts for after it
  const NR = 420, ra = Array.from({ length: NR }, () => [(rnd() - .5) * 2.5, rnd(), (rnd() - .5) * 1.7, rnd()]).flat(), ru = { uTime: { value: 0 }, uA: { value: 1 }, uH: { value: 9 }, uX: { value: 0 }, uPx: { value: 1 } };
  const rain = new THREE.Mesh(wordGeo(NR, { aR: [ra, 4] }, 1), new THREE.ShaderMaterial({ uniforms: ru, transparent: true, depthWrite: false, side: 2,
    vertexShader: `attribute vec4 aR;uniform float uTime,uA,uH,uX;varying float a;void main(){float y=2.85*(1.-fract(aR.y+uTime*(.75+.3*aR.w)));vec3 p=vec3(aR.x+uX,y,aR.z);float under=step(length(p.xz-vec2(.12,0.)),1.22)*step(y,uH);a=step(aR.w,uA)*(1.-under)*(.35+.4*aR.w)*smoothstep(2.85,2.5,y);vec4 m=modelViewMatrix*vec4(p,1.);m.xy+=vec2(position.x*.014,position.y*.2);gl_Position=projectionMatrix*m;}`,
    fragmentShader: 'varying float a;void main(){if(a<.01)discard;gl_FragColor=vec4(.86,.94,1.,a);}' })); rain.frustumCulled = false; g.add(rain);
  const NH = 60, hu = { uTime: ru.uTime, uA: { value: 0 }, uPx: ru.uPx }, hearts = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: NH }, () => [(rnd() - .5) * 6, rnd() * 4.4, -.6 - rnd() * 2]).flat(), 3)).setAttribute('s', new THREE.Float32BufferAttribute(Array.from({ length: NH }, rnd), 1)), new THREE.ShaderMaterial({ uniforms: hu, transparent: true, depthWrite: false,
    vertexShader: 'attribute float s;uniform float uTime,uPx;varying float k,f;void main(){k=s;vec3 p=position;p.y=mod(p.y+uTime*(.16+.2*s),4.4);p.x+=sin(uTime*.7+s*40.)*.16;f=smoothstep(0.,.6,p.y)*smoothstep(3.3,2.3,p.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=uPx*(12.+22.*s);}',
    fragmentShader: 'uniform float uA;varying float k,f;void main(){vec2 p=(gl_PointCoord-.5)*vec2(2.6,-2.6);p.y+=.1;p.y-=abs(p.x)*.62-.16;float d=length(p*vec2(.92,1.05));float a=smoothstep(.86,.78,d);if(a<.02)discard;gl_FragColor=vec4(mix(vec3(1.,.36,.5),vec3(1.,.97,.93),step(.62,k)),a*f*uA*.9);}' })); hearts.frustumCulled = false; g.add(hearts);
  // the meadow he sits in: grey and wet first, then the sun, a rainbow, and flowers where the puddle was
  const mu = { joy: { value: 0 }, bow: { value: 0 }, T: { value: 0 }, asp: { value: 1 }, hy: { value: .5 }, wet: { value: 1 }, dry: { value: 0 }, brolly: { value: 0 }, hug: { value: 0 } };
  backdrop(scene, mu, `uniform float joy,bow,T,asp,hy,hug;
void main(){vec2 u=vec2((v.x-.5)*asp,v.y-hy);float h=clamp(u.y/(1.-hy),0.,1.);
vec3 a=mix(vec3(.50,.58,.68),vec3(.17,.26,.38),pow(h,.6)),b=mix(vec3(1.,.87,.68),mix(vec3(.99,.80,.66),vec3(.66,.79,.93),smoothstep(.25,.95,h)),smoothstep(0.,.4,h)),k=mix(a,b,joy);
vec2 q=vec2(u.x*1.5,h*2.2/(.55+h))*1.7+vec2(T*.018,0.);float n=fbm(q+fbm(q*1.7+3.)*.55),l=fbm(q+vec2(-.12,.16)+fbm(q*1.7+3.)*.55),c=smoothstep(mix(.34,.52,joy),mix(.72,.8,joy),n);
k=mix(k,mix(mix(vec3(.27,.35,.46),vec3(.55,.63,.72),clamp(.5+(n-l)*3.5,0.,1.)),mix(vec3(1.,.83,.70),vec3(1.,.985,.95),clamp(.55+(n-l)*4.,0.,1.)),joy),c*mix(.75,.7,joy)*smoothstep(.02,.3,h));
vec2 s=u-vec2(min(.62,asp*.36),.30);float d=length(s);k+=joy*(vec3(1.,.82,.5)*exp(-d*d*7.)*.13+vec3(1.,.95,.84)*exp(-d*d*190.)*.45);
float R=asp>1.?.56:.34,rr=length(u+vec2(0.,.12)),w=(rr-R)/.07,an=atan(u.x,u.y+.12);if(bow>0.&&w>-.6&&w<1.6){vec3 x=(w-vec3(.82,.5,.2))*2.7;vec3 z=max(1.-x*x,0.);k=mix(k,k*.55+z*vec3(.56,.48,.58),.5*smoothstep(0.,.55,max(z.r,max(z.g,z.b)))*smoothstep(-1.5,-1.1,-an-1.5+bow*3.2)*smoothstep(.0,.16,u.y));}
float f1=.055+.03*sin(u.x*3.1+1.)+.016*sin(u.x*7.7),f2=.03+.022*sin(u.x*4.3+4.)+.01*sin(u.x*11.),tr=.006*ns(vec2(u.x*90.,1.));
k=mix(k,mix(vec3(.36,.45,.53),vec3(.80,.80,.58),joy),smoothstep(.004,-.004,u.y-f1-tr));k=mix(k,mix(vec3(.29,.39,.43),vec3(.66,.74,.42),joy),smoothstep(.004,-.004,u.y-f2-tr*1.4));
k=mix(k,k*vec3(1.05,.92,.86)+vec3(.05,.0,.0),hug*.7*smoothstep(.06,.22,u.y));gl_FragColor=vec4(k,1.);}`);
  const FOG = 'vec3 far(vec3 k,float z){return mix(k,mix(vec3(.29,.39,.43),vec3(.66,.74,.42),joy),smoothstep(-3.,-24.,z));}';
  const land = new THREE.Mesh(new THREE.PlaneGeometry(110, 60).rotateX(-Math.PI / 2).translate(0, -.012, -18), new THREE.ShaderMaterial({ uniforms: mu, vertexShader: 'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float joy,T,wet,dry,brolly;varying vec3 w;' + NOISE + FOG + `
float ring(vec2 p,float s){vec2 i=floor(p),f=fract(p)-.5;float h=hh(i+s),k=fract(T*(.8+.4*h)+h*9.),d=length(f-(vec2(hh(i+s+3.),hh(i+s+8.))-.5)*.4);return smoothstep(.05,.0,abs(d-k*.3))*(1.-k);}
void main(){vec2 p=w.xz;float n=fbm(p*2.2),m=fbm(p*.45+4.);vec3 k=mix(mix(vec3(.17,.28,.27),vec3(.29,.42,.36),n),mix(vec3(.36,.50,.17),vec3(.62,.72,.30),n),joy)*(.82+.4*m);
float e=length((p-vec2(.05,.62))/vec2(2.25,1.15))+(fbm(p*1.6)-.5)*.7,z=(1.-dry)*1.02,pu=smoothstep(z,z-.05,e)*step(.02,z);k*=1.-.25*smoothstep(z+.22,z,e)*step(.02,z);
float rain=wet*step(abs(p.x),1.3)*step(abs(p.y),.95)*(1.-brolly*step(length(p-vec2(.12,0.)),1.2)),r=(ring(p*3.4,0.)+ring(p*4.7+.5,20.))*rain;
vec3 sky=mix(mix(vec3(.30,.40,.50),vec3(.56,.65,.74),smoothstep(-.6,1.9,p.y)),vec3(1.,.86,.66),joy);sky*=.93+.12*ns(vec2(p.x*2.,p.y*9.)+T*.25);k=mix(k,sky+r*.32,pu*.9);k+=smoothstep(.04,.0,abs(e-z+.02))*.10*step(.02,z);gl_FragColor=vec4(far(k,p.y),1.);}` })); land.frustumCulled = false; scene.add(land);
  { const gp = [], gi = []; for (let b = 0; b < 5; b++) { const a = b * 1.7, x = Math.cos(a) * .06, z = Math.sin(a) * .05, l = .15 + b % 3 * .045, bx = Math.cos(a) * .07, wd = .011, i = gp.length / 3; gp.push(x - wd, 0, z, x + wd, 0, z, x + bx * .4 - wd * .8, l * .6, z, x + bx * .4 + wd * .8, l * .6, z, x + bx, l, z); gi.push(i, i + 1, i + 2, i + 2, i + 1, i + 3, i + 2, i + 3, i + 4); }
    const GN = small ? 1700 : 4200, geo = new THREE.BufferGeometry(), a = [], span = small ? 4.2 : 7.5; geo.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3)); geo.setIndex(gi);
    const blades = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ uniforms: mu, side: 2, vertexShader: 'attribute vec2 aS;uniform float T,joy,dry;varying vec3 w;varying float h,s;void main(){vec4 q=instanceMatrix*vec4(position,1.);h=clamp(position.y/.22,0.,1.);s=aS.x;q.y*=mix(1.-aS.y,1.,smoothstep(aS.y*.3,1.,dry));q.x+=(sin(T*1.5+q.x*.9+q.z*.7)+.4*sin(T*3.3+q.x*3.))*.035*h*h;w=q.xyz;gl_Position=projectionMatrix*modelViewMatrix*q;}', fragmentShader: 'uniform float joy;varying vec3 w;varying float h,s;' + FOG + 'void main(){vec3 a=mix(vec3(.14,.25,.24),vec3(.36,.51,.42),h*(.6+.5*s)),b=mix(vec3(.27,.42,.12),mix(vec3(.60,.73,.26),vec3(.86,.88,.46),s),h);vec3 k=mix(a,b,joy);k*=.72+.28*smoothstep(.5,1.5,length(w.xz-vec2(.25,.1)));gl_FragColor=vec4(far(k,w.z),1.);}' }), GN), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = V(0, 1, 0);
    const free = (x, z) => !(Math.abs(x) < .74 && z > -.55 && z < 1.12), wetAt = (x, z) => 1 - ss(1.0, 1.5, Math.hypot((x - .05) / 2.25, (z - .62) / 1.15) + .12);
    for (let i = 0; i < GN; i++) { let x, z; do { z = 3.6 - rnd() ** 1.25 * 13; x = (rnd() * 2 - 1) * (span + Math.max(0, -z) * .45); } while (!free(x, z)); const k = .75 + rnd() * .75; blades.setMatrixAt(i, M.compose(V(x, -.012, z), Q.setFromAxisAngle(up, rnd() * TAU), V(k, k * (.75 + rnd() * .6), k))); a.push(rnd(), wetAt(x, z)); } geo.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(a), 2)); blades.frustumCulled = false; scene.add(blades);
    // daisies wait in the grass until it's over
    const DN = small ? 26 : 46, D = new THREE.InstancedMesh(F.daisy, flowerMat, DN), stalk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.007, .01, 1, 5).translate(0, .5, 0), mat('#6f9440', .9), DN), spot = Array.from({ length: DN }, (_, i) => { let x, z; do { z = 2.5 - rnd() * 6.5; x = (rnd() * 2 - 1) * (small ? 1.9 + Math.max(0, -z) * .2 : 4.6); } while (!free(x, z)); return { x, z, h: .2 + rnd() * .16, s: .062 + rnd() * .035, w: rnd(), e: new THREE.Euler(.5 + rnd() * .5, rnd() * TAU, (rnd() - .5) * .5) }; }); spot.forEach((q, i) => D.setColorAt(i, tmp.set(['#ffffff', '#ffffff', '#ffc4d4', '#ffe9a8'][i % 4]))); D.frustumCulled = stalk.frustumCulled = false; scene.add(D, stalk); let was = -1;
    mu.flowers = k => { if (Math.abs(k - was) < .002) return; was = k; D.visible = stalk.visible = k > .01; spot.forEach((q, i) => { const o = ss(q.w * .6, q.w * .6 + .4, k); D.setMatrixAt(i, M.compose(V(q.x, q.h * o, q.z), Q.setFromEuler(q.e), V(q.s, q.s, q.s).multiplyScalar(Math.max(.0001, o)))); stalk.setMatrixAt(i, M.compose(V(q.x, -.01, q.z), Q.identity(), V(1, Math.max(.0001, q.h * o), 1))); }); D.instanceMatrix.needsUpdate = stalk.instanceMatrix.needsUpdate = true; }; }
  // butterflies, once it's warm
  const wing = new THREE.Shape(); wing.moveTo(0, 0); wing.bezierCurveTo(.03, .16, .19, .2, .19, .09); wing.bezierCurveTo(.19, .03, .1, .01, .07, 0); wing.bezierCurveTo(.15, -.02, .13, -.13, .06, -.11); wing.bezierCurveTo(.02, -.1, .01, -.04, 0, 0); const wg = new THREE.ShapeGeometry(wing), flies = ['#fffaf2', '#ff9db8', '#fff1c4', '#ffb27a'].slice(0, small ? 3 : 4).map((c, i) => { const f = new THREE.Group(), m = mat(c, .8, { side: 2, emissive: c, emissiveIntensity: .25 }); f.w = [1, -1].map(s => { const q = new THREE.Group(), o = new THREE.Mesh(wg, m); o.scale.x = s; q.add(o); f.add(q); return q; }); f.scale.setScalar(.62); scene.add(f); f.k = i * 2.1; return f; });
  // the sound of it, only if she asks
  const hear = $('hear'); let ac, wash, listening = false; if (hear) hear.onclick = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); const b = ac.createBuffer(2, ac.sampleRate * 4, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let q = 0; for (let i = 0; i < d.length; i++) { q = q * .93 + (Math.random() * 2 - 1) * .07; d[i] = q * 1.5 + (Math.random() < .0011 ? (Math.random() - .5) * .9 : 0); } }
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 3800; wash = ac.createGain(); wash.gain.value = 0; s.connect(f).connect(wash).connect(ac.destination); s.start(); document.addEventListener('visibilitychange', () => document.hidden ? ac.suspend() : ac.resume()); } ac.resume(); listening = !listening; hear.setAttribute('aria-pressed', listening); hear.textContent = listening ? 'Stop the rain sound' : 'Listen to the rain'; };
  const thump = () => { navigator.vibrate?.([16, 230, 10]); };
  let hug = 0, pet = 0, side = 0, beat = 9; const cold = C('#dfeaff'), warm = C('#fff0dc'), spotV = V(0, 0, 0);
  addEventListener('pointermove', e => { const me = api; if (here !== 'sad' || Math.hypot(e.clientX - me.hx, e.clientY - me.hy) > me.hr) return; pet = Math.min(1.6, pet + .07); side = clamp((e.clientX - me.hx) / me.hr, -1, 1); }, { passive: true });
  addEventListener('click', e => { if (here !== 'sad' || e.target.closest('button,a,#menu') || Math.hypot(e.clientX - api.hx, e.clientY - api.hy) > api.hr) return; pet = 1.6; side = clamp((e.clientX - api.hx) / api.hr, -1, 1); if (mu.joy.value > .9) $('soft').textContent = PET[pets++ % PET.length]; });
  const PET = ['He likes that. I would too.', 'Right behind the ear. How did you know?', 'He says you can stay as long as you want.', 'Boop.']; let pets = 0;
  const api = { scene, hugAt: -9, hx: 0, hy: 0, hr: 0, draw(p, now, dt) {
    const T = still ? 0 : now, inU = ss(.22, .36, p), off = ss(.5, .62, p), joy = ss(.52, .68, p), tall = asp < 1; hug = mix(hug, now - this.hugAt < 3.4 ? 1 : 0, still ? 1 : 1 - Math.exp(-dt * 5)); pet = Math.max(0, pet - dt * .8); const pt = ss(0, 1, pet); if (hug > .8 && now - beat > 1) { beat = now; thump(); }
    mu.joy.value = joy; mu.bow.value = still ? joy : ss(.62, .84, p); mu.T.value = T; mu.asp.value = asp; mu.wet.value = still ? 0 : 1 - ss(.46, .56, p); mu.dry.value = ss(.52, .8, p); mu.brolly.value = inU > .8 ? 1 : 0; mu.hug.value = hug; mu.flowers(ss(.58, .84, p));
    flies.forEach((f, i) => { const a = T * (.35 + i * .06) + f.k, q = ss(.64, .8, p); f.visible = q > .01; f.position.set(Math.sin(a) * (tall ? 1.15 : 2.6) + (tall ? 0 : Math.cos(a * .7) * .5) + (1 - q) * 5, 1.15 + i * .28 + Math.sin(a * 2.3) * .28 + Math.sin(T * 7 + i) * .03, -.95 + Math.cos(a) * .35); f.rotation.set(-.5, Math.cos(a) * .9, Math.sin(a * 2.3) * .3); f.w.forEach((w, s) => w.rotation.y = (s ? 1 : -1) * (.35 + .75 * Math.abs(Math.sin(T * 8 + i * 2)))); });
    if (wash) wash.gain.setTargetAtTime(listening && here === 'sad' ? .55 * (1 - ss(.46, .6, p)) : 0, ac.currentTime, .25);
    const sigh = Math.sin(T * 1.6), bob = joy * Math.abs(Math.sin(T * 2.6)) * .035;
    bear.position.y = bob; bear.scale.set(1 + sigh * .006, 1 + sigh * .01, 1); bear.rotation.z = joy * Math.sin(T * 1.3) * .035;
    head.rotation.set(mix(.3, -.07, joy) - inU * (1 - joy) * .22 + sigh * .015, Math.sin(T * .5) * .1 * (1 - hug) + side * pt * .22, mix(-.1, 0, joy) + joy * Math.sin(T * 1.3) * .06 - side * pt * .2);
    ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.set(mix(.25, 0, joy), 0, -s * mix(.62, 0, joy)); });
    const blink = still ? 1 : 1 - .92 * Math.max(0, 1 - Math.abs((now % 4.2) - 4) * 9), shut = Math.min(blink, 1 - hug * .86, 1 - pt * .84); eyes.forEach(e => e.scale.y = shut * mix(.86, 1.06, joy));
    brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = -s * mix(.5, .16, joy); b.position.y = mix(.605, .665, joy); });
    mouth.scale.set(mix(.8, 1.12, joy), Math.abs(joy - .42) < .12 ? .2 : mix(-1, 1.35, joy), 1); mouth.position.y = mix(.175, .2, joy); blush.forEach(b => b.material.opacity = Math.min(.6, .42 * joy + .35 * pt));
    const tt = (T % 2.8) / 2.8; tear.visible = joy < .3 && !still && pt < .5; tear.position.set(.235, .4 - tt * tt * .36, .5 - tt * .05); tear.scale.set(.026, .034, .024).multiplyScalar(ss(0, .15, tt) * (1 - ss(.8, 1, tt)) + .001);
    arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(mix(mix(-.55, -1.32, joy), -1.5, hug), s * mix(mix(-.35, .62, joy), -.42, hug) + s * joy * (1 - hug) * Math.sin(T * 2.6) * .1, s * .12); });
    cloud.position.set(-.1 + off * 6.5, 3.05 + inU * .12 + Math.sin(T * .8) * .04, -.1); cloud.visible = off < .99; cloudM.color.set('#93a1b8').lerp(tmp.set('#ffffff'), off);
    umb.position.set(mix(4.6, .12, inU) - off * 5.5, 2.08 + (1 - inU) * .8 + off * 1.6, -.05); umb.rotation.z = -.5 * (1 - inU) + off * .9 + Math.sin(T * 1.1) * .02; umb.rotation.y = T * .05; umb.visible = inU > .001 && off < .999;
    ru.uTime.value = T; ru.uA.value = 1 - ss(.46, .56, p); ru.uH.value = inU > .8 ? 2.75 : -1; ru.uX.value = cloud.position.x; ru.uPx.value = R.getPixelRatio(); hu.uA.value = joy; rain.visible = !still && p < .57;
    hemi.color.copy(cold).lerp(warm, joy); hemi.groundColor.set('#6d7fa0').lerp(tmp.set('#ffb27a'), joy); sun.color.copy(cold).lerp(tmp.set('#ffe2b8'), joy); sun.intensity = mix(1.35, 2.3, joy);
    g.rotation.y = mix(.22, 0, joy) + (still ? 0 : mouse.x * .1);
    const d = (tall ? Math.max(8.6, 4.6 / asp) : 8.4 + inU * 1.5) - joy * (tall ? 1.7 : 1.2) - hug * (tall ? 1.9 : 2.3); cam.fov = 35; shift(0, mix(tall ? .1 + inU * .04 : .13 + inU * .045, tall ? .07 : .17, joy)); cam.position.set(0, 1.85, d); cam.lookAt(0, mix(1.55, 1.2, joy), 0);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(); mu.hy.value = (spotV.set(0, 1.85, -900).project(cam).y + 1) / 2; spotV.set(0, 1.6, 0).project(cam); this.hx = (spotV.x + 1) / 2 * W; this.hy = (1 - spotV.y) / 2 * H; this.hr = H * .15 * 8.4 / d;
  } }; return api;
})();

/* ---------- scene: new year over the water ---------- */
const YEAR = new Date().getFullYear() + (new Date().getMonth() > 5 ? 1 : 0);
function untilNewYear(d) { // words for the wait, or '' once the year is here
  let m = Math.ceil((new Date(d.getFullYear() + 1, 0, 1) - d) / 6e4); if (d.getMonth() < 6) return '';
  if (m === 1) { const s = Math.ceil((new Date(d.getFullYear() + 1, 0, 1) - d) / 1e3); return `${s} second${s === 1 ? '' : 's'}`; }
  const say = (n, w) => n ? [`${n} ${w}${n === 1 ? '' : 's'}`] : [], l = [...say(Math.floor(m / 1440), 'day'), ...say(Math.floor(m / 60) % 24, 'hour'), ...say(m % 60, 'minute')];
  return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0];
}
console.assert(untilNewYear(new Date(2026, 11, 30, 22, 59)) === '1 day, 1 hour and 1 minute' && untilNewYear(new Date(2026, 11, 31, 23, 59, 30)) === '30 seconds' && untilNewYear(new Date(2027, 0, 1)) === '', 'new year countdown');
seed = small ? 732072091 : 1402209605; const newyear = $('newyear') && (() => {
  const scene = new THREE.Scene(), K = 22, TR = small ? 7 : 10, NS = small ? 150 : 260, Z = -30, HOR = .77;
  const HUE = ['#ff4f7b', '#ffc45e', '#7fd6ff', '#c58bff', '#ff8f5a', '#8dffb8', '#fff1c9'].map(h => { const c = tmp.set(h).clone().convertLinearToSRGB(); return V(c.r, c.g, c.b); });
  const S = Array.from({ length: K }, () => new THREE.Vector4(0, 9, 0, -1)), at = Array(K).fill(-99), col = Array.from({ length: K }, () => V(1, 1, 1)), rad = Array(K).fill(4);
  const time = { value: 0 }, px = { value: 1 }, glow = { value: V(0, 0, 0) }, gx = { value: .5 };
  // sky, far shore and water in one full-screen pass
  const su = { uTime: time, uAsp: { value: 1 }, uG: glow, uGx: gx, uHor: { value: 1 - HOR } };
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: su, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `uniform vec3 uG;uniform float uTime,uAsp,uHor,uGx;varying vec2 v;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    float hill(float x){return .018+.016*sin(x*3.1+1.)+.011*sin(x*7.3)+.005*sin(x*19.);}
    vec3 air(vec2 q,float y){vec3 c=mix(vec3(.17,.12,.33),vec3(.022,.03,.115),pow(clamp(y,0.,1.),.55));c+=vec3(.34,.13,.2)*exp(-y*9.)*.7;c+=uG*.5*exp(-length(vec2(q.x-uGx*uAsp,(y-.42)*1.1))*2.6);return c;}
    void main(){float y=v.y-uHor;vec2 q=vec2(v.x*uAsp,v.y);vec3 c;
      if(y>0.){c=air(q,y);vec2 g=q*52.,i=floor(g);float r=h(i);c+=step(.87,r)*smoothstep(.09,0.,length(fract(g)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.7))*(.45+.45*sin(uTime*1.3+r*90.))*vec3(.85,.9,1.)*smoothstep(.03,.2,y);
        float k=hill(q.x);c=mix(c,vec3(.03,.024,.075)+uG*.05,smoothstep(.0015,-.0015,y-k));float cx=floor(q.x*150.);float ly=.003+h(vec2(cx,4.))*.011;c+=step(.6,h(vec2(cx,1.)))*smoothstep(.0022,.0,length(vec2((fract(q.x*150.)-.5)/150.,y-ly)))*vec3(1.,.74,.4);}
      else{float d=-y/uHor;float w=sin(v.y*420.*(1.-d*.72)+sin(q.x*9.+uTime*.7)*2.2-uTime*1.4);float m=-y+w*.004*(1.+d*3.);c=air(vec2(q.x+w*.012*d,0.),max(m,0.)*1.15)*mix(.72,.34,d);c+=vec3(.95,.62,.32)*.2*exp(-d*13.)*(.55+.45*sin(q.x*88.+w));c+=uG*.09*smoothstep(.55,1.,w)*(1.-d*.6);}
      gl_FragColor=vec4(c,1.);}` })); sky.frustumCulled = false; sky.renderOrder = -2; scene.add(sky);
  // each spark is drawn a few times along its own past, which makes the tail
  const D = [], Hx = [], I = [];
  for (let k = 0; k < K; k++) for (let i = 0; i < NS; i++) { const y = 1 - 2 * (i + .5) / NS, a = i * 2.39996 + k, s = Math.sqrt(1 - y * y), r = rnd(), t = i / NS * TAU, hx = Math.sin(t) ** 3, hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16; for (let j = 0; j < TR; j++) { D.push(s * Math.cos(a), y, s * Math.sin(a), r); Hx.push(hx, hy, j / TR); I.push(k); } }
  const FLIP = 'if(uFlip>.5){p.y=-p.y;p.x+=sin(p.y*2.6+uTime*1.8)*.22;b*=.5;}';
  const pts = (geo, uniforms, vertexShader, fragmentShader) => [0, 1].map(f => { const o = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: { ...uniforms, uFlip: { value: f } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader, fragmentShader })); o.frustumCulled = false; scene.add(o); return o; });
  const SPARK = 'varying vec3 c;varying float b;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(mix(c,vec3(1.),a*a*a*.3),(a*a*.85+a*.15)*b);}';
  const shellG = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(I.length * 3), 3)).setAttribute('aD', new THREE.Float32BufferAttribute(D, 4)).setAttribute('aH', new THREE.Float32BufferAttribute(Hx, 3)).setAttribute('aI', new THREE.Float32BufferAttribute(I, 1));
  { const n = K * NS * TR, id = []; for (let i = 0; i < n; i++) id.push(i); for (let i = 0; i < n; i += 2) id.push(i); shellG.setIndex(id); }
  const PER = NS * TR, shells = pts(shellG, { uS: { value: S }, uC: { value: col }, uR: { value: rad }, uTime: time, uPx: px }, `attribute vec4 aD;attribute vec3 aH;attribute float aI;uniform vec4 uS[${K}];uniform vec3 uC[${K}];uniform float uR[${K}];uniform float uTime,uPx,uFlip;varying vec3 c;varying float b;
    void main(){int i=int(aI+.5);vec4 s=uS[i];float age=s.w-aH.z*.4;vec3 p=vec3(s.xy,${Z}.);float z=0.;b=0.;c=uC[i];
      if(age>0.&&age<1.1){float t=age/1.1;p.x+=sin(s.x*3.)*(1.-t)*1.2+(aD.x*.05)*aH.z*4.;p.y=s.y*(1.-(1.-t)*(1.-t));b=step(aD.w,.07)*(1.-aH.z)*.9;c=vec3(1.,.8,.5);z=6.;}
      else if(age>=1.1){float t=age-1.1,wil=step(.5,s.z)*step(s.z,1.5),life=mix(2.1,3.1,wil)*(.72+.28*aD.w);vec3 d=aD.xyz*(.82+.18*aD.w);
        if(s.z>1.5&&s.z<2.5)d=vec3(aH.xy*(.94+.08*aD.w),0.);if(s.z>2.5){float a=aD.w*6.283;d=aD.w<.5?aD.xyz*.42:vec3(cos(a*2.),sin(a*2.)*.42+cos(a*2.)*.3,sin(a*2.));}
        p+=d*uR[i]*(1.-exp(-mix(3.,2.2,wil)*t));p.y-=mix(.38,.95,wil)*t*t;float f=t/life;b=(1.-smoothstep(.35,1.,f))*pow(1.-aH.z,1.5);b*=mix(1.,.35+.65*step(.4,fract(sin(aD.w*91.+floor(uTime*14.))*43.)),smoothstep(.45,.8,f));
        c=mix(vec3(1.,.96,.88),c,smoothstep(0.,.22,t));c=mix(c,vec3(1.,.72,.32),wil*.7);z=mix(9.5,4.6,f)*(1.-aH.z*.5);}
      if(p.y<0.)b=0.;${FLIP}gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=b>0.?uPx*z:0.;if(b<=0.)gl_Position=vec4(9.);}`, SPARK);
  // sparks that spell: the year first, her name later
  const sample = (txt, font, n) => { const c = document.createElement('canvas'); c.width = 1000; c.height = 460; const x = c.getContext('2d', { willReadFrequently: true }); x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 500, 235); const d = x.getImageData(0, 0, 1000, 460).data, q = []; for (let j = 0; j < 460; j += 3) for (let i = 0; i < 1000; i += 3) if (d[(j * 1000 + i) * 4 + 3] > 130) q.push([i / 1000 - .5, .235 - j / 1000]); return Array.from({ length: n }, () => { const [a, b] = q[Math.floor(rnd() * q.length)]; return [a + (rnd() - .5) * .004, b + (rnd() - .5) * .004, rnd()]; }).flat(); };
  const NT = small ? 1900 : 3000, tu = { uT: { value: 0 }, uW: { value: 20 }, uM: { value: 0 }, uY: { value: 9 }, uTime: time, uPx: px };
  const spell = pts(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(sample(String(YEAR), '390px Gloock,serif', NT), 3)).setAttribute('aN', new THREE.Float32BufferAttribute(sample('Sadika', '340px "Pinyon Script",cursive', NT), 3)), tu, `attribute vec3 aN;uniform float uT,uW,uM,uY,uTime,uPx,uFlip;varying vec3 c;varying float b;
    void main(){vec3 a=mix(position,aN,uM);float t=max(0.,uT-.1);vec3 p=vec3(a.xy*uW*(1.-exp(-3.4*t)),${Z}.);p.y+=uY;float f=max(0.,t-4.6-a.z*.8);p.y-=f*f*1.3;p.x+=(a.z-.5)*f*1.2;b=step(.1,uT)*(1.-smoothstep(.3,1.6,f))*(.55+.45*sin(uTime*(5.+a.z*6.)+a.z*300.));
      c=mix(mix(vec3(1.,.76,.36),vec3(1.,.93,.72),a.z),mix(vec3(1.,.42,.6),vec3(1.,.85,.9),a.z),uM);if(p.y<0.)b=0.;${FLIP}gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=uPx*(4.6+3.4*a.z);}`, SPARK);
  // paper lanterns
  const NL = 46, L = Array.from({ length: NL }, () => [rnd() - .5, rnd(), rnd() ** 1.5, rnd()]).flat(), lu = { uA: { value: 0 }, uX: { value: 20 }, uTime: time, uPx: px };
  const lamps = pts(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NL * 3), 3)).setAttribute('aL', new THREE.Float32BufferAttribute(L, 4)), lu, `attribute vec4 aL;uniform float uA,uX,uTime,uPx,uFlip;varying float b,k;
    void main(){k=aL.w;float r=fract(aL.y+uTime*(.018+.022*aL.z));vec3 p=vec3(aL.x*uX*1.1+sin(uTime*.4+aL.w*40.)*.4,.25+r*19.,${Z}.);b=uA*smoothstep(0.,.05,r)*(1.-smoothstep(.72,1.,r))*(.82+.18*sin(uTime*3.+aL.w*70.));${FLIP}gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=uPx*mix(16.,74.,aL.z);}`,
    `uniform float uFlip;varying float b,k;void main(){vec2 p=(gl_PointCoord-.5)*2.;if(uFlip>.5)p.y=-p.y;float w=.4-.13*smoothstep(-.1,.62,p.y)-.1*smoothstep(-.42,-.62,p.y);float s=smoothstep(.03,-.03,abs(p.x)-w)*smoothstep(.62,.57,abs(p.y));float lit=exp(-length(p-vec2(0.,.42))*1.7);vec3 c=mix(vec3(.86,.26,.1),vec3(1.,.83,.45),lit);c*=.86+.14*smoothstep(.0,.05,abs(abs(p.x)-w*.45));float halo=exp(-dot(p,p)*3.6)*.3*(1.-smoothstep(.8,1.,length(p)));gl_FragColor=vec4(mix(vec3(1.,.5,.2),c,s),(s*.95+halo*(1.-s))*b);}`);
  lamps[0].renderOrder = 2; lamps[0].material.blending = THREE.NormalBlending;
  // the two of us on the jetty, seen from behind
  const cv = couple('#e7a07a');
  const ct = new THREE.CanvasTexture(cv); ct.colorSpace = THREE.SRGBColorSpace; const pair = new THREE.Mesh(new THREE.PlaneGeometry(1024 / 560, 1), new THREE.MeshBasicMaterial({ map: ct, transparent: true, depthTest: false })); pair.renderOrder = 5; scene.add(pair);

  let k = 0, next = 0, seen = -9, t0 = 0, said = 0, half = 14, queue = [], show = null;
  // the midnight show: ten numbers, then a sky that is planned second by second
  const pos = spell[0].geometry.attributes.position, year = pos.array.slice(), write = (a, big) => { pos.array.set(a); pos.needsUpdate = true; show.big = big; show.at = last; };
  const word = (t, font) => sample(t, font, NT), wide = () => Math.min(half * asp, 22), HIGH = () => asp < 1 ? 11 : 10;
  const fan = (n, type, y, gap) => Array.from({ length: n }, (_, i) => [i * gap, () => launch(last, (n > 1 ? i / (n - 1) * 2 - 1 : 0) * wide() * .82, y + Math.sin(i / Math.max(1, n - 1) * Math.PI) * 1.4, type, Math.min(5.6, 2.6 + wide() * .15))]);
  const wild = (n, gap) => Array.from({ length: n }, (_, i) => [i * gap, () => any(last)]), from = (t, l) => l.map(([a, f]) => [t + a, f]);
  const PLAN = () => [
    ...Array.from({ length: 10 }, (_, i) => [i, () => { write(word(String(10 - i), '400px Gloock,serif'), 2.1); window.beat?.(10 - i); }]),
    [10, () => { write(year, 1); window.midnight?.(); }], ...from(10, fan(5, 0, 4, .05)), ...from(10.9, fan(3, 3, 4.6, .1)), ...from(12.6, fan(5, 0, 6.5, .22)), ...from(14.4, wild(9, .4)),
    [18.2, () => write(word('Sadika', '340px "Pinyon Script",cursive'), 1.12)], ...from(18.4, fan(3, 2, 3.6, .35)), ...from(21, fan(5, 2, 4.4, .25)), ...from(22.8, wild(5, .45)),
    [25.6, () => write(word('I love you', '250px "Pinyon Script",cursive'), 1.12)], ...from(25.8, fan(7, 1, 4.6, .14)), ...from(28.4, fan(7, 1, 7.5, .14)),
    ...from(31.4, wild(20, .24)), ...from(36.4, fan(9, 0, 7, .07)), [38, () => launch(last, 0, HIGH(), 2, Math.min(9.5, wide() * .82))], ...from(38.5, fan(6, 1, 8, .1)), [44, () => { pos.array.set(year); pos.needsUpdate = true; show = null; t0 = last; window.showOver?.(); }]].sort((a, b) => a[0] - b[0]);
  const launch = (now, X, Y, type, r) => { window.bang?.(type, r, X / (half * asp)); const i = k++ % K; at[i] = now; S[i].set(X, Y, type, 0); rad[i] = r; col[i].copy(HUE[Math.floor(Math.random() * HUE.length)]); if (type === 2) col[i].copy(HUE[0]); };
  const any = (now, side) => { const wd = Math.min(half * asp, 24), q = Math.random(), e = Math.random() * 2 - 1; launch(now, (side && asp > 1 ? Math.sign(e) * mix(.62, .9, Math.abs(e)) : e * .85) * wd, side && asp <= 1 ? 3.4 + Math.random() * 1.6 : 6.2 + Math.random() * 6.6, q < .5 ? 0 : q < .7 ? 1 : q < .85 ? 2 : 3, Math.min(6, 2.7 + wd * .15) * (.75 + Math.random() * .4)); };
  return { scene, pair: cv, past: false, get on() { return !!show; }, begin(ago = 0) { if (still) return; at.fill(-99); queue = []; show = { t: last - ago, at: last, big: 1, plan: PLAN() }; }, skip() { if (show) show.t = last - 43.9, show.plan = show.plan.slice(-1); }, finale() { queue = still ? [] : Array.from({ length: 22 }, (_, i) => last + i * .16); }, tap(cx, cy) { if (!still) launch(last - .55, (cx / W - .5) * 2 * half * asp, clamp((HOR - cy / H) * 2 * half, 3, 17), Math.random() < .5 ? 2 : 0, 3.4); }, draw(p, now) {
    const T = still ? 2 : now; if (now - seen > .5) { t0 = now; next = now + .2; if (show) show.t += now - seen; } seen = now; // a hidden tab pauses the show too
    if (show) p = .2; while (show && now - show.t >= show.plan[0][0]) show.plan.shift()[1]();
    cam.fov = 50; half = Math.tan(25 * Math.PI / 180) * -Z; shift(0, HOR - .5); cam.position.set(0, 0, 0); cam.rotation.set(0, 0, 0);
    if (!still && !show && now > next) { any(now, p < .36 || p > .7); next = now + (this.past ? 2.6 : p < .36 ? .8 : p < .68 ? 2.4 : .62) * (.6 + Math.random() * .8); }
    while (queue.length && now > queue[0]) { any(now); queue.shift(); }
    { let a = K, b = -1; for (let i = 0; i < K; i++) if (now - at[i] < 4.6) { a = Math.min(a, i); b = i; }
      shells.forEach((o, f) => { o.visible = b >= a; o.onBeforeRender = () => shellG.setDrawRange(f ? K * PER + a * PER / 2 : a * PER, (b - a + 1) * PER / (f ? 2 : 1)); }); }
    glow.value.set(0, 0, 0); let sx = 0, sw = .001; for (let i = 0; i < K; i++) { S[i].w = now - at[i]; const f = S[i].w - 1.1, e = f > 0 ? Math.exp(-f * 1.7) * Math.min(1, f * 6) : 0; glow.value.addScaledVector(col[i], e * .3); sx += e * (S[i].x / (half * asp) / 2 + .5); sw += e; } glow.value.clampLength(0, .55); gx.value = mix(gx.value, sx / sw, .08);
    const m = p > .5 ? 1 : 0; if (m !== tu.uM.value) { tu.uM.value = m; said = now; } const on = p < .34 || (p > .7 && !this.past); if (!on) said = now; const start = Math.max(t0, said);
    tu.uT.value = still ? 3 : (now - start) % 8.5; tu.uW.value = Math.min(2 * half * asp * .84, 25); tu.uY.value = asp < 1 ? 9.4 : m ? 6.4 : 7.6; spell.forEach(o => o.visible = on);
    if (show) { const n = now - show.at, late = now - show.t; tu.uM.value = 0; tu.uT.value = show.big > 2 ? Math.min(n * 1.9 + .1, 2.4) : n + .1; tu.uW.value *= show.big > 2 ? (asp < 1 ? 2.3 : 1.15) : 1; tu.uY.value = show.big > 2 ? (asp < 1 ? 8.6 : 8.2) : asp < 1 ? 9.8 : 8.2; if (show.big > 2 && n < .5) glow.value.addScalar((.5 - n) * .35); spell.forEach(o => o.visible = late < 10 ? n < .96 : true); }
    lu.uA.value = show ? ss(23, 28, now - show.t) : ss(.32, .44, p) * mix(1, .55, ss(.68, .8, p)); lu.uX.value = Math.min(2 * half * asp, 46); lamps.forEach(o => o.visible = lu.uA.value > .01);
    time.value = T; px.value = R.getPixelRatio() * clamp(H / 800, .85, 1.5); su.uAsp.value = asp;
    const ph = 2.5, low = -(1 - HOR) * 2 * half / 3; pair.scale.setScalar(ph); pair.position.set(0, low + ph * .43, Z / 3);
  } };
})();

/* ---------- scene: open when you are sad ---------- */
const FEEL = [ // what the button says, the flower it adds, its size, the answer
  ['I miss you', 'rose', .44, 'I miss you too. More than I say out loud.'],
  ['I feel small', 'lily', .52, 'Not to me. To me you fill the whole sky.'],
  ['I need some light', 'sun', .46, 'You have always been mine. Let me be yours today.'],
  ['I’m just tired', 'lav', .74, 'Then rest. The world can wait, and so can I.'],
  ['I need a hug', 'tulip', .47, 'My arms are already open. They stay that way.'],
  ['Spoil me', 'peony', .46, 'Done. Hot cakes, lip gloss, and all my attention.'],
];
seed = small ? 1301557350 : 285485959; const open = $('open') && (() => {
  const scene = new THREE.Scene(); lights(scene, true); const g = new THREE.Group(); scene.add(g);
  const paper = (c, r = .8) => new THREE.MeshStandardMaterial({ color: c, roughness: r, side: 2 });
  const shape = (pts, c, z, p = env) => { const o = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(a => new THREE.Vector2(...a)))), paper(c)); o.position.z = z; o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const wall = { T: { value: 0 }, asp: { value: 1 }, k: { value: C('#f3e4d3') }, leaf: { value: dapple() } };
  backdrop(scene, wall, `uniform float T,asp;uniform vec3 k;uniform sampler2D leaf;
` + PANES + `
void main(){vec2 u=vec2((v.x-.5)*asp,v.y-.5);float s=sunny(u,leaf,T);
vec3 c=k*(.90-.10*length(u)+.02*fbm(v*vec2(asp,1.)*9.));c+=(vec3(1.,.93,.80)*.16+k*.03)*s;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`); const shade = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), new THREE.ShadowMaterial({ color: '#7a3b3b', opacity: .2 })); shade.position.set(0, 0, -.75); shade.receiveShadow = true; scene.add(shade); const beige = C('#f3e4d3'), blushC = C('#ffdbe3');
  const env = new THREE.Group(); g.add(env); const w = 1.3, h = .86;
  shape([[-w, -h], [w, -h], [w, h], [-w, h]], '#d79aa5', 0); const note = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.8, h * 1.7), paper('#ffffff')); { const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const x = c.getContext('2d'); x.fillStyle = '#fffaf4'; x.fillRect(0, 0, 1024, 640); x.fillStyle = '#b3123f'; x.textAlign = 'center'; x.font = '150px "Pinyon Script",cursive'; x.fillText('For Sadika', 512, 190); x.font = '46px Gloock,serif'; x.fillStyle = '#6b1631'; x.fillText('for when the day is too heavy', 512, 290); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; note.material.map = m; } note.position.z = .02; note.castShadow = note.receiveShadow = true; env.add(note);
  shape([[-w, h], [0, -.12], [-w, -h]], '#efb4bf', .04); shape([[w, h], [0, -.12], [w, -h]], '#efb4bf', .04); shape([[-w, -h], [w, -h], [.08, .06], [-.08, .06]], '#f6c5cd', .06);
  const flap = new THREE.Group(); flap.position.set(0, h, .08); env.add(flap); shape([[-w, 0], [w, 0], [.1, -1.02], [-.1, -1.02]], '#eaa6b3', 0, flap);
  const hs = new THREE.Shape(); for (let a = 0; a <= TAU; a += .1) hs.lineTo(.0125 * 16 * Math.sin(a) ** 3, .0125 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)));
  const seal = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: .03, bevelSize: .02, bevelThickness: .02, bevelSegments: 4 }), paper('#b3123f', .35)); seal.position.set(0, -.96, .01); seal.castShadow = true; flap.add(seal);

  // the flood: flower pictures laid over the whole screen, whatever its shape
  const N = 430, A = [], T = []; for (let i = 0; i < N; i++) { const leaf = i < 60; A.push(rnd() * 2 - 1, rnd() * 2 - 1, .5 + rnd() * .34, rnd()); T.push(leaf ? 11 : [0, 0, 0, 1, 1, 2, 2, 3, 3, 8][Math.floor(rnd() * 10)], rnd()); }
  const fu = { uT: { value: shots.sheet }, uIn: { value: 0 }, uOut: { value: 0 }, uAsp: { value: 1 }, uTime: { value: 0 } };
  const flood = new THREE.Mesh(wordGeo(N, { aA: [A, 4], aB: [T, 2] }, 1), new THREE.ShaderMaterial({ uniforms: fu, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `attribute vec4 aA;attribute vec2 aB;uniform float uIn,uOut,uAsp,uTime;varying vec2 v;varying float s;void main(){float c=mod(aB.x+.1,4.),r=floor((aB.x+.1)/4.);v=(vec2(floor(c),r)+mix(vec2(.01),vec2(.99),uv))/vec2(4.,3.);
      vec2 q=aA.xy*vec2(uAsp,1.)*1.12;float far=length(aA.xy)*.6;float k=clamp(uIn*1.9-far-aA.w*.12,0.,1.);k=1.-pow(1.-k,3.);float o=clamp(uOut*1.6-(1.-far)*.45-aB.y*.15,0.,1.);o*=o;
      vec2 p=mix(vec2(0.,-.1),q,k)+normalize(q+.001)*o*(1.6+uAsp);p.y-=o*.5;float a=(aA.w-.5)*2.4+(1.-k)*2.5+o*2.2*(aB.y-.5)+sin(uTime*.8+aA.w*40.)*.05;float z=aA.z*mix(.1,1.,k)*(1.+o*.5)*step(.001,k)*mix(.8,1.,smoothstep(.45,1.,uAsp));
      p+=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*z*1.25;s=.72+.36*aB.y;gl_Position=vec4(p.x/uAsp,p.y,0.,1.);}`,
    fragmentShader: `uniform sampler2D uT;varying vec2 v;varying float s;void main(){vec4 t=texture2D(uT,v);if(t.a<.02)discard;gl_FragColor=vec4(t.rgb/max(t.a,.001)*s,t.a);
#include <colorspace_fragment>
    }` })); flood.frustumCulled = false; flood.renderOrder = 10; scene.add(flood);

  // the bouquet: four handfuls of three fill it, then the oldest make room
  const b = bouquets.build({ main: [], extra: [[F.breath, bouquets.dome(12, 1.9, .95, .5), .55]], paper: ['#ffffff', '#f3b9c8'], ribbon: '#d81e4a' }); g.add(b.g); b.g.visible = true;
  const UP = V(0, 1, 0), M = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v3 = V(0, 0, 0), sc = V(1, 1, 1), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  for (const { im, items } of b.parts) items.forEach((f, j) => { q.setFromUnitVectors(UP, f.d).multiply(q2.setFromAxisAngle(UP, f.spin)); im.setMatrixAt(j, M.compose(f.p, q, sc.setScalar(f.s))); });
  const NS = 24, kinds = ['wrose', ...FEEL.map(f => f[1])], sizes = [.46, ...FEEL.map(f => f[2])];
  const mesh = kinds.map(k => { const im = new THREE.InstancedMesh(F[k], flowerMat, NS); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; for (let i = 0; i < NS; i++) im.setMatrixAt(i, zero); b.g.add(im); return im; });
  const slots = bouquets.dome(NS, 1.9, 1).map((p, i) => ({ p, d: p.clone().setY(p.y + .55).normalize(), spin: rnd() * TAU, k: i * 7 % NS < 12 ? (i % 3 ? 0 : 2) : -1, t: 9 })); let at = 12, dirty = true;
  const back = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
  return { scene, add(i) { for (let j = 0; j < 3; j++) { const s = slots[at++ * 7 % NS]; if (s.k >= 0) mesh[s.k].setMatrixAt(slots.indexOf(s), zero), mesh[s.k].instanceMatrix.needsUpdate = true; s.k = i + 1; s.up = 1; s.t = still ? 9 : -j * .14; } dirty = true; }, draw(p, now, dt) {
    const T = still ? 0 : now, tall = asp < 1, lift = ss(.06, .17, p), rise = ss(.14, .24, p), late = p > .47; wall.T.value = T; wall.asp.value = asp; wall.k.value.copy(late ? blushC : beige);
    cam.fov = 35; shift(0, tall ? .02 : .055); cam.position.set(0, .5, tall ? Math.min(12.5, 5.2 / asp) : 8); cam.lookAt(0, -.2, 0);
    env.visible = !late; env.position.y = -.25 + Math.sin(T * 1.2) * .05; env.rotation.set(-.12, Math.sin(T * .7) * .16 + (still ? 0 : mouse.x * .15), Math.sin(T * .9) * .02); flap.rotation.x = -Math.PI * lift * 1.025; flap.position.z = mix(.08, .012, ss(.5, 1, lift)); note.position.y = rise * .75;
    fu.uIn.value = ss(.19, .43, p); fu.uOut.value = ss(.5, .68, p); fu.uAsp.value = asp; fu.uTime.value = T; flood.visible = p > .18 && p < .69;
    b.g.visible = late; b.g.scale.setScalar(tall ? .84 : .8); b.g.position.y = tall ? -.05 : 0; b.g.rotation.set(.32, Math.sin(T * .5) * .2 + (still ? 0 : mouse.x * .35), 0);
    if (dirty) { dirty = false; slots.forEach((s, j) => { if (s.k < 0) return; if (s.t < 1) { s.t += dt; dirty = true; } const e = back(s.t / .8); q.setFromUnitVectors(UP, s.d).multiply(q2.setFromAxisAngle(UP, s.spin + (1 - e) * 2)); v3.copy(s.p).addScaledVector(s.d, (1 - e) * 1.7 + (s.up ? .17 : 0)); mesh[s.k].setMatrixAt(j, M.compose(v3, q, sc.setScalar(Math.max(.0001, sizes[s.k] * e * (s.up ? 1.14 : 1))))); mesh[s.k].instanceMatrix.needsUpdate = true; }); }
  } };
})();

/* ---------- scene: the sky that knows her name ---------- */
const STARS = [ // photo or none, words, angle, distance from the middle
  ['her', 'The way you hide your smile. I see it every single time.', .2, 1.7],
  [null, 'Your laugh is my favourite sound on this whole earth.', 1.0, 2.75],
  ['us', 'My head finds yours without even trying.', 1.85, 1.95],
  [null, 'You are kinder than you give yourself credit for.', 2.65, 2.9],
  ['sand', 'I gave the sea your name, and it came closer to read it.', 3.45, 1.8],
  [null, 'You turn ordinary days into something I look forward to.', 4.2, 2.75],
  ['hand', 'You hold on to my sleeve and my whole day goes quiet.', 5.0, 1.9],
  [null, 'Every version of you is welcome here. The sad one too.', 5.7, 2.9],
].filter(s => !s[0] || PHOTOS[s[0]]);
seed = small ? 1957909881 : 1515092695; const stars = $('stars') && (() => {
  const scene = new THREE.Scene(), N = small ? 9000 : 20000, P = [], Hx = [], G = [], Q = [];
  for (let i = 0; i < N; i++) {
    P.push((rnd() - .5) * 15, (rnd() - .5) * 11, -4 + rnd() * 8);
    if (i % 6) { let x, y, f; do { x = rnd() * 2.4 - 1.2; y = rnd() * 2.4 - 1.05; f = (x * x + y * y - 1) ** 3 - x * x * y ** 3; } while (f > 0); Hx.push(x * 1.36, y * 1.36 - .05, (rnd() * 2 - 1) * .62 * (-f) ** .28); }
    else { const a = rnd() * TAU, r = 2 + rnd() ** 2 * 1.1; Hx.push(r * Math.cos(a), (rnd() - .5) * .1 - .1, r * Math.sin(a)); }
    const r = i % 5 ? .1 + 3.9 * rnd() ** .75 : .75 * rnd() ** 1.6, gs = (rnd() + rnd() + rnd() - 1.5) * .62, a = Math.floor(rnd() * 3) * TAU / 3 + Math.log(r + .25) * 2.3 + (i % 5 ? gs : rnd() * TAU);
    G.push(r, a, (rnd() - .5) * .5 * Math.exp(-r * .7)); Q.push(rnd(), rnd(), i % 6 ? 0 : 1);
  }
  const u = { uTime: { value: 0 }, uH: { value: 0 }, uG: { value: 0 }, uE: { value: 0 }, uK: { value: 1 }, uSpin: { value: 0 }, uPx: { value: 1 }, uBeat: { value: 1 }, uAs: { value: 1 } };
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: 'uniform float uTime,uAs;varying vec2 v;' + NOISE + 'void main(){float a=exp(-length((v-vec2(.86,.12+.03*sin(uTime*.2)))*vec2(1.2,1.5))*2.4),b=exp(-length((v-vec2(.1,.85))*vec2(1.3,1.6))*2.6);gl_FragColor=vec4(vec3(.078,.047,.2)+a*vec3(.36,.06,.27)+b*vec3(.2,.13,.5),1.);vec2 q=vec2(v.x*uAs,v.y)*1.5,w=vec2(fbm(q*1.6+uTime*.012),fbm(q*1.6+5.));float n=fbm(q*1.5+w*1.7),band=exp(-pow((v.y-.52-(v.x-.5)*.45*uAs)*2.3,2.));gl_FragColor.rgb+=band*(smoothstep(.38,.85,n)*vec3(.22,.10,.30)+smoothstep(.55,.95,n)*vec3(.34,.20,.20))-band*smoothstep(.55,.25,w.x)*.02;float s=floor(uTime/6.),f=fract(uTime/6.)*7.;if(f<1.){vec2 o=vec2(.25+.6*hh(vec2(s,1.)),.72+.22*hh(vec2(s,4.))),d=normalize(vec2(-.8,-.42)),r=vec2((v.x-o.x)*uAs,v.y-o.y)-d*f*.75;float x=dot(r,-d),y=length(r+d*x);gl_FragColor.rgb+=vec3(1.,.92,1.)*smoothstep(.0028,0.,y)*step(0.,x)*smoothstep(.24,0.,x)*sin(f*3.1416);}gl_FragColor.rgb+=(hh(gl_FragCoord.xy)-.5)/200.;}' })); sky.frustumCulled = false; sky.renderOrder = -2; scene.add(sky);
  const geo = new THREE.BufferGeometry(); for (const [k, a] of [['position', P], ['aH', Hx], ['aG', G], ['aQ', Q]]) geo.setAttribute(k, new THREE.Float32BufferAttribute(a, 3));
  const pts = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aH,aG,aQ;uniform float uTime,uH,uG,uE,uK,uSpin,uPx,uBeat;varying vec3 c;varying float b;
    vec3 disc(vec3 p){float k=${Math.cos(.98).toFixed(4)},s=${Math.sin(.98).toFixed(4)};return vec3(p.x,p.y*k+p.z*-s,p.y*s+p.z*k);}
    void main(){float h=smoothstep(0.,1.,clamp(uH*1.7-aQ.x*.7,0.,1.)),g=smoothstep(0.,1.,clamp(uG*1.6-aQ.y*.6,0.,1.));
      vec3 f=position+.18*vec3(sin(uTime*.4+aQ.x*60.),cos(uTime*.5+aQ.y*60.),0.);float t=aQ.z>.5?uTime*.4:.55*sin(uTime*.55);vec3 q=aH*(aQ.z>.5?1.:uBeat);q.xz=mat2(cos(t),-sin(t),sin(t),cos(t))*q.xz;if(aQ.z>.5)q.y+=q.x*.14-q.z*.24;
      float a=aG.y+uSpin;vec3 w=disc(vec3(aG.x*cos(a),aG.z,aG.x*sin(a)))*uK;vec3 p=mix(f,q,h);p.xz+=sin(h*3.1416)*vec2(.9,-.6)*(aQ.y-.5);p=mix(p,w,g);p+=normalize(p+vec3(aQ.x-.5,aQ.y-.3,aQ.x*aQ.y-.2))*uE*(1.2+5.*aQ.y);
      vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float tw=.55+.45*sin(uTime*(1.5+aQ.x*3.)+aQ.y*200.);
      vec3 hc=aQ.z>.5?vec3(.75,.6,1.):mix(vec3(1.,.22,.45),vec3(1.,.74,.8),aQ.y*aQ.y),gc=mix(vec3(1.,.86,.72),mix(vec3(1.,.5,.78),vec3(.5,.5,1.),smoothstep(1.2,3.6,aG.x)),smoothstep(.1,1.2,aG.x));
      c=mix(mix(vec3(.86,.84,1.),hc,h),gc,g);float fd=step(aQ.x,.3)*.85+.12;b=tw*mix(mix(fd,1.,h),1.,g)*(1.-uE*.25);gl_PointSize=uPx*(2.1+3.8*aQ.y*aQ.y+3.*step(.985,aQ.x))*mix(1.45,1.3,g)*10./-m.z*(1.+uE*.8);}`,
    fragmentShader: 'varying vec3 c;varying float b;void main(){float d=length(gl_PointCoord-.5)*2.,a=smoothstep(1.,0.,d);gl_FragColor=vec4(mix(c,vec3(1.),a*a*a*.35),a*a*b);}' })); pts.frustumCulled = false; scene.add(pts);
  const orbs = $('orbs'), v = V(0, 0, 0), ck = Math.cos(.98), sk = Math.sin(.98); let spin = 0;
  return { scene, hold: false, charge: 0, done: false, boom: -99, draw(p, now, dt) {
    const T = still ? 0 : now, tall = asp < 1;
    if (!this.done) { this.charge = clamp(this.charge + (this.hold ? dt / 1.5 : -dt / .8)); if (this.charge >= 1 || p > .22) { this.done = true; $('holdcap').classList.add('done'); $('moved').textContent = 'There. They only needed your hand.'; } $('hold').style.setProperty('--c', this.charge); }
    const g = ss(.42, .54, p) * (1 - ss(.8, .88, p)), t = now - this.boom, picked = orbs.querySelector('[aria-pressed=true]');
    this.form = mix(this.form ?? 0, this.done ? 1 : this.charge * .72, still ? 1 : 1 - Math.exp(-dt * 3.2)); if (!still && !picked) spin -= dt * .055;
    u.uH.value = this.form; u.uG.value = g; u.uE.value = still || t > 5 ? 0 : (1 - Math.exp(-t * 3.4)) * (1 - ss(1.7, 3.8, t)); u.uK.value = tall ? .66 : 1; u.uSpin.value = spin; u.uAs.value = asp; u.uTime.value = T; u.uPx.value = R.getPixelRatio() * clamp(H / 800, .85, 1.5); u.uBeat.value = still ? 1 : 1 + .06 * Math.pow(Math.max(0, Math.sin(now * 3)), 6) + .035 * Math.pow(Math.max(0, Math.sin(now * 3 - .7)), 6);
    const d = tall ? Math.max(9.6, 4.9 / asp) : 9.4; cam.fov = 40; shift(0, mix(tall ? .06 : .13, tall ? .04 : .11, g)); cam.position.set((still ? 0 : mouse.x * .35), 0, d); cam.lookAt(0, 0, 0);
    const on = p > .5 && p < .8; orbs.classList.toggle('on', on); if (!on && picked) showStar(-1);
    if (on) { cam.updateProjectionMatrix(); cam.updateMatrixWorld(); [...orbs.children].forEach((b, i) => { const s = STARS[i], a = s[2] + spin, r = s[3] * u.uK.value, x = r * Math.cos(a), z = r * Math.sin(a); v.set(x, z * -sk, z * ck).project(cam); b.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px) translate(-50%,-50%) scale(${(1 + z * .07).toFixed(3)})`; }); }
  } };
})();
function showStar(i) {
  const card = $('memory'), s = STARS[i]; [...$('orbs').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); card.classList.toggle('on', !!s); if (!s) return;
  card.firstElementChild.hidden = !s[0]; if (s[0]) card.firstElementChild.src = PHOTOS[s[0]]; card.lastElementChild.textContent = s[1];
}

/* ---------- scroll drives everything ---------- */
const mouse = { x: 0, y: 0, used: false };
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = 1 - e.clientY / innerHeight * 2; mouse.used = true; }, { passive: true });
const secs = [['sad', sad], ['open', open], ['stars', stars], ['newyear', newyear], ['rose', rose], ['bouquets', bouquets], ['tie', bouquets], ['portrait', portrait], ['us', bouquets], ['sweets', sweets], ['garden', garden], ['letter', bouquets], ['forever', ring]].filter(([id]) => $(id)).map(([id, sc]) => ({ el: $(id), sc, id }));
const caps = $$('.cap').map(el => { const [a, b] = el.dataset.r.split(',').map(Number); return { el, a, b, s: el.closest('section').id }; });
let dawn = 0;
function size() {
  W = innerWidth; H = $('stage').firstElementChild.clientHeight || innerHeight; asp = W / H; R.setSize(W, H, false); cam.aspect = asp;
  dawn = $('dawn') && $('dawn').offsetTop + innerHeight * .45;
  secs.forEach(s => { s.top = s.el.offsetTop; s.h = s.el.offsetHeight; });
}
new ResizeObserver(size).observe(document.body); addEventListener('resize', size); size();
if ($('pick')) {
$('pick').innerHTML = WORLDS.filter(w => w.name).map(w => `<button>${w.tab ?? w.name}</button>`).join('');
}
const go = y => scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' });
$$('#pick button').forEach((b, i) => b.onclick = () => { const s = secs.find(s => s.id === 'bouquets'); go(s.top + (s.h - innerHeight) * (i + .5) / 5); });
if ($('tie')) {
  // her own bouquet, kept on her phone so it is still there next time
  const ST = [['White rose', 'white roses', 3, 'White roses mean a new beginning. I’d begin with you every single time.'], ['Lily', 'lilies', 8, 'Lilies mean a pure heart. You basically picked yourself.'], ['Sunflower', 'sunflowers', 6, 'Sunflowers mean loyalty. They never look away, and neither will I.'], ['Lavender', 'lavenders', 9, 'Lavender means calm and devotion. That’s exactly how you feel to me.'], ['Tulip', 'tulips', 5, 'Tulips are the old way to say perfect love. I heard you.'], ['Peony', 'peonies', 2, 'Peonies mean a long, happy life together. I’m holding you to that.']];
  const own = bouquets.own, KEEP = 'noor-bouquet', hold = () => { try { localStorage.setItem(KEEP, JSON.stringify(own.list.map(f => f.k))); } catch {} };
  const count = () => ST.map((s, k) => [own.list.filter(f => f.k === k).length, k]).filter(a => a[0]).sort((a, b) => b[0] - a[0]), words = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0];
  const show = () => { const c = count(); $('stems').classList.add('off'); $('knot').hidden = true; $('untie').hidden = false; $('tieh').textContent = 'Tied by Sadika'; $('tiep').textContent = `${words(c.map(([n, k]) => `${n} ${n === 1 ? ST[k][0].toLowerCase() : ST[k][1]}`))}. ${ST[c[0][1]][3]}`; };
  $('stems').innerHTML = ST.map(([n]) => `<button aria-label="Add a ${n.toLowerCase()}"><canvas aria-hidden="true"></canvas>${n}</button>`).join('');
  [...$('stems').children].forEach((b, k) => { shots.icon(ST[k][2], b.firstChild); b.onclick = () => { own.add(k); navigator.vibrate?.(10); const n = own.list.length; $('untie').hidden = false; $('knot').hidden = n < 5; $('tiep').textContent = n >= own.room ? 'Not one more will fit. Tie it before it runs away.' : n >= 9 ? 'It’s getting beautiful. Stop whenever it looks like you.' : n >= 5 ? 'Tie it now, or keep going. There’s room.' : n > 1 ? 'Good choice. Another one.' : 'That one suits you. Keep going.'; }; });
  $('knot').onclick = e => { own.knot = 0; hold(); bouquets.shake(); show(); for (let k = 0; k < 4; k++) setTimeout(() => burst(innerWidth * (asp < 1 ? .5 : .67), innerHeight * .5, 12, 2.4), 250 + k * 260); };
  $('untie').onclick = () => { own.clear(); try { localStorage.removeItem(KEEP); } catch {} $('stems').classList.remove('off'); $('knot').hidden = $('untie').hidden = true; $('tieh').textContent = 'Now you tie one'; $('tiep').textContent = 'Empty paper again. Take your time.'; };
  try { const l = JSON.parse(localStorage.getItem(KEEP)); if (l?.length > 4) { l.slice(0, own.room).forEach(k => own.add(ST[k] ? k : 0, 9)); own.knot = 9; show(); $('tieh').textContent = 'Yours is still fresh'; } } catch {}
  $('bouquets').addEventListener('click', e => { if (!e.target.closest('button')) bouquets.shake(); });
  // a star falls where she touches the night sky
  const FALL = ['That one is for a trip to the sea.', 'That one is for slow mornings and hot cakes.', 'That one is so you always feel safe.', 'That one is for you laughing until it hurts.', 'That one is for a house with a big window.', 'That one is for every birthday from now on.', 'That one I’m keeping secret.', 'That one was just for being pretty. Like you.']; let fell = 0;
  $('garden').addEventListener('click', e => { const s = secs.find(s => s.id === 'garden'); if ((sy - s.top) / (s.h - innerHeight) < .7 || !e.clientX) return; $('fall').textContent = FALL[fell++ % FALL.length]; if (still) return; for (let i = 0; i < 1 + (fell % 4 === 0) * 4; i++) { const b = document.createElement('i'), a = 24 + Math.random() * 14, d = innerWidth * (.4 + Math.random() * .3); b.className = 'star'; document.body.append(b); b.style.left = e.clientX - b.offsetWidth + (i && (Math.random() - .5) * innerWidth * .7) + 'px'; b.style.top = e.clientY - i * 34 + 'px'; const t = (x, s) => `rotate(${a}deg) translateX(${x}px) scaleX(${s})`; b.animate([{ transform: t(-d * .5, .05), opacity: 0 }, { transform: t(0, 1), opacity: 1, offset: .35 }, { transform: t(d, .2), opacity: 0 }], { duration: 1100 + i * 90, delay: i * 130, fill: 'both', easing: 'cubic-bezier(.3,0,.7,1)' }).onfinish = () => b.remove(); } });
}
const notes = $$('#us .world'), prints = $$('#us figure'); prints.forEach(f => f.firstElementChild.src = PHOTOS[f.dataset.p] ?? '');
const treats = $$('#sweets .world');
if ($('blow')) {
$('blow').onclick = () => { sweets.lit = !sweets.lit; $('blow').textContent = sweets.lit ? 'Blow out the candles' : 'Light them again'; $('days').hidden = !sweets.lit; $('wish').textContent = sweets.lit ? '' : 'Keep the wish a secret. I’ll spend the year trying to make it come true.'; };
// the day she said it is kept, so the page can count from it
const DAY = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); let saidAt = null; try { saidAt = +localStorage.getItem('noor-yes') || null; } catch {}
const answered = again => { const d = new Date(saidAt), n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(saidAt).setHours(0, 0, 0, 0)) / 864e5); ring.yes = true; $('yes').hidden = true; $('vow').hidden = false; $('ask').classList.add('wide'); $('ask').firstElementChild.textContent = again ? 'You said yes' : 'Then forever starts today'; $('when').textContent = again && n > 0 ? `On ${DAY(d)}. That’s ${n} ${n === 1 ? 'day' : 'days'} of forever so far.` : `${DAY(d)}. I’m never forgetting this date.`; $('reask').hidden = !again; };
if (saidAt) answered(true);
$('reask').onclick = () => { ring.yes = false; $('yes').hidden = false; $('vow').hidden = true; $('ask').classList.remove('wide'); $('ask').firstElementChild.textContent = 'Noor, will you be with me forever?'; };
$('keep').onclick = async () => { // the wreath and the ring as they look right now, with her name and the day
  const s = Math.min(W, H), k = canvas.width / W, at = ring.wreath.position, fov = cam.fov, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1080; c.height = 1350;
  cam.clearViewOffset(); cam.aspect = 1; cam.lookAt(at); cam.fov = 360 / Math.PI * Math.atan(1.72 * ring.wreath.scale.x / cam.position.distanceTo(at)); cam.updateProjectionMatrix(); ring.day.asp.value = 1; R.setViewport(0, 0, s, s); R.render(ring.scene, cam);
  x.fillStyle = '#2b1a35'; x.fillRect(0, 0, 1080, 1350); x.drawImage(canvas, 0, canvas.height - s * k, s * k, s * k, 0, 0, 1080, 1080); R.setViewport(0, 0, W, H); cam.fov = fov; cam.aspect = asp; const g = x.createLinearGradient(0, 930, 0, 1080); g.addColorStop(0, '#2b1a3500'); g.addColorStop(1, '#2b1a35'); x.fillStyle = g; x.fillRect(0, 930, 1080, 160);
  x.textAlign = 'center'; x.fillStyle = '#fff3ea'; x.font = '132px "Pinyon Script",cursive'; x.fillText('Sadika said yes', 540, 1150); x.fillStyle = '#ffd98c'; x.font = '42px Gloock,serif'; x.fillText(DAY(new Date(saidAt)), 540, 1230); x.fillText('Rahat & Sadika', 540, 1292);
  const blob = await new Promise(d => c.toBlob(d, 'image/jpeg', .93)), file = new File([blob], 'sadika-said-yes.jpg', { type: 'image/jpeg' });
  if (small && navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {}); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
$$('#yes button').forEach(b => b.onclick = () => {
  saidAt = Date.now(); try { localStorage.setItem('noor-yes', saidAt); } catch {} answered(false); $('ask').setAttribute('role', 'status'); navigator.vibrate?.([20, 90, 20, 90, 60]);
  for (let k = 0; k < 9; k++) setTimeout(() => burst(innerWidth * (.1 + Math.random() * .8), innerHeight * (.25 + Math.random() * .6), 12, 2.2), k * 260);
});
$('again').onclick = () => go($('rose').offsetTop);
$('env').onclick = () => { const on = $('fold').classList.toggle('on'); $('env').setAttribute('aria-expanded', on); };
}
if ($('hug')) {
const SOFT = ['There. I’ve got you.', 'Cry if you need to. I’m not going anywhere.', 'You are not too much. You never were.', 'Bad days end. I don’t.', 'One more. I have all night.']; let hugs = 0;
$('hug').onclick = () => { sad.hugAt = last; $('soft').textContent = SOFT[hugs++ % SOFT.length]; $('hug').textContent = 'One more hug'; };
$('feelings').innerHTML = FEEL.map(f => `<button>${f[0]}</button>`).join('');
[...$('feelings').children].forEach((b, i) => b.onclick = () => { open.add(i); $('felt').textContent = FEEL[i][3]; });
const holdB = $('hold'), hold = on => () => { stars.hold = on; }; holdB.onpointerdown = hold(true); for (const e of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) holdB.addEventListener(e, hold(false));
holdB.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stars.hold = true; } }; holdB.onkeyup = hold(false); holdB.oncontextmenu = e => e.preventDefault();
$('orbs').innerHTML = STARS.map((s, i) => `<button aria-pressed="false" aria-label="Reason ${i + 1}"${s[0] ? ' class="pic"' : ''}></button>`).join('');
// glows as small pictures, because painting them in CSS made the first scroll jerk
const softGlow = (el, name, stops) => { const c = document.createElement('canvas'); c.width = c.height = 140; const x = c.getContext('2d', { willReadFrequently: true }), g = x.createRadialGradient(70, 70, 0, 70, 70, 99); stops.forEach(q => g.addColorStop(...q)); x.fillStyle = g; x.fillRect(0, 0, 140, 140); $(el).style.setProperty(name, `url(${c.toDataURL()})`); };
softGlow('orbs', '--star', [[.09, '#fff'], [.14, '#ffd9ec'], [.32, '#ff8fc4aa'], [.55, '#a06bff44'], [.7, '#a06bff00']]); softGlow('hold', '--glow', [[0, '#ff7fa855'], [.68, '#ff7fa800']]);
[...$('orbs').children].forEach((b, i) => { if (STARS[i][0]) { const im = new Image(); im.src = PHOTOS[STARS[i][0]]; im.decode().then(() => { const c = document.createElement('canvas'), k = 200 / Math.min(im.width, im.height); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); b.style.backgroundImage = `url(${c.toDataURL('image/jpeg', .85)})`; }); } b.onclick = () => showStar(b.getAttribute('aria-pressed') === 'true' ? -1 : i); });
// "Not yet" slips away a few times, then gives in
const SLIP = ['Hmm, no', 'Too slow', 'Try the other one', 'Almost', 'Okay, yes']; let slips = 0;
const cheer = () => { stars.boom = last; $('better').textContent = 'There’s that smile'; $('smile').textContent = 'I’d move every star again to see it.'; $('mood').hidden = true; $('after').hidden = false; for (let k = 0; k < 7; k++) setTimeout(() => burst(innerWidth * (.1 + Math.random() * .8), innerHeight * (.3 + Math.random() * .5), 10, 2.2), k * 200); };
const slip = () => { if (slips >= SLIP.length) return cheer(); const b = $('moodno'); b.textContent = SLIP[slips++]; if (slips === SLIP.length) { b.style.transform = ''; return; } const o = b.offsetLeft, m = 16, x = m + Math.random() * (innerWidth - b.offsetWidth - m * 2), left = b.offsetParent.getBoundingClientRect().left; b.style.transform = `translate(${x - left - o}px,${innerHeight * (.12 + Math.random() * .4)}px)`; };
$('moodyes').onclick = cheer; $('moodno').onclick = slip; $('moodno').onpointerenter = e => { if (e.pointerType === 'mouse' && slips < SLIP.length) slip(); };
}
if ($('yr')) {
$('yr').textContent = YEAR; $('morning').prepend(newyear.pair); $('boom').onclick = () => newyear.finale();
const begin = window.beginShow = ago => { if (newyear.on) return; scrollTo({ top: 0, behavior: 'instant' }); document.documentElement.classList.add('show'); newyear.begin(ago); }; $('start').hidden = still; $('skip').onclick = () => newyear.skip();
let had = null;
let came = false; try { came = localStorage.getItem('noor-train') === '13'; } catch {} // she rode the train to its last stop
const tick = () => { const w = untilNewYear(new Date()); const s = (new Date(YEAR, 0, 1) - new Date()) / 1000; if (had && s > 0 && s <= 10 && !still && !document.activeElement?.closest('form')) begin(10 - s); had = w; // the real last ten seconds, if she is here for them
  $('wait').textContent = w ? `${came ? 'The train got here early, and so did we.' : 'I couldn’t wait.'} ${w} until ${YEAR}.` : `${YEAR} is here, and I get to spend it with you.`; }; tick(); setInterval(tick, 1000);
}

// a tap anywhere leaves a few petals
const petalSVG = '<svg viewBox="0 0 20 20" width="20" height="20"><path d="M10 18C-3 9 4 0 10 6 16 0 23 9 10 18z" fill="currentColor"/></svg>';
addEventListener('click', e => { if (!e.clientX) return; if (e.target.closest('#newyear')) e.target.closest('button') || newyear.tap(e.clientX, e.clientY); else burst(e.clientX, e.clientY, 9, 1); });
function burst(cx, cy, n, k) {
  if (still) return;
  for (let i = 0; i < n; i++) { const s = document.createElement('span'); s.innerHTML = petalSVG; s.style.cssText = `position:fixed;left:${cx - 10}px;top:${cy - 10}px;pointer-events:none;z-index:9;color:${['#ff3d6e', '#ff9dbd', '#fff0c2'][i % 3]}`; document.body.append(s);
    const a = Math.random() * TAU, r = (40 + Math.random() * 80) * k; s.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 40}px) rotate(${a * 60}deg) scale(1.1)`, opacity: 1, offset: .45 }, { transform: `translate(${Math.cos(a) * r * 1.3}px,${Math.sin(a) * r + 70}px) rotate(${a * 120}deg) scale(.7)`, opacity: 0 }], { duration: 1500 + Math.random() * 600, easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => s.remove(); }
}

let sy = scrollY, last = 0, here = secs[0].id;
function frame(ms) {
  loaded(); pace(R, ms);
  const now = ms / 1000, dt = Math.min(.05, now - last); last = now;
  sy = still || Math.abs(scrollY - sy) > innerHeight * 3 ? scrollY : mix(sy, scrollY, 1 - Math.exp(-dt * 9));
  const vh = innerHeight; let i = 0; while (i < secs.length - 1 && sy > secs[i].top + secs[i].h - vh * .5) i++;
  const s = secs[i]; here = s.id; if (dawn) { newyear.past = scrollY > s.top + s.h - vh * .55; if (scrollY > dawn) return; } // the letter covers the sky, so let the phone rest
  song?.play(here === 'letter' || here === 'forever' || !!window.party); const p = clamp((sy - s.top) / Math.max(1, s.h - vh)), next = secs[i + 1];
  // fade through the hand-over between two sections
  const inn = i ? clamp((sy - s.top + vh * .5) / (vh * .5)) : 1, out = next ? clamp((s.top + s.h - vh * .5 - sy) / (vh * .5)) : 1;
  canvas.style.opacity = ss(0, 1, Math.min(inn, out));
  setWorld({ sad: p < .55 ? 14 : 15, open: p < .46 ? 17 : 18, stars: 19, newyear: 16, rose: 0, bouquets: 1 + Math.min(4, Math.floor(p * 5)), tie: 20, portrait: 6, us: 7, sweets: p < 6 / 7 ? 8 : 9, garden: 10, letter: 11, forever: ring?.yes && p > .55 ? 13 : 12 }[s.id]);
  if (s.id === 'us') { const j = Math.min(2, Math.floor(p * 3)); notes.forEach((a, k) => a.classList.toggle('on', k === j)); prints.forEach((a, k) => a.classList.toggle('on', k <= j)); }
  if (s.id === 'sweets') { const j = Math.min(6, Math.floor(p * 7)); treats.forEach((a, k) => a.classList.toggle('on', k === j)); }
  for (const c of caps) { if (c.s !== s.id) continue; const o = c.el.style.opacity = (c.a < 0 && c.s === 'rose' ? ss(.55, .95, rose.form) : 1) * Math.min(ss(c.a, c.a + .05, p), 1 - ss(c.b - .05, c.b, p)); c.el.style.visibility = o > .01 ? 'visible' : 'hidden'; }
  s.sc.draw(p, now, dt); cam.updateProjectionMatrix(); R.render(s.sc.scene, cam);
}
R.debug.checkShaderErrors = false; // asking for errors makes the page wait for each one
// get every scene ready, with the parts that only show up later, while she is still at the top, so scrolling into one never stutters
const ready = []; (async () => { for (const sc of new Set(secs.map(s => s.sc))) { if (!sc.scene) continue; await new Promise(r => setTimeout(r, 120)); await R.compileAsync(sc.scene, cam).catch(() => {}); ready.push(sc); } })();
function warm() { // one 1-pixel picture of a scene, which sends its shapes and pictures to the graphics card
  if (!ready.length || document.documentElement.classList.contains('loading')) return; const { scene } = ready.shift(), was = [];
  scene.traverse(o => { if (o.isLight || o === scene) return; was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
  R.setViewport(0, 0, 1, 1); R.render(scene, cam); R.setViewport(0, 0, W, H); for (const [o, v, f] of was) { o.visible = v; o.frustumCulled = f; }
}
R.setAnimationLoop(ms => { warm(); frame(ms); });
})();
