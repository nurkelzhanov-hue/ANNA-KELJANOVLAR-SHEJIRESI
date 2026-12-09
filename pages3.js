/* =====================================================================
   BETLER (3): jeke profil, sazlawlar, xabarlandırıwlar, bólisiw,
   qáwipsizlik, kóriw siltemesi
   ===================================================================== */
(() => {
  'use strict';
  const { h, ic, $ } = UI;
  const PAGES = window.PAGES;
  const { head, btn, linkBtn } = PAGES._;
  const FN = Store.fullName, SN = Store.shortName;
  const row = (title, sub, control) => h('div', { class: 'set-row' }, h('div', { class: 't' }, h('b', null, title), sub ? h('small', null, sub) : null), control);
  const cardH = (title, icon, ...kids) => h('div', { class: 'card' }, h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', padding: '18px 20px 6px' } }, h('span', { html: ic(icon), style: { color: 'var(--gold)', display: 'grid' } }), h('h2', { style: { margin: 0, fontFamily: 'var(--serif)', fontSize: '24px' } }, title)), ...kids);

  /* =====================================================================
     JEKE PROFIL
     ===================================================================== */
  PAGES.me = () => {
    const u = Store.me(), t = Store.activeTree();
    const name = UI.input({ value: u.name });
    const av = h('div');
    const drawAv = () => av.replaceChildren(UI.avatar({ first: u.name, photo: u.avatar, sex: 'm' }, 96));
    drawAv();
    const profile = h('div', { class: 'card pad', style: { display: 'grid', gap: '18px' } },
      h('div', { class: 'photo-in' }, av, h('div', { style: { display: 'grid', gap: '8px' } },
        h('b', { style: { fontSize: '20px' } }, u.name),
        h('span', { class: 'muted' }, u.email || 'Email qosılmaǵan'),
        Store.isAdmin() ? h('span', { class: 'tag', style: { justifySelf: 'start' } }, 'Admin') : null,
        u.tg ? h('span', { class: 'tag', style: { justifySelf: 'start' } }, h('span', { html: ic('tg'), style: { width: '14px', display: 'grid' } }), u.tg.username ? '@' + u.tg.username : 'Telegram baylanǵan') : null,
        h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
          btn('Foto ózgertiw', 'upload', 'sec sm', async () => { const [f] = await UI.filePick(); if (!f) return; const d = await UI.readImage(f, 320, true); if (u.avatar) await Store.delImg(u.avatar); Store.updateMe({ avatar: await Store.putImg(d) }); drawAv(); APP.refreshChrome(); UI.toast('Foto saqlandı'); }),
          u.avatar ? btn('Alıp taslaw', 'trash', 'ghost sm', async () => { await Store.delImg(u.avatar); Store.updateMe({ avatar: '' }); drawAv(); APP.refreshChrome(); }) : null))),
      h('div', { class: 'frow' }, UI.field('Atı-familiyası', name), UI.field('Akkaunt ashılǵan', UI.input({ value: new Date(u.createdAt).toLocaleDateString('ru-RU'), disabled: true }))),
      h('div', null, btn('Saqlaw', 'check', 'pri', () => { if (!name.value.trim()) return UI.toast('Atıńızdı jazıń', 'err'); Store.updateMe({ name: name.value.trim() }); APP.refreshChrome(); UI.toast('Saqlandı'); })));

    // email qosıw (Telegram akkaunt ushın)
    let emailCard = null;
    if (!u.email) {
      const em = UI.input({ type: 'email', placeholder: 'email@gmail.com' }), pw = UI.input({ type: 'password', placeholder: 'Keminde 10 belgi: hárip hám san' });
      const fe = UI.field('Email', em), fp = UI.field('Parol', pw);
      emailCard = h('div', { class: 'card pad', style: { display: 'grid', gap: '14px' } }, h('h2', { style: { margin: 0, fontFamily: 'var(--serif)', fontSize: '24px' } }, 'Email arqalı kiriw'),
        h('p', { class: 'muted', style: { margin: 0 } }, 'Email hám parol qossańız, saytqa Telegramsız da kire alasız.'),
        h('div', { class: 'frow' }, fe, fp), h('div', null, btn('Email qosıw', 'plus', 'sec', async () => { fe.setError(''); fp.setError(''); try { await Store.setEmail(em.value, pw.value); UI.toast('Emailińizge tastıyıqlaw hatı jiberildi. Siltemeni basıń.'); APP.route(); } catch (e) { (/parol/i.test(e.message) ? fp : fe).setError(e.message); } })));
    }

    let tgCard = null;
    if (UI.inTG && UI.tg.initData && !u.tg && u.email) {
      tgCard = h('div', { class: 'card pad', style: { display: 'grid', gap: '12px' } }, h('h2', { style: { margin: 0, fontFamily: 'var(--serif)', fontSize: '24px' } }, 'Telegram baylaw'),
        h('p', { class: 'muted', style: { margin: 0 } }, 'Usı Telegram akkauntın email akkauntıńızǵa baylańız: Telegram arqalı kirgende de sizdiń shejireńiz ashıladı.'),
        h('div', null, btn('Telegramdı baylaw', 'tg', 'sec', async () => { try { await Store.linkTelegram(UI.tg.initData); UI.toast('Telegram baylandı'); APP.route(); } catch (e) { UI.toast(e.message, 'err'); } })));
    }
    // shejirede siz
    let meCard = null;
    if (t) {
      const map = Store.pref('meIn', {}) || {};
      const pick = UI.personPicker(t, map[t.id] || '', { placeholder: 'Shejireden ózińizdi saylań', onChange: v => { const m = Store.pref('meIn', {}) || {}; m[t.id] = v; Store.setPref('meIn', m); UI.toast(v ? 'Saylandı' : 'Tazalandı'); } });
      meCard = h('div', { class: 'card pad', style: { display: 'grid', gap: '12px' } }, h('h2', { style: { margin: 0, fontFamily: 'var(--serif)', fontSize: '24px' } }, `«${t.name}» shejiresinde siz`),
        h('p', { class: 'muted', style: { margin: 0 } }, 'Ózińizdi saylasańız, hár profilde ol adamnıń sizge kim bolatuǵını kórsetiledi.'), pick);
    }

    // shejirelerim
    const trees = Store.myTrees();
    const treeRows = h('div', null, trees.map(tr => { const role = Store.roleIn(tr), act = t && t.id === tr.id;
      return h('div', { class: 'set-row' },
        h('div', { class: 't' }, h('b', null, tr.name, act ? h('span', { class: 'tag', style: { marginLeft: '8px' } }, 'Aktiv') : null), h('small', null, `${Object.keys(tr.people).length} adam · ${tr.photos.length} foto · ${Store.ROLE_NAMES[role]}`)),
        h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap' } },
          !act ? btn('Ashıw', null, 'sec sm', () => { Store.setActive(tr.id); location.hash = '#/'; APP.route(); }) : null,
          role === 'owner' ? btn('Atın ózgertiw', 'edit', 'ghost sm', () => {
            const inp = UI.input({ value: tr.name });
            UI.modal({ title: 'Shejire atı', body: UI.field('Atı', inp), actions: [{ label: 'Biykarlaw', kind: 'ghost', onClick: c => c() }, { label: 'Saqlaw', kind: 'pri', onClick: c => { if (!inp.value.trim()) return; tr.name = inp.value.trim(); Store.log(tr, 'Atı ózgertildi', tr.name); Store.touch(tr); c(); APP.route(); } }] });
          }) : null,
          role === 'owner' ? btn('Óshiriw', 'trash', 'dng sm', async () => { if (await UI.confirm(`«${tr.name}» shejiresi hám ondaǵı barlıq maǵlıwmatlar óshirilsin be? Bul ámeldi qaytarıp bolmaydı.`, { ok: 'Óshiriw' })) { await Store.deleteTree(tr.id); UI.toast('Shejire óshirildi'); APP.route(); } }) : null)); }));
    const treesCard = cardH('Shejirelerim', 'tree', treeRows.childNodes.length ? treeRows : h('p', { class: 'muted', style: { padding: '0 20px' } }, 'Shejire joq'),
      h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', padding: '14px 20px 20px', borderTop: '1px solid var(--line)' } },
        btn('Jańa shejire', 'plus', 'pri sm', PAGES.newTreeModal), btn('Fayldan júklew', 'upload', 'ghost sm', PAGES.importFile),));

    return h('div', { class: 'page' }, head('Jeke profil', 'Meniń profilim', 'Akkaunt maǵlıwmatları hám shejirelerińiz.'),
      h('div', { class: 'grid', style: { maxWidth: '920px' } }, profile, emailCard, tgCard, meCard, treesCard));
  };

  /* =====================================================================
     SAZLAWLAR
     ===================================================================== */
  PAGES.settings = () => {
    const t = Store.activeTree();
    const look = cardH('Kórinis', 'eye',
      row('Tema', 'Qarańǵı tema — tiykarǵı premium kórinis.', UI.seg([['dark', 'Qarańǵı'], ['light', 'Jaqtı'], ['auto', 'Avto']], Store.pref('theme', 'dark'), v => { Store.setPref('theme', v); APP.applyTheme(); })),
      row('Naǵıslar', 'Milliy naǵıslardıń kórinis kúshi.', UI.seg([['full', 'Tolıq'], ['soft', 'Jumsaq']], Store.pref('orn', 'full'), v => { Store.setPref('orn', v); APP.applyTheme(); })),
      row('Ashılıw animaciyası', 'Platforma ashılǵanda logotip animaciyası kórsetilsin.', UI.toggle(Store.pref('loader', true), v => Store.setPref('loader', v))));
    const work = cardH('Shejire', 'tree',
      row('Shejirem bóliminiń kórinisi', 'Ashılǵanda qaysı kórinis tursın.', UI.seg([['tree', 'Aǵash'], ['list', 'Dizim']], Store.pref('treeView', 'tree'), v => Store.setPref('treeView', v))),
      row('Adam qosıw usılı', 'Jańa adam qosqanda baslanǵısh usıl.', UI.seg([['wizard', 'Qádem-qádem'], ['quick', 'Bir bette']], Store.pref('addMode', 'wizard'), v => Store.setPref('addMode', v))),
      row('Jıynalǵan tarmaqlar', 'Shejire aǵashındaǵı barlıq jıynalǵan tarmaqlardı ashıw.', btn('Barlıǵın ashıw', null, 'ghost sm', () => { Store.setPref('collapsed', {}); UI.toast('Barlıq tarmaqlar ashıldı'); })));
    const notif = cardH('Xabarlandırıwlar', 'bell',
      row('Tuwılǵan kúnler hám eske alıw kúnleri', '7 kún qalǵanda xabarlandırıw kórsetiledi.', UI.toggle(Store.pref('notifyBdays', true), v => { Store.setPref('notifyBdays', v); APP.refreshChrome(); })));
    const lang = cardH('Til', 'book', row('Platforma tili', 'Barlıq menyu hám jazıwlar qaraqalpaq tilinde. Latın yamasa kirill jazıwın joqarıdaǵı Lat / Кир túymesi menen almastırıwǵa boladı.', h('span', { class: 'tag' }, 'Qaraqalpaq (latın)')));
    const data = cardH('Maǵlıwmatlar', 'archive',
      row('Shejireni eksport etiw', t ? `«${t.name}» — fotolar menen birge .json faylı.` : 'Aktiv shejire joq.', btn('Júklep alıw', 'download', 'sec sm', () => { if (!t) return; UI.download(`shejire-${UI.norm(t.name).replace(/[^a-z0-9]+/g, '-')}.json`, JSON.stringify(Store.exportTree(t))); UI.toast('Fayl tayarlandı'); }, { disabled: !t || null })),
      row('Fayldan júklew', 'Eksport etilgen faylı jańa shejire bolıp qosıladı.', btn('Júklew', 'upload', 'ghost sm', PAGES.importFile)),
      row('Qurılmadaǵı keshti tazalaw', 'Usı qurılmadaǵı waqtınsha nusqa óshiriledi hám akkaunttan shıǵasız. Serverdegi maǵlıwmat saqlanadı.', btn('Tazalaw', 'trash', 'dng sm', async () => {
        if (!(await UI.confirm('Akkaunttan shıǵıp, qurılmadaǵı keshti tazalaymız ba?', { ok: 'Tazalaw' }))) return;
        try { localStorage.clear(); sessionStorage.clear(); } catch (_) {}
        await APP.logout(); location.reload();
      })));
    const about = cardH('Platforma haqqında', 'info', h('div', { style: { padding: '6px 20px 20px', display: 'grid', gap: '10px' } },
      h('p', { class: 'muted', style: { margin: 0, lineHeight: 1.6 } }, 'SHEJIRE — Qaraqalpaq xalqınıń ata-babalar tariyxın, milliy naǵısların hám shańaraq miyrasın sanlı túrde saqlawǵa arnalǵan platforma.'),
      h('p', { class: 'muted', style: { margin: 0 } }, 'Versiya 2.0 · Maǵlıwmatlar serverde qorǵalıp saqlanadı'),
      h('p', { style: { margin: 0, fontSize: '11px', letterSpacing: '.2em', color: 'var(--muted)' } }, 'Avtorı: Keljanov Nurmuxammeddin')));
    return h('div', { class: 'page' }, head('Sazlawlar', 'Sazlawlar', 'Platformanıń kórinisi, xabarlandırıwlar hám maǵlıwmatlar.'),
      h('div', { class: 'grid', style: { maxWidth: '920px' } }, look, work, notif, lang, data, about));
  };

  /* =====================================================================
     HABARLANDÍRÍWLAR
     ===================================================================== */
  PAGES.notifications = () => {
    const all = APP.allNotifs();
    const auto = all.filter(n => n.kind === 'bday' || n.kind === 'mem'), other = all.filter(n => !(n.kind === 'bday' || n.kind === 'mem'));
    const icn = { bday: 'gift', mem: 'candle', share: 'share', sys: 'info' };
    const item = n => h('button', { class: 'nt' + (n.read ? '' : ' unread'), onclick: () => {
      Store.markRead([n.id]);
      if (n.tree && Store.D.trees[n.tree]) Store.setActive(n.tree);
      if (n.person) location.hash = '#/person/' + n.person; else if (n.tree) location.hash = '#/'; else APP.route();
    } }, h('span', { class: 'ni', html: ic(icn[n.kind] || 'bell') }), h('span', { class: 't' }, h('b', null, n.title), h('small', null, [n.text, n.kind === 'bday' || n.kind === 'mem' ? '' : UI.timeAgo(n.at)].filter(Boolean).join(' · '))));
    const sec = (title, list, empty) => h('div', { class: 'card', style: { marginBottom: '16px' } }, h('div', { style: { padding: '16px 18px 4px', fontSize: '11.5px', letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--gold)', fontWeight: 800 } }, title),
      list.length ? h('div', { style: { padding: '4px' } }, list.map(item)) : h('p', { class: 'muted', style: { padding: '0 18px 12px' } }, empty));
    return h('div', { class: 'page', style: { maxWidth: '860px' } },
      head('Xabarlandırıwlar', 'Xabarlandırıwlar', 'Tuwılǵan kúnler, eske alıw kúnleri hám bólisiw boyınsha xabarlar.', [all.some(n => !n.read) ? btn('Barlıǵın oqılǵan etiw', 'check', 'ghost', () => { Store.markRead(all.map(n => n.id)); APP.route(); }) : null]),
      sec('Jaqın sáneler (7 kún)', auto, 'Keyingi 7 kúnde tuwılǵan kún yamasa eske alıw kúni joq.'),
      sec('Basqa xabarlar', other, 'Xabar joq.'));
  };

  /* =====================================================================
     BÓLISIW
     ===================================================================== */
  PAGES.share = async ({ t, role }) => {
    const owner = role === 'owner', editor = owner || role === 'edit';
    try { await Store.loadAccess(t); } catch (e) { UI.toast(e.message, 'err'); }
    const wrap = h('div', { class: 'grid', style: { maxWidth: '920px' } });
    const redraw = () => APP.rerender();
    const fail = e => UI.toast(e.message || String(e), 'err');

    /* ---- 1. Shejirege kiriw ruxsatları (tek iyesi) ---- */
    let access = null;
    if (owner) {
      const key = UI.input({ placeholder: 'Email, @username yamasa Telegram ID' });
      const rl = UI.select([['view', 'Kóriwshi — tek kóredi'], ['add', 'Qosıwshı — adam qosadı'], ['edit', 'Redaktor — ózgertedi hám óshiredi']], 'view');
      const fk = UI.field('Kimge', key);
      const tbody = h('tbody');
      (t.members || []).forEach(m => tbody.append(h('tr', { style: { cursor: 'default' } },
        h('td', null, h('b', null, m.key), h('div', { class: 'muted', style: { fontSize: '12px' } }, UI.timeAgo(m.addedAt))),
        h('td', null, (() => { const sel = UI.select([['view', 'Kóriwshi'], ['add', 'Qosıwshı'], ['edit', 'Redaktor']], m.role, { class: 'inp role-sel' }); sel.addEventListener('change', async () => { try { await Store.shareTree(t, m.key, sel.value); UI.toast('Ruxsat ózgertildi'); } catch (e) { fail(e); } }); return sel; })()),
        h('td', { style: { textAlign: 'right' } }, h('button', { class: 'ibtn', style: { width: '36px', height: '36px', color: 'var(--danger)', marginLeft: 'auto' }, 'aria-label': 'Ruxsattı alıp taslaw', html: ic('x'), onclick: async () => { if (await UI.confirm(`${m.key} ushın ruxsat alıp taslansın ba?`, { ok: 'Alıp taslaw' })) { try { await Store.unshareTree(t, m.key); redraw(); } catch (e) { fail(e); } } } })))));
      if (!(t.members || []).length) tbody.append(h('tr', null, h('td', { colspan: 3 }, h('span', { class: 'muted' }, 'Házirshe shejireni tek siz kóresiz.'))));
      access = cardH('Shejireni kóriw / redaktorlaw ruxsatı', 'users', h('div', { style: { padding: '4px 20px 20px', display: 'grid', gap: '14px' } },
        h('p', { class: 'muted', style: { margin: 0, lineHeight: 1.55 } }, 'Bul ruxsat pútkil shejireni kóriwge (yamasa redaktorlawǵa) beriledi. Tuwısqanlarıńız tek óz maǵlıwmatın kirgizsin desańız, tómendegi «Óz maǵlıwmatın kirgiziw» bólimin paydalanıń.'),
        h('div', { class: 'frow' }, fk, UI.field('Ruxsat', rl)),
        h('div', null, btn('Ruxsat beriw', 'plus', 'pri', async () => { fk.setError(''); try { await Store.shareTree(t, key.value, rl.value); UI.toast('Ruxsat berildi'); redraw(); } catch (e) { fk.setError(e.message); } })),
        h('div', { class: 'card', style: { overflowX: 'auto', boxShadow: 'none' } }, h('table', { class: 'ltable' }, h('thead', null, h('tr', null, h('th', null, 'Paydalanıwshı'), h('th', null, 'Ruxsat'), h('th', null, ''))), tbody))));
    }

    /* ---- 2. Óz kartochkasın toltırıw ruxsatı (hár adamǵa bólek) ---- */
    const mine = t._myPersons || [];
    let grantCard = null;
    if (editor || mine.length) {
      const reach = new Set();
      mine.forEach(id => { const x = t.people[id]; if (!x) return; reach.add(id); [x.fatherId, x.motherId, ...(x.spouses || [])].forEach(i => i && reach.add(i));
        Object.values(t.people).forEach(c => { if (c.fatherId === id || c.motherId === id) reach.add(c.id); if (c.id !== id && ((x.fatherId && c.fatherId === x.fatherId) || (x.motherId && c.motherId === x.motherId))) reach.add(c.id); }); });
      const who = UI.personPicker(t, '', { placeholder: editor ? 'Qaysı adamnıń kartochkası' : 'Jaqın tuwısqanıńızdı saylań', filter: p => editor || reach.has(p.id) });
      const key = UI.input({ placeholder: 'Email, @username yamasa Telegram ID' });
      const fw = UI.field('Kartochka', who), fk = UI.field('Kimge (sol adamnıń emaili yamasa Telegramı)', key);
      const tbody = h('tbody');
      (t.grants || []).forEach(g => { const p = t.people[g.personId]; if (!p) return;
        tbody.append(h('tr', { style: { cursor: 'default' } }, h('td', null, h('b', null, Store.fullName(p))), h('td', null, g.key, h('div', { class: 'muted', style: { fontSize: '12px' } }, UI.timeAgo(g.addedAt))),
          h('td', { style: { textAlign: 'right' } }, (editor || g.mine) ? h('button', { class: 'ibtn', style: { width: '36px', height: '36px', color: 'var(--danger)', marginLeft: 'auto' }, 'aria-label': 'Ruxsattı alıp taslaw', html: ic('x'), onclick: async () => { if (await UI.confirm(`${g.key} ushın ruxsat alıp taslansın ba?`, { ok: 'Alıp taslaw' })) { try { await Store.setPersonAccess(t, g.personId, g.key, false); redraw(); } catch (e) { fail(e); } } } }) : null))); });
      if (!tbody.childNodes.length) tbody.append(h('tr', null, h('td', { colspan: 3 }, h('span', { class: 'muted' }, 'Házirshe hesh kimge berilmegen.'))));
      grantCard = cardH('Óz maǵlıwmatın kirgiziw ruxsatı', 'user', h('div', { style: { padding: '4px 20px 20px', display: 'grid', gap: '14px' } },
        h('p', { class: 'muted', style: { margin: 0, lineHeight: 1.55 } }, editor
          ? 'Adamdı hám sol adamnıń email yamasa Telegramın kórsetiń. Ol kirgennen keyin tek óz kartochkasındaǵı maǵlıwmatlardı (atı, sánesi, ornı, fotosı, ómirbayanı) kirgize aladı. Basqa adamlardı, baylanıslardı hám shejireniń qalǵan bólimin ózgerte almaydı.'
          : 'Siz óz jaqınlarıńızǵa (ata-anası, joldası, aǵa-inileri, balaları) ruxsat bere alasız: olar tek óz kartochkasındaǵı maǵlıwmatlardı kirgize aladı. Basqa nárseni ózgerte almaydı.'),
        h('div', { class: 'frow' }, fw, fk),
        h('div', null, btn('Ruxsat beriw', 'plus', 'pri', async () => { fw.setError(''); fk.setError(''); if (!who.getValue()) return fw.setError('Kartochkanı saylań'); try { await Store.setPersonAccess(t, who.getValue(), key.value, true); UI.toast('Ruxsat berildi'); redraw(); } catch (e) { fk.setError(e.message); } })),
        h('div', { class: 'card', style: { overflowX: 'auto', boxShadow: 'none' } }, h('table', { class: 'ltable' }, h('thead', null, h('tr', null, h('th', null, 'Kartochka'), h('th', null, 'Kimge'), h('th', null, ''))), tbody))));
    }

    /* ---- 3. Silteme hám fayl (tek iyesi) ---- */
    let linkCard = null, fileCard = null;
    if (owner) {
      const linkOut = h('div');
      const mkLink = async () => {
        const btnEl = linkOut.querySelector('button'); if (btnEl) btnEl.disabled = true;
        try {
          const code = await Store.packLink(t);
          const url = location.origin + location.pathname + '#/view/' + code;
          const inp = UI.input({ value: url, readonly: true });
          linkOut.replaceChildren(h('div', { class: 'linkbox' }, inp, btn('Kóshiriw', 'link', 'sec', () => UI.copy(url))),
            h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' } },
              h('a', { class: 'btn ghost sm', href: url, target: '_blank', rel: 'noopener' }, h('span', { html: ic('eye') }), 'Ashıp kóriw'),
              btn('Telegram arqalı jiberiw', 'tg', 'ghost sm', () => { const s = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(t.name + ' — SHEJIRE')}`; if (UI.inTG) UI.tg.openTelegramLink(s); else window.open(s, '_blank'); })),
            h('small', { class: 'muted', style: { display: 'block', marginTop: '10px' } }, `Silteme uzınlıǵı: ${url.length} belgi. Siltemeni alǵan hárkim shejireni kóre aladı — tek isenimli adamlarǵa jiberiń.`));
          Store.log(t, 'Kóriw siltemesi jasaldı', ''); Store.touch(t);
        } catch (e) { UI.toast(e.message || 'Silteme jasalmadı', 'err'); }
      };
      linkOut.append(btn('Kóriw siltemesin jasaw', 'link', 'pri', mkLink, { disabled: t.privacy !== 'link' || null }));
      linkCard = cardH('Silteme arqalı kóriw', 'link', h('div', { style: { padding: '4px 20px 20px', display: 'grid', gap: '14px' } },
        row('Silteme arqalı bólisiwge ruxsat', 'Sóndirilgen bolsa (standart), shejireńiz tek ruxsat berilgen adamlarǵa kórinedi.', UI.toggle(t.privacy === 'link', v => { t.privacy = v ? 'link' : 'private'; Store.log(t, v ? 'Silteme arqalı bólisiw qosıldı' : 'Silteme arqalı bólisiw óshirildi', ''); Store.touch(t); APP.route(); })),
        h('p', { class: 'muted', style: { margin: 0, lineHeight: 1.55 } }, 'Siltemede shejireniń tekst maǵlıwmatları boladı (fotolarsız). Siltemeni alǵan adam shejireni tek kóre aladı.'),
        linkOut));
      fileCard = cardH('Fayl arqalı bólisiw', 'archive', h('div', { style: { padding: '4px 20px 20px', display: 'grid', gap: '12px' } },
        h('p', { class: 'muted', style: { margin: 0, lineHeight: 1.55 } }, 'Fotolar menen birge tolıq shejireni fayl etip saqlań yamasa jiberiń. Alǵan adam «Fayldan júklew» arqalı óz akkauntına qosadı.'),
        h('div', null, btn('Faylın júklep alıw', 'download', 'sec', async () => { await Store.imagesReady(); UI.download(`shejire-${UI.norm(t.name).replace(/[^a-z0-9]+/g, '-')}.json`, JSON.stringify(Store.exportTree(t))); Store.log(t, 'Fayl eksport etildi', ''); Store.touch(t); }))));
    }
    wrap.append(...[access, grantCard, linkCard, fileCard].filter(Boolean));
    return h('div', { class: 'page' },
      head('Shejireni bólisiw', t.name, owner ? 'Kim kóre aladı hám kim óz maǵlıwmatın kirgize aladı — ózińiz basqarasız.' : `Sizdiń ruxsatıńız: ${Store.ROLE_NAMES[role]}.`), wrap);
  };

  /* =====================================================================
     QÁWIPSIZLIK
     ===================================================================== */
  PAGES.security = () => {
    const u = Store.me(), t = Store.activeTree();
    const old = UI.input({ type: 'password', autocomplete: 'current-password' }), nw = UI.input({ type: 'password', autocomplete: 'new-password', placeholder: 'Keminde 10 belgi: hárip hám san' }), nw2 = UI.input({ type: 'password', autocomplete: 'new-password' });
    const fo = UI.field('Házirgi parol', old), fn = UI.field('Jańa parol', nw), fn2 = UI.field('Jańa paroldı qaytalań', nw2);
    const passCard = cardH('Parol', 'lock', h('div', { style: { padding: '4px 20px 20px', display: 'grid', gap: '14px' } },
      u.hash ? [u.passChangedAt ? h('p', { class: 'muted', style: { margin: 0 } }, `Sońǵı ret ózgertilgen: ${UI.timeAgo(u.passChangedAt)}`) : null, fo, h('div', { class: 'frow' }, fn, fn2),
        h('div', null, btn('Paroldı ózgertiw', 'check', 'pri', async () => {
          [fo, fn, fn2].forEach(f => f.setError(''));
          if (nw.value !== nw2.value) return fn2.setError('Paroller sáykes emes');
          try { await Store.changePass(old.value, nw.value); old.value = nw.value = nw2.value = ''; UI.toast('Parol ózgertildi'); } catch (e) { (/házirgi/i.test(e.message) ? fo : fn).setError(e.message); }
        }))]
        : [h('p', { class: 'muted', style: { margin: 0 } }, 'Siz Telegram arqalı kirgensiz. Parol qoyıw ushın «Jeke profil» betinde email qosıń.'), h('div', null, linkBtn('Jeke profil', 'user', 'sec', '#/me'))]));

    const pin = UI.input({ type: 'password', inputmode: 'numeric', maxlength: 8, placeholder: '4–8 san' });
    const fpin = UI.field('Jańa PIN kod', pin);
    const pinCard = cardH('PIN qulıp', 'shield', h('div', { style: { padding: '4px 20px 20px', display: 'grid', gap: '14px' } },
      h('p', { class: 'muted', style: { margin: 0, lineHeight: 1.55 } }, 'Platforma ashılǵanda PIN kod soraladı. Telefonıńızdı basqalar paydalansa, shejireńiz qorǵalǵan boladı.'),
      h('span', { class: 'tag', style: { justifySelf: 'start', '--ring': u.pin ? 'var(--green)' : 'var(--muted)' } }, u.pin ? 'Qosılǵan' : 'Óshirilgen'),
      fpin, h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
        btn(u.pin ? 'PIN kodtı ózgertiw' : 'PIN kod qoyıw', 'lock', 'pri', async () => { fpin.setError(''); if (!/^\d{4,8}$/.test(pin.value)) return fpin.setError('PIN kod 4–8 sannan turıwı kerek'); await Store.setPin(pin.value); UI.toast('PIN kod saqlandı'); APP.route(); }),
        u.pin ? btn('PIN kodtı óshiriw', 'x', 'ghost', async () => { await Store.setPin(''); UI.toast('PIN kod óshirildi'); APP.route(); }) : null)));

    const sess = cardH('Kiriw tariyxı', 'clock', h('div', { style: { padding: '0 4px 8px' } }, (u.sessions || []).slice(0, 8).map((s, i) => row(`${s.method === 'telegram' ? 'Telegram' : 'Email'} arqalı kiriw${i === 0 ? ' · házirgi' : ''}`, `${UI.timeAgo(s.at)} · ${/Mobile|Android|iPhone/.test(s.ua) ? 'Telefon' : 'Kompyuter'}`, i === 0 ? h('span', { class: 'tag', style: { '--ring': 'var(--green)' } }, 'Aktiv') : h('span')))));

    let logCard = null;
    if (t && Store.can(t, 'edit')) {
      logCard = cardH(`Háreketler jurnalı · ${t.name}`, 'doc', h('div', { style: { overflowX: 'auto', padding: '0 4px 8px' } }, h('table', { class: 'ltable logtbl' },
        h('thead', null, h('tr', null, h('th', null, 'Waqıt'), h('th', null, 'Kim'), h('th', null, 'Háreket'))),
        h('tbody', null, (t.log || []).slice(0, 40).map(l => h('tr', { style: { cursor: 'default' } }, h('td', { class: 'muted' }, UI.timeAgo(l.at)), h('td', null, l.who), h('td', null, l.action, l.target ? h('span', { class: 'muted' }, ` — ${l.target}`) : null)))))));
    }
    const danger = cardH('Akkaunt', 'user', h('div', { style: { padding: '0 0 8px' } },
      row('Akkaunttan shıǵıw', 'Usı qurılmadaǵı sessiyanı jabıw.', btn('Shıǵıw', 'logout', 'sec sm', async () => { if (await UI.confirm('Akkaunttan shıǵasız ba?', { ok: 'Shıǵıw', danger: false })) APP.logout(); })),
      row('Akkaunttı óshiriw', 'Akkaunt hám sizge tiyisli barlıq shejireler pútkilley óshiriledi.', btn('Óshiriw', 'trash', 'dng sm', async () => { if (await UI.confirm('Akkaunt hám barlıq shejirelerińiz pútkilley óshiriledi. Dawam etemiz be?', { ok: 'Óshiriw' })) { await Store.deleteAccount(); APP.logout(); } }))));
    return h('div', { class: 'page' }, head('Qáwipsizlik', 'Qáwipsizlik', 'Parol, PIN qulıp, kiriw tariyxı hám háreketler jurnalı.'),
      h('div', { class: 'grid', style: { maxWidth: '920px' } }, h('div', { class: 'note', html: ic('shield') + '<span>Parolıńız serverde shifrlanǵan túrde saqlanadı. Shejireńizdi tek siz hám ruxsat bergen adamlarıńız kóre aladı.</span>' }), passCard, pinCard, sess, logCard, danger));
  };

  /* =====================================================================
     KÓRIW SILTEMESI (login kerek emes)
     ===================================================================== */
  PAGES.view = async (r) => {
    const app = $('#app');
    app.replaceChildren(h('div', { class: 'page' }, h('div', { class: 'card empty' }, 'Júklenip atır…')));
    let t;
    try { t = await Store.unpackLink(r.arg); }
    catch (e) { app.replaceChildren(h('div', { class: 'page' }, h('div', { class: 'card empty' }, h('div', { html: ORN.emblem() }), h('h3', null, 'Silteme ashılmadı'), h('p', null, e.message || 'Silteme buzılǵan bolıwı múmkin.'), linkBtn('Bas betke ótiw', 'home', 'sec', '#/')))); return; }
    Store.setViewTree(t);
    const F = ENG.build(t);
    const ctx = { t, F, r: { query: new URLSearchParams() }, role: 'view', can: () => false };
    const top = h('header', { class: 'top', style: { position: 'sticky' } }, h('div', { class: 'top-in' },
      h('div', { class: 'mlogo', style: { display: 'flex', alignItems: 'center', gap: '10px' }, html: ORN.emblem('', 'style="width:34px;height:34px;color:var(--gold)"') + '<b style="font-family:var(--serif);letter-spacing:.2em;font-size:20px">SHEJIRE</b>' }),
      h('div', { class: 'top-actions' }, Store.me() ? linkBtn('Platformaǵa qaytıw', 'home', 'sec sm', '#/') : linkBtn('Kiriw', 'user', 'pri sm', '#/login'))), h('div', { class: 'orn-h' }));
    const page = PAGES.tree(ctx);
    page.prepend(h('div', { class: 'view-banner', html: ic('eye') + `<span>Bul — bólisilgen kóriw nusqası (tek oqıw ushın). ${Object.keys(t.people).length} adam.</span>` }));
    app.replaceChildren(h('div', null, top, page));
  };
  PAGES.personModal = (t, F, id) => {
    const p = t.people[id], k = ENG.kindOf(t, F, id);
    const kv = [['Tuwılǵan sánesi', ENG.fd(p.birth)], ['Tuwılǵan ornı', p.place], p.dead ? ['Qaytıs bolǵan', ENG.fd(p.death) || 'Awa'] : null, ['Ruwı', p.ruw], ['Kásibi', p.job]].filter(x => x && x[1]);
    UI.modal({ title: FN(p), body: [h('div', { style: { display: 'flex', alignItems: 'center', gap: '14px' } }, UI.avatar(p, 72, k), h('div', null, h('span', { class: `tag k-${k}` }, ENG.KIND_NAMES[k]), h('div', { class: 'muted', style: { marginTop: '6px' } }, ENG.years(p)))),
      kv.length ? h('div', { class: 'kv' }, kv.map(([a, b]) => h('div', null, h('span', null, a), h('b', null, b)))) : null, p.bio ? h('div', { class: 'prose' }, p.bio) : null] });
  };

  PAGES.notfound = () => h('div', { class: 'page' }, h('div', { class: 'card empty' }, h('div', { html: ORN.emblem() }), h('h3', null, 'Bet tabılmadı'), h('p', null, 'Siz izlegen bet joq yamasa kóshirilgen.'), linkBtn('Bas betke qaytıw', 'home', 'sec', '#/')));
  PAGES.more = () => { setTimeout(() => history.back(), 0); return h('div'); };
})();
