/* =====================================================================
   ADMIN PANELI — tek nurkelzhanov@gmail.com (serverde tekseriledi)
   ===================================================================== */
(() => {
  'use strict';
  const { h, ic } = UI;
  const PAGES = window.PAGES;
  const { head, btn } = PAGES._;
  const fmt = d => d ? new Date(d).toLocaleDateString('ru-RU') : '—';

  PAGES.admin = async () => {
    if (!Store.isAdmin()) return h('div', { class: 'page' }, h('div', { class: 'card empty' }, h('h3', null, 'Ruxsat joq')));
    let data;
    try { data = await Store.admin.overview(); }
    catch (e) { return h('div', { class: 'page' }, h('div', { class: 'card empty' }, h('h3', null, 'Júklenbedi'), h('p', null, e.message))); }
    let audit = []; try { audit = await Store.admin.audit(); } catch (_) { audit = null; }   // security.sql ornatılmaǵan bolsa kórsetilmeydi
    const me = Store.me(), fail = e => UI.toast(e.message || String(e), 'err');
    const act = async fn => { try { await fn(); APP.rerender(); } catch (e) { fail(e); } };
    let q = '';
    const stat = (n, l) => h('div', { class: 'fact' }, h('b', null, String(n)), h('span', null, l));
    const stats = h('div', { class: 'facts' }, stat(data.users.length, 'paydalanıwshı'), stat(data.trees.length, 'shejire'),
      stat(data.trees.reduce((a, t) => a + t.people, 0), 'adam'), stat(data.users.filter(u => u.blocked).length, 'bloklanǵan'));

    const uBody = h('tbody'), tBody = h('tbody');
    const small = (txt) => h('div', { class: 'muted', style: { fontSize: '12px' } }, txt);
    const ibtn = (icon, label, color, onclick) => h('button', { class: 'ibtn', style: { width: '36px', height: '36px', color: color || '' }, title: label, 'aria-label': label, html: ic(icon), onclick });
    function draw() {
      const s = UI.norm(q);
      uBody.replaceChildren(...data.users.filter(u => !s || UI.norm([u.name, u.email, u.tgUsername].join(' ')).includes(s)).map(u => h('tr', { style: { cursor: 'default' } },
        h('td', null, h('b', null, u.name || '—'), u.blocked ? h('span', { class: 'tag', style: { marginLeft: '8px', '--ring': 'var(--danger)' } }, 'Bloklanǵan') : null,
          small([u.email, u.tgUsername && '@' + u.tgUsername, u.tgId && !u.tgUsername && 'tg:' + u.tgId].filter(Boolean).join(' · ') || '—')),
        h('td', null, fmt(u.createdAt), small('Sońǵı kiriw: ' + fmt(u.lastLogin))),
        h('td', null, String(u.trees)),
        h('td', { style: { textAlign: 'right', whiteSpace: 'nowrap' } }, u.id === me.id ? small('Siz') : [
          ibtn(u.blocked ? 'check' : 'lock', u.blocked ? 'Blokdı alıp taslaw' : 'Bloklaw', '', () => act(() => Store.admin.setBlocked(u.id, !u.blocked))),
          ibtn('trash', 'Akkaunttı óshiriw', 'var(--danger)', async () => { if (await UI.confirm(`«${u.name}» akkaunt hám onıń barlıq shejireleri pútkilley óshirilsin be?`, { ok: 'Óshiriw' })) act(() => Store.admin.deleteUser(u.id)); })]))));
      tBody.replaceChildren(...data.trees.filter(t => !s || UI.norm([t.name, t.owner].join(' ')).includes(s)).map(t => h('tr', { style: { cursor: 'default' } },
        h('td', null, h('b', null, t.name), small('Iyesi: ' + (t.owner || '—'))),
        h('td', null, `${t.people} adam`, small(`${t.members} kóriwshi · ${t.grants} kartochka ruxsatı`)),
        h('td', null, fmt(t.updatedAt)),
        h('td', { style: { textAlign: 'right', whiteSpace: 'nowrap' } },
          ibtn('tree', 'Ashıw', '', async () => { try { await Store.admin.openTree(t.id); location.hash = '#/tree'; } catch (e) { fail(e); } }),
          ibtn('user', 'Iyesin ózgertiw', '', () => {
            const sel = UI.select(data.users.map(u => [u.id, `${u.name} ${u.email ? '(' + u.email + ')' : ''}`]), t.ownerId);
            UI.modal({ title: 'Shejire iyesi', body: UI.field('Jańa iyesi', sel), actions: [{ label: 'Biykarlaw', kind: 'ghost', onClick: c => c() }, { label: 'Saqlaw', kind: 'pri', onClick: c => { c(); act(() => Store.admin.setOwner(t.id, sel.value)); } }] });
          }),
          ibtn('trash', 'Shejireni óshiriw', 'var(--danger)', async () => { if (await UI.confirm(`«${t.name}» shejiresi pútkilley óshirilsin be?`, { ok: 'Óshiriw' })) act(() => Store.admin.deleteTree(t.id)); })))));
      if (!uBody.childNodes.length) uBody.append(h('tr', null, h('td', { colspan: 4 }, h('span', { class: 'muted' }, 'Hesh nárse tabılmadı'))));
      if (!tBody.childNodes.length) tBody.append(h('tr', null, h('td', { colspan: 4 }, h('span', { class: 'muted' }, 'Shejire joq'))));
    }
    const search = UI.input({ type: 'search', placeholder: 'Atı, email yamasa @username boyınsha izlew' });
    search.addEventListener('input', () => { q = search.value; draw(); });
    draw();
    const table = (cols, body) => h('div', { class: 'card', style: { overflowX: 'auto' } }, h('table', { class: 'ltable' }, h('thead', null, h('tr', null, cols.map(c => h('th', null, c)))), body));
    const auditRow = a => h('tr', { style: { cursor: 'default' } },
      h('td', null, new Date(a.at).toLocaleString('ru-RU')),
      h('td', null, a.who || '—'),
      h('td', null, h('b', null, a.action), h('div', { class: 'muted', style: { fontSize: '12px', overflowWrap: 'anywhere' } }, [a.detail && a.detail.key, a.detail && a.detail.name, a.target].filter(Boolean).join(' · '))));
    const auditBlock = () => {
      if (!audit) return null;
      const body = h('tbody', null, ...(audit.length ? audit.map(auditRow) : [h('tr', null, h('td', { colspan: 3 }, h('span', { class: 'muted' }, 'Házirshe jazıw joq')))]));
      return h('div', { class: 'grid' }, h('h2', { style: { margin: '16px 0 0', fontFamily: 'var(--serif)' } }, 'Sońǵı háreketler'), table(['Waqıt', 'Kim', 'Háreket'], body));
    };
    return h('div', { class: 'page' },
      head('Admin', 'Admin paneli', 'Barlıq paydalanıwshılar hám shejireler. Bul bólim tek sizge kórinedi.', [btn('Fayldan shejire júklew', 'upload', 'sec', PAGES.importFile)]),
      h('div', { class: 'grid' }, stats, search,
        h('h2', { style: { margin: '8px 0 0', fontFamily: 'var(--serif)' } }, 'Paydalanıwshılar'), table(['Paydalanıwshı', 'Dizimnen ótken', 'Shejire', ''], uBody),
        h('h2', { style: { margin: '16px 0 0', fontFamily: 'var(--serif)' } }, 'Shejireler'), table(['Shejire', 'Mazmunı', 'Jańalanǵan', ''], tBody),
        auditBlock()));
  };
})();
