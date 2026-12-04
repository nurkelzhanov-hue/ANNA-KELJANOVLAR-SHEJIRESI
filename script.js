/* =====================================================================
   JAZIW TÚRI: Latın ↔ Kirill (qaraqalpaq tili)
   Sayttaǵı hámme tekst latınsha jazılǵan. Kirill tańlanǵanda tekst,
   placeholder hám basqa jazıwlar avtomat kirillge awdarıladı. Paydalanıwshı
   kirgizgen maǵlıwmat (input ishi) ózgermeydi. Tańlaw usı qurılmada saqlanadı.
   ===================================================================== */
window.SCRIPT = (() => {
  'use strict';
  const KEY = 'shejire.script';
  let mode = 'lat';
  try { mode = localStorage.getItem(KEY) === 'cyr' ? 'cyr' : 'lat'; } catch (_) {}

  /* ---- Latın → Kirill ---- */
  const L2C = { a: 'а', 'á': 'ә', b: 'б', c: 'ц', d: 'д', e: 'е', f: 'ф', g: 'г', 'ǵ': 'ғ', h: 'ҳ', x: 'х', 'ı': 'ы', 'í': 'ы', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', 'ń': 'ң',
    o: 'о', 'ó': 'ө', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', 'ú': 'ү', v: 'в', w: 'ў', y: 'й', z: 'з' };
  const DI = { sh: 'ш', ch: 'ч', ya: 'я', yu: 'ю', yo: 'ё' };
  const isUp = c => c !== c.toLowerCase() && c === c.toUpperCase();
  function toCyr(str) {
    str = str.normalize('NFC'); let out = '';
    for (let i = 0; i < str.length; i++) {
      const c = str[i], lc = c.toLowerCase();
      const pair = (lc + (str[i + 1] || '').toLowerCase());
      if (DI[pair]) { const r = DI[pair]; out += isUp(c) ? r.toUpperCase() : r; i++; continue; }
      const r = L2C[lc];
      if (r) out += isUp(c) ? r.toUpperCase() : r;
      else out += c;
    }
    return out;
  }
  /* ---- Kirill → Latın (kirillde kirgizilgen atlardı latında kórsetiw ushın) ---- */
  const C2L = { 'а': 'a', 'ә': 'á', 'б': 'b', 'в': 'v', 'г': 'g', 'ғ': 'ǵ', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'қ': 'q', 'л': 'l', 'м': 'm', 'н': 'n', 'ң': 'ń',
    'о': 'o', 'ө': 'ó', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ү': 'ú', 'ф': 'f', 'х': 'x', 'ҳ': 'h', 'ц': 'c', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ы': 'ı', 'і': 'i', 'э': 'e', 'ю': 'yu', 'я': 'ya', 'ў': 'w', 'ъ': '', 'ь': '' };
  function toLat(str) {
    let out = '';
    for (const c of str) {
      const lc = c.toLowerCase(), r = C2L[lc];
      if (r === undefined) { out += c; continue; }
      out += isUp(c) ? r.charAt(0).toUpperCase() + r.slice(1) : r;
    }
    return out;
  }
  const HAS_LAT = /[A-Za-zÁáǴǵŃńÓóÚúıÍí]/, HAS_CYR = /[\u0400-\u04FF]/;
  const SKIP_TOKEN = /@|:\/\/|^www\.|\.(com|uz|io|org|net)\b/i;
  function convert(text, to) {
    if (to === 'cyr' ? !HAS_LAT.test(text) : !HAS_CYR.test(text)) return text;
    return text.split(/(\s+)/).map(tok => SKIP_TOKEN.test(tok) ? tok : (to === 'cyr' ? toCyr(tok) : toLat(tok))).join('');
  }

  /* ---- DOM: tekst hám atributlardı awdarıw (originalı saqlanadı) ---- */
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'NOSCRIPT', 'CODE', 'PRE']);
  const store = new WeakMap(), astore = new WeakMap();
  const skipEl = el => !el || SKIP_TAGS.has(el.tagName) || (el.closest && el.closest('[data-notr]'));

  function doText(n) {
    if (mode === 'lat' && !store.has(n)) return;   // latın rejimde ózgertiletuǵın nárse joq
    if (skipEl(n.parentElement)) return;
    const cur = n.data; let rec = store.get(n);
    if (!rec || rec.out !== cur) rec = { src: cur, out: cur };           // tekst syrtqı kodtan ózgergen
    const out = mode === 'cyr' ? convert(rec.src, 'cyr') : convert(rec.src, 'lat');
    rec.out = out; store.set(n, rec);
    if (n.data !== out) n.data = out;
  }
  function doAttrs(el) {
    if (mode === 'lat' && !astore.has(el)) return;
    if (skipEl(el)) return;
    let rec = astore.get(el); if (!rec) astore.set(el, rec = {});
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const cur = el.getAttribute(a), r = rec[a];
      const base = (!r || r.out !== cur) ? cur : r.src;
      const out = convert(base, mode === 'cyr' ? 'cyr' : 'lat');
      rec[a] = { src: base, out };
      if (cur !== out) el.setAttribute(a, out);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1) return;
    if (skipEl(root)) return;
    doAttrs(root);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode())) { if (n.nodeType === 3) doText(n); else if (!skipEl(n)) doAttrs(n); }
  }
  function applyAll() { walk(document.documentElement); document.documentElement.lang = mode === 'cyr' ? 'kaa-Cyrl' : 'kaa-Latn'; }

  const obs = new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === 'childList') m.addedNodes.forEach(n => walk(n));
      else if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
    }
  });
  function start() {
    obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    applyAll();
  }
  function set(m) {
    mode = m === 'cyr' ? 'cyr' : 'lat';
    try { localStorage.setItem(KEY, mode); } catch (_) {}
    applyAll(); document.dispatchEvent(new CustomEvent('script-changed', { detail: mode }));
  }
  const get = () => mode;
  /* JS-tan shıǵatuǵın tekst (toast h.t.b.) DOM arqalı avtomat awdarıladı; qolda kerek bolsa: */
  const t = s => convert(s, mode);

  /* ---- Almastırıw túymesi (bas menyuda) ---- */
  function switcher(extraClass = '') {
    const b = document.createElement('div'); b.className = 'scr-sw ' + extraClass; b.setAttribute('data-notr', ''); b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Jazıw túri');
    const mk = (m, label, title) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = label; x.title = title; x.dataset.m = m; x.addEventListener('click', () => set(m)); return x; };
    b.append(mk('lat', 'Lat', 'Latın jazıwı'), mk('cyr', 'Кир', 'Кирилл жазыўы'));
    const sync = () => b.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.m === mode));
    sync(); document.addEventListener('script-changed', sync);
    return b;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  return { get, set, t, switcher, toCyr, toLat, convert };
})();
