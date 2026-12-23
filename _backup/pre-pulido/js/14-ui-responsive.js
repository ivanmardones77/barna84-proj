/* ===== UI responsive: mide la barra superior y deja ese hueco a los avisos (--hudB) y al radar (--radB) ===== */
(function () {
  const root = document.documentElement;
  const hud = document.getElementById('topHud');
  if (!hud) return;
  function measure() {
    if (getComputedStyle(hud).display === 'none') return;
    let b = 0;
    for (const c of hud.children) { if (c.style && /132px/.test(c.getAttribute('style') || '')) continue; b = Math.max(b, c.getBoundingClientRect().bottom); }
    const top = hud.getBoundingClientRect().top;
    root.style.setProperty('--hudB', Math.round(Math.max(b, top + 40)) + 'px');
    // el radar ocupa 132 px bajo el borde superior; el bloque de estilo/fama va debajo del más bajo de los dos
    root.style.setProperty('--radB', Math.round(Math.max(top + 132, b)) + 'px');
  }
  let raf = 0; const req = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); };
  if (window.ResizeObserver) { const ro = new ResizeObserver(req); ro.observe(hud); for (const c of hud.children) ro.observe(c); }
  addEventListener('resize', req); addEventListener('orientationchange', req);
  new MutationObserver(req).observe(hud, { attributes: true, attributeFilter: ['style'] });
  req();
})();
