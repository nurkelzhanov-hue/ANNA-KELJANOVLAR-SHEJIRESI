/* =====================================================================
   BETLER (1): kiriw, baslaw, bas bet, shejirem, aǵzalar, profil, tuwıslıq
   ===================================================================== */
(() => {
  'use strict';
  const { h, ic, $, $$ } = UI;
  const PAGES = window.PAGES = window.PAGES || {};
  const FN = Store.fullName, SN = Store.shortName;

  /* ---------- ulıwma bóleklar ---------- */
  const head = (eb, title, sub, acts) => h('div', { class: 'ph' },
    h('div', null, h('div', { class: 'eb', html: ORN.rombKishi() + `<span>${eb}</span>` }), h('h1', null, title), sub ? h('p', null, sub) : null),
    acts && acts.length ? h('div', { class: 'acts' }, acts) : null);
  const btn = (label, icon, kind, onclick, extra = {}) => h('button', Object.assign({ class: 'btn ' + kind, type: 'button', onclick }, extra), icon ? h('span', { html: ic(icon) }) : null, label);
  const linkBtn = (label, icon, kind, href) => h('a', { class: 'btn ' + kind, href }, icon ? h('span', { html: ic(icon) }) : null, label);
  const kindTag = (t, F, id) => { const k = ENG.kindOf(t, F, id); return h('span', { class: `tag k-${k}` }, ENG.KIND_NAMES[k]); };
  const pcard = (t, F, p, sub) => h('a', { class: 'pcard', href: '#/person/' + p.id, style: { textDecoration: 'none', color: 'inherit' } },
    UI.avatar(p, 44, ENG.kindOf(t, F, p.id)), h('span', { class: 't' }, h('b', null, FN(p)), h('small', null, sub || ENG.years(p) || '—')));
  PAGES._ = { head, btn, linkBtn, kindTag, pcard };

  /* =====================================================================
     KIRIW / DIZIMNEN ÓTIW
     ===================================================================== */
  PAGES.auth = (mode) => {
    const isReg = mode === 'register';
    const name = UI.input({ autocomplete: 'name', placeholder: 'Mısalı: Nurmuxammeddin Keljanov' });
    const email = UI.input({ type: 'email', autocomplete: 'email', placeholder: 'email@gmail.com', inputmode: 'email' });
    const pass = UI.input({ type: 'password', autocomplete: isReg ? 'new-password' : 'current-password', placeholder: isReg ? 'Keminde 10 belgi: hárip hám san' : 'Parolıńız' });
    const pass2 = UI.input({ type: 'password', autocomplete: 'new-password', placeholder: 'Paroldı qaytalań' });
    const fName = UI.field('Atı-familiyańız', name, { req: true }), fEmail = UI.field('Email', email, { req: true }), fPass = UI.field('Parol', pass, { req: true }), fPass2 = UI.field('Paroldı tastıyıqlań', pass2, { req: true });
    const submit = h('button', { class: 'btn pri full', type: 'submit' }, isReg ? 'Dizimnen ótiw' : 'Kiriw');
    const done = () => { APP.applyTheme(); const nx = sessionStorage.getItem('shejire.next'); sessionStorage.removeItem('shejire.next'); if (nx && !/login|register/.test(nx)) location.hash = nx; else { location.hash = '#/'; } APP.route(); };
    const form = h('form', { novalidate: true, onsubmit: async e => {
      e.preventDefault();
      [fName, fEmail, fPass, fPass2].forEach(f => f.setError(''));
      if (isReg && !name.value.trim()) return fName.setError('Atıńızdı jazıń');
      if (!Store.emailOk(email.value.trim())) return fEmail.setError('Email nadurıs jazılǵan');
      if (isReg && (!Safe.passOk(pass.value) || Safe.passWeak(pass.value))) return fPass.setError(Safe.PASS_MSG);
      if (isReg && pass.value !== pass2.value) return fPass2.setError('Paroller sáykes emes');
      submit.disabled = true; submit.textContent = 'Tekserilip atır…';
      try {
        if (isReg) {
          const r = await Store.register({ name: name.value, email: email.value, pass: pass.value });
          if (r.needsConfirm) { submit.disabled = false; submit.textContent = 'Dizimnen ótiw'; return card.replaceChildren(h('h2', null, 'Emailińizdi tastıyıqlań'), h('p', { class: 'sub' }, `${email.value.trim()} mánziline hat jiberildi. Hattaǵı siltemeni basıń, keyin «Kiriw» arqalı kiriń.`), h('button', { class: 'btn pri full', type: 'button', onclick: () => { location.hash = '#/login'; PAGES.auth('login'); } }, 'Kiriw')); }
        } else await Store.login({ email: email.value, pass: pass.value });
        done();
      } catch (err) { (isReg && /email/i.test(err.message) ? fEmail : fPass).setError(err.message); UI.hap('err'); submit.disabled = false; submit.textContent = isReg ? 'Dizimnen ótiw' : 'Kiriw'; }
    } },
      isReg ? fName : null, fEmail, fPass, isReg ? fPass2 : null, submit);
    const tgUser = UI.inTG && UI.tg.initData && UI.tg.initDataUnsafe && UI.tg.initDataUnsafe.user;
    const errBox = h('div', { style: { color: 'var(--danger)', minHeight: '18px', margin: '0 0 10px' } }, PAGES.authError || ''); PAGES.authError = '';
    const forgot = h('button', { type: 'button', style: { margin: '12px 0 16px', fontSize: '14px', background: 'none', border: 0, color: 'var(--gold)', cursor: 'pointer', textAlign: 'left', padding: 0 }, onclick: () => {
      const em = UI.input({ type: 'email', value: email.value.trim(), placeholder: 'email@gmail.com', autocomplete: 'email' }); const fm = UI.field('Dizimnen ótken emailińiz', em);
      UI.modal({ title: 'Parolıńızdı tiklew', body: h('div', { style: { display: 'grid', gap: '12px' } }, h('p', { class: 'muted', style: { margin: 0, lineHeight: 1.55 } }, 'Emailińizge jańa parol qoyıw ushın silteme jiberiledi. Hat kelmese «Spam» papkasın da tekseriń.'), fm),
        actions: [{ label: 'Biykarlaw', kind: 'ghost', onClick: c => c() }, { label: 'Silteme jiberiw', kind: 'pri', onClick: async c => { fm.setError(''); try { await Store.resetPassword(em.value); c(); UI.toast('Hat jiberildi. Poshtańızdı tekseriń.'); } catch (e) { fm.setError(e.message); } } }] });
    } }, 'Parol umıttıńız ba?');
    const card = h('div', { class: 'auth-card' },
      errBox,
      h('h2', null, isReg ? 'Dizimnen ótiw' : 'Xosh keldińiz'),
      h('p', { class: 'sub' }, isReg ? 'Akkaunt ashıp, shańaraǵıńızdıń shejiresin dúziwdi baslań.' : 'Shejireńizge kiriw ushın maǵlıwmatlarıńızdı jazıń.'),
      tgUser ? [h('button', { class: 'btn sec tgbtn', type: 'button', onclick: async e => { e.currentTarget.disabled = true; try { await Store.tgLogin(UI.tg.initData); done(); } catch (err) { errBox.textContent = err.message; e.currentTarget.disabled = false; } } }, h('span', { html: ic('tg') }), `Telegram arqalı kiriw (${tgUser.first_name})`), h('div', { class: 'or' }, 'yamasa email menen')] : null,
      form,
      isReg ? null : forgot,
      h('div', { class: 'switch-link' }, isReg ? 'Akkauntıńız bar ma? ' : 'Akkauntıńız joq pa? ',
        h('button', { type: 'button', onclick: () => { location.hash = isReg ? '#/login' : '#/register'; } }, isReg ? 'Kiriw' : 'Dizimnen ótiw')),
      h('div', { class: 'note', style: { marginTop: '22px' }, html: ic('lock') + '<span>Maǵlıwmatlarıńız serverde qorǵalıp saqlanadı. Shejireńizdi tek siz hám ruxsat bergen adamlarıńız kóre aladı.</span>' }));
    const scr = h('div', { class: 'auth' },
      h('div', { class: 'scr-auth' }, SCRIPT.switcher()),
      h('div', { class: 'auth-art' }, h('div', { class: 'orn-v dark l' }), h('div', { class: 'orn-v dark r' }),
        h('div', { html: ORN.emblem('emb-big') }), h('h1', null, 'SHEJIRE'),
        h('p', null, 'Qaraqalpaq xalqınıń ata-babalar tariyxın hám shańaraq miyrasın saqlaytuǵın sanlı platforma.'),
        h('div', { class: 'mot' }, h('span', null, 'Ata-babalar'), h('span', null, '·'), h('span', null, 'Shańaraq'), h('span', null, '·'), h('span', null, 'Miyras'))),
      h('div', null, h('div', { class: 'auth-mobile-head' }, h('div', { html: ORN.emblem('emb-big') }), h('h1', null, 'SHEJIRE'), h('div', { class: 'orn-h dark' })),
        h('div', { class: 'auth-form' }, card)));
    $('#app').replaceChildren(scr);
  };

  /* =====================================================================
     BASLAW (shejire joq waqıtta)
     ===================================================================== */
  PAGES.newTreeModal = () => {
    const name = UI.input({ placeholder: 'Mısalı: Qońıratlar shejiresi' });
    const f = UI.field('Shejire atı', name, { req: true });
    UI.modal({ title: 'Jańa shejire', body: [f, h('p', { class: 'muted', style: { margin: 0 } }, 'Shejire tek sizge kórinedi. Keyin «Bólisiw» bóliminde basqalarǵa ruxsat bere alasız.')], actions: [
      { label: 'Biykarlaw', kind: 'ghost', onClick: c => c() },
      { label: 'Dúziw', kind: 'pri', onClick: c => { if (!name.value.trim()) return f.setError('Atın jazıń'); Store.createTree(name.value); c(); UI.toast('Shejire dúzildi'); location.hash = '#/'; APP.route(); } }] });
  };
  async function importFile() {
    const [file] = await UI.filePick('.json,application/json'); if (!file) return;
    try { const t = await Store.importTree(JSON.parse(await file.text())); UI.toast(`«${t.name}» júklendi`); location.hash = '#/'; APP.route(); }
    catch (e) { UI.toast(e.message || 'Fayl oqılmadı', 'err'); }
  }
  PAGES.importFile = importFile;
  PAGES.onboard = () => {
    const opt = (icon, title, text, onclick) => h('button', { class: 'card pad', style: { textAlign: 'left', display: 'grid', gap: '10px' }, onclick },
      h('span', { class: 'ibtn', html: ic(icon), style: { color: 'var(--gold)' } }), h('b', { style: { fontSize: '17px' } }, title), h('span', { class: 'muted', style: { lineHeight: 1.55 } }, text));
    return h('div', { class: 'page' },
      h('div', { class: 'hero', style: { marginBottom: '24px' } }, h('div', { class: 'orn-v dark' }), h('div', { html: ORN.rays('rays') }), h('div', { html: ORN.emblem('hemb') }),
        h('div', { class: 'txt' }, h('div', { class: 'eb' }, 'Baslaw'), h('h1', null, 'Birinshi shejireńizdi ', h('em', null, 'dúziń')), h('p', null, 'Ata-babalarıńızdan baslap, shańaraq aǵzaların, fotosúwretlerdi hám tariyxıy waqıyalardı bir jerge jıynań.'))),
      h('div', { class: 'grid g2' },
        opt('build', 'Bos shejire', 'Jańa shejireni nólden baslap dúziń hám adamlardı birin-birin qosıń.', PAGES.newTreeModal),
        opt('upload', 'Fayldan júklew', 'Aldın eksport etilgen SHEJIRE faylın (.json) júklep alıń.', importFile)));
  };

  /* =====================================================================
     BAS BET
     ===================================================================== */
  PAGES.home = ({ t, F, can }) => {
    const S = (() => { const L = Object.values(t.people); return { L, st: statsOf(t, F) }; })();
    const st = S.st, u = Store.me(), meId = (Store.pref('meIn', {}) || {})[t.id];
    const hero = h('div', { class: 'hero' }, h('div', { class: 'orn-v dark' }), h('div', { html: ORN.rays('rays') }), h('div', { html: ORN.emblem('hemb') }),
      h('div', { class: 'txt' },
        h('div', { class: 'eb' }, 'Shańaraq shejiresi'),
        h('h1', null, t.name),
        h('p', null, st.total ? `${st.total} adam · ${st.gens} áwlad${st.span ? ` · ${st.span} jıllıq tariyx` : ''}` : 'Shejire ele bos. Birinshi adamdı — eń úlken atańızdı yamasa ózińizdi qosıwdan baslań.'),
        h('div', { class: 'acts' }, linkBtn('Shejireni ashıw', 'tree', 'pri', '#/tree'), can('add') ? linkBtn('Adam qosıw', 'plus', 'sec', '#/add') : null)));
    const stat = (label, val, mini) => h('div', { class: 'card stat' }, h('div', { html: ORN.corner('br') }), h('small', null, label), h('b', null, String(val)), mini ? h('div', { class: 'mini' }, mini) : null);
    const stats = h('div', { class: 'grid g4', style: { marginTop: '18px' } },
      stat('Shańaraq aǵzaları', st.total, `${st.men} er · ${st.women} hayal`),
      stat('Shańaraq perzentleri', st.gens, 'joqarıdan tómenge'),
      stat('Házir tiri', st.alive, st.dead ? `${st.dead} adam qaytıs bolǵan` : ''),
      stat('Foto arxiv', st.photos, `${st.events} waqıya · ${st.sources} derek`));

    // jaqın sáneler
    const dates = [];
    Object.values(t.people).forEach(p => {
      if (!p.dead) { const a = ENG.nextAnniv(p.birth); if (a && a.days <= 30) dates.push({ p, a, kind: 'bday' }); }
      else { const a = ENG.nextAnniv(p.death); if (a && a.days <= 30) dates.push({ p, a, kind: 'mem' }); }
    });
    dates.sort((x, y) => x.a.days - y.a.days);
    const dCard = h('div', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Jaqın sáneler'), h('a', { href: '#/notifications' }, 'Barlıǵı')),
      dates.length ? h('div', { style: { display: 'grid', gap: '2px' } }, dates.slice(0, 6).map(({ p, a, kind }) => h('a', { class: 'pcard', href: '#/person/' + p.id, style: { textDecoration: 'none', color: 'inherit' } },
        UI.avatar(p, 44, ENG.kindOf(t, F, p.id)), h('span', { class: 't' }, h('b', null, FN(p)), h('small', null, kind === 'bday' ? `Tuwılǵan kún${a.n ? ` · ${a.n} jas` : ''}` : `Eske alıw kúni${a.n ? ` · ${a.n} jıl` : ''}`)),
        h('span', { class: 'tag', style: kind === 'mem' ? { '--ring': 'var(--muted)' } : null }, ENG.dayWord(a.days)))))
        : h('p', { class: 'muted', style: { margin: 0 } }, 'Keyingi 30 kúnde tuwılǵan kún yamasa eske alıw kúni joq. Sáneler tolıq jazılsa, bul jerde kórinedi.'));

    // siz ushın
    let meCard;
    if (meId && t.people[meId]) {
      const p = t.people[meId], n = F.meta[meId] && F.meta[meId].node;
      meCard = h('div', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', null, 'Siz'), h('a', { href: '#/kin' }, 'Tuwıslıqtı anıqlaw')),
        pcard(t, F, p, `${n ? n.depth + '-áwlad' : ''}${n && n.desc ? ` · ${n.desc} urpaq` : ''}`),
        h('p', { class: 'muted', style: { margin: '12px 0 0', lineHeight: 1.55 } }, 'Hár bir adamnıń profilinde onıń sizge kim bolatuǵını avtomat kórsetiledi.'));
    } else {
      meCard = h('div', { class: 'card pad', style: { display: 'grid', gap: '12px', alignContent: 'start' } }, h('div', { class: 'sec-h' }, h('h2', null, 'Siz kimsiz?')),
        h('p', { class: 'muted', style: { margin: 0, lineHeight: 1.55 } }, 'Shejireden ózińizdi saylasańız, hár bir adamnıń sizge kim bolatuǵını (atası, aǵası, jiyeni…) avtomat kórsetiledi.'),
        st.total ? btn('Ózimdi saylaw', 'user', 'sec', () => UI.choosePerson(t, { title: 'Siz kimsiz?' }).then(id => { if (id) { const m = Store.pref('meIn', {}) || {}; m[t.id] = id; Store.setPref('meIn', m); APP.route(); } }), { style: { justifySelf: 'start' } }) : null);
    }

    const recent = Object.values(t.people).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 6);
    const bars = (title, rows) => { const max = Math.max(1, ...rows.map(r => r[1])); return h('div', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', { style: { fontSize: '22px' } }, title)),
      rows.length ? rows.map(([k, v]) => h('div', { style: { display: 'grid', gridTemplateColumns: '100px 1fr 34px', gap: '10px', alignItems: 'center', padding: '6px 0', fontSize: '13px' } },
        h('span', { class: 'muted', style: { fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, k),
        h('span', { style: { height: '8px', borderRadius: '9px', background: 'var(--surface-3)', overflow: 'hidden' } }, h('i', { style: { display: 'block', height: '100%', width: Math.max(4, v / max * 100) + '%', background: 'linear-gradient(90deg,var(--textile-red),var(--antique-gold))', borderRadius: '9px' } })),
        h('b', { style: { textAlign: 'right' } }, String(v)))) : h('p', { class: 'muted', style: { margin: 0 } }, 'Maǵlıwmat joq')); };

    return h('div', { class: 'page' }, hero, stats,
      h('div', { class: 'grid g2 sec' }, dCard, meCard),
      recent.length ? h('div', { class: 'sec' }, h('div', { class: 'sec-h' }, h('h2', null, 'Sońǵı qosılǵanlar'), h('a', { href: '#/members' }, 'Barlıq aǵzalar')),
        h('div', { class: 'grid g3' }, recent.map(p => h('div', { class: 'card' }, pcard(t, F, p, [ENG.years(p), p.place].filter(Boolean).join(' · ')))))) : null,
      st.total ? h('div', { class: 'sec' }, h('div', { class: 'orn-rule', html: ORN.rombKishi(), style: { marginBottom: '18px' } }),
        h('div', { class: 'grid g2' }, bars('Áwladlar boyınsha', Object.entries(st.genCounts).map(([d, v]) => [`${d}-áwlad`, v])), bars('Ruwlar', Object.entries(st.ruw).sort((a, b) => b[1] - a[1]).slice(0, 8))),
        st.avgLife ? h('p', { class: 'muted', style: { marginTop: '14px' } }, `Qaytıs bolǵanlardıń ortasha ómir jası: ${st.avgLife} jas.`) : null) : null);
  };
  function statsOf(t, F) {
    const L = Object.values(t.people), yr = ENG.yr;
    const bys = L.map(p => yr(p.birth)).filter(Boolean);
    const lived = L.filter(p => p.dead).map(p => [yr(p.birth), yr(p.death)]).filter(([a, b]) => a && b).map(([a, b]) => b - a);
    const ruw = {}; L.forEach(p => { if (p.ruw) ruw[p.ruw] = (ruw[p.ruw] || 0) + 1; });
    const genCounts = {}; F.order.forEach(n => { genCounts[n.depth] = (genCounts[n.depth] || 0) + 1 + (n.s ? 1 : 0); });
    return { total: L.length, alive: L.filter(p => !p.dead).length, dead: L.filter(p => p.dead).length, men: L.filter(p => p.sex === 'm').length, women: L.filter(p => p.sex === 'f').length,
      gens: F.maxDepth, span: bys.length ? new Date().getFullYear() - Math.min(...bys) : 0, avgLife: lived.length ? Math.round(lived.reduce((a, b) => a + b, 0) / lived.length) : null,
      ruw, genCounts, photos: t.photos.length, events: t.events.length, sources: t.sources.length };
  }

  /* =====================================================================
     SHEJIREM — aǵash hám dizim
     ===================================================================== */
  PAGES.tree = (ctx) => {
    const { t, F, r, can } = ctx;
    const view = Store.pref('treeView', 'tree');
    const body = h('div');
    const draw = v => { Store.setPref('treeView', v); body.replaceChildren(v === 'tree' ? treeCanvas(ctx) : treeList(ctx)); };
    const page = h('div', { class: 'page' },
      head('Shejirem', t.name, Object.keys(t.people).length ? 'Eń úlken atadan baslań: adamdı basqanda balaları ashıladı, qayta basqanda profili ashıladı.' : null, [
        UI.seg([['tree', 'Aǵash'], ['list', 'Dizim']], view, draw),
        can('add') ? linkBtn('Adam qosıw', 'plus', 'pri', '#/add') : null]),
      body);
    if (!Object.keys(t.people).length) { body.append(emptyTree(can)); return page; }
    draw(view);
    return page;
  };
  const emptyTree = can => h('div', { class: 'card empty' }, h('div', { html: ORN.emblem() }), h('h3', null, 'Shejire ele bos'), h('p', null, 'Birinshi adamdı qosıń — eń úlken atańızdan yamasa ózińizden baslawıńız múmkin.'),
    can('add') ? linkBtn('Birinshi adamdı qosıw', 'plus', 'pri', '#/add') : null);

  /* ---------- Kanvas ---------- */
  const CW = 132, CH = 176, LINK = 30, GAP = 26, LV = 72, PAD = 56, RGAP = 90;
  let curCanvas = null;
  addEventListener('resize', () => { curCanvas && document.body.contains(curCanvas.wrap) && curCanvas.clampApply(); });
  function treeCanvas({ t, F, r }) {
    const meId = (Store.pref('meIn', {}) || {})[t.id];
    const openP = id => t._viewOnly ? PAGES.personModal(t, F, id) : (location.hash = '#/person/' + id);
    const collapsed = new Set(F.order.filter(n => n.kids.length).map(n => n.p));   // dáslep tek tamır kórinedi, qalǵanı basqanda ashıladı
    const wrap = h('div', { class: 'tree-wrap' }), stage = h('div', { class: 'stage' });
    const svgNS = 'http://www.w3.org/2000/svg', edges = document.createElementNS(svgNS, 'svg'); edges.setAttribute('class', 'edges');
    stage.append(edges); wrap.append(stage);
    let T = { x: 0, y: 0, k: .85 }, W = 0, Hh = 0, sel = null;
    const vis = n => collapsed.has(n.p) ? [] : n.kids;
    const elbow = (x1, y1, x2, y2) => { if (Math.abs(x2 - x1) < 1 || y2 - y1 < 28) return `M${x1} ${y1}L${x2} ${y2}`; const my = (y1 + y2) / 2, rr = Math.min(12, Math.abs(x2 - x1) / 2, (y2 - y1) / 2), s = x2 > x1 ? 1 : -1; return `M${x1} ${y1}V${my - rr}Q${x1} ${my} ${x1 + s * rr} ${my}H${x2 - s * rr}Q${x2} ${my} ${x2} ${my + rr}V${y2}`; };
    const card = id => { const p = t.people[id], k = ENG.kindOf(t, F, id);
      return h('button', { class: `tnode k-${k}${p.dead ? ' dead' : ''}${id === meId ? ' me' : ''}`, 'data-id': id, 'aria-label': FN(p) },
        UI.avatar(p, 62, k), h('b', null, SN(p)), h('small', null, ENG.years(p)), h('span', { class: 'tag' }, ENG.KIND_NAMES[k])); };
    F.order.forEach(n => {
      n.cw = n.s ? 2 * CW + LINK : CW;
      const c = h('div', { class: 'cpl' }, card(n.p));
      if (n.s) c.append(h('div', { class: 'lnk' }, h('i')), card(n.s));
      n._fold = n.kids.length ? h('button', { class: 'fold', 'data-fold': n.p, 'aria-label': 'Tarmaqtı jıynaw yamasa ashıw' }) : null;
      if (n._fold) c.append(n._fold);
      stage.append(c); n._el = c;
      if (n.parent) { const pth = document.createElementNS(svgNS, 'path'); edges.append(pth); n._edge = pth; } else n._edge = null;
    });
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    function compute() {
      let vmax = 1;
      const measure = n => { const ks = vis(n); ks.forEach(measure); n.kw = ks.reduce((a, k) => a + k.w, 0) + GAP * Math.max(0, ks.length - 1); n.w = Math.max(n.cw, n.kw); };
      const place = (n, left) => { n.vis = true; vmax = Math.max(vmax, n.depth); n.cx = left + n.w / 2; n.y = PAD + (n.depth - 1) * (CH + LV); let x = left + (n.w - n.kw) / 2; vis(n).forEach(k => { place(k, x); x += k.w + GAP; }); };
      F.order.forEach(n => n.vis = false);
      let x = PAD; F.roots.forEach(rt => { measure(rt); place(rt, x); x += rt.w + RGAP; });
      W = x - RGAP + PAD; Hh = PAD * 2 + vmax * CH + (vmax - 1) * LV + 20;
      stage.style.width = W + 'px'; stage.style.height = Hh + 'px'; edges.setAttribute('width', W); edges.setAttribute('height', Hh);
      F.order.forEach(n => { if (n._fold) { const cl = collapsed.has(n.p); n._fold.classList.toggle('closed', cl); n._fold.textContent = cl ? '+' + n.desc : '−'; } });
    }
    function settle() {
      F.order.forEach(n => {
        const el = n._el;
        if (n.vis) el.style.cssText = `left:${n.cx - n.cw / 2}px;top:${n.y}px;width:${n.cw}px;height:${CH}px`; else el.style.cssText = 'display:none';
        if (n._edge) { n._edge.style.cssText = n.vis ? '' : 'display:none'; n._edge.classList.remove('efade'); if (n.vis) { n._edge.setAttribute('d', elbow(n.parent.cx, n.parent.y + CH, n.cx, n.y)); if (fadeSet.has(n)) n._edge.classList.add('efade'); } }
        n.cxC = n.cx; n.yC = n.y; n.opC = n.vis ? 1 : 0; n.scC = 1; n.shown = n.vis;
      });
    }
    const E = { out3: p => 1 - Math.pow(1 - p, 3), in3: p => p * p * p, back: p => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); } };
    const lerp = (a, b, p) => a + (b - a) * p;
    // Ashılıw animaciyası: kartochkalar ata-anasınan «ushıp shıǵadı», hár áwlad ózgeshe usılda (gúllew / terbeliw / aylanıw)
    const LITE = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || (UI.inTG && /Android/i.test(navigator.userAgent));
    let fadeSet = new Set();
    function layout(animate) {
      F.order.forEach(n => { if (n.cxC === undefined) { n.cxC = n.cx; n.yC = n.y; n.opC = 0; n.scC = 1; n.shown = false; } });
      compute();
      cancelAnimationFrame(raf);
      if (!animate || reduceMotion || !F.order.some(n => n.shown)) { settle(); return; }
      // Tezlik: kartochkalardıń ornı (left/top) bir ret qoyıladı, animaciya tek transform/opacity arqalı (GPU) isleydi
      stage.classList.add('tw');
      const t0 = performance.now(), items = [], st = new Map(); fadeSet = new Set();
      F.order.forEach(n => {
        const el = n._el, pos = `left:${n.cx - n.cw / 2}px;top:${n.y}px;width:${n.cw}px;height:${CH}px`;
        if (n.vis && !n.shown) {
          const p = n.parent, base = p ? (st.get(p) || { cx: p.cxC, y: p.yC }) : { cx: n.cx, y: n.y };
          const from = { cx: base.cx, y: base.y + 30, op: 0, sc: .3 }; st.set(n, from);
          el.style.cssText = pos + ';opacity:0';
          items.push({ n, from, to: { cx: n.cx, y: n.y, op: 1, sc: 1 }, kind: 'in', delay: Math.min((p ? p.kids.indexOf(n) : 0) * (LITE ? 40 : 70), LITE ? 300 : 560), dur: LITE ? 520 : 760, v: LITE ? n.depth % 2 : n.depth % 3 });
          n.shown = true;
        } else if (!n.vis && n.shown) {
          let p = n.parent; while (p && !p.vis) p = p.parent;
          const tg = p ? { cx: p.cx, y: p.y + 30 } : { cx: n.cxC, y: n.yC };
          items.push({ n, from: { cx: n.cxC, y: n.yC, op: n.opC, sc: n.scC }, to: { cx: tg.cx, y: tg.y, op: 0, sc: .3 }, kind: 'out', delay: 0, dur: LITE ? 260 : 380, v: 0 });
        } else if (n.vis) {
          const moved = Math.abs(n.cxC - n.cx) > .5 || Math.abs(n.yC - n.y) > .5 || n.opC !== 1 || n.scC !== 1;
          if (!moved) return;
          el.style.left = (n.cx - n.cw / 2) + 'px'; el.style.top = n.y + 'px'; el.style.width = n.cw + 'px'; el.style.height = CH + 'px';
          items.push({ n, from: { cx: n.cxC, y: n.yC, op: n.opC, sc: n.scC }, to: { cx: n.cx, y: n.y, op: 1, sc: 1 }, kind: 'move', delay: 0, dur: LITE ? 380 : 520, v: 0 });
        }
        if (n._edge && items.length && items[items.length - 1].n === n) { n._edge.style.opacity = 0; fadeSet.add(n); }
      });
      if (!items.length) { stage.classList.remove('tw'); settle(); return; }
      const step = now => {
        let alive = false;
        for (const it of items) {
          const { n, from, to } = it; let p = (now - t0 - it.delay) / it.dur;
          if (p < 1) alive = true; p = Math.max(0, Math.min(1, p));
          const pos = it.kind === 'out' ? E.in3(p) : E.out3(p), scp = it.kind === 'in' ? E.back(p) : pos;
          n.cxC = lerp(from.cx, to.cx, pos); n.yC = lerp(from.y, to.y, pos); n.opC = lerp(from.op, to.op, it.kind === 'in' ? Math.min(1, p * 2.4) : pos); n.scC = lerp(from.sc, to.sc, scp);
          let tf = `translate3d(${(n.cxC - n.cx).toFixed(1)}px,${(n.yC - n.y).toFixed(1)}px,0) scale(${n.scC.toFixed(3)})`;
          if (it.kind === 'in' && p < 1) { const r = 1 - E.out3(p); if (it.v === 1) tf += ` rotate(${(-18 * r).toFixed(1)}deg)`; else if (it.v === 2) tf = `perspective(700px) rotateY(${(90 * r).toFixed(1)}deg) ` + tf; }
          n._el.style.transform = tf; n._el.style.opacity = n.opC.toFixed(3);
        }
        if (alive) raf = requestAnimationFrame(step); else { stage.classList.remove('tw'); settle(); }
      };
      raf = requestAnimationFrame(step);
    }
    const apply = () => { stage.style.transform = `translate(${T.x}px,${T.y}px) scale(${T.k})`; };
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const clampPan = () => { const vw = wrap.clientWidth, vh = wrap.clientHeight, m = 100; T.x = clamp(T.x, m - W * T.k, vw - m); T.y = clamp(T.y, m - Hh * T.k, vh - m); };
    let at; const anim = () => { stage.classList.add('anim'); clearTimeout(at); at = setTimeout(() => stage.classList.remove('anim'), 500); };
    const zoomAt = (cx, cy, f) => { const nk = clamp(T.k * f, .1, 1.8), wx = (cx - T.x) / T.k, wy = (cy - T.y) / T.k; T.k = nk; T.x = cx - wx * nk; T.y = cy - wy * nk; clampPan(); apply(); };
    const focus = (n, k = .9, yf = .35) => { const vw = wrap.clientWidth, vh = wrap.clientHeight; T.k = k; T.x = vw / 2 - n.cx * k; T.y = vh * yf - (n.y + CH / 2) * k; anim(); clampPan(); apply(); };
    const fit = () => { const vw = wrap.clientWidth, vh = wrap.clientHeight; const k = clamp(Math.min((vw - 30) / W, (vh - 30) / Hh), .1, 1.1); T.k = k; T.x = (vw - W * k) / 2; T.y = (vh - Hh * k) / 2; anim(); apply(); };
    const saveFold = () => {};
    function expandTo(id) { let ch = false; for (let a = F.meta[id].node.parent; a; a = a.parent) if (collapsed.delete(a.p)) ch = true; if (ch) layout(false); }
    // Ashılǵan tarmaqtı ekranda kórsetiw: ata-ana hám balaları sıyatuǵın etip jılıstıradı
    function reveal(n) {
      const ks = vis(n), vw = wrap.clientWidth, vh = wrap.clientHeight;
      let minX = n.cx - n.cw / 2, maxX = n.cx + n.cw / 2; ks.forEach(k => { minX = Math.min(minX, k.cx - k.cw / 2); maxX = Math.max(maxX, k.cx + k.cw / 2); });
      const minY = n.y, maxY = n.y + CH + (ks.length ? LV + CH : 0), kmin = vw < 600 ? .5 : .4;
      const kfit = Math.min((vw - 40) / (maxX - minX), (vh - 40) / (maxY - minY)), k = Math.min(T.k, Math.max(kfit, kmin));
      T.k = k;
      T.x = (maxX - minX) * k <= vw - 40 ? vw / 2 - (minX + maxX) / 2 * k : vw / 2 - n.cx * k;
      T.y = (maxY - minY) * k <= vh - 40 ? (vh - (maxY - minY) * k) / 2 - minY * k : vh * .12 - minY * k;
      anim(); clampPan(); apply();
    }
    function highlight(nodes, cards = []) {
      $$('.tnode.sel', stage).forEach(e => e.classList.remove('sel'));
      wrap.classList.toggle('hl-on', !!nodes);
      F.order.forEach(x => { x._el.classList.toggle('hl', !!nodes && nodes.has(x)); x._edge && x._edge.classList.toggle('hl', !!nodes && nodes.has(x) && nodes.has(x.parent)); });
      cards.forEach(id => { const c = $(`.tnode[data-id="${id}"]`, stage); c && c.classList.add('sel'); });
    }
    const selbar = h('div', { class: 'tsel', hidden: true });
    function select(id, dim = false) {
      sel = id;
      if (!id) { highlight(null); selbar.hidden = true; return; }
      const n = F.meta[id].node, set = new Set();
      for (let a = n; a; a = a.parent) set.add(a);
      (function d(x) { set.add(x); x.kids.forEach(d); })(n);
      highlight(dim ? set : null, [id]);
      const p = t.people[id];
      selbar.replaceChildren(UI.avatar(p, 38, ENG.kindOf(t, F, id)), h('span', { class: 't' }, h('b', null, FN(p)), h('small', null, `${n.depth}-áwlad · ${ENG.years(p) || '—'}`)),
        btn('Profil', null, 'pri sm', () => openP(id)), h('button', { class: 'ibtn', style: { width: '36px', height: '36px' }, 'aria-label': 'Tazalaw', html: ic('x'), onclick: () => select(null) }));
      selbar.hidden = false;
    }

    // qozǵalıs
    const ptrs = new Map(); let drag = null, pinch = null, moved = 0;
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    wrap.addEventListener('pointerdown', e => {
      if (e.target.closest('.tbar,.tsel,.tlegend')) return;
      stage.classList.remove('anim'); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) { drag = { x: e.clientX, y: e.clientY, tx: T.x, ty: T.y }; moved = 0; }
      else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], rc = wrap.getBoundingClientRect(); pinch = { d: dist(a, b), k: T.k, cx: (a.x + b.x) / 2 - rc.left, cy: (a.y + b.y) / 2 - rc.top, tx: T.x, ty: T.y }; drag = null; moved = 99; }
    });
    wrap.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && ptrs.size >= 2) {
        const [a, b] = [...ptrs.values()], rc = wrap.getBoundingClientRect();
        const nk = clamp(pinch.k * dist(a, b) / pinch.d, .1, 1.8), wx = (pinch.cx - pinch.tx) / pinch.k, wy = (pinch.cy - pinch.ty) / pinch.k;
        T.k = nk; T.x = (a.x + b.x) / 2 - rc.left - wx * nk; T.y = (a.y + b.y) / 2 - rc.top - wy * nk; clampPan(); apply();
      } else if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.hypot(dx, dy));
        if (moved > 6) { if (!wrap.classList.contains('panning')) { wrap.classList.add('panning'); try { wrap.setPointerCapture(e.pointerId); } catch (_) {} } T.x = drag.tx + dx; T.y = drag.ty + dy; clampPan(); apply(); }
      }
    });
    const end = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (ptrs.size === 1) { const p = [...ptrs.values()][0]; drag = { x: p.x, y: p.y, tx: T.x, ty: T.y }; moved = 99; } if (!ptrs.size) { drag = null; wrap.classList.remove('panning'); } };
    wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);
    wrap.addEventListener('wheel', e => { e.preventDefault(); const rc = wrap.getBoundingClientRect(); zoomAt(e.clientX - rc.left, e.clientY - rc.top, Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016))); }, { passive: false });
    wrap.addEventListener('click', e => {
      if (moved > 6) return;
      const f = e.target.closest('.fold');
      if (f) { const n = F.meta[f.dataset.fold].node, sx = n.cx * T.k + T.x, sy = n.y * T.k + T.y; const was = collapsed.has(n.p); was ? collapsed.delete(n.p) : collapsed.add(n.p); layout(true); if (was) reveal(n); else { T.x = sx - n.cx * T.k; T.y = sy - n.y * T.k; clampPan(); apply(); } UI.hap('sel'); return; }
      const c = e.target.closest('.tnode');
      if (c) {
        UI.hap('light'); const id = c.dataset.id, n = F.meta[id].node;
        if (n.kids.length && collapsed.has(n.p)) { collapsed.delete(n.p); layout(true); reveal(n); select(id); return; }   // basqanda balaları ashıladı
        if (sel === id) openP(id); else select(id);
        return;
      }
      if (!e.target.closest('.tbar,.tsel,.tlegend') && sel) select(null);
    });

    const fsBtn = h('button', { 'aria-label': 'Tolıq ekran', html: ic('full'), onclick: () => {
      const on = !wrap.classList.contains('fs');
      wrap.classList.toggle('fs', on);
      if (on && wrap.requestFullscreen && !UI.inTG) wrap.requestFullscreen().catch(() => {});
      if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
      setTimeout(() => { clampPan(); apply(); }, 120);
    } });
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && wrap.classList.contains('fs') && !UI.inTG) { wrap.classList.remove('fs'); setTimeout(() => { clampPan(); apply(); }, 80); } });
    const zc = () => [wrap.clientWidth / 2, wrap.clientHeight / 2];
    wrap.append(
      h('div', { class: 'tbar' },
        h('button', { 'aria-label': 'Úlkeytiw', html: ic('zin'), onclick: () => { zoomAt(...zc(), 1.3); anim(); } }),
        h('button', { 'aria-label': 'Kishireytiw', html: ic('zout'), onclick: () => { zoomAt(...zc(), 1 / 1.3); anim(); } }),
        h('button', { 'aria-label': 'Barlıǵın kórsetiw', html: ic('fit'), onclick: fit }),
        h('button', { 'aria-label': 'Hámmesin ashıw yamasa jıynaw', html: ic('tree'), onclick: () => {
          const any = F.order.some(n => n.kids.length && collapsed.has(n.p));
          if (any) F.order.forEach(n => collapsed.delete(n.p)); else F.order.forEach(n => n.kids.length && collapsed.add(n.p));
          layout(true); setTimeout(() => { any ? fit() : focus(F.roots[0], wrap.clientWidth < 600 ? .85 : .95, .2); }, 80);
        } }),
        fsBtn,
        h('button', { 'aria-label': 'Súwret etip júklep alıw', html: ic('download'), onclick: () => exportPNG(t, F) })),
      h('div', { class: 'tlegend' }, ['m', 'f', 'kelin', 'kuyew'].map(k => h('span', { class: `tag k-${k}` }, ENG.KIND_NAMES[k]))),
      selbar);

    layout(false);
    curCanvas = { wrap, clampApply: () => { clampPan(); apply(); } };
    requestAnimationFrame(() => {
      const q = r.query;
      if (q.get('path')) {
        const [a, b] = q.get('path').split(',');
        if (F.meta[a] && F.meta[b]) {
          const rt = ENG.relText(t, F, a, b), ids = [a, ...(rt.r.steps || []).map(s => s.to)];
          ids.forEach(expandTo);
          const set = new Set(ids.map(i => F.meta[i].node));
          for (let x = F.meta[a].node; x && x !== rt.r.lca; x = x.parent) set.add(x);
          for (let x = F.meta[b].node; x && x !== rt.r.lca; x = x.parent) set.add(x);
          rt.r.lca && set.add(rt.r.lca);
          highlight(set, [a, b]);
          const xs = [...set].map(n => n.cx), ys = [...set].map(n => n.y);
          const minX = Math.min(...xs) - CW, maxX = Math.max(...xs) + CW, minY = Math.min(...ys), maxY = Math.max(...ys) + CH;
          const vw = wrap.clientWidth, vh = wrap.clientHeight, k = clamp(Math.min((vw - 40) / (maxX - minX), (vh - 80) / (maxY - minY)), .1, 1);
          T.k = k; T.x = vw / 2 - (minX + maxX) / 2 * k; T.y = vh / 2 - (minY + maxY) / 2 * k; clampPan(); apply();
          return;
        }
      }
      const f = q.get('focus');
      if (f && F.meta[f]) { expandTo(f); focus(F.meta[f].node, .95, .35); select(f, true); stage.classList.remove('anim'); return; }
      if (F.roots.length > 1) fit(); else focus(F.roots[0], wrap.clientWidth < 600 ? .85 : .95, .2);
      stage.classList.remove('anim');
    });
    return wrap;
  }

  /* ---------- PNG eksport ---------- */
  async function exportPNG(t, F) {
    UI.toast('Súwret tayarlanıp atır…');
    try { await document.fonts.ready; } catch (_) {}
    try { await Store.imagesReady(); } catch (_) {}
    const vis = F.order.filter(n => n.vis);
    const HEAD = 140, FOOT = 60;
    const minX = Math.min(...vis.map(n => n.cx - n.cw / 2)) - 40, maxX = Math.max(...vis.map(n => n.cx + n.cw / 2)) + 40;
    const maxY = Math.max(...vis.map(n => n.y)) + CH + 30;
    const W = maxX - minX, H = maxY + HEAD + FOOT;
    const s = Math.max(.4, Math.min(2, Math.sqrt(15e6 / (W * H))));
    const cv = document.createElement('canvas'); cv.width = Math.round(W * s); cv.height = Math.round(H * s);
    const g = cv.getContext('2d'); g.scale(s, s);
    { const ft = g.fillText.bind(g); g.fillText = (x, ...a) => ft(SCRIPT.t(String(x)), ...a); }   // kirill rejiminde súwret te kirillshe boladı
    const cs = getComputedStyle(document.documentElement), V = k => cs.getPropertyValue(k).trim();
    const ring = { m: V('--male'), f: V('--female'), kelin: V('--kelin'), kuyew: V('--kuyew') };
    const imgs = {};
    await Promise.all(vis.flatMap(n => [n.p, n.s].filter(Boolean)).map(id => new Promise(res => {
      const src = Store.imgSrc(t.people[id].photo); if (!src) return res();
      const i = new Image(); i.onload = () => { imgs[id] = i; res(); }; i.onerror = () => res(); i.src = src;
    })));
    g.fillStyle = V('--bg'); g.fillRect(0, 0, W, H);
    // jiyek jolaqları
    const stripe = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); const m = (V('--stripe-h-dark').match(/url\("(.*)"\)/) || [])[1]; if (!m) return res(null); i.src = m; });
    if (stripe) { const pat = g.createPattern(stripe, 'repeat-x'); g.save(); g.fillStyle = pat; g.translate(0, 0); g.scale(14 / stripe.height, 14 / stripe.height); g.fillRect(0, 0, W * stripe.height / 14, stripe.height); g.restore(); g.save(); g.fillStyle = pat; g.translate(0, H - 14); g.scale(14 / stripe.height, 14 / stripe.height); g.fillRect(0, 0, W * stripe.height / 14, stripe.height); g.restore(); }
    g.textAlign = 'center';
    g.fillStyle = V('--gold'); g.font = '700 14px Inter, sans-serif'; g.fillText('SHAŃARAQ SHEJIRESI', W / 2, 56);
    g.fillStyle = V('--ink'); g.font = '700 46px "Cormorant Garamond", Georgia, serif'; g.fillText(t.name, W / 2, 104);
    g.save(); g.translate(-minX, HEAD);
    g.strokeStyle = V('--gold'); g.globalAlpha = .5; g.lineWidth = 2;
    const elbow = (x1, y1, x2, y2) => { if (Math.abs(x2 - x1) < 1 || y2 - y1 < 28) return `M${x1} ${y1}L${x2} ${y2}`; const my = (y1 + y2) / 2, rr = Math.min(12, Math.abs(x2 - x1) / 2, (y2 - y1) / 2), sg = x2 > x1 ? 1 : -1; return `M${x1} ${y1}V${my - rr}Q${x1} ${my} ${x1 + sg * rr} ${my}H${x2 - sg * rr}Q${x2} ${my} ${x2} ${my + rr}V${y2}`; };
    vis.forEach(n => { if (n.parent) g.stroke(new Path2D(elbow(n.parent.cx, n.parent.y + CH, n.cx, n.y))); });
    g.globalAlpha = 1;
    const rr = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const card = (id, x, y) => {
      const p = t.people[id], k = ENG.kindOf(t, F, id), col = ring[k];
      rr(x, y, CW, CH, 18); g.fillStyle = V('--surface-2'); g.fill(); g.strokeStyle = V('--line-2'); g.lineWidth = 1; g.stroke();
      g.fillStyle = col; g.fillRect(x + 14, y, CW - 28, 3);
      const cx = x + CW / 2, cy = y + 14 + 31, R = 31;
      g.beginPath(); g.arc(cx, cy, R + 3.5, 0, 7); g.fillStyle = col; g.fill();
      g.beginPath(); g.arc(cx, cy, R + 2, 0, 7); g.fillStyle = V('--surface'); g.fill();
      g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
      const im = imgs[id];
      if (im) { const m = Math.min(im.width, im.height); if (p.dead) g.filter = 'grayscale(50%)'; g.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, cx - R, cy - R, R * 2, R * 2); g.filter = 'none'; }
      else { g.fillStyle = V('--surface-3'); g.fillRect(cx - R, cy - R, 2 * R, 2 * R); g.fillStyle = col; g.font = '700 22px "Cormorant Garamond", serif'; g.textBaseline = 'middle'; g.fillText(((p.first || '?')[0] + ((p.last || ' ')[0])).trim().toUpperCase(), cx, cy + 1); g.textBaseline = 'alphabetic'; }
      g.restore();
      g.fillStyle = V('--ink'); g.font = '700 12.5px Inter, sans-serif';
      const words = SN(p).split(' '); let lines = [], line = '';
      words.forEach(w => { const tt = line ? line + ' ' + w : w; if (g.measureText(tt).width > CW - 14 && line) { lines.push(line); line = w; } else line = tt; }); lines.push(line); lines = lines.slice(0, 2);
      lines.forEach((l, i) => g.fillText(l, cx, y + 98 + i * 15));
      g.fillStyle = V('--muted'); g.font = '500 11.5px Inter, sans-serif'; g.fillText(ENG.years(p), cx, y + 136);
      g.fillStyle = col; g.font = '700 10px Inter, sans-serif'; g.fillText(ENG.KIND_NAMES[k], cx, y + 158);
    };
    vis.forEach(n => {
      const left = n.cx - n.cw / 2; card(n.p, left, n.y);
      if (n.s) { const ly = n.y + CH / 2; g.strokeStyle = V('--gold'); g.globalAlpha = .5; g.beginPath(); g.moveTo(left + CW, ly); g.lineTo(left + CW + LINK, ly); g.stroke(); g.globalAlpha = 1;
        g.save(); g.translate(left + CW + LINK / 2, ly); g.rotate(Math.PI / 4); g.fillStyle = V('--bg'); g.strokeStyle = V('--gold'); g.lineWidth = 2; g.fillRect(-5.5, -5.5, 11, 11); g.strokeRect(-5.5, -5.5, 11, 11); g.restore();
        card(n.s, left + CW + LINK, n.y); }
    });
    g.restore();
    const d = new Date();
    g.fillStyle = V('--muted'); g.font = '600 12px Inter, sans-serif';
    g.fillText(`${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()} · ${Object.keys(t.people).length} adam · SHEJIRE · Avtorı: Keljanov Nurmuxammeddin`, W / 2, H - 30);
    cv.toBlob(b => {
      if (!b) return UI.toast('Súwret jasalmadı', 'err');
      const url = URL.createObjectURL(b), file = (() => { try { return new File([b], 'shejire.png', { type: 'image/png' }); } catch (_) { return null; } })();
      const canShare = file && navigator.canShare && navigator.canShare({ files: [file] });
      UI.modal({ title: 'Shejire súwreti', size: 'lg', body: [h('p', { class: 'muted', style: { margin: 0 } }, 'Súwretti júklep alıń yamasa telefonda uzaq basıp saqlań.'), h('div', { style: { maxHeight: '55dvh', overflow: 'auto', borderRadius: '12px', border: '1px solid var(--line)' } }, h('img', { src: url, alt: 'Shejire', style: { width: '100%' } }))],
        actions: [canShare ? h('button', { class: 'btn sec', onclick: () => navigator.share({ files: [file] }).catch(() => {}) }, 'Bólisiw') : null, h('a', { class: 'btn pri', href: url, download: 'shejire.png' }, h('span', { html: ic('download') }), 'Júklep alıw')].filter(Boolean) });
    }, 'image/png');
  }
  PAGES.exportPNG = exportPNG;

  /* ---------- Dizim kórinisi ---------- */
  function treeList({ t, F }) {
    const q = UI.input({ type: 'search', placeholder: 'Atı boyınsha izlew', class: 'inp grow' });
    const kind = UI.select([['', 'Barlıq tuwıslıq túrleri'], ['blood', 'Shańaraq perzentleri'], ['m', 'Shańaraq ulı'], ['f', 'Shańaraq qızı'], ['kelin', 'Kelinler'], ['kuyew', 'Kúyew balalar']], '');
    const life = UI.select([['', 'Hámmesi'], ['alive', 'Tiri'], ['dead', 'Qaytıs bolǵan']], '');
    const y1 = UI.input({ type: 'number', placeholder: 'Jıldan', style: { width: '110px' } }), y2 = UI.input({ type: 'number', placeholder: 'Jılǵa shekem', style: { width: '130px' } });
    const sort = UI.select([['gen', 'Áwlad boyınsha'], ['name', 'Atı boyınsha'], ['old', 'Úlkeninen'], ['young', 'Kishisinen']], 'gen');
    const count = h('span', { class: 'muted', style: { fontSize: '13px' } });
    const tbody = h('tbody');
    const draw = () => {
      const s = UI.norm(q.value.trim()), from = +y1.value || 0, to = +y2.value || 9999;
      let rows = Object.values(t.people).filter(p => {
        const k = ENG.kindOf(t, F, p.id);
        if (s && !UI.norm(FN(p) + ' ' + (p.place || '')).includes(s)) return false;
        if (kind.value === 'blood' && !(k === 'm' || k === 'f')) return false;
        if (kind.value && kind.value !== 'blood' && k !== kind.value) return false;
        if (life.value === 'alive' && p.dead) return false;
        if (life.value === 'dead' && !p.dead) return false;
        const b = ENG.yr(p.birth);
        if ((y1.value || y2.value) && (!b || b < from || b > to)) return false;
        return true;
      });
      const depth = p => (F.meta[p.id] && F.meta[p.id].node.depth) || 99, by = p => ENG.yr(p.birth) || 9999;
      rows.sort(sort.value === 'name' ? (a, b) => FN(a).localeCompare(FN(b)) : sort.value === 'old' ? (a, b) => by(a) - by(b) : sort.value === 'young' ? (a, b) => by(b) - by(a) : (a, b) => depth(a) - depth(b) || by(a) - by(b));
      count.textContent = `${rows.length} adam`;
      let lastD = -1;
      tbody.replaceChildren(...rows.flatMap(p => {
        const n = F.meta[p.id] && F.meta[p.id].node, father = t.people[p.fatherId], mother = t.people[p.motherId];
        const row = h('tr', { onclick: () => { t._viewOnly ? PAGES.personModal(t, F, p.id) : (location.hash = '#/person/' + p.id); } },
          h('td', null, h('div', { class: 'who' }, UI.avatar(p, 40, ENG.kindOf(t, F, p.id)), h('div', null, h('b', null, FN(p)), h('small', null, p.place || '')))),
          h('td', null, kindTag(t, F, p.id)),
          h('td', { class: 'hide-m' }, n ? `${n.depth}-áwlad` : '—'),
          h('td', { class: 'hide-m' }, ENG.years(p) || '—'),
          h('td', { class: 'hide-m' }, [father, mother].filter(Boolean).map(SN).join(', ') || '—'));
        const d = n ? n.depth : 0; let hdr = null;
        if (sort.value === 'gen' && d !== lastD) {
          lastD = d;
          const note = d === 1 ? ' · Eń ulken ata-babalar' : (d === F.maxDepth && d > 1 ? ' · Házirgi áwlad' : '');
          hdr = h('tr', { class: 'gen-row' }, h('td', { colspan: 5 }, d ? `${d}-áwlad${note}` : 'Baylanıspaǵan adamlar'));
        }
        return hdr ? [hdr, row] : [row];
      }));
      if (!rows.length) tbody.append(h('tr', null, h('td', { colspan: 5 }, h('div', { class: 'empty', style: { padding: '28px' } }, 'Saylanǵan shártlerge sáykes adam tabılmadı'))));
    };
    [q, kind, life, y1, y2, sort].forEach(e => e.addEventListener('input', draw));
    draw();
    return h('div', null,
      h('div', { class: 'toolbar' }, q, kind, life, y1, y2, sort, count),
      h('div', { class: 'card', style: { overflowX: 'auto' } }, h('table', { class: 'ltable' }, h('thead', null, h('tr', null, h('th', null, 'Adam'), h('th', null, 'Tuwıslıq túri'), h('th', { class: 'hide-m' }, 'Áwlad'), h('th', { class: 'hide-m' }, 'Jılları'), h('th', { class: 'hide-m' }, 'Ata-anası'))), tbody)));
  }

  /* =====================================================================
     SHAŃARAQ AǴZALARÍ
     ===================================================================== */
  PAGES.members = ({ t, F, can }) => {
    const q = UI.input({ type: 'search', placeholder: 'Izlew: atı, jeri, ruwı', class: 'inp grow' });
    const gen = UI.select([['', 'Barlıq áwladlar'], ...Array.from({ length: F.maxDepth }, (_, i) => [String(i + 1), `${i + 1}-áwlad`])], '');
    const kind = UI.select([['', 'Barlıǵı'], ['m', 'Shańaraq ulı'], ['f', 'Shańaraq qızı'], ['kelin', 'Kelinler'], ['kuyew', 'Kúyew balalar']], '');
    const life = UI.select([['', 'Tiri hám qaytıs bolǵan'], ['alive', 'Tiri'], ['dead', 'Qaytıs bolǵan']], '');
    const grid = h('div', { class: 'grid g4' }), count = h('span', { class: 'muted', style: { fontSize: '13px' } });
    const draw = () => {
      const s = UI.norm(q.value.trim());
      const rows = Object.values(t.people).filter(p => {
        const k = ENG.kindOf(t, F, p.id), n = F.meta[p.id] && F.meta[p.id].node;
        return (!s || UI.norm([FN(p), p.place, p.ruw, p.job].join(' ')).includes(s)) && (!gen.value || (n && String(n.depth) === gen.value)) && (!kind.value || k === kind.value) && (!life.value || (life.value === 'dead') === !!p.dead);
      }).sort((a, b) => ((F.meta[a.id] || { node: { depth: 99 } }).node.depth - (F.meta[b.id] || { node: { depth: 99 } }).node.depth) || ((ENG.yr(a.birth) || 9999) - (ENG.yr(b.birth) || 9999)));
      count.textContent = `${rows.length} adam`;
      grid.replaceChildren(...rows.map(p => { const k = ENG.kindOf(t, F, p.id), n = F.meta[p.id] && F.meta[p.id].node;
        return h('a', { class: `card mcard k-${k}${p.dead ? ' dead' : ''}`, href: '#/person/' + p.id, style: { textDecoration: 'none', color: 'inherit' } },
          UI.avatar(p, 76, k), h('b', null, FN(p)), h('small', null, ENG.years(p) || '—'), h('small', null, [n && `${n.depth}-áwlad`, p.place].filter(Boolean).join(' · ')), h('span', { class: 'tag', style: { marginTop: '8px' } }, ENG.KIND_NAMES[k])); }));
      if (!rows.length) grid.append(h('div', { class: 'card empty', style: { gridColumn: '1/-1' } }, Object.keys(t.people).length ? 'Shártke sáykes adam tabılmadı' : 'Ele hesh kim qosılmaǵan'));
    };
    [q, gen, kind, life].forEach(e => e.addEventListener('input', draw));
    draw();
    return h('div', { class: 'page' },
      head('Shańaraq aǵzaları', 'Barlıq aǵzalar', 'Áwlad, tuwıslıq túri hám ómir jaǵdayı boyınsha saralań.', [can('add') ? linkBtn('Adam qosıw', 'plus', 'pri', '#/add') : null]),
      h('div', { class: 'toolbar' }, q, gen, kind, life, count), grid);
  };

  /* =====================================================================
     ADAM PROFILI
     ===================================================================== */
  PAGES.person = ({ t, F, r, can, canEditPerson }) => {
    const ctxEdit = canEditPerson || (() => false);
    const p = t.people[r.arg];
    if (!p) return h('div', { class: 'page' }, h('div', { class: 'card empty' }, h('h3', null, 'Adam tabılmadı'), h('p', null, 'Bul adam óshirilgen yamasa basqa shejirede bolıwı múmkin.'), linkBtn('Aǵzalar dizimi', 'users', 'sec', '#/members')));
    const k = ENG.kindOf(t, F, p.id), m = F.meta[p.id], n = m && m.node;
    const meMap = Store.pref('meIn', {}) || {}, meId = meMap[t.id];
    const age = ENG.ageOf(p), ann = ENG.nextAnniv(p.dead ? p.death : p.birth);

    let forme = null;
    if (meId && meId !== p.id && t.people[meId]) { const rt = ENG.relText(t, F, meId, p.id); if (!rt.none) forme = h('a', { class: 'forme', href: `#/kin?a=${meId}&b=${p.id}`, style: { textDecoration: 'none' } }, h('small', null, 'Siz ushın'), h('b', null, cap(rt.term || rt.chain))); }
    else if (meId === p.id) forme = h('div', { class: 'forme' }, h('b', null, 'Bul — siz'));

    const hero = h('div', { class: `prof-hero k-${k}${p.dead ? ' dead' : ''}` }, h('div', { class: 'orn-h' }), h('div', { html: ORN.emblem('bgemb') }),
      UI.avatar(p, 132, k), h('h1', null, FN(p)),
      h('div', { class: 'row' }, h('span', { class: 'tag' }, ENG.KIND_NAMES[k]), h('span', { class: 'tag plain' }, p.dead ? 'Qaytıs bolǵan' : 'Tiri'), n ? h('span', { class: 'tag plain' }, `${n.depth}-áwlad`) : null, p.ruw ? h('span', { class: 'tag plain' }, `Ruwı: ${p.ruw}`) : null),
      forme,
      h('div', { class: 'acts' },
        linkBtn('Shejirede kórsetiw', 'tree', 'pri', `#/tree?focus=${p.id}`),
        ctxEdit(p.id) ? linkBtn(can('edit') ? 'Ózgertiw' : 'Maǵlıwmatımdı kirgiziw', 'edit', 'sec', '#/edit/' + p.id) : null,
        h('a', { class: 'btn ghost', href: `#/kin?b=${p.id}${meId ? '&a=' + meId : ''}` }, h('span', { html: ic('heart') }), 'Tuwıslıq'),
        meId !== p.id ? btn('Bul — men', 'user', 'ghost', () => { meMap[t.id] = p.id; Store.setPref('meIn', meMap); UI.toast('Saylandı'); APP.route(); }) : null));

    const facts = h('div', { class: 'facts' },
      age && age.age != null ? h('div', { class: 'fact' }, h('b', null, String(age.age)), h('span', null, 'jasta')) : null,
      age && age.lived != null ? h('div', { class: 'fact' }, h('b', null, String(age.lived)), h('span', null, 'jıl jasaǵan')) : null,
      ann ? h('div', { class: 'fact' }, h('b', null, ann.days === 0 ? 'Búgin' : String(ann.days)), h('span', null, ann.days === 0 ? (p.dead ? 'eske alıw kúni' : 'tuwılǵan kúni!') : (p.dead ? 'kúnnen keyin eske alıw kúni' : 'kúnnen keyin tuwılǵan kúni'))) : null,
      n && !m.isSpouse ? h('div', { class: 'fact' }, h('b', null, String(n.desc)), h('span', null, 'urpaǵı')) : null,
      h('div', { class: 'fact' }, h('b', null, String(t.photos.filter(x => (x.people || []).includes(p.id)).length)), h('span', null, 'foto')));

    const kv = [['Tuwılǵan sánesi', ENG.fd(p.birth)], ['Tuwılǵan ornı', p.place], p.dead ? ['Qaytıs bolǵan sánesi', ENG.fd(p.death)] : null, p.dead ? ['Qaytıs bolǵan ornı', p.deathPlace] : null, ['Ruwı', p.ruw], ['Kásibi', p.job]].filter(x => x && x[1]);

    // shejire jolı
    const line = []; if (n) { for (let a = n; a; a = a.parent) line.unshift(a.p); if (m.isSpouse) line.push(p.id); }
    const crumbs = line.length > 1 ? h('div', { class: 'crumbs' }, line.flatMap((id, i) => [i ? h('span', { class: 'sep', html: ic('chevR', 'ico'), style: { width: '14px' } }) : null, h('a', { href: '#/person/' + id, class: id === p.id ? 'cur' : '' }, SN(t.people[id]))])) : null;

    // baylanıslar
    const rel = (title, ids) => { ids = ids.filter(id => t.people[id]); return ids.length ? [h('h4', null, title), h('div', { class: 'chips' }, ids.map(id => h('a', { class: `chip k-${ENG.kindOf(t, F, id)}`, href: '#/person/' + id, style: { textDecoration: 'none', color: 'inherit' } }, UI.avatar(t.people[id], 28, ENG.kindOf(t, F, id)), SN(t.people[id]))))] : null; };
    const kids = Object.values(t.people).filter(c => c.fatherId === p.id || c.motherId === p.id).sort((a, b) => (ENG.yr(a.birth) || 9999) - (ENG.yr(b.birth) || 9999)).map(c => c.id);
    const sibs = (p.fatherId || p.motherId) ? Object.values(t.people).filter(x => x.id !== p.id && ((p.fatherId && x.fatherId === p.fatherId) || (p.motherId && x.motherId === p.motherId))).map(x => x.id) : [];
    const addRel = can('add') ? h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '16px' } },
      linkBtn('Perzent', 'plus', 'ghost sm', `#/add?${p.sex === 'f' ? 'mother' : 'father'}=${p.id}`),
      !(p.spouses || []).length ? linkBtn('Joldas', 'plus', 'ghost sm', `#/add?spouse=${p.id}`) : null,
      !p.fatherId ? linkBtn('Ákesi', 'plus', 'ghost sm', `#/add?childOf=${p.id}&sex=m`) : null,
      !p.motherId ? linkBtn('Anası', 'plus', 'ghost sm', `#/add?childOf=${p.id}&sex=f`) : null) : null;
    const side = h('div', { class: 'card pad side-list' },
      rel((p.spouses || []).length && t.people[p.spouses[0]] && t.people[p.spouses[0]].sex === 'm' ? 'Kúyewi' : 'Joldası', p.spouses || []),
      rel('Ata-anası', [p.fatherId, p.motherId].filter(Boolean)),
      rel('Tuwısqanları', sibs),
      rel(`Perzentleri (${kids.length})`, kids),
      !(p.spouses || []).length && !p.fatherId && !p.motherId && !kids.length ? h('p', { class: 'muted', style: { margin: 0 } }, 'Baylanıslar ele kórsetilmegen.') : null,
      addRel);

    const photos = t.photos.filter(x => (x.people || []).includes(p.id));
    const evs = t.events.filter(e => (e.people || []).includes(p.id));
    const srcs = t.sources.filter(s => (s.people || []).includes(p.id));

    return h('div', { class: 'page' },
      h('div', { class: 'grid', style: { gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)', alignItems: 'start' }, id: 'profgrid' },
        h('div', { class: 'grid' }, hero, facts,
          kv.length ? h('div', { class: 'kv' }, kv.map(([a, b]) => h('div', null, h('span', null, a), h('b', null, b)))) : null,
          p.bio ? h('div', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', { style: { fontSize: '22px' } }, 'Ómirbayanı')), h('div', { class: 'prose' }, p.bio)) : null,
          p.extra ? h('div', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', { style: { fontSize: '22px' } }, 'Qosımsha maǵlıwmat')), h('div', { class: 'prose' }, p.extra)) : null,
          photos.length ? h('div', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', { style: { fontSize: '22px' } }, 'Fotosúwretler'), h('a', { href: '#/photos' }, 'Arxiv')), h('div', { class: 'pgrid' }, photos.slice(0, 8).map(ph => h('button', { class: 'ph-item', onclick: () => PAGES.lightbox(t, ph.id) }, h('img', { src: Store.imgSrc(ph.img), alt: ph.caption || '' }))))) : null,
          evs.length ? h('div', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', { style: { fontSize: '22px' } }, 'Waqıyalar'), h('a', { href: '#/events' }, 'Barlıǵı')), evs.map(e => h('div', { class: 'pcard' }, h('span', { class: 'ibtn', html: ic('cal'), style: { color: 'var(--gold)' } }), h('span', { class: 't' }, h('b', null, e.title), h('small', null, [ENG.fd(e.date), e.place].filter(Boolean).join(' · ')))))) : null,
          srcs.length ? h('div', { class: 'card pad' }, h('div', { class: 'sec-h' }, h('h2', { style: { fontSize: '22px' } }, 'Derekler')), srcs.map(s => h('div', { class: 'pcard' }, h('span', { class: 'ibtn', html: ic('doc'), style: { color: 'var(--gold)' } }), h('span', { class: 't' }, h('b', null, s.title), h('small', null, s.type))))) : null),
        h('div', { class: 'grid' }, side,
          crumbs ? h('div', { class: 'card pad side-list' }, h('h4', null, 'Shejire jolı'), crumbs) : null,
          can('edit') ? h('div', { class: 'card pad side-list' }, h('h4', null, 'Basqarıw'), h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
            linkBtn('Ózgertiw', 'edit', 'sec sm', '#/edit/' + p.id),
            btn('Óshiriw', 'trash', 'dng sm', async () => { if (await UI.confirm(`${FN(p)} shejireden óshirilsin be? Onıń baylanısları da alıp taslanadı.`, { ok: 'Óshiriw' })) { await Store.deletePerson(t, p.id); UI.toast('Óshirildi'); location.hash = '#/members'; } }))) : null)));
  };
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  PAGES.cap = cap;

  /* =====================================================================
     TUWÍSLÍQTÍ ANÍQLAW
     ===================================================================== */
  PAGES.kin = ({ t, F, r }) => {
    const meId = (Store.pref('meIn', {}) || {})[t.id];
    let a = r.query.get('a') || meId || '', b = r.query.get('b') || '';
    const out = h('div');
    const pa = UI.personPicker(t, a, { placeholder: 'Kim ushın?', onChange: v => { a = v; draw(); } });
    const pb = UI.personPicker(t, b, { placeholder: 'Kim?', onChange: v => { b = v; draw(); } });
    function draw() {
      out.replaceChildren();
      if (!a || !b) { out.append(h('div', { class: 'card empty' }, h('div', { html: ORN.emblem() }), h('p', null, 'Eki adamdı saylań — olardıń bir-birine kim bolatuǵının kórsetemen.'))); return; }
      const rt = ENG.relText(t, F, a, b), A = t.people[a], B = t.people[b];
      if (rt.same) { out.append(h('div', { class: 'card kin-res' }, h('p', { class: 'big' }, 'Bul bir adam'))); return; }
      if (rt.none) { out.append(h('div', { class: 'card kin-res' }, h('p', { class: 'big', style: { fontSize: '28px' } }, 'Baylanıs tabılmadı'), h('p', { class: 'muted' }, 'Bul eki adam shejirede bir-birine baylanıspaǵan. Ata-anaların kórsetiń.'))); return; }
      const back = ENG.relText(t, F, b, a), ids = [a, ...rt.r.steps.map(s => s.to)];
      out.append(h('div', { class: 'card kin-res' }, h('div', { html: ORN.corner('tl') }), h('div', { html: ORN.corner('br') }),
        h('p', { class: 'muted', style: { margin: 0 } }, h('b', { style: { color: 'var(--ink)' } }, SN(A)), ' ushın ', h('b', { style: { color: 'var(--ink)' } }, SN(B)), ' —'),
        h('p', { class: 'big' }, cap(rt.term || rt.chain)),
        rt.term && rt.term !== rt.chain ? h('p', { class: 'muted', style: { margin: 0 } }, 'Tolıq jol: ' + rt.chain) : null,
        h('p', { class: 'muted', style: { margin: '14px 0 0' } }, 'Kerisinshe: ', h('b', { style: { color: 'var(--ink)' } }, SN(B)), ' ushın ', h('b', { style: { color: 'var(--ink)' } }, SN(A)), ' — ' + (back.term || back.chain)),
        h('div', { class: 'kpath' }, ids.flatMap((id, i) => [i ? h('div', { class: 'kstep' }, h('div', { html: ic('chevR') }), rt.word(rt.r.steps[i - 1])) : null,
          h('a', { class: 'knode', href: '#/person/' + id }, UI.avatar(t.people[id], 50, ENG.kindOf(t, F, id)), SN(t.people[id]).split(' ')[0])])),
        h('div', { style: { display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '18px', flexWrap: 'wrap' } }, linkBtn('Shejirede kórsetiw', 'tree', 'pri', `#/tree?path=${a},${b}`))));
    }
    draw();
    return h('div', { class: 'page' },
      head('Tuwıslıq', 'Tuwıslıqtı anıqlaw', 'Shejiredegi eki adamnıń bir-birine kim bolatuǵının (atası, aǵası, jiyeni, kelini…) avtomat anıqlaydı.'),
      h('div', { class: 'card pad', style: { marginBottom: '16px' } }, h('div', { style: { display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '10px', alignItems: 'end' } },
        UI.field('Kim ushın', pa), h('button', { class: 'ibtn', 'aria-label': 'Orınların almastırıw', html: ic('swap'), onclick: () => { location.hash = `#/kin?a=${b}&b=${a}`; } }), UI.field('Kim', pb))),
      out,
      (() => {
        const col = (title, rows) => h('div', null, h('h3', { style: { margin: '0 0 8px', fontFamily: 'var(--serif)', fontSize: '20px' } }, title),
          h('div', { style: { display: 'grid', gap: '6px' } }, rows.map(([n, d], i) => h('div', { style: { display: 'grid', gridTemplateColumns: '28px 1fr', gap: '8px', alignItems: 'baseline' } },
            h('span', { class: 'muted' }, (i + 1) + '.'), h('div', null, h('b', null, n), h('div', { class: 'muted', style: { fontSize: '13px' } }, d))))));
        return h('div', { class: 'card pad', style: { marginTop: '16px' } }, h('div', { class: 'grid g2', style: { gap: '24px' } }, col('Ata-babalar', ENG.TERMS.up), col('Áwladlar', ENG.TERMS.down)));
      })());
  };
})();
