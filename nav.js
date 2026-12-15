/* Fonzi · barra para moverse entre las apps. Aparece solo si entraste con un usuario del equipo.
   v0.38: Inicio primero; Proveedores y Staff para Fonzi. Ordenada por lo que hacés: Staff → Mi Fonzi · App del evento · Puerta.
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
  // v0.44: arquitectura nueva. Fonzi: Inicio · Eventos · Equipo · Plata · Directorio (y lo personal a la derecha). Staff: Mi Fonzi · App del evento · Puerta.
  // [link, texto, quién: 0 todos · 1 Fonzi · 2 dueños · 3 solo staff, páginas que cuentan como esa sección]
  var APPS = [['inicio.html', 'Inicio', 1, ['inicio.html']], ['eventos.html', 'Eventos', 1, ['eventos.html', 'ev.html', 'reporte.html']], ['equipo.html', 'Equipo', 1, ['equipo.html', 'staff.html']],
    ['plata.html', 'Plata', 1, ['plata.html', 'cuenta.html', 'gastos-hist.html']], ['directorio.html', 'Directorio', 1, ['directorio.html', 'proveedores.html', 'valija.html']],
    ['mi.html', 'Mi Fonzi', 3, ['mi.html']], ['evento.html', 'App del evento', 3, ['evento.html']], ['acreditar.html', 'Puerta', 3, ['acreditar.html']]];
  var MIO = [['mi.html', 'Mi Fonzi', 1]];
  APPS.forEach(function (a) { if (a[3].indexOf(aqui) >= 0) aquiV = a[0]; });
  if (aqui === 'ops.html') aquiV = q.get('v') === 'pagos' || q.get('v') === 'facturas' ? 'plata.html' : q.get('v') === 'conv' || q.get('v') === 'equipo' ? 'equipo.html' : 'eventos.html';
  // Adentro de una sección (pestaña): sin barra, y sin la cabecera propia de la pantalla vieja
  var EMB = q.get('embed') === '1' || (function () { try { return window.self !== window.top; } catch (x) { return true; } })();
  if (EMB) { var ce = document.createElement('style'); ce.textContent = 'header.top{display:none!important}#fzNav{display:none!important}.fzTop{display:none!important}body{background:#F6F4F0}.opsCab>div:first-child{display:none!important}.opsCab a.btn{display:none!important}.opsCab{justify-content:flex-end!important}#fichaRes{display:none!important}'; document.head.appendChild(ce); }
  // Los links a las pantallas viejas llevan a su lugar nuevo (solo Fonzi)
  function nuevo(href) {
    var u; try { u = new URL(href, location.href); } catch (x) { return null; } if (u.origin !== location.origin) return null;
    var p = u.pathname.split('/').pop().toLowerCase(), e = u.searchParams.get('e'), v = u.searchParams.get('v'), t = u.searchParams.get('t');
    if (p === 'ops.html' && e) return 'ev.html?e=' + e + '&t=' + (t === 'gastos' ? 'plata' : 'equipo');
    if (p === 'ops.html' && (v === 'pagos' || v === 'facturas')) return 'plata.html?t=' + v;
    if (p === 'ops.html' && (v === 'conv' || v === 'equipo')) return 'equipo.html?t=' + (v === 'conv' ? 'conv' : 'datos');
    if (p === 'ops.html' && !v) return 'eventos.html';
    if (p === 'evento.html' && e) return 'ev.html?e=' + e + '&t=' + (t === 'logistica' || t === 'remitos' || t === 'sobrantes' ? 'logistica' : 'tareas');
    if (p === 'reporte.html' && e) return 'ev.html?e=' + e + '&t=reporte';
    if (p === 'panel.html' && e) return 'ev.html?r=' + e + '&t=invitados';
    if (p === 'staff.html' && !u.searchParams.get('p')) return 'equipo.html?t=staff';
    if (p === 'proveedores.html') return 'directorio.html?t=' + (u.searchParams.get('vista') === 'mapa' ? 'mapa' : 'proveedores') + (u.searchParams.get('p') ? '&p=' + u.searchParams.get('p') : '');
    if (p === 'valija.html') return 'directorio.html?t=valija';
    if (p === 'cuenta.html') return 'plata.html?t=cuenta';
    return null;
  }
  var ADM = false;
  document.addEventListener('click', function (ev) {
    if (!ADM || ev.defaultPrevented || ev.metaKey || ev.ctrlKey) return;
    var a = ev.target.closest && ev.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('data-directo')) return;
    var n = nuevo(a.getAttribute('href')); if (!n) return;
    ev.preventDefault(); try { window.top.location.href = n; } catch (x) { location.href = n; }
  });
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
    quitar(); if (!r || !r.staff) return; ADM = !!r.admin; if (EMB) return;
    var d = document.createElement('div'); d.id = 'fzNav'; d.setAttribute('role', 'navigation'); d.setAttribute('aria-label', 'Apps de Fonzi');
    var ver = function (a) { return !a[2] || (a[2] === 1 && r.admin) || (a[2] === 2 && r.duenio) || (a[2] === 3 && !r.admin); };
    var lnk = function (a) { return '<a href="' + a[0] + '"' + (aquiV === a[0] ? ' class="on"' : '') + '>' + a[1] + '</a>'; };
    var mio = r.admin ? MIO.filter(ver) : [];
    d.innerHTML = '<div class="w"><b>FONZI</b>' + APPS.filter(ver).map(lnk).join('') +
      (mio.length ? '<span class="fzYo"><span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="vertical-align:-2px;margin-right:4px"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6"/></svg>' + String(r.nombre || 'Yo').split(' ')[0].replace(/[<>&"]/g, '') + '</span>' + mio.map(lnk).join('') + '</span>' : '') +
      (instalada ? '' : '<button type="button" id="fzInst" class="fzI' + (instalar || ios ? '' : ' fzOc') + '">📲 Instalar app</button>') + '</div>';
    document.body.insertBefore(d, document.body.firstChild);
    window.fzNavMarcar = function (href) { aquiV = href; d.querySelectorAll('a').forEach(function (x) { x.classList.toggle('on', x.getAttribute('href') === href); }); };
    try { botonAvisos(d); } catch (x) {}
    var bi = document.getElementById('fzInst');
    if (bi) bi.onclick = function () { if (instalar) { instalar.prompt(); instalar.userChoice.then(function () { instalar = null; }); } else ayudaIos(); };
  }

  /* v0.39: avisos al celular. Botón "Activar avisos" (en iPhone solo aparece con la app instalada desde Safari). */
  window.fzAvisosYa = function () { try { if (window.FZ && FZ.url) fetch(FZ.url.replace(/\/+$/, '') + '/functions/v1/avisos', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: FZ.key, Authorization: 'Bearer ' + FZ.key }, body: '{}' }).catch(function () {}); } catch (x) {} };
  function b64(s) { var p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
  function puedePush() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && (!ios || instalada); }
  function suscribir(probar) {
    return navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) { return s || sb.rpc('push_clave_publica').then(function (r) { if (r.error || !r.data) throw new Error('Faltan las claves de los avisos.'); return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(r.data) }); }); });
    }).then(function (s) { var j = s.toJSON(); j.ua = navigator.userAgent; return sb.rpc('push_guardar', { p: j, p_url: (window.FZ && FZ.url) || null, p_anon: (window.FZ && FZ.key) || null }); })
      .then(function (r) { if (r.error) throw new Error(r.error.message); if (probar) return sb.rpc('push_prueba', { p_urgente: false }).then(function () { window.fzAvisosYa(); }); });
  }
  function botonAvisos(d) {
    if (!puedePush()) return;
    if (Notification.permission === 'granted') { suscribir(false).catch(function () {}); return; }   // se re-guarda solo, por si cambió
    if (Notification.permission === 'denied') return;
    var w = d.querySelector('.w'), b = document.createElement('button'); b.type = 'button'; b.className = 'fzI'; b.id = 'fzAv';
    b.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-2px;margin-right:5px"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>Activar avisos';
    w.appendChild(b);
    b.onclick = function () { b.disabled = true; Notification.requestPermission().then(function (p) { if (p !== 'granted') { b.remove(); alert('Sin permiso no te pueden llegar los avisos. Se cambia en Ajustes del celular → Notificaciones.'); return; }
      return suscribir(true).then(function () { b.remove(); alert('Listo: los avisos de Fonzi te llegan a este celular. Te mandamos uno de prueba.'); }); }).catch(function (e) { b.disabled = false; alert('No se pudo activar: ' + e.message); }); };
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
