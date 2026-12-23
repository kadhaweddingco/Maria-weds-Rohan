(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cover = $('#cover'), film = $('#film'), music = $('#music'), sound = $('#sound');
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/* opening */
history.scrollRestoration = 'manual';
scrollTo(0, 0);
document.body.classList.add('shut');
$('.page').inert = true;
const setSound = on => {
  if (on) { music.volume = .7; music.play().then(() => mark(true)).catch(() => mark(false)); }
  else { music.pause(); mark(false); }
};
const mark = on => { sound.setAttribute('aria-pressed', on); sound.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on'); };
sound.onclick = () => setSound(music.paused);
let resume = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { resume = !music.paused; music.pause(); } else if (resume) setSound(true);
});
const names = $$('.hero .mask b');
if (!calm) { gsap.set(names, { yPercent: 170 }); gsap.set('.hero-d,.cue', { autoAlpha: 0 }); gsap.set('.hero-p', { scale: 1.14 }); }
cover.onclick = () => {
  cover.onclick = null;
  document.body.classList.remove('shut');
  $('.page').inert = false;
  film.preload = 'auto';
  setSound(true);
  if (calm) { cover.remove(); return; }
  gsap.timeline({ onComplete: () => { cover.remove(); ScrollTrigger.refresh(); } })
    .set(cover, { pointerEvents: 'none' })
    .to('.seal', { scale: 1.12, duration: .25, ease: 'power2.out' })
    .to('.cover-line,.cover-tap', { autoAlpha: 0, duration: .25 }, 0)
    .to('.seal', { scale: 0, rotation: 50, duration: .5, ease: 'back.in(1.6)' })
    .add(() => petals(28), '-=.1')
    .to('.drape-l', { xPercent: -101, scaleX: .45, skewY: 3, duration: 1.7, ease: 'power3.inOut' }, '-=.25')
    .to('.drape-r', { xPercent: 101, scaleX: .45, skewY: -3, duration: 1.7, ease: 'power3.inOut' }, '<')
    .to('.hero-p', { scale: 1, duration: 2.6, ease: 'power2.out' }, '<.3')
    .to(names, { yPercent: 0, duration: 1.2, stagger: .14, ease: 'power4.out' }, '<.7')
    .to('.hero-d,.cue', { autoAlpha: 1, duration: .8 }, '-=.6');
};
// the film begins with his outstretched hand, so start it from the top when it arrives
ScrollTrigger.create({ trigger: '.film', start: 'top 70%', end: 'bottom top', onToggle: s => { if (!s.isActive) return film.pause(); if (s.direction > 0) film.currentTime = 0; film.play().catch(() => {}); } });

/* sound button steps aside while reading down, returns on the way up */
ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => sound.classList.toggle('away', s.direction > 0 && s.scroll() > innerHeight * .6 && s.progress < .995) });

/* jasmine */
const cv = $('#petals'), cx = cv.getContext('2d');
let drops = [], raf = 0;
const flower = document.createElement('canvas'); flower.width = flower.height = 64;
{ const c = flower.getContext('2d'); c.translate(32, 32);
  for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * Math.PI / 3); c.beginPath(); c.ellipse(0, -16, 7.5, 14, 0, 0, 7); c.fillStyle = '#fff'; c.strokeStyle = '#cdbfe0'; c.lineWidth = 1.5; c.fill(); c.stroke(); c.restore(); }
  c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fillStyle = '#f3c63f'; c.fill(); }
function petals(n) {
  if (calm) return;
  const d = Math.min(devicePixelRatio, 2); cv.width = innerWidth * d; cv.height = innerHeight * d;
  for (let i = 0; i < n; i++) drops.push({ x: Math.random() * cv.width, y: -Math.random() * cv.height * .7 - 40, v: (2.4 + Math.random() * 2.4) * d, s: (12 + Math.random() * 16) * d, a: Math.random() * 6, r: (Math.random() - .5) * .04, w: Math.random() * 6 });
  if (!raf) raf = requestAnimationFrame(fall);
}
let last = 0;
function fall(t) {
  const k = Math.min((t - last) / 16.7 || 1, 3); last = t;
  cx.clearRect(0, 0, cv.width, cv.height);
  drops = drops.filter(p => p.y < cv.height + 60);
  for (const p of drops) { p.y += p.v * k; p.w += .02 * k; p.a += p.r * k; p.x += Math.sin(p.w) * .8 * k;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.scale(1, .55 + .45 * Math.abs(Math.cos(p.w))); cx.drawImage(flower, -p.s / 2, -p.s / 2, p.s, p.s); cx.restore(); }
  raf = drops.length ? requestAnimationFrame(fall) : 0;
}

