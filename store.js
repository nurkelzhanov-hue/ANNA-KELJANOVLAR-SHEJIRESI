/* =====================================================================
   MAǴLÍWMAT QATLAMÍ — Supabase (server). Barlıq akkauntlar, shejireler
   hám ruxsatlar serverde saqlanadı; qorǵaw baza dárejesinde (RLS) isleydi.
   Brauzerde tek waqtınshalıq nusqa (keš) turadı: shıqqanda tazalanadı.
   ===================================================================== */
window.Store = (() => {
  'use strict';
  const CFG = window.SHEJIRE_CONFIG || {};
  const ADMIN_EMAIL = 'nurkelzhanov@gmail.com';   // tek kórsetiw ushın; haqıyqıy tekseriw serverde
  const configured = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);
  let sb = null, loadError = '', isAdminFlag = false, recovery = /type=recovery/.test(location.hash);
  let IMG = new Map(), synced = {}, syncedProfile = '', pushQ = {};
  const listeners = new Set();
  const rid = (p = '') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const blank = () => ({ v: 2, users: {}, trees: {}, notifs: {}, session: null, prefs: {} });
  let D = blank();
  // Server qátelerin taza qaraqalpaqsha etip kórsetiw
  const KK_ERR = [
    [/rate limit|too many|over_email_send_rate_limit|email rate|security purposes/i, 'Poshtaǵa hat jiberiw sheklewi tolıp qaldı. Birazdan keyin qaytalań.'],
    [/Failed to send a request to the Edge Function|Failed to fetch|NetworkError|Load failed|network/i, 'Serverge jalǵanıw múmkin bolmadı. Internetti tekserip qaytalań.'],
    [/Invalid login credentials/i, 'Email yamasa parol qáte'],
    [/Email not confirmed/i, 'Email tastıyıqlanbaǵan: poshtańızdaǵı hattaǵı siltemeni basıń'],
    [/already registered|already been registered/i, 'Bul email menen akkaunt burınnan bar'],
    [/Password should be at least|password.*(short|weak|least)/i, 'Parol keminde 8 belgiden turıwı kerek'],
    [/same password|different from the old/i, 'Jańa parol eskisinen ózgeshe bolıwı kerek'],
    [/Signups not allowed|signup.*disabled/i, 'Dizimnen ótiw házirshe óshirilgen'],
    [/Auth session missing|not authenticated|not logged/i, 'Aldın akkauntqa kiriń'],
    [/JWT|token.*(expired|invalid)|session.*(expired|not found)/i, 'Sessiya waqtı pitti, qaytadan kiriń'],
    [/row-level security|permission denied|not allowed/i, 'Ruxsat joq'],
    [/duplicate key|already exists/i, 'Bunday jazıw burın bar'],
    [/Unable to validate email|invalid.*email/i, 'Email nadurıs jazılǵan'],
  ];
  const ENGLISH = /\b(the|failed|error|invalid|please|already|exceeded|must|cannot|unable|request|token|user|password|violates|constraint|permission|denied|function|edge|found|expired|missing|required|should|could|would|there|with|from|that|this)\b/i;
  function errMsg(e) {
    const raw = (e && (e.message || e.error_description || e.msg)) || String(e);
    for (const [re, kk] of KK_ERR) if (re.test(raw)) return kk;
    if (ENGLISH.test(raw)) { try { console.error('Server qátesi:', raw); } catch (_) {} return 'Kútilmegen qáte boldı. Qaytadan urınıp kóriń.'; }
    return raw;
  }

  /* ---------- Parol (PIN ushın, qurılmada) ---------- */
  async function hashPass(pass, salt) {
    if (!(window.crypto && crypto.subtle)) throw new Error('Qáwipsiz baylanıs (https) kerek');
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 150000, hash: 'SHA-256' }, key, 256);
    return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

  /* ---------- Serverden júklew ---------- */
  const userFrom = p => {
    const m = p.meta || {};
    return { id: p.id, name: p.name, email: p.email || '', tg: p.tg_id ? { id: p.tg_id, username: p.tg_username || '' } : undefined,
      avatar: m.avatar || '', pin: m.pin, pinSalt: m.pinSalt, sessions: m.sessions || [], passChangedAt: m.passChangedAt,
      createdAt: Date.parse(p.created_at), lastLogin: p.last_login ? Date.parse(p.last_login) : null, hash: !!p.email };
  };
  const profilePayload = u => ({ name: u.name, prefs: D.prefs[u.id] || {}, last_login: u.lastLogin ? new Date(u.lastLogin).toISOString() : null,
    meta: { avatar: u.avatar || '', pin: u.pin || null, pinSalt: u.pinSalt || null, sessions: u.sessions || [], passChangedAt: u.passChangedAt || null } });
  const EXCL = new Set(['id', 'ownerId', 'createdAt', 'updatedAt', 'members', 'grants', 'name']);
  const treeData = t => { const o = {}; Object.keys(t).forEach(k => { if (!EXCL.has(k) && k[0] !== '_') o[k] = t[k]; }); return o; };
  const treeSig = t => JSON.stringify([t.name, treeData(t)]);

  function addTreeRow(r) {
    let dd = {}; try { dd = Safe.tree(Object.assign({ name: r.name }, r.data || {})); delete dd.name; } catch (_) { dd = {}; }
    const t = Object.assign({ people: {}, photos: [], events: [], sources: [], log: [], privacy: 'private', link: null }, dd,
      { id: r.id, name: r.name, ownerId: r.owner_id, createdAt: Date.parse(r.created_at), updatedAt: Date.parse(r.updated_at), members: [], grants: [], _role: r.role, _myPersons: r.my_persons || [] });
    D.trees[t.id] = t; synced[t.id] = treeSig(t); return t;
  }
  const fireImgs = () => document.dispatchEvent(new Event('store-images'));
  let imgReady = Promise.resolve();
  // Súwretler ekran shıqqannan keyin, bólek-bólek (6 dana) júklenedi; aldın aǵashtaǵı adamlardıń súwretleri
  async function loadImages(treeIds) {
    const u = me(); if (!u) return;
    const a = await sb.from('images').select('id,data').is('tree_id', null).eq('owner_id', u.id);
    (a.data || []).forEach(i => IMG.set(i.id, i.data)); fireImgs();
    const want = [], seen = new Set();
    const add = id => { if (id && String(id).startsWith('im_') && !seen.has(id) && !IMG.has(id)) { seen.add(id); want.push(id); } };
    treeIds.forEach(tid => { const t = D.trees[tid]; if (!t) return; Object.values(t.people).forEach(p => add(p.photo)); });
    treeIds.forEach(tid => { const t = D.trees[tid]; if (t) (t.photos || []).forEach(p => add(p.img)); });
    for (let i = 0; i < want.length; i += 6) {
      const r = await sb.from('images').select('id,data').in('id', want.slice(i, i + 6));
      (r.data || []).forEach(x => IMG.set(x.id, x.data)); fireImgs();
    }
  }
  const imagesReady = () => imgReady;
  async function hydrate(session) {
    const uid = session.user.id;
    const { data: p, error } = await sb.from('profiles').select('*').eq('id', uid).single();
    if (error || !p) throw new Error('Profil tabılmadı');
    if (p.blocked) { await sb.auth.signOut(); throw new Error('Akkauntıńız admin tárepinen bloklanǵan'); }
    D = blank(); IMG = new Map(); synced = {}; pushQ = {};
    const u = userFrom(p); D.users[uid] = u; D.prefs[uid] = p.prefs || {}; D.session = { uid, at: Date.now() };
    syncedProfile = JSON.stringify(profilePayload(u));
    const [tr, nt, ad] = await Promise.all([sb.rpc('get_my_trees'), sb.from('notifs').select('*').order('created_at', { ascending: false }).limit(100), sb.rpc('is_admin')]);
    isAdminFlag = ad.data === true;
    (tr.data || []).forEach(addTreeRow);
    D.notifs[uid] = (nt.data || []).map(r => Object.assign({}, r.data, { id: r.id, read: r.read, at: r.data.at || Date.parse(r.created_at) }));
    imgReady = loadImages(Object.keys(D.trees)).catch(() => {});   // kútpeymiz: ekran birden shıǵadı
  }
  // Telegram paydalanıwshısınıń ID si (tek haqıyqıy Telegram ishinde)
  const realTG = () => !!(window.Telegram && Telegram.WebApp && Telegram.WebApp.initData && (window.TelegramWebviewProxy || window.parent !== window));
  const curTg = () => { try { return realTG() && Telegram.WebApp.initDataUnsafe && Telegram.WebApp.initDataUnsafe.user ? String(Telegram.WebApp.initDataUnsafe.user.id) : null; } catch (_) { return null; } };
  const markTg = () => { const t = curTg(); try { t ? localStorage.setItem('shejire.tgid', t) : localStorage.removeItem('shejire.tgid'); } catch (_) {} };
  async function load() {
    if (!configured) return D;
    sb = supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'shejire.auth' } });
    sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') recovery = true; if (ev === 'SIGNED_OUT' && D.session) { D = blank(); location.reload(); } });
    let { data } = await sb.auth.getSession();
    const tg = curTg();
    // Bir qurılmada basqa Telegram akkaunt ashsa, aldınǵı adamnıń sessiyası basqa adamǵa ótip ketpesin
    if (data.session && tg) {
      let prev = null; try { prev = localStorage.getItem('shejire.tgid'); } catch (_) {}
      if (prev && prev !== tg) { try { await sb.auth.signOut(); } catch (_) {} try { localStorage.removeItem('shejire.noauto'); } catch (_) {} data = { session: null }; }
    }
    if (data.session) {
      try {
        await hydrate(data.session);
        const u = me();
        if (tg && u && u.tg && String(u.tg.id) !== tg) { try { await sb.auth.signOut(); } catch (_) {} try { localStorage.removeItem('shejire.noauto'); } catch (_) {} D = blank(); isAdminFlag = false; }
        else markTg();
      } catch (e) { loadError = errMsg(e); D = blank(); }
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else refresh(); });
    return D;
  }

  /* ---------- Saqlaw (serverge) ---------- */
  const writable = t => !t._viewOnly && ['owner', 'edit', 'add'].includes(roleIn(t));
  let saveT = null, flushing = false, pending = false, lastErrAt = 0;
  function save() { clearTimeout(saveT); saveT = setTimeout(flush, 700); listeners.forEach(f => f()); }
  function pushTree(t) {
    const run = async () => {
      const s = treeSig(t); if (synced[t.id] === s) return;
      const pl = { name: t.name, data: treeData(t), updated_at: new Date().toISOString() };
      if (synced[t.id] === undefined) { const { error } = await sb.from('trees').insert(Object.assign({ id: t.id, owner_id: t.ownerId }, pl)); if (error) throw error; }
      else { const { error } = await sb.from('trees').update(pl).eq('id', t.id); if (error) throw error; }
      synced[t.id] = s;
    };
    const q = (pushQ[t.id] || Promise.resolve()).then(run); pushQ[t.id] = q.catch(() => {}); return q;
  }
  async function flush() {
    if (!sb || !D.session) return;
    if (flushing) { pending = true; return; }
    flushing = true;
    try {
      const u = me(); if (!u) return;
      const ps = JSON.stringify(profilePayload(u));
      if (ps !== syncedProfile) { const { error } = await sb.from('profiles').update(profilePayload(u)).eq('id', u.id); if (error) throw error; syncedProfile = ps; }
      for (const t of Object.values(D.trees)) if (writable(t)) await pushTree(t);
    } catch (e) { if (Date.now() - lastErrAt > 5000) { lastErrAt = Date.now(); window.UI && UI.toast('Serverge saqlanbadı: ' + errMsg(e), 'err'); } }
    finally { flushing = false; if (pending) { pending = false; save(); } }
  }
  const onChange = f => { listeners.add(f); return () => listeners.delete(f); };
  async function refresh() {
    if (!sb || !D.session || flushing) return false;
    for (const t of Object.values(D.trees)) if (writable(t) && synced[t.id] !== treeSig(t)) return false; // saqlanbaǵan ózgeris bar
    const { data, error } = await sb.rpc('get_my_trees'); if (error || !data) return false;
    let changed = false; const ids = new Set(data.map(r => r.id));
    for (const r of data) { const old = D.trees[r.id]; if (!old || synced[r.id] !== JSON.stringify([r.name, (() => { const x = addTreeRowDry(r); return treeData(x); })()]) || old._role !== r.role) { addTreeRow(r); changed = true; } }
    for (const id of Object.keys(D.trees)) if (!ids.has(id) && !(isAdminFlag && D.trees[id]._opened)) { delete D.trees[id]; delete synced[id]; changed = true; }
    if (changed) { imgReady = loadImages(Object.keys(D.trees)).catch(() => {}); listeners.forEach(f => f()); }
    return changed;
  }
  function addTreeRowDry(r) { let dd = {}; try { dd = Safe.tree(Object.assign({ name: r.name }, r.data || {})); delete dd.name; } catch (_) {} return Object.assign({ people: {}, photos: [], events: [], sources: [], log: [], privacy: 'private', link: null }, dd); }

  /* ---------- Súwretler ---------- */
  async function putImg(dataUrl, treeId) {
    const id = rid('im_'), u = me(); IMG.set(id, dataUrl);
    try {
      const t = treeId && D.trees[treeId];
      if (t && writable(t)) await pushTree(t);
      const { error } = await sb.from('images').insert({ id, tree_id: treeId || null, owner_id: u.id, data: dataUrl });
      if (error) throw error;
    } catch (e) { IMG.delete(id); throw new Error('Súwret saqlanbadı: ' + errMsg(e)); }
    return id;
  }
  async function delImg(id) { if (!id || !String(id).startsWith('im_')) return; IMG.delete(id); try { await sb.from('images').delete().eq('id', id); } catch (_) {} }
  const imgSrc = ref => !ref ? null : String(ref).startsWith('im_') ? (IMG.get(ref) || null) : (Safe.imgRef(String(ref)) || null);

  /* ---------- Akkaunt ---------- */
  const me = () => D.session && D.users[D.session.uid] || null;
  function startSession(method) {
    const u = me(); u.lastLogin = Date.now();
    (u.sessions = u.sessions || []).unshift({ at: Date.now(), method, ua: navigator.userAgent.slice(0, 120) });
    u.sessions.length = Math.min(u.sessions.length, 10); save();
  }
  const mapAuthErr = e => errMsg(e);
  const needCfg = () => { if (!sb) throw new Error('Server sazlanbaǵan (config.js)'); };
  async function register({ name, email, pass }) {
    needCfg(); email = (email || '').trim().toLowerCase(); name = (name || '').trim();
    if (!name) throw new Error('Atıńızdı jazıń');
    if (!emailOk(email)) throw new Error('Email nadurıs jazılǵan');
    if (!Safe.passOk(pass) || Safe.passWeak(pass)) throw new Error(Safe.PASS_MSG);
    const { data, error } = await sb.auth.signUp({ email, password: pass, options: { data: { name }, emailRedirectTo: location.origin + location.pathname } });
    if (error) throw new Error(mapAuthErr(error));
    if (data.user && Array.isArray(data.user.identities) && !data.user.identities.length) throw new Error('Bul email menen akkaunt burınnan bar');
    if (!data.session) return { needsConfirm: true };
    await hydrate(data.session); markTg(); startSession('email'); return { user: me() };
  }
  async function login({ email, pass }) {
    needCfg(); email = (email || '').trim().toLowerCase();
    const { data, error } = await sb.auth.signInWithPassword({ email, password: pass || '' });
    if (error) throw new Error(mapAuthErr(error));
    await hydrate(data.session); markTg(); startSession('email'); return me();
  }
  async function callTg(body) {
    const { data, error } = await sb.functions.invoke(CFG.TG_FUNCTION || 'tg-auth', { body });
    if (error) {
      const st = error.context && error.context.status;
      if (error.name === 'FunctionsFetchError' || st === 404) throw new Error('Telegram arqalı kiriw ele sazlanbaǵan: serverde «tg-auth» funkciyası joq yamasa baylanıs úzildi.');
      let m = errMsg(error); try { m = (await error.context.json()).error || m; } catch (_) {}
      throw new Error(errMsg({ message: m }));
    }
    if (data && data.error) throw new Error(data.error);
    return data;
  }
  async function tgLogin(initData) {
    needCfg(); if (!initData) throw new Error('Telegram maǵlıwmatı tabılmadı');
    const { token_hash } = await callTg({ initData });
    const { data, error } = await sb.auth.verifyOtp({ token_hash, type: 'magiclink' });
    if (error) throw new Error(mapAuthErr(error));
    await hydrate(data.session);
    const want = curTg(), u = me();
    if (want && u && u.tg && String(u.tg.id) !== want) { await sb.auth.signOut(); D = blank(); throw new Error('Telegram akkaunt sáykes kelmedi. Qaytadan urınıp kóriń.'); }
    localStorage.removeItem('shejire.noauto'); markTg(); startSession('telegram'); return me();
  }
  async function linkTelegram(initData) {
    await callTg({ initData, link: true });
    const { data } = await sb.auth.getSession(); await hydrate(data.session);
  }
  async function logout() {
    try { await flush(); } catch (_) {}
    try { if (sb) await sb.auth.signOut(); } catch (_) {}
    try { localStorage.setItem('shejire.noauto', '1'); localStorage.removeItem('shejire.tgid'); } catch (_) {}
    D = blank(); IMG = new Map(); synced = {}; pushQ = {}; isAdminFlag = false; syncedProfile = '';
  }
  async function changePass(oldP, newP) {
    const u = me();
    if (!Safe.passOk(newP) || Safe.passWeak(newP)) throw new Error(Safe.PASS_MSG);
    if (u.email) { const { error } = await sb.auth.signInWithPassword({ email: u.email, password: oldP || '' }); if (error) throw new Error('Házirgi parol qáte'); }
    const { error } = await sb.auth.updateUser({ password: newP }); if (error) throw new Error(mapAuthErr(error));
    u.passChangedAt = Date.now(); save();
  }
  async function setNewPass(newP) {
    if (!Safe.passOk(newP) || Safe.passWeak(newP)) throw new Error(Safe.PASS_MSG);
    const { error } = await sb.auth.updateUser({ password: newP }); if (error) throw new Error(mapAuthErr(error)); recovery = false;
  }
  async function resetPassword(email) {
    needCfg(); email = (email || '').trim().toLowerCase(); if (!emailOk(email)) throw new Error('Email nadurıs jazılǵan');
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }); if (error) throw new Error(mapAuthErr(error));
  }
  async function setEmail(email, pass) {
    email = (email || '').trim().toLowerCase();
    if (!emailOk(email)) throw new Error('Email nadurıs jazılǵan');
    if (!Safe.passOk(pass) || Safe.passWeak(pass)) throw new Error(Safe.PASS_MSG);
    const { error } = await sb.auth.updateUser({ email, password: pass }, { emailRedirectTo: location.origin + location.pathname });
    if (error) throw new Error(mapAuthErr(error));
    return { pending: true };
  }
  function updateMe(patch) { Object.assign(me(), patch); save(); }
  async function deleteAccount() {
    const { error } = await sb.rpc('delete_my_account'); if (error) throw new Error(errMsg(error));
    await logout();
  }
  const isAdmin = () => isAdminFlag;
  const recovering = () => recovery;

  /* ---------- Sazlawlar ---------- */
  const pref = (k, d) => { const u = me(); const p = u && D.prefs[u.id]; return p && k in p ? p[k] : d; };
  const setPref = (k, v) => { const u = me(); if (!u) return; (D.prefs[u.id] = D.prefs[u.id] || {})[k] = v; save(); };

  /* ---------- PIN qulıp ---------- */
  async function setPin(pin) { const u = me(); if (!pin) { delete u.pin; delete u.pinSalt; save(); return; } u.pinSalt = rid('p_'); u.pin = await hashPass(pin, u.pinSalt); save(); }
  async function checkPin(pin) { const u = me(); return !!u && !!u.pin && (await hashPass(pin, u.pinSalt)) === u.pin; }

  /* ---------- Shejireler hám ruxsatlar ---------- */
  // self = tek óz kartochkasın ózgertiwshi (kórip aladı, qosa/óshire almaydı)
  const ROLES = { owner: 4, edit: 3, add: 2, view: 1, self: 1 };
  const ROLE_NAMES = { owner: 'Iyesi', edit: 'Redaktor', add: 'Qosıwshı', view: 'Kóriwshi', self: 'Óz maǵlıwmatın kirgiziwshi' };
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
    if (isAdminFlag) return 'owner';
    if (t.ownerId === u.id) return 'owner';
    return t._role || null;
  }
  const can = (t, need) => (ROLES[roleIn(t)] || 0) >= ROLES[need];
  const canEditPerson = (t, pid) => !!t && (can(t, 'edit') || (!!roleIn(t) && (t._myPersons || []).includes(pid)));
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
    D.trees[id] = { id, name: (name || '').trim() || 'Meniń shejirem', ownerId: u.id, createdAt: Date.now(), updatedAt: Date.now(), privacy: 'private', members: [], grants: [], people: {}, photos: [], events: [], sources: [], log: [], link: null };
    log(D.trees[id], 'Shejire dúzildi', D.trees[id].name);
    setActive(id); save();
    return D.trees[id];
  }
  async function deleteTree(id, silent) {
    const t = D.trees[id]; if (!t) return;
    if (synced[id] !== undefined) { const { error } = await sb.from('trees').delete().eq('id', id); if (error) throw new Error(errMsg(error)); }
    const imgs = [...Object.values(t.people).map(p => p.photo), ...t.photos.map(p => p.img)];
    imgs.forEach(i => IMG.delete(i));
    delete D.trees[id]; delete synced[id];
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

  /* ---------- Xabarlandırıwlar ---------- */
  function notify(uid, n) { // tek usı akkauntqa (basqa adamlarǵa xabardı server jiberedi)
    (D.notifs[uid] = D.notifs[uid] || []).unshift(Object.assign({ id: rid('n_'), at: Date.now(), read: false }, n));
  }
  const notifs = () => { const u = me(); return u ? (D.notifs[u.id] || []) : []; };
  const readSet = () => new Set(pref('readAuto', []));
  const isUuid = s => /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(s);
  function markRead(ids) {
    const u = me(); if (!u) return;
    const srv = [];
    (D.notifs[u.id] || []).forEach(n => { if (!ids || ids.includes(n.id)) { n.read = true; if (isUuid(n.id)) srv.push(n.id); } });
    if (srv.length) sb.from('notifs').update({ read: true }).in('id', srv).then(() => {});
    const rs = readSet(); (ids || []).forEach(i => { if (!isUuid(i)) rs.add(i); });
    setPref('readAuto', [...rs].slice(-500)); save();
  }

  /* ---------- Bólisiw hám ruxsatlar (server arqalı) ---------- */
  async function loadAccess(t) {
    const { data, error } = await sb.rpc('get_tree_access', { p_tree: t.id });
    if (error) throw new Error(errMsg(error));
    t.members = data.members || []; t.grants = data.grants || []; return t;
  }
  async function shareTree(t, key, role) {
    if (!(key || '').trim()) throw new Error('Email, @username yamasa Telegram ID jazıń');
    await flush(); const { error } = await sb.rpc('share_tree', { p_tree: t.id, p_key: key, p_role: role });
    if (error) throw new Error(errMsg(error)); log(t, 'Ruxsat berildi', `${memberKey(key)} — ${ROLE_NAMES[role]}`); touch(t); await loadAccess(t);
  }
  async function unshareTree(t, key) {
    const { error } = await sb.rpc('unshare_tree', { p_tree: t.id, p_key: key }); if (error) throw new Error(errMsg(error));
    log(t, 'Ruxsat alıp taslandı', key); touch(t); await loadAccess(t);
  }
  async function setPersonAccess(t, personId, key, on) {
    if (on && !(key || '').trim()) throw new Error('Email, @username yamasa Telegram ID jazıń');
    await flush(); const { error } = await sb.rpc('set_person_access', { p_tree: t.id, p_person: personId, p_key: key, p_on: on });
    if (error) throw new Error(errMsg(error));
    if (writable(t)) { log(t, on ? 'Kartochkaǵa ruxsat berildi' : 'Kartochkadan ruxsat alındı', `${shortName(t.people[personId])} — ${memberKey(key)}`); touch(t); }
    await loadAccess(t);
  }
  // Tek óz kartochkasın ózgertiw (server tek ruxsat etilgen maydanlardı qabıllaydı)
  async function updateOwnPerson(t, personId, patch) {
    await flush();
    const { data, error } = await sb.rpc('update_own_person', { p_tree: t.id, p_person: personId, p_patch: patch });
    if (error) throw new Error(errMsg(error));
    t.people[personId] = Object.assign(t.people[personId] || {}, data); t.updatedAt = Date.now();
    if (synced[t.id] !== undefined) synced[t.id] = treeSig(t);
    listeners.forEach(f => f()); return t.people[personId];
  }

  /* ---------- Admin ---------- */
  const rpc = async (fn, args) => { const { data, error } = await sb.rpc(fn, args); if (error) throw new Error(errMsg(error)); return data; };
  const admin = {
    overview: () => rpc('admin_overview'),
    audit: () => rpc('admin_audit', { p_limit: 60 }),
    setBlocked: (uid, b) => rpc('admin_set_blocked', { p_user: uid, p_blocked: b }),
    deleteUser: uid => rpc('admin_delete_user', { p_user: uid }),
    setOwner: (tid, uid) => rpc('admin_set_owner', { p_tree: tid, p_user: uid }),
    async openTree(id) {
      if (!D.trees[id]) {
        const { data, error } = await sb.from('trees').select('*').eq('id', id).single(); if (error) throw new Error(errMsg(error));
        const t = addTreeRow(Object.assign({ role: 'owner', my_persons: [] }, data)); t._opened = true;
        imgReady = loadImages([id]).catch(() => {});
      }
      setActive(id); return D.trees[id];
    },
    async deleteTree(id) { const { error } = await sb.from('trees').delete().eq('id', id); if (error) throw new Error(errMsg(error)); delete D.trees[id]; delete synced[id]; },
  };

  /* ---------- Eksport / import ---------- */
  function exportTree(t, { images = true } = {}) {
    const clone = JSON.parse(JSON.stringify(t));
    ['_viewOnly', '_role', '_myPersons', '_opened', 'grants'].forEach(k => delete clone[k]);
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
  async function importTree(pkg) {
    if (!pkg || pkg.format !== 'shejire' || !pkg.tree) throw new Error('Bul SHEJIRE faylı emes');
    if (JSON.stringify(pkg).length > 40e6) throw new Error('Fayl júdá úlken');
    const u = me(), t = Safe.tree(pkg.tree);
    Object.assign(t, { id: rid('t_'), ownerId: u.id, members: [], grants: [], log: [], createdAt: Date.now(), photos: t.photos || [], events: t.events || [], sources: t.sources || [], updatedAt: Date.now() });
    delete t._viewOnly;
    const imgs = {}; const rawImgs = pkg.images && typeof pkg.images === 'object' ? pkg.images : {}; const keep = {};
    for (const k of Object.keys(rawImgs).slice(0, 600)) { if (!/^im_[\w-]{3,60}$/.test(k)) continue; const clean = await Safe.reencode(rawImgs[k]); if (clean) imgs[k] = clean; }   // haqıyqıy súwret ekenin tekseredi
    Object.values(t.people).forEach(p => { if (p.photo && imgs[p.photo]) keep[p.photo] = 1; });
    t.photos.forEach(p => { if (p.img && imgs[p.img]) keep[p.img] = 1; });
    D.trees[t.id] = t; log(t, 'Fayldan júklendi', t.name);
    await pushTree(t);                                    // aldın shejire serverde payda bolsın
    const map = {};
    for (const old of Object.keys(keep)) map[old] = await putImg(imgs[old], t.id);
    Object.values(t.people).forEach(p => { if (map[p.photo]) p.photo = map[p.photo]; });
    t.photos.forEach(p => { if (map[p.img]) p.img = map[p.img]; });
    setActive(t.id); save();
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
    if (txt.length > 8e6) throw new Error('Silteme júdá úlken');
    const pkg = JSON.parse(txt);
    if (!pkg || pkg.format !== 'shejire' || !pkg.tree) throw new Error('Silteme buzılǵan');
    const tr = Safe.tree(pkg.tree); tr._viewOnly = true;
    return tr;
  }

  return {
    configured, load, flush, refresh, onChange, rid, get D() { return D; }, get loadError() { return loadError; },
    putImg, delImg, imgSrc, imagesReady, emailOk,
    me, register, login, tgLogin, linkTelegram, logout, changePass, setNewPass, resetPassword, setEmail, updateMe, deleteAccount, isAdmin, recovering, ADMIN_EMAIL,
    pref, setPref, setPin, checkPin,
    ROLES, ROLE_NAMES, roleIn, can, canEditPerson, myTrees, activeTree, setActive, setViewTree, createTree, deleteTree, touch, log,
    fullName, shortName, savePerson, deletePerson, saveItem, deleteItem,
    notify, notifs, readSet, markRead, memberKey, loadAccess, shareTree, unshareTree, setPersonAccess, updateOwnPerson, admin,
    exportTree, importTree, packLink, unpackLink, save,
  };
})();
