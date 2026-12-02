/* =====================================================================
   NAǴÍS KOMPONENTLERI — romb emblema, krest tigis jolaqları, quyash
   ===================================================================== */
window.ORN = (() => {
  'use strict';

  /* Krest tigis jolaǵı: vertikal plitka qatarları */
  function rows({ n = 13, sides = true }) {
    const c = (n - 1) / 2, out = [];
    for (let y = 0; y < n; y++) {
      const d = Math.abs(y - c); let mid = '';
      for (let x = 0; x < n; x++) {
        const k = Math.abs(x - c) + d;
        mid += k === c ? 'x' : k === c - 1 ? 'o' : k === c - 2 ? '.' : (k <= 1 ? 'x' : (k % 2 === 0 ? 'r' : '.'));
      }
      if (!sides) { out.push(mid); continue; }
      const tooth = (y % 4 < 2) ? 'r' : '.';
      out.push('x.' + tooth + 'r.' + mid + '.r' + tooth + '.x');
    }
    return out;
  }
  function tileSvg(rs, pal, bg, horizontal) {
    const cell = 4, H = rs.length, W = rs[0].length;
    const w = (horizontal ? H : W) * cell, h = (horizontal ? W : H) * cell;
    let r = `<rect width="${w}" height="${h}" fill="${bg}"/>`;
    rs.forEach((row, y) => [...row].forEach((ch, x) => {
      const col = pal[ch]; if (!col) return;
      const px = horizontal ? y : x, py = horizontal ? x : y;
      r += `<rect x="${px * cell}" y="${py * cell}" width="${cell - .5}" height="${cell - .5}" fill="${col}"/>`;
    }));
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" shape-rendering="crispEdges">${r}</svg>`;
  }
  const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  const PALS = {
    red: [{ x: '#141210', o: '#c9a45c', r: '#a3161d' }, '#efe6d2'],
    dark: [{ x: '#a3161d', o: '#d8c9a8', r: '#a3161d' }, '#141210'],
    beje: [{ x: '#141210', o: '#141210', r: '#8a6a3a' }, '#d9cbb0'],
  };

  function install() {
    const root = document.documentElement.style;
    const full = rows({ n: 13 });
    for (const [name, [pal, bg]] of Object.entries(PALS)) {
      root.setProperty(`--stripe-v-${name}`, uri(tileSvg(full, pal, bg, false)));
      root.setProperty(`--stripe-h-${name}`, uri(tileSvg(full, pal, bg, true)));
    }
    root.setProperty('--stripe-v-beje-thin', uri(tileSvg(rows({ n: 7, sides: false }), { x: '#a8833f', o: '#5c1420', r: '#a8833f' }, 'transparent', false)));
    root.setProperty('--sawit', uri('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><path d="M12 2 22 12 12 22 2 12Z" fill="none" stroke="#d9c08a" stroke-width="1.6"/><path d="M12 8 16 12 12 16 8 12Z" fill="#a3161d"/></svg>'));
    // SVG sprite
    const sp = document.createElement('div');
    sp.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    sp.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg"><defs>
      <symbol id="romb-emblema" viewBox="0 0 200 200">
        <g fill="none" stroke="currentColor" stroke-linecap="square">
          <path d="M100 6 194 100 100 194 6 100Z" stroke-width="5"/>
          <path d="M100 20 180 100 100 180 20 100Z" stroke-width="2.5"/>
          <g stroke-width="6.5">
            <g id="ilmek"><path d="M100 72V44H66v26h18V56h-8"/><path d="M100 44h34v26h-18V56h8"/></g>
            <use href="#ilmek" transform="rotate(90 100 100)"/><use href="#ilmek" transform="rotate(180 100 100)"/><use href="#ilmek" transform="rotate(270 100 100)"/>
          </g>
          <circle cx="100" cy="100" r="25" stroke-width="5"/>
          <circle cx="100" cy="100" r="19" stroke-width="1.5"/>
          <path d="M87 85q13 9 26 0M87 115q13-9 26 0M85 87q9 13 0 26M115 87q-9 13 0 26" stroke-width="3" stroke-linecap="round"/>
          <path d="M100 81v38M81 100h38" stroke-width="2"/>
        </g>
      </symbol>
      <symbol id="qos-muyiz" viewBox="0 0 100 100"><path d="M50 92V58C50 30 18 22 15 46c-2 17 22 20 23 5 1-10-12-10-11-2M50 58C50 30 82 22 85 46c2 17-22 20-23 5-1-10 12-10 11-2" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
      <symbol id="muyesh" viewBox="0 0 40 40"><path d="M3 37V3h34" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M9 31V9h22" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M9 9l6 6" stroke="currentColor" stroke-width="2"/><rect x="13" y="13" width="5" height="5" transform="rotate(45 15.5 15.5)" fill="currentColor"/></symbol>
      <symbol id="romb-kishi" viewBox="0 0 24 24"><path d="M12 2 22 12 12 22 2 12Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8 16 12 12 16 8 12Z" fill="currentColor"/></symbol>
    </defs></svg>`;
    document.body.prepend(sp);
  }

  const emblem = (cls = 'emblem', extra = '') => `<svg class="${cls}" viewBox="0 0 200 200" ${extra} aria-hidden="true"><use href="#romb-emblema"/></svg>`;
  const use = (id, cls = '') => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><use href="#${id}"/></svg>`;
  const corner = cls => `<svg class="corner ${cls}" viewBox="0 0 40 40" aria-hidden="true"><use href="#muyesh"/></svg>`;
  const rombKishi = () => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#romb-kishi"/></svg>`;

  /* Shańaraq / quyash nurları (boz úy uwıqları) */
  function rays(cls = 'rays', n = 48) {
    let l = '';
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, r1 = i % 2 ? 62 : 56, r2 = i % 2 ? 96 : 100;
      l += `<line x1="${100 + Math.cos(a) * r1}" y1="${100 + Math.sin(a) * r1}" x2="${100 + Math.cos(a) * r2}" y2="${100 + Math.sin(a) * r2}"/>`;
    }
    return `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true"><g stroke="currentColor" stroke-width="1.6" stroke-linecap="round">${l}</g><circle cx="100" cy="100" r="52" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>`;
  }

  return { install, emblem, use, corner, rays, rombKishi };
})();
