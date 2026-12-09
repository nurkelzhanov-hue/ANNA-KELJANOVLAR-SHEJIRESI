/* Kadr qorǵawı (clickjacking): sayt tek Telegram ishinde kadrǵa ashılıwı múmkin */
(function () {
  try {
    if (window.top === window.self) return;
    var ok = ['https://web.telegram.org', 'https://webk.telegram.org', 'https://webz.telegram.org', 'https://telegram.org', 'https://t.me'];
    var ao = location.ancestorOrigins, bad = false;
    if (ao && ao.length) { for (var i = 0; i < ao.length; i++) if (ok.indexOf(ao[i]) < 0) bad = true; }
    else if (document.referrer) { var o = new URL(document.referrer).origin; if (ok.indexOf(o) < 0 && o !== location.origin) bad = true; }
    if (bad) {
      document.documentElement.innerHTML = '<body style="font-family:sans-serif;padding:24px;background:#0c0a09;color:#f1e8d6">Qáwipsizlik sebepli bul bet basqa saytqa kirgizilip ashılmaydı.</body>';
      throw new Error('blocked-frame');
    }
  } catch (e) { if (e && e.message === 'blocked-frame') throw e; }
})();