/* thread that sews the occasions together, then ties into two rings */
const ev = $('#events'), [ghost, line] = $$('#thread path'), tip = $('.t-tip');
let len = 0;
function sew() {
  const b = ev.getBoundingClientRect(), W = b.width, at = e => { const r = e.getBoundingClientRect(); return [r.top - b.top, r.bottom - b.top]; };
  const L = 34, R = W - 34, title = at($('.ev-title')), rg = at($('#rings'));
  let x = W / 2, y = title[1] - 72, d = `M${x} ${y}`;
  const go = (nx, ny) => { const m = (y + ny) / 2; d += ` C${x} ${m} ${nx} ${m} ${nx} ${ny}`; x = nx; y = ny; };
  $$('.ev').forEach(e => { const [t, bt] = at(e), sx = e.dataset.side === 'r' ? R : L; go(sx, t + 20); d += ` V${bt}`; y = bt; });
  const r = 34, cy = rg[0] + 96, c1 = W / 2 - 21, c2 = W / 2 + 21;
  go(c1 - r, cy);
  const q = Math.sqrt(r * r - 21 * 21); // where the rings cross
  d += ` a${r} ${r} 0 1 1 ${2 * r} 0 a${r} ${r} 0 1 1 ${-2 * r} 0 A${r} ${r} 0 0 0 ${W / 2} ${cy + q} A${r} ${r} 0 1 0 ${c2 + 21} ${cy - q} A${r} ${r} 0 1 0 ${W / 2} ${cy + q}`;
  ghost.setAttribute('d', d); line.setAttribute('d', d);
  len = line.getTotalLength();
  if (!calm) line.style.strokeDasharray = len;
  // lookup: page depth -> thread length, so the needle stays level with the reader
  map = []; let top = 0;
  for (let i = 0; i <= 240; i++) { const p = line.getPointAtLength(len * i / 240); top = Math.max(top, p.y); map.push(top); }
}
let map = [];
const pos = { l: 0 };
const draw = () => { line.style.strokeDashoffset = len - pos.l; const p = line.getPointAtLength(pos.l); tip.setAttribute('cx', p.x); tip.setAttribute('cy', p.y); };
sew();
if (calm) tip.remove();
else {
  const to = gsap.quickTo(pos, 'l', { duration: .7, ease: 'power2.out', onUpdate: draw });
  const upd = () => {
    const y = innerHeight * .62 - ev.getBoundingClientRect().top;
    const ringY = map[240] - 68;
    if (y >= ringY) return to(len);
    let i = map.findIndex(v => v > y); to(i < 1 ? 0 : len * i / 240);
  };
  ScrollTrigger.create({ trigger: ev, start: 'top bottom', end: 'bottom top', onUpdate: upd });
  ScrollTrigger.addEventListener('refresh', () => { sew(); upd(); draw(); });
  draw();
}

