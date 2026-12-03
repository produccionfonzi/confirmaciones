/* Fonzi · barra para moverse entre las apps. Aparece solo si entraste con un usuario del equipo.
   Staff: Mi Fonzi · App del evento · Acreditación. Fonzi (admin): además Producción e Invitados. */
(function () {
  if (!window.sb || !sb.auth) return;
  var aqui = (location.pathname.split('/').pop() || '').toLowerCase(), ultimo = '';
  var APPS = [['mi.html', 'Mi Fonzi', 0], ['evento.html', 'App del evento', 0], ['acreditar.html', 'Acreditación', 0], ['ops.html', 'Producción', 1], ['panel.html', 'Invitados', 1]];
  var css = document.createElement('style');
  css.textContent = '#fzNav{background:#0E0E10;color:#fff;font:600 13px Inter,system-ui,sans-serif;position:relative;z-index:20}' +
    '#fzNav .w{max-width:1400px;margin:0 auto;display:flex;gap:4px;align-items:center;overflow-x:auto;padding:6px 10px;scrollbar-width:none}#fzNav .w::-webkit-scrollbar{display:none}' +
    '#fzNav a{color:#C9C9CE;text-decoration:none;padding:5px 10px;border-radius:99px;white-space:nowrap}#fzNav a:hover{color:#fff}#fzNav a.on{background:#fff;color:#0E0E10}' +
    '#fzNav b{color:#B8935A;letter-spacing:2px;font-size:11px;margin-right:6px;white-space:nowrap}@media print{#fzNav{display:none}}';
  document.head.appendChild(css);
  function quitar() { var x = document.getElementById('fzNav'); if (x) x.remove(); }
  function pintar(r) {
    quitar(); if (!r || !r.staff) return;
    var d = document.createElement('div'); d.id = 'fzNav'; d.setAttribute('role', 'navigation'); d.setAttribute('aria-label', 'Apps de Fonzi');
    d.innerHTML = '<div class="w"><b>FONZI</b>' + APPS.filter(function (a) { return !a[2] || r.admin; }).map(function (a) {
      return '<a href="' + a[0] + '"' + (aqui === a[0] ? ' class="on"' : '') + '>' + a[1] + '</a>'; }).join('') + '</div>';
    document.body.insertBefore(d, document.body.firstChild);
  }
  function cargar() {
    sb.auth.getSession().then(function (s) {
      var tok = s.data && s.data.session ? s.data.session.access_token : '';
      if (!tok) { ultimo = ''; return quitar(); }
      if (tok === ultimo) return; ultimo = tok;
      sb.rpc('yo_nav').then(function (r) { pintar(r.error ? null : r.data); });
    });
  }
  sb.auth.onAuthStateChange(function () { setTimeout(cargar, 0); });
  cargar();
})();
