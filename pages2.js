/* =====================================================================
   BETLER (2): adam qosıw / ózgertiw, foto arxiv, waqıyalar, derekler
   ===================================================================== */
(() => {
  'use strict';
  const { h, ic, $, $$ } = UI;
  const PAGES = window.PAGES;
  const { head, btn, linkBtn } = PAGES._;
  const FN = Store.fullName, SN = Store.shortName;
  const noAccess = (txt) => h('div', { class: 'page' }, h('div', { class: 'card empty' }, h('div', { html: ic('lock', 'emblem') }), h('h3', null, 'Ruxsat joq'), h('p', null, txt || 'Bul ámeldi orınlaw ushın shejire iyesinen ruxsat alıń.')));

  /* =====================================================================
     JAŃA ADAM QOSÍW / ÓZGERTIW
     ===================================================================== */
  function personForm(ctx, editId) {
    const { t, r } = ctx;
    const ex = editId ? t.people[editId] : null;
    const own = !!editId && !ctx.can('edit');   // tek óz kartochkasın ózgertiwshi
    const q = r.query;
    const d = ex ? Object.assign({}, ex) : { sex: q.get('sex') || 'm', fatherId: q.get('father') || '', motherId: q.get('mother') || '' };
    if (!ex && q.get('spouse') && t.people[q.get('spouse')]) d.sex = t.people[q.get('spouse')].sex === 'm' ? 'f' : 'm';
    const childOf = q.get('childOf');
    if (!ex && d.fatherId && t.people[d.fatherId] && !d.motherId) { const sp = (t.people[d.fatherId].spouses || [])[0]; if (sp) d.motherId = sp; }
    if (!ex && d.motherId && t.people[d.motherId] && !d.fatherId) { const sp = (t.people[d.motherId].spouses || [])[0]; if (sp) d.fatherId = sp; }
    let photo = ex ? ex.photo : '', newPhoto = null;

    // maydanlar
    const first = UI.input({ placeholder: 'Mısalı: Xayratdin', value: d.first || '' });
    const last = UI.input({ placeholder: 'Mısalı: Keljanov', value: d.last || '' });
    const middle = UI.input({ placeholder: 'Mısalı: Sharapatdinovich', value: d.middle || '' });
    let sex = d.sex || 'm';
    const sexSeg = UI.seg([['m', 'Er adam'], ['f', 'Hayal adam']], sex, v => { sex = v; drawPhoto(); });
    const prev = h('div');
    const drawPhoto = () => prev.replaceChildren(UI.avatar({ first: first.value || '?', last: last.value, sex, photo: newPhoto || photo }, 92));
    const photoCtl = h('div', { class: 'photo-in' }, prev, h('div', { style: { display: 'grid', gap: '8px' } },
      btn('Foto júklew', 'upload', 'sec sm', async () => { const [f] = await UI.filePick(); if (!f) return; try { newPhoto = await UI.readImage(f, 480, true); drawPhoto(); } catch (e) { UI.toast(e.message, 'err'); } }),
      btn('Alıp taslaw', 'trash', 'ghost sm', () => { newPhoto = null; photo = ''; drawPhoto(); }),
      h('small', { class: 'muted' }, 'Kvadrat formatqa avtomat kesiledi')));
    first.addEventListener('input', drawPhoto); last.addEventListener('input', drawPhoto); drawPhoto();
    const birth = UI.dateField(d.birth || '');
    const place = UI.input({ placeholder: 'Mısalı: Shımbay rayonı, Tazqara awılı', value: d.place || '' });
    let dead = !!d.dead;
    const deathWrap = h('div', { class: 'grid', hidden: !dead });
    const death = UI.dateField(d.death || ''), deathPlace = UI.input({ placeholder: 'Qaytıs bolǵan ornı', value: d.deathPlace || '' });
    deathWrap.append(UI.field('Qaytıs bolǵan sánesi', death, { hint: 'Tek jılın bilseńiz, jılın ǵana jazıń.' }), UI.field('Qaytıs bolǵan ornı', deathPlace));
    const deadChk = h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: dead || null, onchange: e => { dead = e.target.checked; deathWrap.hidden = !dead; } }), 'Qaytıs bolǵan');
    const ruw = UI.input({ placeholder: 'Mısalı: Qazayaqlı', value: d.ruw || '' });
    const job = UI.input({ placeholder: 'Mısalı: Muǵallim', value: d.job || '' });
    const notSelf = p => !editId || p.id !== editId;
    const father = UI.personPicker(t, d.fatherId, { placeholder: 'Ákesin saylań', filter: p => p.sex === 'm' && notSelf(p) });
    const mother = UI.personPicker(t, d.motherId, { placeholder: 'Anasın saylań', filter: p => p.sex === 'f' && notSelf(p) });
    const spouse = UI.personPicker(t, (d.spouses || [])[0] || q.get('spouse') || '', { placeholder: 'Joldasın saylań', filter: notSelf });
    const curKids = ex ? Object.values(t.people).filter(c => c.fatherId === ex.id || c.motherId === ex.id).map(c => c.id) : (childOf ? [childOf] : []);
    const kids = UI.multiPicker(t, curKids, { placeholder: 'Balaların saylań', filter: notSelf });
    const bio = UI.textarea({ placeholder: 'Ómir jolı, xızmeti, miyrası hám esteliklerin jazıń…', rows: 6, value: d.bio || '' });
    const extra = UI.textarea({ placeholder: 'Bilimi, sıylıqları, qosımsha eskertpeler…', rows: 4, value: d.extra || '' });

    const fFirst = UI.field('Atı', first, { req: true });
    const fBirth = UI.field('Tuwılǵan sánesi', birth, { hint: 'Tek jılın bilseńiz, jılın ǵana jazıń.' });
    const S = {
      main: [fFirst, h('div', { class: 'frow' }, UI.field('Familiyası', last), UI.field('Ákesiniń atı', middle)), own ? null : UI.field('Jınısı', sexSeg, { req: true }), UI.field('Fotosı', photoCtl)],
      dates: [fBirth, UI.field('Tuwılǵan ornı', place), deadChk, deathWrap, h('div', { class: 'frow' }, UI.field('Ruwı', ruw), UI.field('Kásibi', job))],
      rels: [h('div', { class: 'frow' }, UI.field('Ákesi', father), UI.field('Anası', mother)), UI.field('Joldası', spouse), UI.field('Balaları', kids, { hint: 'Balalar ata-anası retinde usı adamǵa baylanadı.' })],
      bio: [UI.field('Ómirbayanı', bio), UI.field('Qosımsha maǵlıwmat', extra)],
    };
    function collect() {
      return {
        data: { id: editId || undefined, first: first.value.trim(), last: last.value.trim(), middle: middle.value.trim(), sex, birth: birth.getValue(), dead, death: dead ? death.getValue() : '', place: place.value.trim(), deathPlace: dead ? deathPlace.value.trim() : '', ruw: ruw.value.trim(), job: job.value.trim(), bio: bio.value.trim(), extra: extra.value.trim(), fatherId: father.getValue(), motherId: mother.getValue() },
        rel: { spouseId: spouse.getValue(), childIds: kids.getValue() },
      };
    }
    function validate(step) {
      fFirst.setError(''); fBirth.setError('');
      if ((!step || step === 'main') && !first.value.trim()) { fFirst.setError('Atın jazıń'); first.focus(); return false; }
      if ((!step || step === 'dates') && !birth.valid()) { fBirth.setError('Jıl 4 sannan turıwı kerek'); return false; }
      if (!step || step === 'dates') { const b = ENG.yr(birth.getValue()), dd = ENG.yr(death.getValue()); if (dead && b && dd && dd < b) { fBirth.setError('Qaytıs bolǵan jılı tuwılǵan jılınan burın bola almaydı'); return false; } }
      return true;
    }
    async function save() {
      if (!validate()) { UI.hap('err'); return; }
      const { data, rel } = collect();
      if (newPhoto) { if (photo && String(photo).startsWith('im_')) await Store.delImg(photo); data.photo = await Store.putImg(newPhoto, t.id); }
      else data.photo = photo;
      if (!ex) data.id = undefined;
      let p;
      if (own) {
        const keep = ['first', 'last', 'middle', 'photo', 'birth', 'death', 'dead', 'place', 'deathPlace', 'ruw', 'job', 'bio', 'extra'], patch = {};
        keep.forEach(k => { patch[k] = data[k]; });
        try { p = await Store.updateOwnPerson(t, editId, patch); } catch (e) { UI.toast(e.message, 'err'); return; }
      } else p = Store.savePerson(t, data, rel);
      if (!ex && childOf && t.people[childOf]) { const c = t.people[childOf]; if (sex === 'm') c.fatherId = p.id; else c.motherId = p.id; Store.touch(t); }
      UI.toast(ex ? 'Ózgerisler saqlandı' : `${SN(p)} shejirege qosıldı`);
      location.hash = '#/person/' + p.id;
    }
    function review() {
      const { data, rel } = collect(), P = t.people;
      const rows = [['Atı-familiyası', [data.last, data.first, data.middle].filter(Boolean).join(' ')], ['Jınısı', data.sex === 'f' ? 'Hayal' : 'Er'], ['Tuwılǵan sánesi', ENG.fd(data.birth)], ['Tuwılǵan ornı', data.place], data.dead ? ['Qaytıs bolǵan', ENG.fd(data.death) || 'Awa'] : null, ['Ruwı', data.ruw], ['Kásibi', data.job], ['Ákesi', P[data.fatherId] && FN(P[data.fatherId])], ['Anası', P[data.motherId] && FN(P[data.motherId])], ['Joldası', P[rel.spouseId] && FN(P[rel.spouseId])], ['Balaları', rel.childIds.map(id => P[id] && SN(P[id])).filter(Boolean).join(', ')], ['Ómirbayanı', data.bio ? `${data.bio.slice(0, 80)}${data.bio.length > 80 ? '…' : ''}` : '']].filter(x => x && x[1]);
      return h('div', { class: 'review' }, rows.map(([a, b]) => h('div', null, h('span', null, a), h('b', null, b))));
    }
    return { S, save, validate, review, own };
  }

  function addPage(ctx, editId) {
    const { t, can } = ctx;
    if (editId && !t.people[editId]) return h('div', { class: 'page' }, h('div', { class: 'card empty' }, h('h3', null, 'Adam tabılmadı')));
    if (editId ? !ctx.canEditPerson(editId) : !can('add')) return noAccess(editId ? 'Maǵlıwmattı ózgertiw ushın «Redaktor» ruxsatı kerek.' : 'Adam qosıw ushın «Qosıwshı» yamasa «Redaktor» ruxsatı kerek.');
    const f = personForm(ctx, editId);
    let mode = editId ? 'quick' : Store.pref('addMode', 'wizard');
    const box = h('div');
    const STEPS = [['main', 'Tiykarǵı'], ['dates', 'Sáneler hám orın'], ['rels', 'Baylanıslar'], ['bio', 'Ómirbayanı'], ['review', 'Tekseriw']];
    let step = 0;
    function drawWizard() {
      const [key] = STEPS[step];
      const body = key === 'review' ? [h('p', { class: 'muted', style: { margin: 0 } }, 'Maǵlıwmatlardı tekserip, «Saqlaw» túymesin basıń.'), f.review()] : f.S[key];
      box.replaceChildren(h('div', { class: 'card form-card' }, h('div', { class: 'orn-h beje', style: { borderRadius: '18px 18px 0 0' } }),
        h('div', { class: 'body' }, h('div', { class: 'steps' }, STEPS.map(([, l], i) => h('div', { class: (i <= step ? 'on' : '') + (i === step ? ' cur' : '') }, h('i'), h('small', null, `${i + 1}. ${l}`)))), body),
        h('div', { class: 'form-foot' },
          step ? btn('Artqa', 'chevL', 'ghost', () => { step--; drawWizard(); }) : linkBtn('Biykarlaw', null, 'ghost', '#/tree'),
          step < STEPS.length - 1 ? btn('Keyingi', null, 'pri', () => { if (!f.validate(key)) return UI.hap('err'); step++; drawWizard(); window.scrollTo(0, 0); }) : btn('Saqlaw', 'check', 'pri', f.save))));
    }
    function drawQuick() {
      const sec = (title, els) => [h('div', { class: 'orn-rule', style: { margin: '6px 0 0', fontWeight: 800, fontSize: '11.5px', letterSpacing: '.16em', textTransform: 'uppercase' } }, title), ...els];
      box.replaceChildren(h('div', { class: 'card form-card' }, h('div', { class: 'orn-h beje', style: { borderRadius: '18px 18px 0 0' } }),
        h('div', { class: 'body' }, sec('Tiykarǵı', f.S.main), sec('Sáneler hám orın', f.S.dates), f.own ? [] : sec('Baylanıslar', f.S.rels), sec('Ómirbayanı', f.S.bio)),
        h('div', { class: 'form-foot' }, editId ? linkBtn('Biykarlaw', null, 'ghost', '#/person/' + editId) : linkBtn('Biykarlaw', null, 'ghost', '#/tree'), btn('Saqlaw', 'check', 'pri', f.save))));
    }
    const draw = () => mode === 'wizard' ? drawWizard() : drawQuick();
    draw();
    const p = editId && t.people[editId];
    return h('div', { class: 'page' },
      head(editId ? 'Ózgertiw' : 'Shejire dúziw', editId ? FN(p) : 'Jańa shańaraq aǵzası', editId ? 'Maǵlıwmatlardı jańalap, «Saqlaw» túymesin basıń.' : 'Qádem-qádem toltırıń yamasa barlıǵın bir bette tez qosıń.',
        editId ? [] : [UI.seg([['wizard', 'Qádem-qádem'], ['quick', 'Bir bette']], mode, v => { mode = v; Store.setPref('addMode', v); step = 0; draw(); })]),
      box);
  }
  PAGES.add = ctx => addPage(ctx, null);
  PAGES.edit = ctx => addPage(ctx, ctx.r.arg);

  /* =====================================================================
     FOTO ARXIV
     ===================================================================== */
  PAGES.photos = ({ t, F, can }) => {
    const q = UI.input({ type: 'search', placeholder: 'Atı yamasa jazıwı boyınsha izlew', class: 'inp grow' });
    let who = '';
    const whoPick = UI.personPicker(t, '', { placeholder: 'Adam boyınsha', onChange: v => { who = v; draw(); } });
    whoPick.style.maxWidth = '280px';
    const sort = UI.select([['new', 'Sońǵı qosılǵanlar'], ['old', 'Eń eski jıllar'], ['young', 'Eń jańa jıllar']], 'new');
    const grid = h('div', { class: 'pgrid' }), pcount = h('span', { class: 'muted', style: { fontSize: '13px' } });
    function draw() {
      pcount.textContent = `${t.photos.length} foto`;
      const s = UI.norm(q.value.trim());
      const items = t.photos.filter(ph => (!who || (ph.people || []).includes(who)) && (!s || UI.norm([ph.caption, ph.note, ph.year, ...(ph.people || []).map(id => t.people[id] && FN(t.people[id]))].join(' ')).includes(s)))
        .sort(sort.value === 'old' ? (a, b) => (+a.year || 9999) - (+b.year || 9999) : sort.value === 'young' ? (a, b) => (+b.year || 0) - (+a.year || 0) : (a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      grid.replaceChildren(...items.map(ph => h('button', { class: 'ph-item', onclick: () => PAGES.lightbox(t, ph.id, draw) },
        h('img', { src: Store.imgSrc(ph.img) || undefined, 'data-ref': ph.img, alt: ph.caption || 'Foto', loading: 'lazy', decoding: 'async' }),
        (ph.caption || ph.year) ? h('div', { class: 'cap' }, ph.year ? h('small', null, ph.year + '-jıl') : null, ph.caption || '') : null)));
      if (!items.length) grid.append(h('div', { class: 'card empty', style: { gridColumn: '1/-1' } }, h('div', { html: ic('archive', 'emblem') }), h('h3', null, t.photos.length ? 'Hesh nárse tabılmadı' : 'Arxiv ele bos'), h('p', null, 'Shańaraq fotosúwretlerin, hújjetlerdiń súwretlerin júklep, adamlardı belgileń.')));
    }
    [q, sort].forEach(e => e.addEventListener('input', draw));
    draw();
    return h('div', { class: 'page' },
      head('Foto arxiv', 'Shańaraq fotoları', 'Eski hám jańa fotosúwretler, hújjetler. Hár fotoda adamlardı belgilep, jılın kórsetiń.', [can('add') ? btn('Foto qosıw', 'upload', 'pri', () => uploadFlow(t, draw)) : null]),
      h('div', { class: 'arch' }, h('div', { class: 'orn-v beje' }), h('div', { class: 'arch-in' },
        h('div', { class: 'toolbar' }, q, whoPick, sort, pcount), grid)));
  };
  async function uploadFlow(t, after) {
    const files = await UI.filePick('image/*', true); if (!files.length) return;
    UI.toast('Fotolar tayarlanıp atır…');
    const imgs = [];
    for (const f of files.slice(0, 30)) { try { imgs.push(await UI.readImage(f, 1600)); } catch (_) {} }
    if (!imgs.length) return UI.toast('Fotolar oqılmadı', 'err');
    const caption = UI.input({ placeholder: 'Mısalı: Toy, 1985-jıl' }), year = UI.input({ type: 'number', placeholder: 'Mısalı: 1985' }), note = UI.textarea({ rows: 3, placeholder: 'Qısqasha tariyxı' });
    const ppl = UI.multiPicker(t, [], { placeholder: 'Fotodaǵı adamlar' });
    UI.modal({ title: `Foto qosıw (${imgs.length})`, size: 'lg', body: [
      h('div', { class: 'pgrid', style: { gridTemplateColumns: 'repeat(auto-fill,minmax(90px,1fr))' } }, imgs.map(s => h('div', { class: 'ph-item', style: { cursor: 'default' } }, h('img', { src: s, alt: '' })))),
      h('div', { class: 'frow' }, UI.field('Jazıwı', caption), UI.field('Jılı', year)), UI.field('Fotodaǵı adamlar', ppl), UI.field('Tariyxı', note)],
      actions: [{ label: 'Biykarlaw', kind: 'ghost', onClick: c => c() }, { label: 'Arxivke saqlaw', kind: 'pri', onClick: async c => {
        for (const s of imgs.reverse()) { const id = await Store.putImg(s, t.id); Store.saveItem(t, 'photos', { img: id, caption: caption.value.trim(), year: year.value.trim(), note: note.value.trim(), people: ppl.getValue() }, 'foto'); }
        c(); UI.toast('Fotolar arxivke qosıldı'); after && after();
      } }] });
  }
  PAGES.lightbox = (t, id, after) => {
    const list = t.photos; let i = list.findIndex(x => x.id === id); if (i < 0) return;
    const canEdit = Store.can(t, 'edit');
    const body = h('div', { class: 'grid' });
    let m;
    const draw = () => {
      const ph = list[i];
      body.replaceChildren(...[h('img', { class: 'lb-img', src: Store.imgSrc(ph.img) || undefined, 'data-ref': ph.img, alt: ph.caption || '' }),
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' } },
          btn('', 'chevL', 'ghost sm', () => { i = (i - 1 + list.length) % list.length; draw(); }, { 'aria-label': 'Aldıńǵı' }),
          h('div', { style: { textAlign: 'center', flex: 1 } }, h('b', null, ph.caption || 'Jazıwsız foto'), h('div', { class: 'muted', style: { fontSize: '13px' } }, [ph.year && ph.year + '-jıl', `${i + 1} / ${list.length}`].filter(Boolean).join(' · '))),
          btn('', 'chevR', 'ghost sm', () => { i = (i + 1) % list.length; draw(); }, { 'aria-label': 'Keyingi' })),
        ph.note ? h('p', { class: 'prose', style: { margin: 0 } }, ph.note) : null,
        (ph.people || []).length ? h('div', { class: 'chips' }, ph.people.filter(x => t.people[x]).map(pid => h('a', { class: 'chip', href: '#/person/' + pid, style: { textDecoration: 'none', color: 'inherit' }, onclick: () => m.close() }, UI.avatar(t.people[pid], 28), SN(t.people[pid])))) : null,
        h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
          h('a', { class: 'btn ghost sm', href: Store.imgSrc(ph.img), download: (ph.caption || 'foto') + '.jpg' }, h('span', { html: ic('download') }), 'Júklep alıw'),
          canEdit ? btn('Ózgertiw', 'edit', 'sec sm', () => editPhoto(ph)) : null,
          canEdit ? btn('Óshiriw', 'trash', 'dng sm', async () => { if (await UI.confirm('Foto arxivten óshirilsin be?', { ok: 'Óshiriw' })) { await Store.deleteItem(t, 'photos', ph.id, 'foto'); m.close(); UI.toast('Foto óshirildi'); after ? after() : APP.route(); } }) : null)].filter(Boolean));
    };
    function editPhoto(ph) {
      const caption = UI.input({ value: ph.caption || '' }), year = UI.input({ type: 'number', value: ph.year || '' }), note = UI.textarea({ rows: 3, value: ph.note || '' }), ppl = UI.multiPicker(t, ph.people || [], { placeholder: 'Fotodaǵı adamlar' });
      UI.modal({ title: 'Fotonı ózgertiw', body: [h('div', { class: 'frow' }, UI.field('Jazıwı', caption), UI.field('Jılı', year)), UI.field('Fotodaǵı adamlar', ppl), UI.field('Tariyxı', note)],
        actions: [{ label: 'Biykarlaw', kind: 'ghost', onClick: c => c() }, { label: 'Saqlaw', kind: 'pri', onClick: c => { Store.saveItem(t, 'photos', { id: ph.id, caption: caption.value.trim(), year: year.value.trim(), note: note.value.trim(), people: ppl.getValue() }, 'foto'); c(); draw(); after && after(); UI.toast('Saqlandı'); } }] });
    }
    draw();
    m = UI.modal({ title: 'Foto arxiv', size: 'lg', body, orn: 'beje' });
  };

  /* =====================================================================
     TARIYXÍY WAQÍYALAR
     ===================================================================== */
  const EV_TYPES = [['toy', 'Toy, quwanısh'], ['kosh', 'Kóship-qonıw'], ['xizmet', 'Áskeriy xızmet'], ['bilim', 'Bilim alıw'], ['miynet', 'Miynet jolı'], ['tariyx', 'Tariyxıy waqıya'], ['basqa', 'Basqa']];
  const evName = k => (EV_TYPES.find(x => x[0] === k) || [0, 'Waqıya'])[1];
  PAGES.events = ({ t, F, can }) => {
    let filt = 'all';
    const box = h('div', { class: 'tl' });
    function draw() {
      const evs = [];
      if (filt !== 'custom') Object.values(t.people).forEach(p => {
        const b = ENG.yr(p.birth), d = ENG.yr(p.death);
        if (b) evs.push({ y: b, date: p.birth, kind: 'birth', title: `${FN(p)} tuwıldı`, text: p.place, people: [p.id] });
        if (p.dead && d) evs.push({ y: d, date: p.death, kind: 'death', title: `${FN(p)} qaytıs boldı`, text: p.deathPlace, people: [p.id] });
      });
      if (filt !== 'life') t.events.forEach(e => evs.push({ y: ENG.yr(e.date) || 0, date: e.date, kind: 'custom', ev: e, title: e.title, text: [evName(e.type), e.place].filter(Boolean).join(' · '), desc: e.desc, people: e.people || [] }));
      evs.sort((a, b) => (a.y || 99999) - (b.y || 99999) || String(a.date).localeCompare(String(b.date)));
      box.replaceChildren();
      let dec = null;
      evs.forEach(e => {
        const dd = e.y ? Math.floor(e.y / 10) * 10 : null;
        if (dd !== dec) { dec = dd; box.append(h('div', { class: 'tl-dec' }, dd ? `${dd}-jıllar` : 'Sánesi belgisiz')); }
        const card = h('div', { class: `card ev ${e.kind === 'death' ? 'death' : ''}` },
          h('div', { class: 'y' }, e.y ? String(e.y) : '—'),
          h('div', { class: 't' }, h('b', null, e.title), e.text ? h('p', null, e.text) : null, e.desc ? h('p', { style: { color: 'var(--ink-2)' } }, e.desc) : null,
            e.people.length && e.kind === 'custom' ? h('div', { class: 'chips' }, e.people.filter(id => t.people[id]).map(id => h('a', { class: 'chip', href: '#/person/' + id, style: { textDecoration: 'none', color: 'inherit' } }, UI.avatar(t.people[id], 26), SN(t.people[id])))) : null),
          e.kind === 'custom' && can('edit') ? h('div', { style: { display: 'flex', gap: '4px' } }, h('button', { class: 'ibtn', style: { width: '36px', height: '36px' }, 'aria-label': 'Ózgertiw', html: ic('edit'), onclick: () => evModal(t, e.ev, draw) }),
            h('button', { class: 'ibtn', style: { width: '36px', height: '36px', color: 'var(--danger)' }, 'aria-label': 'Óshiriw', html: ic('trash'), onclick: async () => { if (await UI.confirm('Waqıya óshirilsin be?', { ok: 'Óshiriw' })) { await Store.deleteItem(t, 'events', e.ev.id, 'waqıya'); draw(); } } })) :
            e.kind !== 'custom' ? h('a', { class: 'ibtn', style: { width: '36px', height: '36px' }, href: '#/person/' + e.people[0], 'aria-label': 'Profil', html: ic('chevR') }) : null);
        box.append(card);
      });
      if (!evs.length) box.append(h('div', { class: 'card empty' }, h('div', { html: ic('clock', 'emblem') }), h('h3', null, 'Waqıyalar joq'), h('p', null, 'Shańaraq tariyxındaǵı áhmiyetli waqıyalardı — toylar, kóship-qonıwlar, xızmet jılların jazıń.')));
    }
    draw();
    return h('div', { class: 'page' },
      head('Tariyxıy waqıyalar', 'Shańaraq xronikası', 'Tuwılıw hám qaytıs bolıw sáneleri avtomat qosıladı. Basqa áhmiyetli waqıyalardı ózińiz jazıń.', [
        UI.seg([['all', 'Barlıǵı'], ['custom', 'Waqıyalar'], ['life', 'Tuwılıw hám qaytıs']], filt, v => { filt = v; draw(); }),
        can('add') ? btn('Waqıya qosıw', 'plus', 'pri', () => evModal(t, null, draw)) : null]),
      box);
  };
  function evModal(t, ev, after) {
    const title = UI.input({ placeholder: 'Mısalı: Shańaraqtıń Nókiske kóship keliwi', value: ev ? ev.title : '' });
    const type = UI.select(EV_TYPES, ev ? ev.type : 'tariyx');
    const date = UI.dateField(ev ? ev.date : ''), place = UI.input({ placeholder: 'Ornı', value: ev ? ev.place || '' : '' });
    const desc = UI.textarea({ rows: 4, placeholder: 'Waqıya haqqında tolıǵıraq…', value: ev ? ev.desc || '' : '' });
    const ppl = UI.multiPicker(t, ev ? ev.people || [] : [], { placeholder: 'Qatnasqan adamlar' });
    const fT = UI.field('Atı', title, { req: true });
    UI.modal({ title: ev ? 'Waqıyanı ózgertiw' : 'Jańa waqıya', body: [fT, h('div', { class: 'frow' }, UI.field('Túri', type), UI.field('Ornı', place)), UI.field('Sánesi', date, { hint: 'Tek jılın jazıwıńız múmkin.' }), UI.field('Qatnasqan adamlar', ppl), UI.field('Táriypi', desc)],
      actions: [{ label: 'Biykarlaw', kind: 'ghost', onClick: c => c() }, { label: 'Saqlaw', kind: 'pri', onClick: c => {
        if (!title.value.trim()) return fT.setError('Waqıyanıń atın jazıń');
        Store.saveItem(t, 'events', { id: ev ? ev.id : undefined, title: title.value.trim(), type: type.value, date: date.getValue(), place: place.value.trim(), desc: desc.value.trim(), people: ppl.getValue() }, 'waqıya');
        c(); UI.toast('Waqıya saqlandı'); after();
      } }] });
  }

  /* =====================================================================
     MAǴLÍWMATLAR HÁM DEREKLER
     ===================================================================== */
  const SRC_TYPES = [['hujjet', 'Hújjet', 'doc'], ['awizeki', 'Awızeki derek', 'mic'], ['arxiv', 'Arxiv maǵlıwmatı', 'archive'], ['kitap', 'Kitap yamasa maqala', 'book'], ['foto', 'Foto yamasa video', 'image'], ['basqa', 'Basqa', 'info']];
  PAGES.sources = ({ t, F, can }) => {
    const q = UI.input({ type: 'search', placeholder: 'Derekten izlew', class: 'inp grow' });
    const type = UI.select([['', 'Barlıq túrleri'], ...SRC_TYPES.map(x => [x[0], x[1]])], '');
    const list = h('div', { class: 'grid' });
    function draw() {
      const s = UI.norm(q.value.trim());
      const items = t.sources.filter(x => (!type.value || x.type === type.value) && (!s || UI.norm([x.title, x.who, x.note].join(' ')).includes(s)));
      list.replaceChildren(...items.map(x => { const ty = SRC_TYPES.find(y => y[0] === x.type) || SRC_TYPES[5];
        return h('div', { class: 'card src' }, h('span', { class: 'si', html: ic(ty[2]) }),
          h('div', { class: 't' }, h('b', null, x.title), h('small', null, [ty[1], x.who, x.date && ENG.fd(x.date)].filter(Boolean).join(' · ')), x.note ? h('p', null, x.note) : null,
            Safe.url(x.url) ? h('a', { href: Safe.url(x.url), target: '_blank', rel: 'noopener noreferrer', style: { fontSize: '13px', fontWeight: 700 } }, 'Siltemeni ashıw') : null,
            (x.people || []).length ? h('div', { class: 'chips', style: { marginTop: '10px' } }, x.people.filter(id => t.people[id]).map(id => h('a', { class: 'chip', href: '#/person/' + id, style: { textDecoration: 'none', color: 'inherit' } }, UI.avatar(t.people[id], 26), SN(t.people[id])))) : null),
          can('edit') ? h('div', { class: 'a' }, h('button', { class: 'ibtn', style: { width: '36px', height: '36px' }, 'aria-label': 'Ózgertiw', html: ic('edit'), onclick: () => srcModal(t, x, draw) }),
            h('button', { class: 'ibtn', style: { width: '36px', height: '36px', color: 'var(--danger)' }, 'aria-label': 'Óshiriw', html: ic('trash'), onclick: async () => { if (await UI.confirm('Derek óshirilsin be?', { ok: 'Óshiriw' })) { await Store.deleteItem(t, 'sources', x.id, 'derek'); draw(); } } })) : null); }));
      if (!items.length) list.append(h('div', { class: 'card empty' }, h('div', { html: ic('book', 'emblem') }), h('h3', null, t.sources.length ? 'Hesh nárse tabılmadı' : 'Derekler ele joq'), h('p', null, 'Shejire maǵlıwmatları qaydan alınǵanın jazıń: hújjetler, úlkenlerdiń aytqanları, arxiv maǵlıwmatları.')));
    }
    [q, type].forEach(e => e.addEventListener('input', draw)); draw();
    return h('div', { class: 'page' },
      h('div', { class: 'src-head', style: { marginBottom: '20px' } }, h('div', { class: 'sawit-bg' }),
        h('div', { style: { position: 'relative' } }, head('Maǵlıwmatlar hám derekler', 'Shejireniń derekleri', 'Hár bir maǵlıwmattıń qaydan alınǵanın saqlań — bul shejireniń isenimliligin arttıradı.', [can('add') ? btn('Derek qosıw', 'plus', 'pri', () => srcModal(t, null, draw)) : null]))),
      h('div', { class: 'toolbar' }, q, type), list);
  };
  function srcModal(t, x, after) {
    const title = UI.input({ placeholder: 'Mısalı: Tuwılıw haqqında gúwalıq', value: x ? x.title : '' });
    const type = UI.select(SRC_TYPES.map(y => [y[0], y[1]]), x ? x.type : 'hujjet');
    const who = UI.input({ placeholder: 'Avtorı yamasa aytıp bergen adam', value: x ? x.who || '' : '' });
    const date = UI.dateField(x ? x.date : ''), url = UI.input({ type: 'url', placeholder: 'https://…', value: x ? x.url || '' : '' });
    const note = UI.textarea({ rows: 4, placeholder: 'Derektegi maǵlıwmattıń qısqasha mazmunı', value: x ? x.note || '' : '' });
    const ppl = UI.multiPicker(t, x ? x.people || [] : [], { placeholder: 'Baylanıslı adamlar' });
    const fT = UI.field('Atı', title, { req: true }), fU = UI.field('Silteme', url);
    UI.modal({ title: x ? 'Derekti ózgertiw' : 'Jańa derek', body: [fT, h('div', { class: 'frow' }, UI.field('Túri', type), UI.field('Avtorı / aytıwshı', who)), UI.field('Sánesi', date), fU, UI.field('Mazmunı', note), UI.field('Baylanıslı adamlar', ppl)],
      actions: [{ label: 'Biykarlaw', kind: 'ghost', onClick: c => c() }, { label: 'Saqlaw', kind: 'pri', onClick: c => {
        if (!title.value.trim()) return fT.setError('Derektiń atın jazıń');
        if (url.value.trim() && !/^https?:\/\//.test(url.value.trim())) return fU.setError('Silteme https:// penen baslanıwı kerek');
        Store.saveItem(t, 'sources', { id: x ? x.id : undefined, title: title.value.trim(), type: type.value, who: who.value.trim(), date: date.getValue(), url: Safe.url(url.value), note: note.value.trim(), people: ppl.getValue() }, 'derek');
        c(); UI.toast('Derek saqlandı'); after();
      } }] });
  }
})();
