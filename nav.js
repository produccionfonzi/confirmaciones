/* Fonzi · barra para moverse entre las apps. Aparece solo si entraste con un usuario del equipo.
   v0.37, ordenada por lo que hacés: Staff → Mi Fonzi · App del evento · Puerta.
   Fonzi (admin) → Eventos · Convocatorias · Invitados · App del evento · Puerta, y a la derecha lo personal (Mi Fonzi, y Mi cuenta solo para los dueños). */
(function () {
  // Se puede instalar como app (ícono en el celu o en la compu)
  if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (x) {} }
  var instalar = null, instalada = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); instalar = e; var b = document.getElementById('fzInst'); if (b) b.classList.remove('fzOc'); });
  window.addEventListener('appinstalled', function () { instalada = true; var b = document.getElementById('fzInst'); if (b) b.remove(); });
  function ayudaIos() {
    var d = document.createElement('div'); d.id = 'fzAyuda';
    d.innerHTML = '<div class="in"><b>Instalar Fonzi en el iPhone</b><ol><li>Abrí esta página en <b>Safari</b>.</li><li>Tocá el botón <b>Compartir</b> (el cuadrado con la flecha ↑).</li><li>Elegí <b>Agregar a inicio</b> y tocá <b>Agregar</b>.</li></ol><p>Queda el ícono de Fonzi en la pantalla y se abre como una app.</p><button type="button">Listo</button></div>';
    d.onclick = function (e) { if (e.target === d || e.target.tagName === 'BUTTON') d.remove(); }; document.body.appendChild(d);
  }
  if (!window.sb || !sb.auth) return;
  var aqui = (location.pathname.split('/').pop() || '').toLowerCase(), ultimo = '';
  var q = new URLSearchParams(location.search), aquiV = aqui === 'ops.html' && q.get('v') === 'conv' ? 'ops.html?v=conv' : aqui;
  // [link, texto, quién: 0 todos · 1 Fonzi · 2 dueños · 3 solo staff (a Fonzi le va a la derecha), lado]
  var APPS = [['ops.html', 'Eventos', 1], ['ops.html?v=conv', 'Convocatorias', 1], ['panel.html', 'Invitados', 1], ['mi.html', 'Mi Fonzi', 3], ['evento.html', 'App del evento', 0], ['acreditar.html', 'Puerta', 0]];
  var MIO = [['mi.html', 'Mi Fonzi', 1], ['cuenta.html', 'Mi cuenta', 2]];   // 2 = solo los dueños (Gero y Adri)
  var css = document.createElement('style');
  css.textContent = '#fzNav{background:#0E0E10;color:#fff;font:600 13px Inter,system-ui,sans-serif;position:relative;z-index:20}' +
    '#fzNav .w{max-width:1400px;margin:0 auto;display:flex;gap:4px;align-items:center;overflow-x:auto;padding:6px 10px;scrollbar-width:none}#fzNav .w::-webkit-scrollbar{display:none}' +
    '#fzNav a{color:#C9C9CE;text-decoration:none;padding:5px 10px;border-radius:99px;white-space:nowrap}#fzNav a:hover{color:#fff}#fzNav a.on{background:#fff;color:#0E0E10}' +
    '#fzNav b{color:#B8935A;letter-spacing:2px;font-size:11px;margin-right:6px;white-space:nowrap}@media print{#fzNav{display:none}}' +
    '#fzNav .fzYo{margin-left:auto;display:flex;gap:4px;align-items:center;padding-left:10px;border-left:1px solid #2A2A2E}#fzNav .fzYo span{color:#8E8E93;font-weight:500;white-space:nowrap;padding-right:2px}#fzNav .fzYo~.fzI{margin-left:6px}' +
    '#fzNav .fzI{margin-left:auto;background:#B8935A;color:#0E0E10;border:0;font:inherit;padding:5px 11px;border-radius:99px;cursor:pointer;white-space:nowrap}#fzNav .fzOc{display:none}' +
    '#fzAyuda{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:100;display:flex;align-items:flex-end;justify-content:center;font:15px Inter,system-ui,sans-serif}' +
    '#fzAyuda .in{background:#fff;color:#1C1C1E;border-radius:18px 18px 0 0;padding:18px 18px max(18px,env(safe-area-inset-bottom));max-width:520px;width:100%;line-height:1.5}#fzAyuda ol{padding-left:20px}' +
    '#fzAyuda button{width:100%;padding:12px;border-radius:12px;border:0;background:#1C1C1E;color:#fff;font:inherit;font-weight:700}';
  document.head.appendChild(css);
  function quitar() { var x = document.getElementById('fzNav'); if (x) x.remove(); }
  function pintar(r) {
    quitar(); if (!r || !r.staff) return;
    var d = document.createElement('div'); d.id = 'fzNav'; d.setAttribute('role', 'navigation'); d.setAttribute('aria-label', 'Apps de Fonzi');
    var ver = function (a) { return !a[2] || (a[2] === 1 && r.admin) || (a[2] === 2 && r.duenio) || (a[2] === 3 && !r.admin); };
    var lnk = function (a) { return '<a href="' + a[0] + '"' + (aquiV === a[0] ? ' class="on"' : '') + '>' + a[1] + '</a>'; };
    var mio = r.admin ? MIO.filter(ver) : [];
    d.innerHTML = '<div class="w"><b>FONZI</b>' + APPS.filter(ver).map(lnk).join('') +
      (mio.length ? '<span class="fzYo"><span>👤 ' + String(r.nombre || 'Yo').split(' ')[0].replace(/[<>&"]/g, '') + '</span>' + mio.map(lnk).join('') + '</span>' : '') +
      (instalada ? '' : '<button type="button" id="fzInst" class="fzI' + (instalar || ios ? '' : ' fzOc') + '">📲 Instalar app</button>') + '</div>';
    document.body.insertBefore(d, document.body.firstChild);
    window.fzNavMarcar = function (href) { aquiV = href; d.querySelectorAll('a').forEach(function (x) { x.classList.toggle('on', x.getAttribute('href') === href); }); };
    var bi = document.getElementById('fzInst');
    if (bi) bi.onclick = function () { if (instalar) { instalar.prompt(); instalar.userChoice.then(function () { instalar = null; }); } else ayudaIos(); };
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
