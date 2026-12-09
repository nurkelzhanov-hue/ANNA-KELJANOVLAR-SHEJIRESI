/* =====================================================================
   QÁWIPSIZLIK QATLAMÍ — kiriwshi maǵlıwmattı tekseriw hám tazalaw
   Tolıq isenimsiz derek: import faylı, kóriw siltemesi, basqa paydalanıwshı jazǵanı.
   ===================================================================== */
window.Safe = (() => {
  'use strict';
  const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
  const MAX_STR = 30000, MAX_ARR = 5000, MAX_DEPTH = 7, MAX_PEOPLE = 5000, MAX_IMG = 2500000;
  const KEY_RE = /^[A-Za-z_][\w$-]{0,40}$/;
  const ID_RE = /^[\w-]{1,64}$/;

  /* ---- silteme: tek http/https/mailto/tel/tg ---- */
  function url(u) {
    if (typeof u !== 'string') return '';
    u = u.trim().slice(0, 2000);
    if (!u) return '';
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) {
      const m = u.match(/^([a-z][a-z0-9+.-]*):/i)[1].toLowerCase();
      if (!['http', 'https', 'mailto', 'tel', 'tg'].includes(m)) return '';
      try { if (m === 'http' || m === 'https') return new URL(u).href; } catch (_) { return ''; }
      return u;
    }
    if (/^\/\//.test(u)) return '';                 // protokolsız basqa sayt
    return /^[\w./?#=&%-]+$/.test(u) ? ('https://' + u.replace(/^\/+/, '')) : '';
  }
  /* ---- súwret siltemesi: im_ ID, ishki fayl yamasa data:image ---- */
  function imgRef(r) {
    if (typeof r !== 'string' || !r) return '';
    if (/^im_[\w-]{3,60}$/.test(r)) return r;
    if (/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(r) && r.length <= MAX_IMG) return r;
    if (/^[\w][\w./-]{0,120}\.(webp|jpe?g|png|gif)$/i.test(r) && !r.includes('..') && !/^[a-z]+:/i.test(r)) return r;
    return '';
  }
  /* ---- ulıwma tazalaw ---- */
  function clean(v, depth = 0, key = '') {
    if (v === null || typeof v === 'boolean') return v;
    if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
    if (typeof v === 'string') {
      let s = v.slice(0, MAX_STR).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u202A-\u202E\u2066-\u2069]/g, '');   // basqarıw hám bidi belgileri
      if (/^(url|link|href)$/i.test(key)) return url(s);
      if (/^(photo|img|image)$/i.test(key)) return imgRef(s);
      return s;
    }
    if (depth >= MAX_DEPTH) return null;
    if (Array.isArray(v)) return v.slice(0, MAX_ARR).map(x => clean(x, depth + 1, key)).filter(x => x !== undefined);
    if (typeof v === 'object') {
      const o = {}; let n = 0;
      for (const k of Object.keys(v)) {
        if (BAD_KEYS.has(k) || !KEY_RE.test(k) && !ID_RE.test(k)) continue;
        if (++n > 2000) break;
        const c = clean(v[k], depth + 1, k); if (c !== undefined) o[k] = c;
      }
      return o;
    }
    return undefined;
  }
  /* ---- shejire dúzilisin tekseriw ---- */
  function tree(t) {
    if (!t || typeof t !== 'object') throw new Error('Shejire maǵlıwmatı nadurıs');
    const c = clean(t);
    const ppl = c.people && typeof c.people === 'object' && !Array.isArray(c.people) ? c.people : {};
    const ids = Object.keys(ppl);
    if (ids.length > MAX_PEOPLE) throw new Error('Shejirede adam sanı júdá kóp');
    const out = {};
    for (const id of ids) {
      if (!ID_RE.test(id)) continue;
      const p = ppl[id]; if (!p || typeof p !== 'object') continue;
      p.id = id;
      if (p.sex !== 'm' && p.sex !== 'f') p.sex = 'm';
      ['fatherId', 'motherId'].forEach(k => { if (p[k] && !ID_RE.test(String(p[k]))) p[k] = ''; });
      p.spouses = Array.isArray(p.spouses) ? p.spouses.filter(x => typeof x === 'string' && ID_RE.test(x)).slice(0, 30) : [];
      out[id] = p;
    }
    c.people = out;
    ['photos', 'events', 'sources', 'log'].forEach(k => { if (!Array.isArray(c[k])) c[k] = []; });
    if (typeof c.name !== 'string') c.name = 'Shejire';
    c.name = c.name.slice(0, 200);
    return c;
  }
  /* ---- importlanǵan súwretti qayta shıǵarıw: haqıyqıy súwret ekenin tekseredi hám ishindegi artıqsha baytlardı alıp taslaydı ---- */
  function reencode(dataUrl, max = 1280) {
    return new Promise((res) => {
      if (!/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(dataUrl || '') || dataUrl.length > MAX_IMG * 2) return res(null);
      const im = new Image(); im.decoding = 'async';
      const t = setTimeout(() => res(null), 8000);
      im.onload = () => {
        clearTimeout(t);
        try {
          const k = Math.min(1, max / Math.max(im.width, im.height)), w = Math.max(1, Math.round(im.width * k)), h = Math.max(1, Math.round(im.height * k));
          if (!im.width || !im.height || im.width * im.height > 60e6) return res(null);
          const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h);
          res(c.toDataURL('image/jpeg', .86));
        } catch (_) { res(null); }
      };
      im.onerror = () => { clearTimeout(t); res(null); };
      im.src = dataUrl;
    });
  }
  /* ---- parol talabı ---- */
  const passOk = p => typeof p === 'string' && p.length >= 10 && p.length <= 128 && /[A-Za-zÁáǴǵŃńÓóÚúıÍ]/.test(p) && /\d/.test(p);
  const PASS_MSG = 'Parol keminde 10 belgi bolıp, hárip hám sannan turıwı kerek';
  const COMMON = ['1234567890', 'qwerty1234', 'password12', 'password123', '12345678901', 'qwertyuiop1'];
  const passWeak = p => COMMON.includes(String(p).toLowerCase()) || /^(.)\1+$/.test(p);

  return { url, imgRef, clean, tree, reencode, passOk, passWeak, PASS_MSG };
})();
