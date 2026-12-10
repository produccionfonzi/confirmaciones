/* Fonzi · pestañas de una sección (Ficha del evento, Equipo, Plata, Directorio).
   Cada pestaña es una pantalla propia (se muestra adentro, sin su barra) o un contenido armado acá.
   La pestaña elegida queda en la dirección (?t=…), así se puede volver o compartir el link. */
(function () {
  var st = document.createElement('style');
  st.textContent = '.hubT{position:sticky;top:0;z-index:12;background:var(--bg,#F6F4F0);border-bottom:1px solid var(--line,#E5E1DA)}' +
    '.hubT .w{max-width:1180px;margin:0 auto;padding:8px 16px;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}.hubT .w::-webkit-scrollbar{display:none}' +
    '.hubT button{display:inline-flex;align-items:center;gap:6px;border:1px solid #D6D2CA;background:#fff;border-radius:99px;padding:8px 14px;font:inherit;font-size:14px;cursor:pointer;white-space:nowrap;color:#1C1C1E}' +
    '.hubT button.on{background:#1C1C1E;color:#fff;border-color:#1C1C1E;font-weight:700}.hubT button .n{font-size:11px;font-weight:700;color:#8E8E93}.hubT button.on .n{color:#B8935A}' +
    '.hubP{display:none}.hubP.on{display:block}.hubP iframe{display:block;width:100%;border:0;background:#F6F4F0}';
  document.head.appendChild(st);
  window.fzHub = function (cfg) {
    var Q = new URLSearchParams(location.search), act = null, panes = {}, tabs = cfg.tabs.filter(function (t) { return !t.oculto; });
    var barra = document.createElement('div'); barra.className = 'hubT noimp';
    barra.innerHTML = '<div class="w">' + tabs.map(function (t, i) { return '<button type="button" data-hub="' + t.k + '">' + (cfg.numerar ? '<span class="n">' + (i + 1) + '</span>' : '') + (t.ico && window.ico ? ico(t.ico, 16) : '') + t.t + '</button>'; }).join('') + '</div>';
    cfg.el.appendChild(barra);
    var area = document.createElement('div'); cfg.el.appendChild(area);
    function alto(p) { var f = p.querySelector('iframe'); if (!f) return; var top = p.getBoundingClientRect().top; f.style.height = Math.max(420, window.innerHeight - Math.max(top, barra.getBoundingClientRect().bottom)) + 'px'; }
    function ir(k, forzar) {
      var t = tabs.filter(function (x) { return x.k === k; })[0] || tabs[0]; act = t.k;
      barra.querySelectorAll('[data-hub]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-hub') === act); });
      var u = new URL(location.href); u.searchParams.set('t', act); history.replaceState(null, '', u.pathname.split('/').pop() + u.search);
      Object.keys(panes).forEach(function (x) { panes[x].classList.toggle('on', x === act); });
      var p = panes[act];
      if (!p || forzar) {
        if (!p) { p = document.createElement('div'); p.className = 'hubP on'; area.appendChild(p); panes[act] = p; }
        if (t.src) { var s = t.src(); p.innerHTML = '<iframe title="' + t.t + '" src="' + s + (s.indexOf('?') >= 0 ? '&' : '?') + 'embed=1"></iframe>'; }
        else if (t.nativo) { p.innerHTML = ''; t.nativo(p); }
      } else if (t.nativo && t.refrescar) { t.nativo(p); }
      document.body.style.overflow = t.src ? 'hidden' : '';
      setTimeout(function () { alto(p); }, 0);
      if (cfg.alCambiar) cfg.alCambiar(act);
    }
    barra.querySelectorAll('[data-hub]').forEach(function (b) { b.onclick = function () { ir(b.getAttribute('data-hub')); }; });
    window.addEventListener('resize', function () { if (panes[act]) alto(panes[act]); });
    window.fzHubIr = ir;
    ir(Q.get('t') || cfg.def || tabs[0].k);
    return { ir: ir };
  };
})();
