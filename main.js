/* =====================================================================
   QABÍQ — marshrutlar, navigaciya, kiriw, Telegram Mini App
   ===================================================================== */
window.APP = (() => {
  'use strict';
  const { h, ic, $, $$ } = UI;
  const PAGES = window.PAGES = window.PAGES || {};
  let F = null, FT = null, FV = 0;

  /* Shejire dúzilisi (keshlenedi) */
  let ver = 0; Store.onChange(() => { ver++; });
  function forest(t) { if (t !== FT || FV !== ver) { F = ENG.build(t); FT = t; FV = ver; } return F; }

  /* ---------- Tema ---------- */
  function applyTheme() {
    let th = Store.me() ? Store.pref('theme', 'dark') : 'dark';
    if (th === 'auto') th = UI.inTG ? UI.tg.colorScheme : (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.dataset.theme = th;
    document.documentElement.dataset.orn = Store.me() ? Store.pref('orn', 'full') : 'full';
    const bg = th === 'light' ? '#f3ead8' : '#0e0c0b';
    $('meta[name=theme-color]').content = bg;
    if (UI.tgv('6.9')) { try { UI.tg.setHeaderColor(bg); UI.tg.setBackgroundColor(bg); } catch (_) {} }
    if (UI.tgv('7.10')) { try { UI.tg.setBottomBarColor(bg); } catch (_) {} }
  }

  /* ---------- Marshrut ---------- */
  function parse() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, qs] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    return { name: parts[0] || 'home', arg: parts.slice(1).join('/'), query: new URLSearchParams(qs || '') };
  }
  const go = (path) => { location.hash = '#/' + path.replace(/^\/?/, ''); };

  const NAV = [
    ['home', 'Bas bet', 'home'], ['tree', 'Shejirem', 'tree'], ['members', 'Shańaraq aǵzaları', 'users'],
    ['photos', 'Foto arxiv', 'photo'], ['events', 'Tariyxıy waqıyalar', 'clock'], ['add', 'Shejire dúziw', 'build'],
    ['sources', 'Maǵlıwmatlar hám derekler', 'book'], ['me', 'Jeke profil', 'user'], ['settings', 'Sazlawlar', 'gear'],
  ];

  /* ---------- Qabıq ---------- */
  function shell() {
    const u = Store.me();
    const side = h('aside', { class: 'side' },
      h('div', { class: 'side-in' },
        h('a', { class: 'logo', href: '#/', html: ORN.emblem('') + '<span><b>SHEJIRE</b><small>Qaraqalpaq miyrası</small></span>', style: { textDecoration: 'none', color: 'inherit' } }),
        h('button', { class: 'treesw', id: 'treesw', onclick: treeSwitcher }),
        h('nav', { class: 'nav', 'aria-label': 'Tiykarǵı menyu' },
          NAV.slice(0, 7).map(([r, l, i]) => h('a', { href: '#/' + (r === 'home' ? '' : r), 'data-r': r, html: ic(i) + `<span>${l}</span>` })),
          h('div', { class: 'nav-h' }, 'Akkaunt'),
          NAV.slice(7).map(([r, l, i]) => h('a', { href: '#/' + r, 'data-r': r, html: ic(i) + `<span>${l}</span>` })),
          h('a', { href: '#/share', 'data-r': 'share', html: ic('share') + '<span>Shejireni bólisiw</span>' }),
          h('a', { href: '#/security', 'data-r': 'security', html: ic('shield') + '<span>Qáwipsizlik</span>' }),
          Store.isAdmin() ? h('a', { href: '#/admin', 'data-r': 'admin', html: ic('crown') + '<span>Admin paneli</span>' }) : null),
        h('div', { class: 'side-foot' }, 'Avtorı: Keljanov Nurmuxammeddin')),
      h('div', { class: 'orn-v dark' }));

    const search = h('div', { class: 'gsearch', id: 'gsearch' },
      UI.icon('search'), h('input', { type: 'search', placeholder: 'Shejireden izlew: atı, familiyası', 'aria-label': 'Izlew', autocomplete: 'off' }),
      h('div', { class: 'gres', hidden: true }));
    const top = h('header', { class: 'top' },
      h('div', { class: 'top-in' },
        h('a', { class: 'mlogo', href: '#/', html: ORN.emblem('') + '<b>SHEJIRE</b>', style: { textDecoration: 'none', color: 'inherit' } }),
        search,
        h('div', { class: 'top-actions' },
          SCRIPT.switcher(),
          h('button', { class: 'ibtn mob-search', 'aria-label': 'Izlew', html: ic('search'), onclick: () => { search.classList.add('open'); $('input', search).focus(); } }),
          h('a', { class: 'ibtn', href: '#/notifications', 'aria-label': 'Xabarlandırıwlar', id: 'bell', html: ic('bell') }),
          h('a', { class: 'ibtn hide-m', href: '#/settings', 'aria-label': 'Sazlawlar', html: ic('gear') }),
          h('button', { class: 'ubtn', id: 'ubtn', 'aria-label': 'Paydalanıwshı menyusı', onclick: userMenu }))),
      h('div', { class: 'orn-h' }));

    const bnav = h('nav', { class: 'bnav', 'aria-label': 'Tómengi menyu' }, h('div', { class: 'orn-h dark' }),
      h('div', { class: 'bnav-in' },
        h('a', { href: '#/', 'data-r': 'home', html: ic('home') + 'Bas bet' }),
        h('a', { href: '#/tree', 'data-r': 'tree', html: ic('tree') + 'Shejirem' }),
        h('a', { href: '#/add', 'data-r': 'add', class: 'add', 'aria-label': 'Adam qosıw', html: `<span class="c">${ic('plus')}</span>` }),
        h('a', { href: '#/photos', 'data-r': 'photos', html: ic('photo') + 'Arxiv' }),
        h('a', { href: '#/more', 'data-r': 'more', html: ic('menu') + 'Kóbirek', onclick: e => { e.preventDefault(); moreMenu(); } })));

    const root = h('div', { id: 'shell' }, side, top, h('main', { id: 'page', tabindex: '-1' }), bnav);
    $('#app').replaceChildren(root);
    wireSearch(search);
    document.addEventListener('pointerdown', e => { if (!search.contains(e.target)) { $('.gres', search).hidden = true; if (!e.target.closest('.mob-search')) search.classList.remove('open'); } });
    refreshChrome();
  }

  function refreshChrome() {
    const u = Store.me(); if (!u || !$('#shell')) return;
    const t = Store.activeTree();
    const sw = $('#treesw');
    sw.innerHTML = `<span class="t"><small>Aktiv shejire</small><b></b></span>${ic('chevD')}`;
    $('b', sw).textContent = t ? t.name : 'Shejire joq';
    const ub = $('#ubtn'); ub.replaceChildren(UI.avatar({ first: u.name, photo: u.avatar, sex: 'm' }, 32), h('b', null, u.name));
    const n = unreadCount();
    const bell = $('#bell'); bell.innerHTML = ic('bell') + (n ? `<span class="dot">${n > 9 ? '9+' : n}</span>` : '');
  }

  function wireSearch(box) {
    const inp = $('input', box), res = $('.gres', box);
    inp.addEventListener('input', () => {
      const t = Store.activeTree(), q = UI.norm(inp.value.trim());
      if (!t || !q) { res.hidden = true; return; }
      const toks = q.split(/\s+/);
      const hits = Object.values(t.people).filter(p => { const s = UI.norm([Store.fullName(p), p.place, p.ruw, ENG.years(p)].join(' ')); return toks.every(x => s.includes(x)); }).slice(0, 12);
      res.replaceChildren(...(hits.length ? hits.map(p => h('button', { class: 'pcard', onclick: () => { res.hidden = true; inp.value = ''; box.classList.remove('open'); go('person/' + p.id); } },
        UI.avatar(p, 40), h('span', { class: 't' }, h('b', null, Store.fullName(p)), h('small', null, [ENG.years(p), p.place].filter(Boolean).join(' · ') || '—')))) : [h('div', { class: 'empty', style: { padding: '20px' } }, 'Hesh kim tabılmadı')]));
      res.hidden = false;
    });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('button', res); b && b.click(); } });
  }

  function treeSwitcher() {
    const list = Store.myTrees(), cur = Store.activeTree();
    const m = UI.modal({ title: 'Shejirelerim', body: [
      h('div', { style: { display: 'grid', gap: '6px' } }, list.map(t => h('button', { class: 'pcard', style: cur && cur.id === t.id ? { background: 'var(--surface-2)' } : null, onclick: () => { Store.setActive(t.id); m.close(); refreshChrome(); route(); } },
        h('span', { class: 'av', style: { '--s': '40px' }, html: ORN.emblem('', 'style="width:26px;height:26px;color:var(--gold)"') }),
        h('span', { class: 't' }, h('b', null, t.name), h('small', null, `${Object.keys(t.people).length} adam · ${Store.ROLE_NAMES[Store.roleIn(t)]}`)),
        cur && cur.id === t.id ? h('span', { html: ic('check'), style: { color: 'var(--gold)' } }) : null))),
    ], actions: [{ label: 'Jańa shejire', kind: 'pri', onClick: c => { c(); PAGES.newTreeModal(); } }] });
  }

  function userMenu() {
    const u = Store.me();
    const m = UI.modal({ title: u.name, body: h('div', { style: { display: 'grid', gap: '4px' } },
      [['me', 'user', 'Jeke profil'], ['settings', 'gear', 'Sazlawlar'], ['security', 'shield', 'Qáwipsizlik'], ['share', 'share', 'Shejireni bólisiw'], ['notifications', 'bell', 'Xabarlandırıwlar']].concat(Store.isAdmin() ? [['admin', 'crown', 'Admin paneli']] : []).map(([r, i, l]) =>
        h('a', { class: 'pcard', href: '#/' + r, style: { textDecoration: 'none', color: 'inherit' }, onclick: () => m.close(), html: `<span class="ibtn" style="width:38px;height:38px">${ic(i)}</span><span class="t"><b>${l}</b></span>` })),
      h('button', { class: 'pcard', style: { color: 'var(--danger)' }, onclick: async () => { m.close(); if (await UI.confirm('Akkaunttan shıǵasız ba?', { ok: 'Shıǵıw' })) logout(); }, html: `<span class="ibtn" style="width:38px;height:38px;color:var(--danger)">${ic('logout')}</span><span class="t"><b>Shıǵıw</b></span>` })) });
  }

  function moreMenu() {
    const items = [['members', 'users', 'Aǵzalar'], ['events', 'clock', 'Waqıyalar'], ['sources', 'book', 'Derekler'], ['kin', 'heart', 'Tuwıslıq'], ['share', 'share', 'Bólisiw'], ['notifications', 'bell', 'Xabarlar'], ['me', 'user', 'Profil'], ['settings', 'gear', 'Sazlawlar'], ['security', 'shield', 'Qáwipsizlik']].concat(Store.isAdmin() ? [['admin', 'crown', 'Admin']] : []);
    const m = UI.modal({ title: 'Barlıq bólimler', body: h('div', { class: 'more-grid' }, items.map(([r, i, l]) => h('a', { href: '#/' + r, onclick: () => m.close(), html: ic(i) + l }))) });
  }

  /* ---------- Xabarlandırıwlar (avtomat + saqlanǵan) ---------- */
  function autoNotifs() {
    const out = []; if (!Store.pref('notifyBdays', true)) return out;
    Store.myTrees().forEach(t => Object.values(t.people).forEach(p => {
      if (!p.dead) { const a = ENG.nextAnniv(p.birth); if (a && a.days <= 7) out.push({ id: `bd:${t.id}:${p.id}:${a.year}`, kind: 'bday', at: Date.now() - a.days, days: a.days, title: `${Store.shortName(p)} — tuwılǵan kún${a.n ? ` (${a.n} jas)` : ''}`, text: `${ENG.dayWord(a.days)} · ${t.name}`, person: p.id, tree: t.id }); }
      else { const a = ENG.nextAnniv(p.death); if (a && a.days <= 7) out.push({ id: `mem:${t.id}:${p.id}:${a.year}`, kind: 'mem', at: Date.now() - a.days, days: a.days, title: `${Store.shortName(p)} — eske alıw kúni`, text: `${ENG.dayWord(a.days)} · qaytıs bolǵanına ${a.n || '?'} jıl`, person: p.id, tree: t.id }); }
    }));
    const rs = Store.readSet(); out.forEach(n => n.read = rs.has(n.id));
    return out.sort((a, b) => a.days - b.days);
  }
  const allNotifs = () => [...autoNotifs(), ...Store.notifs()];
  const unreadCount = () => allNotifs().filter(n => !n.read).length;

  /* ---------- Marshrutlaw ---------- */
  const PUBLIC = ['login', 'register', 'view'];
  let locked = false, autoTried = false;
  async function route() {
    if (locked) return;
    const r = parse();
    UI.$$('.mback').forEach(m => m.remove());
    // kóriw siltemesi (login kerek emes)
    if (r.name === 'view') return PAGES.view(r);
    Store.setViewTree(null);
    const u = Store.me();
    if (!u) {
      if (UI.inTG && UI.tg.initData && !localStorage.getItem('shejire.noauto') && !autoTried) {
        autoTried = true;
        try { await Store.tgLogin(UI.tg.initData); applyTheme(); return route(); } catch (e) { PAGES.authError = e.message; }
      }
      if (!PUBLIC.includes(r.name)) { if (r.name !== 'home') sessionStorage.setItem('shejire.next', location.hash); return PAGES.auth(r.name === 'register' ? 'register' : 'login'); }
      return PAGES.auth(r.name);
    }
    if (r.name === 'login' || r.name === 'register') return go('');
    if (!$('#shell')) shell();
    const t = Store.activeTree();
    const page = $('#page');
    const need = ['home', 'tree', 'members', 'person', 'add', 'edit', 'photos', 'events', 'sources', 'kin', 'share'];
    if (r.name === 'admin' && !Store.isAdmin()) return go('');
    let el;
    try {
      if (!t && need.includes(r.name)) el = PAGES.onboard();
      else {
        const fn = PAGES[r.name] || PAGES.notfound;
        const ctx = { t, F: t ? forest(t) : null, r, role: t ? Store.roleIn(t) : null, can: need => t ? Store.can(t, need) : false, canEditPerson: id => Store.canEditPerson(t, id) };
        el = await fn(ctx);
      }
    } catch (e) { console.error(e); el = h('div', { class: 'page' }, h('div', { class: 'card empty' }, h('h3', null, 'Qáte júz berdi'), h('p', null, e.message || String(e)))); }
    page.replaceChildren(el);
    page.scrollTop = 0; window.scrollTo(0, 0);
    $$('.nav a, .bnav a').forEach(a => a.classList.toggle('on', a.dataset.r === r.name || (r.name === 'person' && a.dataset.r === 'members') || (r.name === 'edit' && a.dataset.r === 'add')));
    refreshChrome();
    tgBack(r.name !== 'home');
  }
  function rerender() { route(); }

  async function logout() { await Store.logout(); $('#app').replaceChildren(); autoTried = true; location.hash = '#/login'; applyTheme(); route(); }

  /* ---------- Telegram ---------- */
  let backOn = false;
  function tgBack(show) {
    if (!UI.tgv('6.1')) return;
    try { (show || UI.hasModal()) ? UI.tg.BackButton.show() : UI.tg.BackButton.hide(); backOn = show; } catch (_) {}
  }
  document.addEventListener('modal-change', () => tgBack(backOn));

  /* ---------- PIN qulıp ---------- */
  function lockScreen() {
    return new Promise(res => {
      locked = true;
      const inp = UI.input({ type: 'password', inputmode: 'numeric', maxlength: 8, placeholder: 'PIN kod', style: { textAlign: 'center', fontSize: '22px', letterSpacing: '.4em' } });
      const err = h('div', { class: 'err', style: { color: 'var(--danger)', minHeight: '18px', textAlign: 'center' } });
      const scr = h('div', { class: 'auth', style: { gridTemplateColumns: '1fr' } }, h('div', { class: 'auth-form' }, h('form', { class: 'auth-card', style: { textAlign: 'center' }, onsubmit: async e => {
        e.preventDefault();
        if (await Store.checkPin(inp.value)) { locked = false; scr.remove(); res(); }
        else { err.textContent = 'PIN kod qáte'; inp.value = ''; UI.hap('err'); }
      } }, h('div', { html: ORN.emblem('emblem', 'style="width:90px;height:90px;margin:0 auto 18px"') }), h('h2', null, 'Qulıp'), h('p', { class: 'sub' }, 'Dawam etiw ushın PIN kodtı jazıń'), inp, err,
        h('button', { class: 'btn pri full', type: 'submit' }, 'Ashıw'),
        h('button', { class: 'btn ghost full', type: 'button', style: { marginTop: '10px' }, onclick: () => { locked = false; scr.remove(); logout(); res(); } }, 'Akkaunttan shıǵıw'))));
      $('#app').replaceChildren(scr);
      setTimeout(() => inp.focus(), 100);
    });
  }

  /* ---------- Iske túsiriw ---------- */
  async function boot() {
    ORN.install();
    if (UI.inTG) { try { UI.tg.ready(); UI.tg.expand(); if (UI.tgv('7.7')) UI.tg.disableVerticalSwipes(); UI.tg.onEvent('themeChanged', applyTheme); UI.tg.BackButton.onClick(() => { if (!UI.closeTop()) history.length > 1 ? history.back() : go(''); }); } catch (_) {} }
    const t0 = performance.now();
    if (!Store.configured) return setupScreen();
    await Store.load({ tgId: UI.inTG && UI.tg.initDataUnsafe && UI.tg.initDataUnsafe.user ? UI.tg.initDataUnsafe.user.id : null });
    if (Store.loadError) PAGES.authError = Store.loadError;
    applyTheme();
    const showLoader = !Store.me() || Store.pref('loader', true);
    const wait = showLoader ? Math.max(0, 1500 - (performance.now() - t0)) : 0;
    setTimeout(async () => {
      $('#loader').classList.add('done');
      setTimeout(() => $('#loader').remove(), 600);
      const u = Store.me();
      if (u && u.pin) await lockScreen();
      // Telegram start parametri: ?startapp=p_<id>
      const sp = UI.inTG && UI.tg.initDataUnsafe && UI.tg.initDataUnsafe.start_param;
      if (sp && !location.hash) location.hash = '#/person/' + sp;
      addEventListener('hashchange', route);
      // Telefonda (ásirese Telegram ishinde) bet yoqarı-oń jaqqa jılıp ketpesin
      const noSideScroll = () => { const se = document.scrollingElement; if (se && se.scrollLeft) se.scrollLeft = 0; };
      addEventListener('scroll', noSideScroll, { passive: true }); addEventListener('hashchange', noSideScroll);
      if (UI.inTG) UI.tg.onEvent('viewportChanged', () => { noSideScroll(); window.dispatchEvent(new Event('resize')); });
      if (/^#(access_token|error|type=|tgWebApp)/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
      await route();
      if (Store.recovering()) recoveryModal();
      setInterval(async () => { if (document.hidden || !Store.me()) return; const ch = await Store.refresh(); const nm = parse().name; if (ch && !UI.hasModal() && !['add', 'edit'].includes(nm)) route(); }, 60000);
      document.addEventListener('visibilitychange', async () => { if (document.hidden || !Store.me()) return; const ch = await Store.refresh(); const nm = parse().name; if (ch && !UI.hasModal() && !['add', 'edit'].includes(nm)) route(); });
    }, wait);
  }

  function setupScreen() {
    $('#loader') && $('#loader').remove();
    $('#app').replaceChildren(h('div', { class: 'page' }, h('div', { class: 'card empty' }, h('div', { html: ORN.emblem() }), h('h3', null, 'Server sazlanbaǵan'),
      h('p', null, 'config.js faylına Supabase SUPABASE_URL hám SUPABASE_ANON_KEY mánislerin jazıń (README faylındaǵı 1–3 qádemlerdi orınlań).'))));
  }
  function recoveryModal() {
    const a = UI.input({ type: 'password', autocomplete: 'new-password', placeholder: 'Keminde 8 belgi' }); const f = UI.field('Jańa parol', a);
    UI.modal({ title: 'Jańa parol qoyıw', body: f, actions: [{ label: 'Saqlaw', kind: 'pri', onClick: async c => { try { await Store.setNewPass(a.value); c(); UI.toast('Parol ózgertildi'); } catch (e) { f.setError(e.message); } } }] });
  }

  return { boot, go, route, rerender, refreshChrome, applyTheme, forest, logout, allNotifs, unreadCount, shell };
})();
document.addEventListener('DOMContentLoaded', APP.boot);
