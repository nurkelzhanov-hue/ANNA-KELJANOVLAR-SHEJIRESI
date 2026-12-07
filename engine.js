/* =====================================================================
   YADRO — sáneler, shejire dúzilisi, tuwıslıqtı anıqlaw, statistika
   ===================================================================== */
window.ENG = (() => {
  'use strict';
  const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];

  /* ---------- Sáneler: "1951", "1951-08-24", "--08-24" ---------- */
  function pd(s) {
    if (!s) return null;
    let m = String(s).match(/^(\d{4})(?:-(\d{2})-(\d{2}))?$/);
    if (m) return { y: +m[1], m: m[2] ? +m[2] : null, d: m[3] ? +m[3] : null };
    m = String(s).match(/^--(\d{2})-(\d{2})$/);
    if (m) return { y: null, m: +m[1], d: +m[2] };
    return null;
  }
  function fd(s) {
    const x = pd(s); if (!x) return '';
    const md = x.m ? `${x.d}-${MONTHS[x.m - 1]}` : '';
    if (x.y && md) return `${x.y}-jıl ${md}`;
    return x.y ? `${x.y}-jıl` : md;
  }
  const yr = s => { const x = pd(s); return x && x.y || null; };
  function years(p) {
    const b = yr(p.birth), d = yr(p.death);
    if (p.dead) return b || d ? `${b || '?'} — ${d || '?'}` : 'Qaytıs bolǵan';
    return b ? String(b) : '';
  }
  function ageOf(p) {
    const b = pd(p.birth); if (!b || !b.y) return null;
    if (p.dead) { const d = yr(p.death); return d ? { lived: d - b.y } : null; }
    const t = new Date(); let a = t.getFullYear() - b.y;
    if (b.m && (t.getMonth() + 1 < b.m || (t.getMonth() + 1 === b.m && t.getDate() < b.d))) a--;
    return a < 0 ? null : { age: a };
  }
  function nextAnniv(s) {
    const x = pd(s); if (!x || !x.m) return null;
    const t = new Date(); t.setHours(0, 0, 0, 0);
    let d = new Date(t.getFullYear(), x.m - 1, x.d);
    if (d < t) d = new Date(t.getFullYear() + 1, x.m - 1, x.d);
    return { days: Math.round((d - t) / 864e5), year: d.getFullYear(), n: x.y ? d.getFullYear() - x.y : null };
  }
  const dayWord = n => n === 0 ? 'Búgin' : n === 1 ? 'Erteń' : `${n} kúnnen keyin`;
  const toDateInput = s => { const x = pd(s); return x && x.y && x.m ? `${x.y}-${String(x.m).padStart(2, '0')}-${String(x.d).padStart(2, '0')}` : ''; };

  /* ---------- Shejire dúzilisi ---------- */
  function build(t) {
    const P = t.people, list = Object.values(P);
    const byBirth = (a, b) => (yr(a.birth) || 9999) - (yr(b.birth) || 9999) || (a.createdAt || 0) - (b.createdAt || 0);
    const kidsOf = ids => list.filter(c => ids.includes(c.fatherId) || ids.includes(c.motherId));
    const hasParents = p => (p.fatherId && P[p.fatherId]) || (p.motherId && P[p.motherId]);
    const visited = new Set(), meta = {}, order = [];
    function node(p, parent, depth) {
      visited.add(p.id);
      const n = { p: p.id, s: null, parent, depth, kids: [] };
      const sp = (p.spouses || []).map(id => P[id]).find(s => s && !visited.has(s.id));
      if (sp) { n.s = sp.id; visited.add(sp.id); }
      meta[p.id] = { node: n }; if (n.s) meta[n.s] = { node: n, isSpouse: true };
      order.push(n);
      n.kids = kidsOf([n.p, n.s].filter(Boolean)).filter(c => !visited.has(c.id)).sort(byBirth).map(c => node(c, n, depth + 1));
      n.desc = n.kids.reduce((a, k) => a + 1 + (k.s ? 1 : 0) + k.desc, 0);
      return n;
    }
    // tamırlar: ata-anası joq, hám ata-anası bar adamǵa turmısqa shıqpaǵan
    const marriedIn = p => (p.spouses || []).some(id => P[id] && hasParents(P[id]));
    const roots = [];
    // eń ulken (eń erte tuwılǵan) ata-baba birinshi, sonnan keyin kishileri
    const cand = list.filter(p => !hasParents(p)).sort((a, b) => (marriedIn(a) - marriedIn(b)) || byBirth(a, b) || ((a.sex === 'm' ? 0 : 1) - (b.sex === 'm' ? 0 : 1)));
    cand.forEach(p => { if (!visited.has(p.id)) roots.push(node(p, null, 1)); });
    list.sort(byBirth).forEach(p => { if (!visited.has(p.id)) roots.push(node(p, null, 1)); });
    const maxDepth = order.reduce((a, n) => Math.max(a, n.depth), 0);
    return { roots, meta, order, maxDepth };
  }
  const kindOf = (t, F, id) => { const p = t.people[id], m = F.meta[id]; if (m && m.isSpouse) return p.sex === 'f' ? 'kelin' : 'kuyew'; return p.sex === 'f' ? 'f' : 'm'; };
  const KIND_NAMES = { m: 'Shańaraq ulı', f: 'Shańaraq qızı', kelin: 'Kelin', kuyew: 'Kúyew bala' };

  /* ---------- Tuwıslıq ---------- */
  function relate(t, F, aId, bId) {
    if (aId === bId) return { same: true, steps: [] };
    const A = F.meta[aId], B = F.meta[bId];
    if (!A || !B) return { none: true, steps: [] };
    const upA = [], upB = [];
    for (let x = A.node; x; x = x.parent) upA.push(x);
    for (let x = B.node; x; x = x.parent) upB.push(x);
    const sB = new Set(upB), lca = upA.find(x => sB.has(x));
    if (!lca) return { none: true, steps: [] };
    const a = upA.indexOf(lca), b = upB.indexOf(lca);
    const st = []; let cur = aId;
    const push = (ty, to) => { st.push({ t: ty, from: cur, to }); cur = to; };
    if (A.isSpouse) push('sp', A.node.p);
    if (a > 0 && b > 0) {
      for (let i = 1; i < a; i++) push('up', upA[i].p);
      push('sib', upB[b - 1].p);
      for (let i = b - 2; i >= 0; i--) push('down', upB[i].p);
    } else if (b === 0) { for (let i = 1; i <= a; i++) push('up', upA[i].p); }
    else { for (let i = b - 1; i >= 0; i--) push('down', upB[i].p); }
    if (B.isSpouse && cur !== bId) push('sp', bId);
    if (st.length >= 2 && st[st.length - 1].t === 'sp' && st[st.length - 2].t === 'up') { st.pop(); st[st.length - 1].to = bId; }
    if (st.length >= 2 && st[0].t === 'sp' && st[1].t === 'down') { st.shift(); st[0].from = aId; }
    return { steps: st, lca, gen: B.node.depth - A.node.depth };
  }
  function isOlder(t, F, x, y) {
    const bx = yr(t.people[x].birth), by = yr(t.people[y].birth);
    if (bx && by && bx !== by) return bx < by;
    const nx = F.meta[x].node, ny = F.meta[y].node, ks = nx.parent ? nx.parent.kids : [];
    return ks.indexOf(nx) < ks.indexOf(ny);
  }
  function word(t, F, s) {
    const to = t.people[s.to], from = t.people[s.from];
    switch (s.t) {
      case 'sp': return to.sex === 'm' ? 'kúyewi' : 'hayalı';
      case 'up': return to.sex === 'm' ? 'ákesi' : 'anası';
      case 'down': return to.sex === 'm' ? 'ulı' : 'qızı';
      case 'sib': {
        const older = isOlder(t, F, s.to, s.from);
        if (to.sex === 'm') return older ? 'aǵası' : 'inisi';
        if (older) return 'úlken apası';
        return from.sex === 'm' ? 'qarındası' : 'sińlisi';
      }
    }
    return '';
  }
  const genitive = w => { const v = (w.match(/[aouıáeóúi]/g) || []).pop(); return w + ('aouı'.includes(v) ? 'nıń' : 'niń'); };
  // Áwlad atamaları (perzent → aqlıq → shawlıq → quwlıq → jawlıq → shóbere → júbere)
  const LAY = ['aqlıǵı', 'shawlıǵı', 'quwlıǵı', 'jawlıǵı', 'shóberesi', 'júberesi'];
  // Ata-baba atamaları (áke → ata → arǵı ata → baba → túpkilikli ata → jeti ata → qara shańıraq iyesi)
  const UP = [null, 'ákesi', 'atası', 'arǵı atası', 'babası', 'túpkilikli atası', 'jeti atası', 'qara shańıraq iyesi'];
  const TERMS = {
    up: [['Áke', 'Óz ákeńiz'], ['Ata', 'Ákeńizdiń ákesi'], ['Arǵı ata (yamasa úlken ata)', 'Atańızdıń ákesi'], ['Baba', 'Arǵı atańızdıń ákesi'],
      ['Túpkilikli ata (yamasa tek)', 'Babańızdıń ákesi'], ['Jeti ata', 'Túpkilikli atańızdıń ákesi'], ['Qara shańıraq iyesi (yamasa úlken baba)', 'Jetinshi áwlad atańız']],
    down: [['Perzent', 'Óz balańız (1-áwlad)'], ['Aqlıq', 'Balanıń balası (2-áwlad)'], ['Shawlıq', 'Aqlıqtıń balası (3-áwlad)'], ['Quwlıq', 'Shawlıqtıń balası (4-áwlad)'],
      ['Jawlıq', 'Quwlıqtıń balası (5-áwlad)'], ['Shóbere (yamasa nemere)', 'Jawlıqtıń balası (6-áwlad)'], ['Júbere (yamasa tuwajat)', 'Shóbereniń balası (7-áwlad). Bunnan keyin ruwlas esaplanadı']],
  };
  function term(t, F, st) {
    if (!st.length) return null;
    const S = st.map(s => s.t).join(','), to = t.people[st[st.length - 1].to];
    const fem = id => t.people[id].sex === 'f';
    if (S === 'sp' || S === 'up' || S === 'down' || S === 'sib') return word(t, F, st[0]);
    if (/^up(,up)+$/.test(S)) {
      const n = st.length, mat = fem(st[0].to) ? 'nagashı ' : '';
      if (to.sex === 'm') return n <= 7 ? mat + UP[n] : null;
      if (n === 2) return mat + 'ájesi';
      if (n === 3) return mat + 'úlken ájesi';
      return null;
    }
    if (/^down(,down)+$/.test(S)) { const n = st.length; if (n > 7) return 'ruwlası'; const tt = LAY[n - 2]; return n === 2 && fem(st[0].to) ? tt + ' (qızınan)' : tt; }
    if (S === 'down,sp') return fem(st[0].to) ? 'kúyew balası' : 'kelini';
    if (S === 'sib,sp') { const o = isOlder(t, F, st[0].to, st[0].from); return fem(st[0].to) ? (o ? 'jezdesi' : 'kúyew balası') : (o ? 'jeńgesi' : 'kelini'); }
    if (S === 'sp,up') return to.sex === 'm' ? 'qayın atası' : 'qayın enesi';
    if (S === 'sp,sib' && to.sex === 'm') return isOlder(t, F, st[1].to, st[1].from) ? 'qayın aǵası' : 'qayın inisi';
    if (S === 'sib,down') return fem(st[0].to) ? 'jiyeni' : (to.sex === 'm' ? 'inisi' : 'sińlisi');   // apa-sińlisiniń balası: jiyeni; aǵa-inisiniń balası: inisi / sińlisi
    if (S === 'up,sib,down' && fem(st[0].to) && fem(st[1].to)) return 'bólesi';                      // eki qız tuwısqannıń balaları bir-birine bóle
    if (S === 'up,sib') {                       // ata-ananıń tuwısqanları
      const fa = !fem(st[0].to);
      if (fa) return to.sex === 'm' ? 'ájaǵası' : 'ájapası';   // ákesiniń aǵa-inisi / apa-sińlisi
      if (to.sex === 'm') return 'dayısı';                      // anasınıń aǵa-inisi
      return null;
    }
    return null;
  }
  function relText(t, F, a, b) {
    const r = relate(t, F, a, b);
    if (r.same) return { same: true, r };
    if (r.none) return { none: true, r };
    const chain = r.steps.map(s => word(t, F, s)).map((w, i, arr) => i < arr.length - 1 ? genitive(w) : w).join(' ');
    return { term: term(t, F, r.steps), chain, r, word: s => word(t, F, s) };
  }

  /* ---------- Statistika ---------- */
  function stats(t, F) {
    const L = Object.values(t.people);
    const alive = L.filter(p => !p.dead);
    const bys = L.map(p => yr(p.birth)).filter(Boolean);
    const lived = L.filter(p => p.dead).map(p => [yr(p.birth), yr(p.death)]).filter(([a, b]) => a && b).map(([a, b]) => b - a);
    const ruw = {}; L.forEach(p => { if (p.ruw) ruw[p.ruw] = (ruw[p.ruw] || 0) + 1; });
    const gens = {}; F.order.forEach(n => { gens[n.depth] = (gens[n.depth] || 0) + 1 + (n.s ? 1 : 0); });
    return {
      total: L.length, alive: alive.length, dead: L.length - alive.length,
      men: L.filter(p => p.sex === 'm').length, women: L.filter(p => p.sex === 'f').length,
      gens: F.maxDepth, span: bys.length ? new Date().getFullYear() - Math.min(...bys) : 0,
      avgLife: lived.length ? Math.round(lived.reduce((a, b) => a + b, 0) / lived.length) : null,
      ruw, genCounts: gens, photos: t.photos.length, events: t.events.length, sources: t.sources.length,
    };
  }

  return { MONTHS, pd, fd, yr, years, ageOf, nextAnniv, dayWord, toDateInput, build, kindOf, KIND_NAMES, relText, TERMS };
})();
