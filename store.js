/* =====================================================================
   MAǴLÍWMAT QATLAMÍ
   Házir: qurılmada (IndexedDB). Keyin server (Supabase/Firebase) qosılsa,
   tek usı fayldaǵı funkciyalar almastırıladı — betler ózgermeydi.
   ===================================================================== */
window.Store = (() => {
  'use strict';
  const DBN = 'shejire', ST = 'kv';
  let dbp = null, D = null, fallback = false;
  const IMG = new Map();
  const listeners = new Set();

  /* ---------- IndexedDB ---------- */
  function idb() {
    return dbp || (dbp = new Promise((res, rej) => {
      const r = indexedDB.open(DBN, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(ST);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    }));
  }
  const tx = async (mode, fn) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction(ST, mode); const q = fn(t.objectStore(ST)); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
  const kget = k => tx('readonly', s => s.get(k));
  const kset = (k, v) => tx('readwrite', s => s.put(v, k));
  const kdel = k => tx('readwrite', s => s.delete(k));
  const kkeys = () => tx('readonly', s => s.getAllKeys());

  const rid = (p = '') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const blank = () => ({ v: 1, users: {}, trees: {}, notifs: {}, session: null, prefs: {} });

  async function load() {
    try {
      D = (await kget('db')) || blank();
      const keys = await kkeys();
      await Promise.all(keys.filter(k => String(k).startsWith('img:')).map(async k => IMG.set(k.slice(4), await kget(k))));
    } catch (e) {
      fallback = true;
      try { D = JSON.parse(localStorage.getItem('shejire.db') || 'null') || blank(); } catch (_) { D = blank(); }
    }
    return D;
  }
  let saveT = null;
  function save() { clearTimeout(saveT); saveT = setTimeout(flush, 200); listeners.forEach(f => f()); }
  async function flush() {
    try {
      if (fallback) localStorage.setItem('shejire.db', JSON.stringify(D));
      else await kset('db', D);
    } catch (e) { window.UI && UI.toast('Saqlaw múmkin bolmadı: qurılma yadı tolı bolıwı múmkin', 'err'); }
  }
  const onChange = f => { listeners.add(f); return () => listeners.delete(f); };

  /* ---------- Súwretler ---------- */
  async function putImg(dataUrl) {
    const id = rid('im_');
    IMG.set(id, dataUrl);
    try { if (fallback) throw 0; await kset('img:' + id, dataUrl); } catch (_) { /* localStorage-ge súwret sıymaydı: tek yadta */ }
    return id;
  }
  async function delImg(id) { if (!id || !String(id).startsWith('im_')) return; IMG.delete(id); try { await kdel('img:' + id); } catch (_) {} }
  const imgSrc = ref => !ref ? null : String(ref).startsWith('im_') ? (IMG.get(ref) || null) : ref;

  /* ---------- Parol (PBKDF2) ---------- */
  async function hashPass(pass, salt) {
    if (!(window.crypto && crypto.subtle)) throw new Error('Qáwipsiz baylanıs (https) kerek');
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 150000, hash: 'SHA-256' }, key, 256);
    return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

  /* ---------- Akkaunt ---------- */
  const me = () => D.session && D.users[D.session.uid] || null;
  function startSession(uid, method) {
    D.session = { uid, at: Date.now(), method };
    const u = D.users[uid]; u.lastLogin = Date.now();
    (u.sessions = u.sessions || []).unshift({ at: Date.now(), method, ua: navigator.userAgent.slice(0, 120) });
    u.sessions.length = Math.min(u.sessions.length, 10);
    save();
  }
  async function register({ name, email, pass }) {
    email = (email || '').trim().toLowerCase(); name = (name || '').trim();
    if (!name) throw new Error('Atıńızdı jazıń');
    if (!emailOk(email)) throw new Error('Email nadurıs jazılǵan');
    if ((pass || '').length < 8) throw new Error('Parol keminde 8 belgiden turıwı kerek');
    if (Object.values(D.users).some(u => u.email === email)) throw new Error('Bul email menen akkaunt burınnan bar');
    const salt = rid('s_'), id = rid('u_');
    D.users[id] = { id, name, email, salt, hash: await hashPass(pass, salt), createdAt: Date.now() };
    startSession(id, 'email');
    notify(id, { kind: 'sys', title: 'SHEJIRE platformasına xosh keldińiz!', text: 'Birinshi shejireńizdi dúziwden baslań.' });
    return D.users[id];
  }
  async function login({ email, pass }) {
    email = (email || '').trim().toLowerCase();
    const u = Object.values(D.users).find(x => x.email === email);
    if (!u || !u.hash || (await hashPass(pass || '', u.salt)) !== u.hash) throw new Error('Email yamasa parol qáte');
    startSession(u.id, 'email');
    return u;
  }
  function tgLogin(tu) {
    if (!tu || !tu.id) throw new Error('Telegram maǵlıwmatı tabılmadı');
    let u = Object.values(D.users).find(x => x.tg && String(x.tg.id) === String(tu.id));
    if (!u) {
      const id = rid('u_');
      u = D.users[id] = { id, name: [tu.first_name, tu.last_name].filter(Boolean).join(' ') || 'Telegram paydalanıwshısı', email: '', tg: { id: tu.id, username: tu.username || '' }, createdAt: Date.now() };
      notify(id, { kind: 'sys', title: 'SHEJIRE platformasına xosh keldińiz!', text: 'Telegram arqalı kirdińiz. Birinshi shejireńizdi dúziń.' });
    } else if (tu.username) u.tg.username = tu.username;
    startSession(u.id, 'telegram');
    return u;
  }
  function logout() { D.session = null; save(); }
  async function changePass(oldP, newP) {
    const u = me();
    if (u.hash && (await hashPass(oldP || '', u.salt)) !== u.hash) throw new Error('Házirgi parol qáte');
    if ((newP || '').length < 8) throw new Error('Jańa parol keminde 8 belgiden turıwı kerek');
    u.salt = rid('s_'); u.hash = await hashPass(newP, u.salt); u.passChangedAt = Date.now(); save();
  }
  async function setEmail(email, pass) {
    const u = me(); email = (email || '').trim().toLowerCase();
    if (!emailOk(email)) throw new Error('Email nadurıs jazılǵan');
    if (Object.values(D.users).some(x => x.email === email && x.id !== u.id)) throw new Error('Bul email basqa akkauntta bar');
    if (!u.hash) { if ((pass || '').length < 8) throw new Error('Parol keminde 8 belgiden turıwı kerek'); u.salt = rid('s_'); u.hash = await hashPass(pass, u.salt); }
    u.email = email; save();
  }
  function updateMe(patch) { Object.assign(me(), patch); save(); }
  async function deleteAccount() {
    const u = me(); if (!u) return;
    for (const t of Object.values(D.trees)) if (t.ownerId === u.id) await deleteTree(t.id, true);
    delete D.users[u.id]; delete D.notifs[u.id]; delete D.prefs[u.id]; D.session = null; save();
  }

  /* ---------- Sazlawlar (paydalanıwshı boyınsha) ---------- */
  const pref = (k, d) => { const u = me(); const p = u && D.prefs[u.id]; return p && k in p ? p[k] : d; };
  const setPref = (k, v) => { const u = me(); if (!u) return; (D.prefs[u.id] = D.prefs[u.id] || {})[k] = v; save(); };

  /* ---------- PIN qulıp ---------- */
  async function setPin(pin) { const u = me(); if (!pin) { delete u.pin; save(); return; } u.pinSalt = rid('p_'); u.pin = await hashPass(pin, u.pinSalt); save(); }
  async function checkPin(pin) { const u = me(); return !!u && !!u.pin && (await hashPass(pin, u.pinSalt)) === u.pin; }

  /* ---------- Shejireler hám ruqsatlar ---------- */
  const ROLES = { owner: 4, edit: 3, add: 2, view: 1 };
  const ROLE_NAMES = { owner: 'Iyesi', edit: 'Redaktor', add: 'Qosıwshı', view: 'Kóriwshi' };
  function memberKey(raw) {
    raw = (raw || '').trim().toLowerCase();
    if (!raw) return '';
    if (raw.startsWith('@')) return raw;
    if (/^\d+$/.test(raw)) return 'tg:' + raw;
    return raw;
  }
  function roleIn(t, u = me()) {
    if (!t || !u) return null;
    if (t._viewOnly) return 'view';
    if (t.ownerId === u.id) return 'owner';
    const keys = [u.email, u.tg && u.tg.username && '@' + u.tg.username.toLowerCase(), u.tg && 'tg:' + u.tg.id].filter(Boolean);
    const m = (t.members || []).find(x => keys.includes(x.key));
    return m ? m.role : null;
  }
  const can = (t, need) => (ROLES[roleIn(t)] || 0) >= ROLES[need];
  const myTrees = () => { const u = me(); return u ? Object.values(D.trees).filter(t => roleIn(t, u)).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)) : []; };
  let viewTree = null;
  function activeTree() {
    if (viewTree) return viewTree;
    const id = pref('activeTree'); const list = myTrees();
    return (id && D.trees[id] && roleIn(D.trees[id]) && D.trees[id]) || list[0] || null;
  }
  const setActive = id => setPref('activeTree', id);
  const setViewTree = t => { viewTree = t; };
  function createTree(name) {
    const u = me(), id = rid('t_');
    D.trees[id] = { id, name: (name || '').trim() || 'Meniń shejirem', ownerId: u.id, createdAt: Date.now(), updatedAt: Date.now(), privacy: 'private', members: [], people: {}, photos: [], events: [], sources: [], log: [], link: null };
    log(D.trees[id], 'Shejire dúzildi', D.trees[id].name);
    setActive(id); save();
    return D.trees[id];
  }
  async function deleteTree(id, silent) {
    const t = D.trees[id]; if (!t) return;
    const imgs = [...Object.values(t.people).map(p => p.photo), ...t.photos.map(p => p.img)];
    for (const i of imgs) await delImg(i);
    delete D.trees[id];
    if (!silent) save();
  }
  function touch(t) { t.updatedAt = Date.now(); save(); }
  function log(t, action, target) {
    const u = me();
    (t.log = t.log || []).unshift({ at: Date.now(), uid: u && u.id, who: u ? u.name : '—', action, target: target || '' });
    if (t.log.length > 300) t.log.length = 300;
  }

  /* ---------- Adamlar ---------- */
  const FIELDS = ['first', 'last', 'middle', 'sex', 'photo', 'birth', 'death', 'dead', 'place', 'deathPlace', 'ruw', 'job', 'bio', 'extra', 'fatherId', 'motherId'];
  const fullName = p => p ? [p.last, p.first, p.middle].filter(Boolean).join(' ') : '';
  const shortName = p => p ? [p.first, p.last].filter(Boolean).join(' ') : '';
  function savePerson(t, data, rel = {}) {
    const isNew = !data.id;
    const p = isNew ? { id: rid('p_'), spouses: [], createdAt: Date.now() } : t.people[data.id];
    FIELDS.forEach(k => { if (k in data) p[k] = data[k]; });
    if (!p.dead) { p.death = ''; p.deathPlace = ''; }
    t.people[p.id] = p;
    // joldası
    if ('spouseId' in rel) {
      (p.spouses || []).forEach(sid => { const s = t.people[sid]; if (s) s.spouses = (s.spouses || []).filter(x => x !== p.id); });
      p.spouses = [];
      if (rel.spouseId && t.people[rel.spouseId]) { p.spouses = [rel.spouseId]; const s = t.people[rel.spouseId]; s.spouses = [...new Set([...(s.spouses || []), p.id])]; }
    }
    // balaları
    if (Array.isArray(rel.childIds)) {
      const key = p.sex === 'f' ? 'motherId' : 'fatherId';
      Object.values(t.people).forEach(c => { if (c[key] === p.id && !rel.childIds.includes(c.id)) c[key] = ''; });
      rel.childIds.forEach(cid => { const c = t.people[cid]; if (c && c.id !== p.id) c[key] = p.id; });
    }
    log(t, isNew ? 'Adam qosıldı' : 'Maǵlıwmat ózgertildi', shortName(p));
    touch(t);
    return p;
  }
  async function deletePerson(t, id) {
    const p = t.people[id]; if (!p) return;
    Object.values(t.people).forEach(x => {
      if (x.fatherId === id) x.fatherId = '';
      if (x.motherId === id) x.motherId = '';
      if (x.spouses) x.spouses = x.spouses.filter(s => s !== id);
    });
    t.photos.forEach(ph => ph.people = (ph.people || []).filter(x => x !== id));
    t.events.forEach(ev => ev.people = (ev.people || []).filter(x => x !== id));
    t.sources.forEach(s => s.people = (s.people || []).filter(x => x !== id));
    await delImg(p.photo);
    delete t.people[id];
    log(t, 'Adam óshirildi', shortName(p)); touch(t);
  }

  /* ---------- Foto, waqıya, derek ---------- */
  function saveItem(t, coll, item, label) {
    const arr = t[coll]; const isNew = !item.id;
    if (isNew) { item.id = rid(coll[0] + '_'); item.createdAt = Date.now(); arr.unshift(item); }
    else Object.assign(arr.find(x => x.id === item.id), item);
    log(t, (isNew ? 'Qosıldı: ' : 'Ózgertildi: ') + label, item.title || item.caption || '');
    touch(t); return item;
  }
  async function deleteItem(t, coll, id, label) {
    const i = t[coll].findIndex(x => x.id === id); if (i < 0) return;
    const [it] = t[coll].splice(i, 1);
    if (it.img) await delImg(it.img);
    log(t, 'Óshirildi: ' + label, it.title || it.caption || ''); touch(t);
  }

  /* ---------- Habarlandırıwlar ---------- */
  function notify(uid, n) {
    (D.notifs[uid] = D.notifs[uid] || []).unshift(Object.assign({ id: rid('n_'), at: Date.now(), read: false }, n));
    if (D.notifs[uid].length > 200) D.notifs[uid].length = 200;
    save();
  }
  const notifs = () => { const u = me(); return u ? (D.notifs[u.id] || []) : []; };
  const readSet = () => new Set(pref('readAuto', []));
  function markRead(ids) {
    const u = me(); if (!u) return;
    (D.notifs[u.id] || []).forEach(n => { if (!ids || ids.includes(n.id)) n.read = true; });
    const rs = readSet(); (ids || []).forEach(i => rs.add(i));
    setPref('readAuto', [...rs].slice(-500)); save();
  }

  /* ---------- Bólisiw ---------- */
  function setMember(t, key, role) {
    key = memberKey(key); if (!key) throw new Error('Email, @username yamasa Telegram ID jazıń');
    t.members = t.members || [];
    const ex = t.members.find(m => m.key === key);
    if (ex) ex.role = role; else t.members.push({ key, role, addedAt: Date.now() });
    log(t, 'Ruqsat berildi', `${key} — ${ROLE_NAMES[role]}`);
    const target = Object.values(D.users).find(u => u.email === key || (u.tg && ('@' + (u.tg.username || '').toLowerCase() === key || 'tg:' + u.tg.id === key)));
    if (target) notify(target.id, { kind: 'share', title: `«${t.name}» shejiresine ruqsat berildi`, text: `Sizdiń ruqsatıńız: ${ROLE_NAMES[role]}`, tree: t.id });
    touch(t);
  }
  function removeMember(t, key) { t.members = (t.members || []).filter(m => m.key !== key); log(t, 'Ruqsat alıp taslandı', key); touch(t); }

  /* ---------- Eksport / import ---------- */
  function exportTree(t, { images = true } = {}) {
    const clone = JSON.parse(JSON.stringify(t));
    delete clone._viewOnly;
    const imgs = {};
    if (images) {
      Object.values(clone.people).forEach(p => { if (p.photo && IMG.has(p.photo)) imgs[p.photo] = IMG.get(p.photo); });
      clone.photos.forEach(p => { if (p.img && IMG.has(p.img)) imgs[p.img] = IMG.get(p.img); });
    } else {
      Object.values(clone.people).forEach(p => { if (p.photo && String(p.photo).startsWith('im_')) p.photo = ''; });
      clone.photos = [];
      clone.log = []; clone.members = [];
    }
    return { format: 'shejire', v: 1, exportedAt: new Date().toISOString(), tree: clone, images: imgs };
  }
  async function importTree(pkg, { asNew = true } = {}) {
    if (!pkg || pkg.format !== 'shejire' || !pkg.tree) throw new Error('Bul SHEJIRE faylı emes');
    const u = me(), t = JSON.parse(JSON.stringify(pkg.tree));
    const map = {};
    for (const [old, data] of Object.entries(pkg.images || {})) map[old] = await putImg(data);
    Object.values(t.people).forEach(p => { if (map[p.photo]) p.photo = map[p.photo]; });
    (t.photos || []).forEach(p => { if (map[p.img]) p.img = map[p.img]; });
    if (asNew) { t.id = rid('t_'); t.ownerId = u.id; t.members = []; t.log = []; t.createdAt = Date.now(); }
    Object.assign(t, { photos: t.photos || [], events: t.events || [], sources: t.sources || [], updatedAt: Date.now() });
    D.trees[t.id] = t; log(t, 'Fayldan júklendi', t.name); setActive(t.id); save();
    return t;
  }

  /* Kóriw siltemesi: shejire (súwretsiz) qısılıp siltemege jazıladı */
  const b64u = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function packLink(t) {
    const json = JSON.stringify(exportTree(t, { images: false }));
    let bytes = new TextEncoder().encode(json), z = '0';
    if (window.CompressionStream) {
      const cs = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
      bytes = new Uint8Array(await new Response(cs).arrayBuffer()); z = '1';
    }
    let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return z + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function unpackLink(s) {
    const z = s[0], bytes = unb64u(s.slice(1));
    let txt;
    if (z === '1') {
      if (!window.DecompressionStream) throw new Error('Brauzer bul siltemeni ashıwdı qollamaydı');
      const ds = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      txt = await new Response(ds).text();
    } else txt = new TextDecoder().decode(bytes);
    const pkg = JSON.parse(txt);
    if (pkg.format !== 'shejire') throw new Error('Silteme buzılǵan');
    pkg.tree._viewOnly = true;
    return pkg.tree;
  }

  /* ---------- Keljanovlar shejiresin júklew (data/keljanov.js) ---------- */
  function seedKeljanov() {
    const OP = window.KELJANOV_PEOPLE, OT = window.KELJANOV_TREE;
    if (!OP || !OT) throw new Error('Maǵlıwmat faylı tabılmadı');
    const t = createTree('Anna Keljanovlar shejiresi');
    const MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
    const dateFrom = (txt, idx) => {
      const parts = (txt || '').split('—'); const s = (parts[idx] || '').toLowerCase();
      if (!s.trim()) return '';
      const y = (s.match(/\d{4}/) || [])[0];
      const m = s.match(new RegExp(`(\\d{1,2})\\s+(${MON.join('|')})`));
      const pad = n => String(n).padStart(2, '0');
      if (m) return (y || '-') + '-' + pad(MON.indexOf(m[2]) + 1) + '-' + pad(m[1]);
      return y || '';
    };
    const ids = {};
    OP.forEach(o => {
      const w = (o.full || o.name).split(/\s+/).filter(Boolean);
      let first = w[0], last = '', middle = '';
      const pat = /^(qizi|qızı|uli|ulı)$/i;
      if (w.length >= 2 && pat.test(w[w.length - 1])) {
        if (w.length >= 4) { last = w[0]; first = w[1]; middle = w.slice(2).join(' '); }
        else { first = w[0]; middle = w.slice(1).join(' '); }
      } else if (w.length >= 2 && /(ov|ova|ev|eva)$/i.test(w[0])) { last = w[0]; first = w[1]; middle = w.slice(2).join(' '); }
      else if (w.length >= 2) { first = w[0]; middle = w.slice(1).join(' '); }
      const extra = [o.edu && `Bilimi: ${o.edu}`, o.status && o.status !== 'Tiri' && o.status !== 'Qaytıs bolǵan' && `Jaǵdayı: ${o.status}`].filter(Boolean).join('\n');
      const p = {
        id: rid('p_'), first, last, middle, sex: o.sex, photo: o.photo ? `photos/${o.id}.webp` : '',
        birth: dateFrom(o.dates || o.years, 0), dead: !!o.dead, death: o.dead ? dateFrom(o.dates || o.years, 1) : '',
        place: o.place || '', ruw: o.ruw || '', job: '', bio: o.bio || '', extra, fatherId: '', motherId: '', spouses: [], createdAt: Date.now(),
      };
      if (!/^\d{4}/.test(p.birth) && o.years && /^\d{4}/.test(o.years)) p.birth = o.years.slice(0, 4);
      ids[o.id] = p.id; t.people[p.id] = p;
    });
    (function walk(n) {
      const a = t.people[ids[n.p]], b = n.s && t.people[ids[n.s]];
      if (b) { a.spouses = [b.id]; b.spouses = [a.id]; }
      (n.kids || []).forEach(k => {
        const c = t.people[ids[k.p]];
        [a, b].filter(Boolean).forEach(par => { if (par.sex === 'm') c.fatherId = par.id; else c.motherId = par.id; });
        walk(k);
      });
    })(OT);
    log(t, 'Anna Keljanovlar shejiresi júklendi', `${OP.length} adam`);
    touch(t);
    return t;
  }

  return {
    load, flush, onChange, rid, get D() { return D; }, get fallback() { return fallback; },
    putImg, delImg, imgSrc, emailOk,
    me, register, login, tgLogin, logout, changePass, setEmail, updateMe, deleteAccount,
    pref, setPref, setPin, checkPin,
    ROLES, ROLE_NAMES, roleIn, can, myTrees, activeTree, setActive, setViewTree, createTree, deleteTree, touch, log,
    fullName, shortName, savePerson, deletePerson, saveItem, deleteItem,
    notify, notifs, readSet, markRead, setMember, removeMember, memberKey,
    exportTree, importTree, packLink, unpackLink, seedKeljanov, save,
  };
})();
