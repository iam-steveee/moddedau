(() => {
'use strict';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (reduced.matches || !('IntersectionObserver' in window)) return;
const root = document.documentElement;
root.classList.add('slt-anim');

const DESC = '.section-subtitle, p.slt-hint:not(#ntg-name-note):not(#slt-gen-count), #ntg-gradient-search-info';
const states = new Map();
const clean = el => el.textContent.replace(/\s+/g, ' ').trim();

/* ---------- typewriter ---------- */
function paint(s) { s.el.setAttribute('data-slt-typed', s.shown); }
function cover(s) {
  if (s.el.classList.contains('slt-typing')) return;
  const cs = getComputedStyle(s.el);
  s.el.style.setProperty('--slt-ink', cs.color);
  paint(s);
  s.el.classList.add('slt-typing');
}
function finish(s) {
  clearTimeout(s.timer);
  s.timer = 0;
  s.shown = s.target;
  s.erasing = false;
  s.el.classList.remove('slt-typing');
  s.el.removeAttribute('data-slt-typed');
  s.el.style.removeProperty('--slt-ink');
}
function tick(s) {
  const len = s.erasing ? s.shown.length : s.target.length;
  const duration = s.erasing ? Math.min(450, 120 + len * 4) : Math.min(1200, 250 + len * 9);
  const step = Math.max(1, Math.ceil(len / (duration / 16)));
  if (s.erasing) {
    s.shown = s.shown.slice(0, -step);
    if (!s.shown) s.erasing = false;
  } else {
    s.shown = s.target.slice(0, s.shown.length + step);
    if (s.shown === s.target) return finish(s);
  }
  paint(s);
  s.timer = setTimeout(tick, 16, s);
}
/* One timer per element, so the newest text always wins. */
function run(s) {
  if (!s.target) return finish(s);
  cover(s);
  if (!s.timer) tick(s);
}
function changed(el) {
  const s = states.get(el);
  if (!s) return;
  const text = clean(el);
  const unhidden = s.wasHidden && !el.hidden;
  s.wasHidden = el.hidden;
  if (text === s.target && !unhidden) return;
  s.target = text;
  if (el.hidden || s.waiting) return;
  if (unhidden) s.shown = '';
  if (!el.getClientRects().length) return finish(s);
  s.erasing = !!s.shown && !s.target.startsWith(s.shown);
  run(s);
}
/* The overlay never edits text nodes, so these observers cannot loop. */
const textWatch = new MutationObserver(list => {
  new Set(list.map(m => {
    let n = m.target.nodeType === 1 ? m.target : m.target.parentElement;
    return n && n.closest(DESC);
  })).forEach(el => el && changed(el));
});
document.querySelectorAll(DESC).forEach(el => {
  const text = clean(el);
  states.set(el, { el, target: text, shown: text, timer: 0, erasing: false, waiting: false, wasHidden: el.hidden });
  textWatch.observe(el, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
});

/* ---------- category reveal ---------- */
const title = document.querySelector('#name-tag-generator > .section-title');
const subtitle = document.querySelector('#name-tag-generator > .section-subtitle');
const cats = [title, ...document.querySelectorAll('.slt-cat, .slt-friend-help, #bulk-panel')].filter(Boolean);
const descsOf = cat => [...states.values()].filter(s =>
  cat === title ? s.el === subtitle : cat.contains(s.el));

cats.forEach(cat => {
  cat.classList.add('slt-pre');
  descsOf(cat).forEach(s => {
    s.waiting = true;
    s.shown = '';
    if (s.target) cover(s);
  });
});

let count = 0;
function reveal(cat) {
  if (!cat.classList.contains('slt-pre')) return;
  catWatch.unobserve(cat);
  const from = count++ % 2 ? -40 : 40;
  const done = () => {
    descsOf(cat).forEach(s => {
      s.waiting = false;
      if (!s.el.hidden) run(s);
    });
  };
  cat.classList.remove('slt-pre');
  const a = cat.animate(
    [{ opacity: 0, transform: `translateX(${from}px)` }, { opacity: 1, transform: 'none' }],
    { duration: 750, easing: 'cubic-bezier(.22,.7,.2,1)' });
  let ended = false;
  const end = () => { if (!ended) { ended = true; done(); } };
  a.onfinish = end;
  a.oncancel = end;
  setTimeout(end, 900);
}
const catWatch = new IntersectionObserver(entries => {
  entries.filter(e => e.isIntersecting).forEach(e => reveal(e.target));
}, { rootMargin: '0px 0px -10% 0px' });
cats.forEach(c => catWatch.observe(c));
/* keyboard focus or the guided tour must never land on an invisible block */
document.addEventListener('focusin', e => {
  const cat = e.target.closest('.slt-pre');
  if (cat) reveal(cat);
});

/* bottom of page: reveal anything still pending that is on the page */
const footer = document.querySelector('footer');
if (footer) new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) cats.forEach(c => c.getClientRects().length && reveal(c));
}).observe(footer);

/* ---------- images ---------- */
const imgWatch = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const img = e.target;
    imgWatch.unobserve(img);
    const show = () => img.classList.add('slt-img-in');
    if (img.complete) return show();
    img.addEventListener('load', show, { once: true });
    img.addEventListener('error', show, { once: true });
  });
}, { rootMargin: '0px 0px -5% 0px' });
document.querySelectorAll('img').forEach(img => {
  img.classList.add('slt-img');
  imgWatch.observe(img);
});

reduced.addEventListener?.('change', () => {
  if (!reduced.matches) return;
  catWatch.disconnect(); imgWatch.disconnect(); textWatch.disconnect();
  cats.forEach(c => c.classList.remove('slt-pre'));
  states.forEach(finish);
  document.querySelectorAll('img.slt-img').forEach(i => i.classList.remove('slt-img'));
  root.classList.remove('slt-anim');
});
})();