/* scroll scenes */
if (!calm) {
  const v = $('#verse'); v.setAttribute('aria-label', v.textContent);
  v.innerHTML = v.textContent.split(' ').map(w => `<span aria-hidden="true">${w}</span>`).join(' ');
  gsap.from('.cross path', { strokeDasharray: 90, strokeDashoffset: 90, duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: '.verse', start: 'top 65%' } });
  gsap.from('#verse span', { opacity: .14, stagger: .1, duration: .3, ease: 'none', scrollTrigger: { trigger: v, start: 'top 82%', end: 'bottom 55%', scrub: .5 } });
  gsap.to('.hero-t', { yPercent: -35, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.over', start: 'top bottom', end: 'top 35%', scrub: true } });

  gsap.fromTo('.film', { clipPath: 'inset(8% 12% 0% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.film', start: 'top 90%', end: 'top 10%', scrub: .4 } });

  $$('.wide').forEach(f => {
    gsap.fromTo(f, { clipPath: 'inset(14% 16% 14% 16%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 95%', end: 'top 25%', scrub: .4 } });
    gsap.fromTo($('img', f), { yPercent: 0 }, { yPercent: -15, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  ScrollTrigger.batch('.up', { start: 'top 88%', once: true, onEnter: b => gsap.to(b, { y: 0, autoAlpha: 1, duration: .9, stagger: .1, ease: 'power3.out' }) });
  gsap.set('.up', { y: 28, autoAlpha: 0 });
  gsap.fromTo('.with', { '--s': 0 }, { '--s': 1, ease: 'none', scrollTrigger: { trigger: '.with', start: 'top 90%', end: 'top 55%', scrub: .4 } });
  $$('.num').forEach(n => gsap.from($('b', n), { yPercent: 120, rotation: 8, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: n, start: 'top 82%' } }));
  $$('.btn').forEach(b => ScrollTrigger.create({ trigger: b, start: 'top 72%', once: true, onEnter: () => b.classList.add('lit') }));

  const tl = gsap.timeline({ scrollTrigger: { trigger: '.stack', start: 'top 45%', end: 'bottom bottom', scrub: .5 } });
  $$('.print').forEach((p, i, all) => {
    tl.from(p, { y: () => innerHeight, rotation: i % 2 ? 26 : -26, duration: 1, ease: 'power2.out' }, i);
    if (i) tl.to(all.slice(0, i), { scale: k => 1 - (i - k) * .035, y: k => -(i - k) * 12, duration: 1, ease: 'none' }, i);
  });
  tl.to({}, { duration: .5 });

  ScrollTrigger.create({ trigger: '.rings', start: 'top 45%', once: true, onEnter: () => petals(12) });
  ScrollTrigger.create({ trigger: '.end-n', start: 'top 75%', once: true, onEnter: () => petals(16) });
}

/* swipe strip */
const strip = $('#strip'), shots = $$('img', strip);
const slide = () => {
  const mid = strip.scrollLeft + strip.clientWidth / 2, max = strip.scrollWidth - strip.clientWidth;
  $('#bar').style.transform = `scaleX(${.12 + .88 * (max ? strip.scrollLeft / max : 0)})`;
  if (!calm) shots.map(s => Math.min(Math.abs(s.offsetLeft - strip.offsetLeft + s.offsetWidth / 2 - mid) / strip.clientWidth, 1)).forEach((k, i) => shots[i].style.setProperty('--z', 1 - k * .14));
};
strip.addEventListener('scroll', () => requestAnimationFrame(slide), { passive: true }); slide();

/* countdown to 10:00 am India time */
const when = Date.parse('2027-02-01T10:00:00+05:30'), cells = $$('#count b');
const count = () => {
  const s = Math.floor((when - Date.now()) / 1000);
  if (s <= 0) { $('#count').hidden = true; $('#count').style.display = 'none'; $('#countL').textContent = Date.now() < when + 864e5 / 2 ? 'Today is the day' : 'Thank you for celebrating with us'; return clearInterval(tm); }
  [s / 86400, s / 3600 % 24, s / 60 % 60, s % 60].forEach((n, i) => {
    const t = String(Math.floor(n)).padStart(i ? 2 : 1, '0'), c = cells[i];
    if (c.textContent !== t) { c.textContent = t; c.classList.remove('tick'); void c.offsetWidth; c.classList.add('tick'); }
  });
};
const tm = setInterval(count, 1000); count();

/* iPhone calendar files, sharing */
if (/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent)) $$('[data-ics]').forEach(a => a.href = `calendar/${a.dataset.ics}.ics`);
$('#share').onclick = async () => {
  const url = location.href.split('#')[0], text = 'Maria & Rohan are getting married on 1 February 2027. You are invited.';
  if (navigator.share) { try { await navigator.share({ title: 'Maria & Rohan', text, url }); } catch {} }
  else open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
};
addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
