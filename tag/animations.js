(() => {
'use strict';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (reduced.matches || !('IntersectionObserver' in window)) return;
const root = document.documentElement;
root.classList.add('slt-anim');

const DESC = '.section-subtitle, p.slt-hint:not(#ntg-name-note):not(#slt-gen-count):not(.slt-friend-help p), #ntg-gradient-search-info';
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

/* ---------- static help text: typed once, when first seen ---------- */
const blocks = [...document.querySelectorAll('.slt-friend-help > p, .slt-friend-help > ol > li')].map(el => {
  const parts = [], walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) if (n.nodeValue.trim()) parts.push(n);
  /* every character stays in the layout (just transparent), so wrapping never shifts */
  return { el, done: false, timer: 0, parts: parts.map(node => {
    const shown = document.createElement('span'), rest = document.createElement('span');
    rest.className = 'slt-t-rest';
    rest.textContent = node.nodeValue;
    node.replaceWith(shown, rest);
    return { node, shown, rest, text: node.nodeValue };
  }) };
});
const blockOf = new Map(blocks.map(b => [b.el, b]));
const pending = [];
let active = null;
function endBlock(b) {
  if (b.done) return;
  clearTimeout(b.timer);
  b.done = true;
  b.parts.forEach(p => { p.shown.replaceWith(p.node); p.rest.remove(); });
  if (active === b) { active = null; advance(); }
}
function advance() {
  if (active) return;
  let b;
  do b = pending.shift(); while (b && b.done);
  if (!b) return;
  active = b;
  const total = b.parts.reduce((n, p) => n + p.text.length, 0);
  const step = Math.max(1, Math.ceil(total / (Math.min(2200, 300 + total * 5) / 16)));
  let typed = 0;
  b.timer = setTimeout(function tick() {
    typed = Math.min(total, typed + step);
    let left = typed;
    b.parts.forEach(p => {
      const k = Math.max(0, Math.min(p.text.length, left));
      left -= k;
      p.shown.textContent = p.text.slice(0, k);
      p.rest.textContent = p.text.slice(k);
    });
    if (typed >= total) endBlock(b); else b.timer = setTimeout(tick, 16);
  }, 120);
}
const blockWatch = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    blockWatch.unobserve(e.target);
    const b = blockOf.get(e.target);
    if (b.done) return;
    if (active && active.el.getBoundingClientRect().bottom < 0) endBlock(active);
    pending.push(b);
  });
  pending.sort((a, b) => (a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1));
  advance();
}, { rootMargin: '0px 0px -10% 0px' });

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
    blocks.filter(b => cat.contains(b.el)).forEach(b => blockWatch.observe(b.el));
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
  if (entries[0].isIntersecting) {
    cats.forEach(c => c.getClientRects().length && reveal(c));
    blocks.forEach(endBlock);
  }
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
  blocks.forEach(endBlock);
  document.querySelectorAll('img.slt-img').forEach(i => i.classList.remove('slt-img'));
  root.classList.remove('slt-anim');
});
})();
