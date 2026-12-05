/* =====================================================================
   UI KOMPONENTLERI — h(), ikonkalar, avatar, modal, forma maydanları
   ===================================================================== */
window.UI = (() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (k === 'value') e.value = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      e.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return e;
  }
  const frag = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  /* ---------- Ikonkalar ---------- */
  const P = {
    home: '<path d="M3 11 12 3l9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    tree: '<rect x="9" y="2.5" width="6" height="5" rx="1.2"/><rect x="2.5" y="16.5" width="6" height="5" rx="1.2"/><rect x="15.5" y="16.5" width="6" height="5" rx="1.2"/><path d="M12 7.5v4.5M5.5 16.5V12h13v4.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2 .8 3.5 2.8 3.5 5.7"/>',
    photo: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    build: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="M12 8 16 12 12 16 8 12Z"/>',
    book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5V4.5M8 7h8M8 11h6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    gear: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    crown: '<path d=\"M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z\"/><path d=\"M5 21h14\"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    upload: '<path d="M12 16V4m0 0-4 4m4-4 4 4M4 20h16"/>',
    download: '<path d="M12 4v12m0 0-4-4m4 4 4-4M4 20h16"/>',
    zin: '<circle cx="11" cy="11" r="7"/><path d="M11 8v6M8 11h6M20 20l-3.5-3.5"/>',
    zout: '<circle cx="11" cy="11" r="7"/><path d="M8 11h6M20 20l-3.5-3.5"/>',
    fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    full: '<path d=\"M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7\"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/>',
    menu: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    pin: '<path d="M12 21s-7-6-7-12a7 7 0 1 1 14 0c0 6-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M3 13h18M12 9v12M12 9S10.5 4 8 4a2.5 2.5 0 0 0 0 5h4Zm0 0s1.5-5 4-5a2.5 2.5 0 0 1 0 5h-4Z"/>',
    candle: '<path d="M10 10h4v11h-4z"/><path d="M12 3c1.5 2 1.5 3.5 0 5-1.5-1.5-1.5-3 0-5z"/>',
    doc: '<path d="M6 2h8l5 5v15H6z"/><path d="M14 2v5h5M9 13h7M9 17h5"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    archive: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v11h14V9M10 13h4"/>',
    chevR: '<path d="m9 6 6 6-6 6"/>',
    chevL: '<path d="m15 6-6 6 6 6"/>',
    chevD: '<path d="m6 9 6 6 6-6"/>',
    swap: '<path d="M7 4v16m0 0-3-3m3 3 3-3M17 20V4m0 0-3 3m3-3 3 3"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    tg: '<path d="m21 4-3 16-6-5-3 3v-5l9-8-11 6-4-2z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10z"/>',
    filter: '<path d="M4 5h16l-6 7v6l-4 2v-8z"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  };
  const ic = (name, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
  const icon = (name, cls) => frag(ic(name, cls));

  /* ---------- Telegram ---------- */
  const tg = window.Telegram && window.Telegram.WebApp;
  // Telegram ishinde ekenimizdi anıq tekseremiz: kóshirilgen siltemede (tgWebAppData) basqa adamnıń maǵlıwmatı bolıwı múmkin
  const nativeTG = !!(window.TelegramWebviewProxy || window.parent !== window);
  const inTG = !!(tg && tg.platform && tg.platform !== 'unknown' && nativeTG);
  const tgv = v => { try { return inTG && tg.isVersionAtLeast(v); } catch (_) { return false; } };
  const hap = (t = 'light') => { try { if (!tgv('6.1')) return; if (t === 'sel') tg.HapticFeedback.selectionChanged(); else if (t === 'ok' || t === 'err') tg.HapticFeedback.notificationOccurred(t === 'ok' ? 'success' : 'error'); else tg.HapticFeedback.impactOccurred(t); } catch (_) {} };

  /* ---------- Avatar ---------- */
  // Kishi súwretler (thumbnail): úlken súwretti hár ret qayta shıǵarmaw ushın bir ret kishireytip eslep qalamız
  const thumbCache = new Map(), thumbQ = []; let thumbBusy = false;
  function pumpThumbs() {
    if (thumbBusy || !thumbQ.length) return; thumbBusy = true;
    const { src, px, res } = thumbQ.shift();
    const done = v => { res(v); thumbBusy = false; (window.requestIdleCallback || (f => setTimeout(f, 25)))(pumpThumbs); };
    const img = new Image(); img.decoding = 'async';
    img.onload = () => {
      try {
        const m = Math.min(img.width, img.height), c = document.createElement('canvas'); c.width = c.height = px;
        c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, px, px);
        done(c.toDataURL('image/jpeg', .8));
      } catch (_) { done(src); }
    };
    img.onerror = () => done(src); img.src = src;
  }
  function thumbFor(ref, src, px) {
    if (!src || src.length < 14000 || !String(ref).startsWith('im_')) return Promise.resolve(src);
    const key = ref + ':' + px;
    if (!thumbCache.has(key)) thumbCache.set(key, new Promise(res => { thumbQ.push({ src, px, res }); pumpThumbs(); }));
    return thumbCache.get(key);
  }
  function avatar(p, size = 48, kind) {
    const k = kind || (p && p.sex === 'f' ? 'f' : 'm');
    const el = h('div', { class: `av k-${k}` });
    el.style.setProperty('--s', size + 'px');
    const init = () => (((p && p.first) || '?')[0] + ((p && p.last) || ' ')[0]).trim().toUpperCase();
    const bucket = size <= 64 ? 128 : size <= 110 ? 224 : 0;
    const put = s => {
      let img = el.querySelector('img');
      if (!img) { el.textContent = ''; img = h('img', { alt: '', decoding: 'async' }); img.onerror = () => { img.remove(); el.textContent = init(); }; el.append(img); }
      img.src = s;
    };
    el._draw = () => {
      const src = p && Store.imgSrc(p.photo);
      if (!src) { if (!el.firstChild) el.textContent = init(); if (p && p.photo && String(p.photo).startsWith('im_')) el.dataset.ref = p.photo; return; }   // súwret ele serverden kelmegen: keyin avtomat qoyıladı
      el.removeAttribute('data-ref');
      if (bucket) { if (!el.firstChild) el.textContent = init(); thumbFor(p.photo, src, bucket).then(put); } else put(src);
    };
    el._draw();
    return el;
  }
  // Súwretler serverden bólek-bólek keledi: kelgenshe baslı ekran kútpeydi
  document.addEventListener('store-images', () => {
    document.querySelectorAll('.av[data-ref]').forEach(e => e._draw && e._draw());
    document.querySelectorAll('img[data-ref]').forEach(i => { const s = Store.imgSrc(i.dataset.ref); if (s) { i.src = s; i.removeAttribute('data-ref'); } });
  });

  /* ---------- Toast ---------- */
  function toast(msg, type) {
    $$('.toast').forEach(t => t.remove());
    const t = h('div', { class: 'toast' + (type === 'err' ? ' err' : ''), role: 'status' }, msg);
    document.body.append(t); setTimeout(() => t.remove(), 2800);
    hap(type === 'err' ? 'err' : 'ok');
  }

  /* ---------- Modal ---------- */
  const stack = [];
  function modal({ title, body, actions = [], size, onClose, orn = 'dark' }) {
    const close = () => { back.remove(); const i = stack.indexOf(close); if (i >= 0) stack.splice(i, 1); onClose && onClose(); document.dispatchEvent(new Event('modal-change')); };
    const bodyEl = h('div', { class: 'modal-b' }, body);
    const foot = actions.length ? h('div', { class: 'modal-f' }, actions.map(a => a.nodeType ? a : h('button', { class: 'btn ' + (a.kind || 'sec'), type: 'button', onclick: () => a.onClick(close) }, a.label))) : null;
    const m = h('div', { class: 'modal' + (size ? ' ' + size : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title || '' },
      h('div', { class: 'orn-h ' + orn }),
      h('div', { class: 'modal-h' }, h('h3', null, title || ''), h('button', { class: 'ibtn', 'aria-label': 'Jabıw', html: ic('x'), onclick: close })),
      bodyEl, foot);
    const back = h('div', { class: 'mback', onclick: e => { if (e.target === back) close(); } }, m);
    document.body.append(back);
    stack.push(close);
    document.dispatchEvent(new Event('modal-change'));
    setTimeout(() => { const f = m.querySelector('input:not([type=hidden]):not([type=file]),textarea,select'); if (f && window.innerWidth > 860) f.focus(); }, 60);
    return { close, el: m, body: bodyEl };
  }
  const closeTop = () => { const c = stack[stack.length - 1]; if (c) { c(); return true; } return false; };
  const hasModal = () => stack.length > 0;
  addEventListener('keydown', e => { if (e.key === 'Escape') closeTop(); });

  function confirm(text, { ok = 'Awa', danger = true } = {}) {
    return new Promise(res => {
      if (tgv('6.2')) { try { tg.showConfirm(text, v => res(!!v)); return; } catch (_) {} }
      modal({ title: 'Tastıyıqlaw', body: h('p', { class: 'prose', style: { margin: 0 } }, text), actions: [
        { label: 'Biykarlaw', kind: 'ghost', onClick: c => { c(); res(false); } },
        { label: ok, kind: danger ? 'red' : 'pri', onClick: c => { c(); res(true); } }] });
    });
  }

  /* ---------- Forma maydanları ---------- */
  function field(label, control, { req, hint, id } = {}) {
    const fid = id || ('f' + Math.random().toString(36).slice(2, 8));
    if (control.tagName && /INPUT|SELECT|TEXTAREA/.test(control.tagName)) control.id = fid;
    const err = h('div', { class: 'err', hidden: true });
    const el = h('div', { class: 'field' }, h('label', { for: fid }, label, req ? h('span', { class: 'req' }, ' *') : null), control, hint ? h('div', { class: 'hint' }, hint) : null, err);
    el.setError = msg => { err.hidden = !msg; err.textContent = msg || ''; control.classList && control.classList.toggle('bad', !!msg); };
    return el;
  }
  const input = (props = {}) => h('input', Object.assign({ class: 'inp', type: 'text', autocomplete: 'off' }, props));
  const textarea = (props = {}) => h('textarea', Object.assign({ class: 'inp' }, props));
  function select(opts, value, props = {}) {
    const s = h('select', Object.assign({ class: 'inp' }, props), opts.map(([v, l]) => h('option', { value: v }, l)));
    s.value = value ?? opts[0][0];
    return s;
  }
  function seg(opts, value, onPick) {
    const box = h('div', { class: 'seg', role: 'group' });
    opts.forEach(([v, l]) => box.append(h('button', { type: 'button', 'aria-pressed': String(v === value), onclick: e => {
      $$('button', box).forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); hap('sel'); onPick(v);
    } }, l)));
    return box;
  }
  const toggle = (checked, onChange) => h('label', { class: 'tog' }, h('input', { type: 'checkbox', checked: checked || null, onchange: e => { hap('sel'); onChange(e.target.checked); } }), h('i'));

  /* Sáne maydanı: jıl (shárt emes) + tolıq sáne */
  function dateField(value) {
    const x = ENG.pd(value) || {};
    const yearIn = input({ type: 'number', inputmode: 'numeric', placeholder: 'Jılı, mısalı 1951', min: 1000, max: 2100, value: x.y || '' });
    const fullIn = input({ type: 'date', value: ENG.toDateInput(value) });
    fullIn.addEventListener('change', () => { if (fullIn.value) yearIn.value = fullIn.value.slice(0, 4); });
    const wrap = h('div', { class: 'frow keep' }, yearIn, fullIn);
    wrap.getValue = () => {
      if (fullIn.value) return fullIn.value;
      const y = yearIn.value.trim();
      if (y && /^\d{4}$/.test(y)) return y;
      if (!y && x.m && !x.y) return value; // tek ay-kún bolsa saqlanadı
      return '';
    };
    wrap.valid = () => { const y = yearIn.value.trim(); return !y || /^\d{4}$/.test(y); };
    return wrap;
  }

  /* Adam saylaw */
  function personPicker(t, value, { placeholder = 'Saylań', filter, onChange } = {}) {
    let cur = value || '';
    const btn = h('button', { type: 'button', class: 'pick' });
    const draw = () => {
      btn.replaceChildren(); const p = cur && t.people[cur];
      btn.classList.toggle('set', !!p);
      if (p) btn.append(avatar(p, 34), h('span', { class: 't' }, h('b', null, Store.fullName(p)), h('small', null, ENG.years(p) || '—')),
        h('span', { class: 'x', role: 'button', 'aria-label': 'Alıp taslaw', html: ic('x'), onclick: e => { e.stopPropagation(); cur = ''; draw(); onChange && onChange(cur); } }));
      else btn.append(h('span', { class: 'plus', html: ic('plus') }), h('span', { class: 't' }, h('b', { class: 'muted' }, placeholder)));
    };
    btn.addEventListener('click', () => choosePerson(t, { title: placeholder, filter }).then(id => { if (id) { cur = id; draw(); onChange && onChange(cur); } }));
    draw();
    btn.getValue = () => cur;
    return btn;
  }
  function choosePerson(t, { title = 'Adam saylań', filter, multi, selected = [] } = {}) {
    return new Promise(res => {
      const sel = new Set(selected);
      const q = input({ type: 'search', placeholder: 'Atı boyınsha izlew' });
      const list = h('div', { style: { display: 'grid', gap: '2px' } });
      const draw = () => {
        const s = norm(q.value);
        list.replaceChildren();
        const ppl = Object.values(t.people).filter(p => (!filter || filter(p)) && (!s || norm(Store.fullName(p)).includes(s)))
          .sort((a, b) => Store.fullName(a).localeCompare(Store.fullName(b)));
        if (!ppl.length) list.append(h('div', { class: 'empty', style: { padding: '24px' } }, 'Hesh kim tabılmadı'));
        ppl.forEach(p => list.append(h('button', { type: 'button', class: 'pcard', onclick: () => {
          if (!multi) { res(p.id); m.close(); return; }
          sel.has(p.id) ? sel.delete(p.id) : sel.add(p.id); draw();
        } }, avatar(p, 40), h('span', { class: 't' }, h('b', null, Store.fullName(p)), h('small', null, ENG.years(p) || '—')),
          multi ? h('span', { html: sel.has(p.id) ? ic('check') : '', style: { color: 'var(--gold)' } }) : null)));
      };
      q.addEventListener('input', draw); draw();
      const m = modal({ title, body: [q, list], onClose: () => res(multi ? null : ''), actions: multi ? [{ label: 'Tayar', kind: 'pri', onClick: c => { res([...sel]); c(); } }] : [] });
    });
  }
  function multiPicker(t, values = [], { placeholder = 'Adamlardı saylań', filter } = {}) {
    let cur = [...values];
    const box = h('div', { style: { display: 'grid', gap: '8px' } });
    const draw = () => {
      box.replaceChildren(h('div', { class: 'chips' }, cur.map(id => t.people[id]).filter(Boolean).map(p => h('span', { class: 'chip' }, avatar(p, 28), Store.shortName(p),
        h('button', { type: 'button', 'aria-label': 'Alıp taslaw', html: ic('x', 'ico'), style: { width: '18px', height: '18px', color: 'var(--muted)' }, onclick: () => { cur = cur.filter(x => x !== p.id); draw(); } })))),
        h('button', { type: 'button', class: 'btn ghost sm', style: { justifySelf: 'start' }, onclick: async () => { const r = await choosePerson(t, { title: placeholder, filter, multi: true, selected: cur }); if (r) { cur = r; draw(); } } }, h('span', { html: ic('plus') }), cur.length ? 'Ózgertiw' : placeholder));
    };
    draw();
    box.getValue = () => cur;
    return box;
  }

  /* ---------- Súwret ---------- */
  function readImage(file, max = 1280, square = false) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        let w = img.width, hh = img.height, sx = 0, sy = 0, sw = w, sh = hh;
        if (square) { const m = Math.min(w, hh); sx = (w - m) / 2; sy = (hh - m) / 2; sw = sh = m; w = hh = Math.min(m, max); }
        else { const k = Math.min(1, max / Math.max(w, hh)); w = Math.round(w * k); hh = Math.round(hh * k); }
        const c = document.createElement('canvas'); c.width = w; c.height = hh;
        c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, w, hh);
        URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .85));
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Súwret oqılmadı')); };
      img.src = url;
    });
  }
  function filePick(accept = 'image/*', multiple = false) {
    return new Promise(res => {
      const i = h('input', { type: 'file', accept, multiple: multiple || null, style: { display: 'none' } });
      i.addEventListener('change', () => { res([...i.files]); i.remove(); });
      document.body.append(i); i.click();
    });
  }
  function download(name, text, type = 'application/json') {
    const blob = new Blob([text], { type });
    const file = (() => { try { return new File([blob], name, { type }); } catch (_) { return null; } })();
    if (inTG && file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(() => {}); return; }
    const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove();
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast('Kóshirildi'); }
    catch (_) { toast('Kóshiriw múmkin bolmadı', 'err'); }
  }

  const norm = s => (s || '').toLowerCase().replace(/ı/g, 'i').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[ʻʼ'’`´]/g, '');
  const timeAgo = ts => {
    const s = Math.round((Date.now() - ts) / 1000);
    if (s < 60) return 'Házir ǵana';
    if (s < 3600) return `${Math.floor(s / 60)} minut aldın`;
    if (s < 86400) return `${Math.floor(s / 3600)} saat aldın`;
    if (s < 86400 * 7) return `${Math.floor(s / 86400)} kún aldın`;
    const d = new Date(ts); return `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
  };


  /* Parol maydanlarına «kóz» túymesi (hámme jerde avtomat) */
  (function () {
    const EYE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    const EYE_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.5 6.6C3.6 8.4 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.4 4.5-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
    const enhance = inp => {
      if (inp.dataset.eye || inp.type !== 'password') return;
      inp.dataset.eye = '1';
      const wrap = document.createElement('span'); wrap.className = 'pw-wrap';
      inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(inp);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pw-eye'; b.setAttribute('aria-label', 'Paroldı kórsetiw'); b.innerHTML = EYE;
      b.addEventListener('click', () => { const show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; b.innerHTML = show ? EYE_OFF : EYE; b.setAttribute('aria-label', show ? 'Paroldı jasırıw' : 'Paroldı kórsetiw'); inp.focus(); });
      wrap.appendChild(b);
    };
    const scan = root => (root.querySelectorAll ? root.querySelectorAll('input[type=password]') : []).forEach(enhance);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches && n.matches('input[type=password]')) enhance(n); else scan(n); } }))).observe(document.documentElement, { childList: true, subtree: true });
    scan(document);
  })();

  return { $, $$, h, frag, ic, icon, tg, inTG, tgv, hap, avatar, toast, modal, closeTop, hasModal, confirm, field, input, textarea, select, seg, toggle, dateField, personPicker, choosePerson, multiPicker, readImage, filePick, download, copy, norm, timeAgo };
})();
