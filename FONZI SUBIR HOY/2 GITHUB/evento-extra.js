/* App del evento · v0.38: encargados siempre a la vista, avisos al staff, "Pasó algo", proveedores del evento,
   copiar timing y tareas de otro evento, accesos al reporte. Se suma a evento.html sin tocar lo que ya andaba. */
(function () {
  var st = document.createElement('style');
  st.textContent = '#pasoB{position:fixed;right:14px;bottom:calc(78px + env(safe-area-inset-bottom));z-index:7;background:#1C1C1E;color:#fff;border:0;border-radius:99px;padding:11px 16px;font:inherit;font-weight:700;display:flex;gap:7px;align-items:center;box-shadow:0 8px 24px rgba(0,0,0,.25);cursor:pointer}' +
    '.xEnc{display:flex;flex-wrap:wrap;gap:5px}.xEnc span{background:#F6F4F0;border-radius:9px;padding:4px 8px;font-size:13.5px}.xEnc b{font-weight:700}' +
    '.xAviso{background:#1C1C1E;color:#fff;border-radius:16px;padding:12px 14px;display:flex;gap:10px;align-items:flex-start}.xAviso small{color:#B9B9BE;display:block}' +
    '.xRow{border-top:1px solid #EFECE6;padding-top:7px;display:flex;flex-direction:column;gap:5px}.xCab{display:flex;align-items:center;gap:9px}.xCab h3{flex:1;margin:0}' +
    'nav button i svg{display:block}@media print{#pasoB{display:none}}';
  document.head.appendChild(st);
  // íconos en la barra de abajo
  var NI = { ahora: 'reloj', tareas: 'check', remitos: 'caja', sobrantes: 'copa', equipo: 'gente', vivo: 'rayo', guias: 'lista', info: 'doc' };
  document.querySelectorAll('#nav [data-t]').forEach(function (b) { var i = b.querySelector('i'), n = NI[b.getAttribute('data-t')]; if (i && n && window.ico) i.innerHTML = ico(n, 20); });

  function xc(icono, tit, tono, extra) { return '<div class="xCab"><span class="ic" style="--t:' + TONOS[tono] + '">' + ico(icono, 17) + '</span><h3>' + tit + '</h3>' + (extra || '') + '</div>'; }
  function plataX(n) { return '$ ' + Math.round(+n || 0).toLocaleString('es-AR'); }
  function yoNom() { return String(D.yo || '').replace(/ \(PIN\)$/, ''); }
  function waL(tel) { var n = String(tel || '').replace(/\D/g, ''); if (n && n.length <= 10) n = '549' + n.replace(/^0/, '').replace(/^15/, ''); return 'https://wa.me/' + n; }

  function cardsLog() {
    var h = '';
    var P = D.proveedores || [];
    if (P.length || D.admin) h += '<div class="card noimp">' + xc('mano', 'Proveedores', 'salvia', D.admin ? '<button class="btn sec peq" id="xPa">' + ico('mas', 15) + ' Agregar</button>' : '') +
      (P.length ? P.map(function (p) { var c = (p.contactos || [])[0];
        return '<div class="xRow"><div class="fila"><b>' + esc(p.nombre) + '</b><span class="ayuda">' + esc(p.que || (p.categorias || []).join(', ')) + (p.llegada ? ' · llega ' + esc(p.llegada) : '') + '</span><span class="sp"></span>' +
          (p.llego_at ? '<span class="chip ok">Llegó ' + hhmm(p.llego_at) + '</span>' : '<button class="btn sec peq" data-xl="' + p.id + '">Llegó</button>') + '</div>' +
          (c ? '<div class="fila ayuda">' + esc(c.nombre || '') + (c.rol ? ' · ' + esc(c.rol) : '') + (c.tel ? ' <a class="btn sec peq" href="' + waL(c.tel) + '" target="_blank" rel="noopener">WhatsApp</a><a class="btn sec peq" href="tel:' + esc(c.tel) + '">Llamar</a>' : '') + '</div>' : '') +
          (D.admin ? '<div><a href="#" class="ayuda" data-xq="' + p.id + '">Quitar del evento</a></div>' : '') + '</div>'; }).join('') : '<div class="ayuda">Cargá acá a los proveedores del evento (desde el directorio) con su hora de llegada.</div>') + '</div>';
    // Merienda del equipo
    var M = D.merienda || {}, encM = (D.encargados || {})['Merienda'];
    if (M.personas) h += '<div class="card noimp">' + xc('copa', 'Merienda del equipo', 'arena', '<b>' + plataX(M.pp * M.personas) + '</b>') +
      '<div class="ayuda">' + M.personas + ' personas × ' + plataX(M.pp) + '. Por persona: 1 agua, 1 Coca Zero y algo para comer.' + (encM ? ' Encargado/a: <b>' + esc(encM) + '</b>.' : ' Asigná un encargado de Merienda.') + ' El ticket se carga en Mi Fonzi → Gastos.</div></div>';
    // Valija Fonzi (stock): remito de llegada y cierre con cantidades, obligatorios
    var V = D.valija || { items: [], comprar: [] };
    if (V.items.length) {
      var pocos = V.items.filter(function (i) { return i.estado !== 'ok'; }).length;
      var encV = (D.encargados || {})['Remitos'] || Object.keys(D.encargados || {}).filter(function (k) { return /remit/i.test(k); }).map(function (k) { return D.encargados[k]; })[0] || '';
      h += '<div class="card noimp"' + (!V.llegada_hecha ? ' style="border:2px solid #A8644A"' : V.llegada_hecha && !V.cierre_hecho ? ' style="border:2px solid #B8935A"' : '') + '>' + xc('caja', 'Valija Fonzi', 'pizarra', '<a class="btn sec peq" href="valija.html">Stock</a>') +
        '<div class="fila" style="gap:6px;margin-bottom:6px"><span class="chip ' + (encV ? 'ok' : 'mal') + '">A cargo: ' + (encV ? esc(encV) + ' (Remitos)' : 'sin asignar') + '</span>' + (D.admin ? '<button class="btn sec peq" id="xVaEnc">' + (encV ? 'Cambiar' : 'Asignar') + '</button>' : '') + '<span class="ayuda">Tarea clave: llegada y cierre.</span>' + (D.admin || (encV && normT(encV) === normT(String(D.yo || '').replace(/ \(PIN\)$/, ''))) ? '<button class="btn sec peq" id="xVaSt">Editar stock</button>' : '') + '</div>' +
        (!V.llegada_hecha ? '<div><b>Al llegar: remitá la valija.</b> <span class="ayuda">Marcá si está o no está cada cosa. Es obligatorio.</span></div><button class="btn" id="xVaL">Remito de llegada</button>'
          : !V.cierre_hecho ? '<div class="ayuda">Llegó ✓ ' + hhmm(V.llegada_at) + ' · ' + esc(V.llegada_por) + '</div><div><b>Al terminar: cerrá la valija con cantidades.</b> <span class="ayuda">Contá lo que queda de cada cosa.</span></div><button class="btn" id="xVaC">Cierre con cantidades</button>'
          : '<div class="ayuda">Llegó ✓ ' + hhmm(V.llegada_at) + ' · Cerrada ✓ ' + hhmm(V.cierre_at) + ' · ' + esc(V.cierre_por) + '</div>' +
            (V.consumo.length ? '<div class="ayuda">Se usó: ' + V.consumo.map(function (c) { return esc(c.nombre) + ' ' + c.cant + ' ' + esc(c.unidad); }).join(' · ') + '</div>' : '') + '<button class="btn sec peq" id="xVaC">Corregir el cierre</button>') +
        '<div class="fila" style="gap:6px">' + (V.comprar.length ? '<span class="chip av">' + V.comprar.length + ' para comprar</span>' : '') + (pocos ? '<span class="chip mal">' + pocos + ' sin stock o con poco</span>' : '') + '</div></div>';
    }
    // Plano del salón + mesas
    var PL = D.plano, MS = D.mesas || [];
    if (PL || MS.length || D.admin) { var chk = MS.filter(function (m) { return m.ok != null; }).length, mal = MS.filter(function (m) { return m.ok === false; }).length;
      h += '<div class="card noimp" id="xPlanoC">' + xc('mapa', 'Plano del salón y mesas', 'salvia', D.admin ? '<button class="btn sec peq" id="xPlS">' + (PL ? 'Cambiar plano' : 'Subir plano') + '</button>' : '') +
        (PL ? '<div id="xPlImg" style="min-height:60px;border-radius:12px;overflow:hidden;background:#F6F4F0;cursor:zoom-in"><div class="ayuda" style="padding:14px">Cargando el plano…</div></div><div class="ayuda">Tocá el plano para verlo grande' + (PL.paginas > 1 ? ' (' + PL.paginas + ' páginas)' : '') + '.</div>'
          : '<div class="ayuda">' + (D.admin ? 'Subí el plano (foto o PDF) y el equipo lo ve acá mismo, sin abrir nada.' : 'Todavía no subieron el plano.') + '</div>') +
        (MS.length ? '<div class="fila" style="gap:6px"><span class="chip ' + (chk === MS.length ? 'ok' : '') + '">' + chk + ' de ' + MS.length + ' mesas chequeadas</span>' + (mal ? '<span class="chip mal">' + mal + ' no coinciden</span>' : '') + '<span class="sp"></span><button class="btn peq" id="xMs">Chequear mesas y cubiertos</button></div>' : '') + '</div>'; }
    return h;
  }
  var vAhora0 = window.vAhora;
  window.vAhora = function () {
    vAhora0();
    if (EDIT_T || !D) return;
    var h = '', av = (D.avisos || [])[0];
    if (av && Date.now() - new Date(av.at) < 3 * 3600e3) h += '<div class="xAviso noimp"><span style="color:#B8935A">' + ico('megafono', 20) + '</span><div><b>' + esc(av.texto) + '</b><small>' + esc(av.de) + ' · ' + hhmm(av.at) + '</small></div></div>';
    if (D.admin) h += '<div class="fila noimp" style="gap:6px"><a class="btn sec peq" href="inicio.html">' + ico('inicio', 15) + ' Inicio</a><a class="btn sec peq" href="ops.html?e=' + EV + '">Ficha del evento</a><a class="btn sec peq" href="reporte.html?e=' + EV + '">' + ico('grafico', 15) + ' Reporte</a>' +
      (D.evento.rsvp ? '<a class="btn sec peq" href="panel.html?e=' + D.evento.rsvp + '">' + ico('gente', 15) + ' Invitados</a><a class="btn sec peq" href="acreditar.html?e=' + D.evento.rsvp + '">' + ico('puerta', 15) + ' Puerta</a>' : '') + '</div>';
    var E = D.encargados || {}, ks = Object.keys(E);
    if (ks.length || D.puede_avisar) h += '<div class="card noimp">' + xc('persona', 'Encargados', 'pizarra', D.puede_avisar ? '<button class="btn sec peq" id="xAv">' + ico('megafono', 15) + ' Aviso a todos</button>' : '') +
      (ks.length ? '<div class="xEnc">' + ks.map(function (k) { return '<span>' + esc(k) + ': <b>' + esc(E[k]) + '</b></span>'; }).join('') + '</div>' : '<div class="ayuda">Todavía no hay encargados asignados.</div>') + '</div>';
    if (D.admin) { var AL = D.alertas || [];
      h += '<div class="card noimp">' + xc('reloj', 'Avisos al celular', 'oro', '<button class="btn sec peq" id="xAl">' + ico('mas', 15) + ' Aviso programado</button>') +
        '<div class="ayuda">Al staff confirmado le llega un aviso <b>' + (D.push_min || 2) + ' min antes</b> de que empiece cada momento del timing (y de que termine, si tiene duración). <a href="#" id="xMin">Cambiar minutos</a></div>' +
        (AL.length ? AL.map(function (x) { return '<div class="xRow"><div class="fila"><b>' + esc(x.hora) + '</b><span>' + esc(x.texto) + '</span><span class="ayuda">' + (x.para === 'fonzi' ? 'solo Fonzi' : 'todo el staff') + '</span><span class="sp"></span><a href="#" class="ayuda" data-xab="' + x.id + '">Borrar</a></div></div>'; }).join('') : '') + '</div>'; }
    var inc = D.incidentes || [], nuevos = inc.filter(function (x) { return x.estado === 'nuevo'; });
    if (inc.length) h += '<div class="card noimp">' + xc('alerta', D.admin ? 'Reportes del equipo' : 'Lo que reportaste', 'terracota', D.admin && nuevos.length ? '<span class="chip mal">' + nuevos.length + ' sin ver</span>' : '') +
      inc.slice(0, D.admin ? 8 : 4).map(function (x) { return '<div class="xRow"><div class="fila"><b>' + (x.urgente ? 'Urgente · ' : '') + esc(x.de) + '</b><span class="ayuda">' + (x.area ? esc(x.area) + ' · ' : '') + hhmm(x.at) + '</span><span class="sp"></span><span class="chip ' + (x.estado === 'resuelto' ? 'ok' : x.estado === 'nuevo' ? 'av' : '') + '">' + x.estado + '</span></div>' +
        '<div>' + esc(x.texto) + '</div>' + (x.respuesta ? '<div class="ayuda">Fonzi: ' + esc(x.respuesta) + '</div>' : '') +
        (D.admin && x.estado !== 'resuelto' ? '<div class="fila"><input data-xr="' + x.id + '" placeholder="Responder" style="flex:1;min-width:140px"><button class="btn sec peq" data-xi="' + x.id + '|visto">Visto</button><button class="btn ok peq" data-xi="' + x.id + '|resuelto">Resuelto</button></div>' : '') + '</div>'; }).join('') + '</div>';
    h += cardsLog();
    var tgt = document.querySelector('#vista #reloj');
    if (tgt) tgt.insertAdjacentHTML('beforebegin', h); else $('vista').insertAdjacentHTML('afterbegin', h);
    if ($('tPl0') && D.admin) $('tPl0').insertAdjacentHTML('afterend', '<button class="btn sec noimp" id="xCop" style="margin-top:6px">Copiar timing y tareas de otro evento</button>');
    enganchar();
  };
  function enganchar() {
    if ($('xPlImg')) verPlano();
    if ($('xPlS')) $('xPlS').onclick = subirPlano;
    if ($('xMs')) $('xMs').onclick = mesas;
    if ($('xVaSt')) $('xVaSt').onclick = valijaStock;
    if ($('xVaEnc')) $('xVaEnc').onclick = function () { if (typeof encargados === 'function') encargados(); };
    if ($('xVaL')) $('xVaL').onclick = valijaLlegada;
    if ($('xVaC')) $('xVaC').onclick = valijaCierre;
    if ($('xAl')) $('xAl').onclick = function () {
      modal('<div class="fila"><h3>Aviso programado</h3><span class="sp"></span><button class="btn sec peq" id="mX">×</button></div><p class="ayuda">Sale a esa hora exacta al celular. Ej: 21:58 · Cortar la música para el vals.</p>' +
        '<div style="display:grid;grid-template-columns:110px 1fr;gap:8px"><input id="alH" type="time" placeholder="21:58"><input id="alT" maxlength="160" placeholder="Qué hay que hacer"></div>' +
        '<select id="alP"><option value="todos">A todo el staff del evento</option><option value="fonzi">Solo a Fonzi</option></select>' +
        '<div class="fila">' + ['Cortar la música', 'Abrir la puerta', 'Staff a posiciones', 'Preparar la torta', 'Cerrar la barra', 'Juntar handies'].map(function (t) { return '<button class="btn sec peq" data-alx="' + t + '">' + t + '</button>'; }).join('') + '</div><button class="btn" id="alOk">Guardar</button>');
      document.querySelectorAll('[data-alx]').forEach(function (b) { b.onclick = function () { $('alT').value = b.getAttribute('data-alx'); }; });
      $('alOk').onclick = function () { mandar('ev_alerta', { p: { hora: $('alH').value.trim(), texto: $('alT').value.trim(), para: $('alP').value } }, '✓ Aviso programado').then(cerrar).catch(function () {}); }; };
    document.querySelectorAll('[data-xab]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); mandar('ev_alerta', { p: { borrar: a.getAttribute('data-xab') } }, 'Borrado').catch(function () {}); }; });
    if ($('xMin')) $('xMin').onclick = function (e) { e.preventDefault(); var n = prompt('¿Cuántos minutos antes avisamos? (vale para todos los eventos)', D.push_min || 2); if (n == null || !/^\d+$/.test(n.trim())) return;
      rpc('ops_push_min', { p_min: +n }).then(function () { cargar(true); toast('✓ Ahora avisa ' + n + ' min antes'); }).catch(function (er) { toast(er.message, true); }); };
    if ($('xAv')) $('xAv').onclick = function () { modal('<div class="fila"><h3>Aviso a todo el staff</h3><span class="sp"></span><button class="btn sec peq" id="mX">×</button></div><p class="ayuda">Les aparece arriba de todo en la app del evento.</p>' +
      '<input id="xAvT" maxlength="300" placeholder="Ej: Vals en 5 minutos, todos a sus puestos"><div class="fila">' + ['Vals en 5 minutos', 'Todos a sus puestos', 'Arranca la cena', 'Reunión de staff en la puerta'].map(function (t) { return '<button class="btn sec peq" data-xt="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div><button class="btn" id="xAvOk">Mandar aviso</button>');
      document.querySelectorAll('[data-xt]').forEach(function (b) { b.onclick = function () { $('xAvT').value = b.getAttribute('data-xt'); }; });
      $('xAvOk').onclick = function () { var t = $('xAvT').value.trim(); if (!t) return; mandar('ev_aviso', { p_texto: t }, '✓ Aviso enviado').then(function () { if (window.fzAvisosYa) fzAvisosYa(); cerrar(); }).catch(function () {}); }; };
    document.querySelectorAll('[data-xi]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-xi').split('|'), r = document.querySelector('[data-xr="' + p[0] + '"]');
      mandar('ev_incidente', { p_id: p[0], p_estado: p[1], p_resp: r ? r.value.trim() : '' }, '✓ Listo').catch(function () {}); }; });
    document.querySelectorAll('[data-xl]').forEach(function (b) { b.onclick = function () { mandar('ev_prov', { p: { que: 'llego', id: b.getAttribute('data-xl') } }, '✓ Llegada marcada', true).catch(function () {}); }; });
    document.querySelectorAll('[data-xq]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); if (confirm('¿Lo sacamos del evento?')) mandar('ev_prov', { p: { que: 'quitar', id: a.getAttribute('data-xq') } }, 'Quitado').catch(function () {}); }; });
    if ($('xPa')) $('xPa').onclick = function () { modal('<div class="vacio"><span class="spin"></span></div>');
      rpc('prov_lista').then(function (r) { var ya = (D.proveedores || []).map(function (p) { return p.proveedor; }), L = r.proveedores.filter(function (p) { return ya.indexOf(p.id) < 0 && p.estado !== 'no'; });
        modal('<div class="fila"><h3>Agregar proveedor al evento</h3><span class="sp"></span><button class="btn sec peq" id="mX">×</button></div>' +
          (L.length ? '<input id="xPq" placeholder="Buscar en el directorio"><select id="xPs" size="7" style="height:auto">' + L.map(function (p) { return '<option value="' + p.id + '">' + esc(p.nombre) + ' — ' + esc(p.categorias.join(', ')) + '</option>'; }).join('') + '</select>' +
            '<div class="dos" style="display:grid;grid-template-columns:2fr 1fr;gap:8px"><input id="xPw" placeholder="Qué hace en este evento (opcional)"><input id="xPh" placeholder="Llega (ej 18:30)"></div><button class="btn" id="xPok">Agregar</button>'
            : '<div class="ayuda">El directorio está vacío. Cargá proveedores en <a href="proveedores.html">Proveedores</a>.</div>'));
        if (!L.length) return;
        $('xPq').oninput = function () { var q = this.value.toLowerCase(); Array.prototype.forEach.call($('xPs').options, function (o) { o.hidden = o.text.toLowerCase().indexOf(q) < 0; }); };
        $('xPok').onclick = function () { if (!$('xPs').value) return toast('Elegí un proveedor', true); mandar('ev_prov', { p: { proveedor: $('xPs').value, que_hace: $('xPw').value.trim(), llegada: $('xPh').value.trim() } }, '✓ Agregado').then(cerrar).catch(function () {}); };
      }).catch(function (e) { cerrar(); toast(e.message, true); }); };
    if ($('xCop')) $('xCop').onclick = function () { modal('<div class="vacio"><span class="spin"></span></div>');
      rpc('ev_otros', { p_evento: EV }).then(function (L) {
        modal('<div class="fila"><h3>Copiar de otro evento</h3><span class="sp"></span><button class="btn sec peq" id="mX">×</button></div><p class="ayuda">Trae el timing, las tareas (sin tildar), las guías y los encargados. No pisa lo que ya cargaste.</p>' +
          (L.length ? L.slice(0, 30).map(function (e) { return '<button class="btn sec" style="justify-content:space-between" data-xo="' + e.id + '"><span>' + esc(e.nombre) + (e.tipo ? ' · ' + esc(e.tipo) : '') + '</span><span class="ayuda">' + e.n_timing + ' momentos · ' + e.n_tareas + ' tareas</span></button>'; }).join('') : '<div class="ayuda">No hay otros eventos con timing.</div>'));
        document.querySelectorAll('[data-xo]').forEach(function (b) { b.onclick = function () { if (!confirm('¿Copiamos de ' + b.querySelector('span').textContent + '?')) return; mandar('ev_copiar', { p_origen: b.getAttribute('data-xo') }, '✓ Copiado').then(cerrar).catch(function () {}); }; });
      }).catch(function (e) { cerrar(); toast(e.message, true); }); };
  }
  function gruposV(V, filtro) { var g = {}; V.items.filter(filtro || function () { return true; }).forEach(function (i) { (g[i.grupo || 'Otros'] = g[i.grupo || 'Otros'] || []).push(i); }); return g; }
  function valijaLlegada() {
    var V = D.valija, R = {}; V.items.forEach(function (i) { if (i.llego != null) R[i.id] = i.llego; });
    var pinta = function () { var G = gruposV(V), falt = V.items.filter(function (i) { return R[i.id] == null; }).length;
      modal('<div class="fila"><h3>Remito de llegada · Valija</h3><span class="sp"></span><button class="btn sec peq" id="mX">×</button></div><p class="ayuda">Abrí la valija y marcá cada cosa. Lo que no está pasa solo a "Para comprar".</p>' +
        Object.keys(G).map(function (g) { return '<div class="fila" style="margin-top:8px"><b style="flex:1">' + esc(g) + '</b>' + (G[g].length > 1 ? '<button type="button" class="btn sec peq" data-vg="' + esc(g) + '">Está todo</button>' : '') + '</div>' + G[g].map(function (i) {
          return '<div class="xRow"><div class="fila"><span style="flex:1;min-width:140px">' + esc(i.nombre) + ' <span class="ayuda">(' + (+i.stock || 0) + ' ' + esc(i.unidad) + ')</span></span>' +
            '<button type="button" class="btn ' + (R[i.id] === true ? 'ok' : 'sec') + ' peq" data-vl="' + i.id + '|1">Está</button><button type="button" class="btn ' + (R[i.id] === false ? 'rojo' : 'sec') + ' peq" data-vl="' + i.id + '|0">No está</button></div></div>'; }).join(''); }).join('') +
        '<button class="btn" id="vlOk"' + (falt ? ' disabled' : '') + '>' + (falt ? 'Faltan marcar ' + falt : 'Listo: remito de llegada') + '</button>');
      document.querySelectorAll('[data-vl]').forEach(function (b) { b.onclick = function () { var x = b.getAttribute('data-vl').split('|'); R[x[0]] = x[1] === '1'; pinta(); }; });
      document.querySelectorAll('[data-vg]').forEach(function (b) { b.onclick = function () { (G[b.getAttribute('data-vg')] || []).forEach(function (i) { R[i.id] = true; }); pinta(); }; });
      $('vlOk').onclick = function () { mandar('ev_valija', { p: { que: 'llegada', items: Object.keys(R).map(function (k) { return { item: k, ok: R[k] }; }) } }, '✓ Remito de llegada listo').then(cerrar).catch(function () {}); }; };
    pinta();
  }
  function valijaCierre() {
    var V = D.valija, G = gruposV(V, function (i) { return i.llego; });
    modal('<div class="fila"><h3>Cierre de la valija</h3><span class="sp"></span><button class="btn sec peq" id="mX">×</button></div><p class="ayuda">Contá cuánto queda de cada cosa. Lo que falta cuenta como usado. Lo que no queda o queda poco pasa solo a "Para comprar".</p>' +
      Object.keys(G).map(function (g) { return '<b style="margin-top:6px">' + esc(g) + '</b>' + G[g].map(function (i) {
        return '<div class="xRow"><div class="fila"><span style="flex:1;min-width:140px">' + esc(i.nombre) + ' <span class="ayuda">llegaron ' + (+i.inicial || 0) + ' ' + esc(i.unidad) + '</span></span>' +
          '<input data-vf="' + i.id + '" inputmode="numeric" style="width:90px" placeholder="¿Cuántos?" value="' + (i.final != null ? i.final : '') + '"></div></div>'; }).join(''); }).join('') +
      '<button class="btn" id="vfOk">Cerrar la valija</button>');
    $('vfOk').onclick = function () { var its = [], falta = 0; document.querySelectorAll('[data-vf]').forEach(function (x) { if (x.value.trim() === '') { falta++; x.style.borderColor = '#8C2116'; } its.push({ item: x.getAttribute('data-vf'), final: x.value.trim() }); });
      if (falta) return toast('Falta poner la cantidad de ' + falta + (falta > 1 ? ' cosas' : ' cosa'), true);
      mandar('ev_valija', { p: { que: 'cierre', items: its } }, '✓ Valija cerrada. Stock actualizado').then(cerrar).catch(function () {}); };
  }
  /* ───── Plano: se guarda como imagen (si es PDF, se convierte acá) y se ve en la app ───── */
  var PLC = null;
  function traerPlano() { if (PLC && PLC.at === (D.plano || {}).at) return Promise.resolve(PLC); return rpc('ev_plano_ver', { p_evento: EV, a: ACC }).then(function (r) { PLC = r; return r; }); }
  function verPlano() { traerPlano().then(function (r) { var b = $('xPlImg'); if (!b || !r.paginas.length) return; b.innerHTML = '<img src="' + r.paginas[0] + '" alt="Plano" style="display:block;width:100%;max-height:320px;object-fit:contain;background:#fff">'; b.onclick = planoGrande; }).catch(function () {}); }
  function planoGrande() { traerPlano().then(function (r) { var z = false;
    modal('<div class="fila"><h3>Plano del salón</h3><span class="sp"></span><button class="btn sec peq" id="plZ">Acercar</button><button class="btn sec peq" id="mX">×</button></div><div id="plW" style="overflow:auto;max-height:78vh;border-radius:12px;background:#fff">' +
      r.paginas.map(function (p) { return '<img src="' + p + '" style="display:block;width:100%;margin-bottom:8px">'; }).join('') + '</div>');
    $('plZ').onclick = function () { z = !z; document.querySelectorAll('#plW img').forEach(function (i) { i.style.width = z ? '220%' : '100%'; i.style.maxWidth = 'none'; }); this.textContent = z ? 'Alejar' : 'Acercar'; }; }); }
  function cargarJs(u) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = function () { no(new Error('No se pudo cargar el lector de PDF')); }; document.head.appendChild(s); }); }
  function aImagen(canvas) { return canvas.toDataURL('image/jpeg', .78); }
  function imgDe(file) { return new Promise(function (ok, no) { var im = new Image(), u = URL.createObjectURL(file); im.onload = function () { var k = Math.min(1, 2000 / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok([aImagen(c)]); }; im.onerror = function () { no(new Error('No pude leer la imagen')); }; im.src = u; }); }
  function pdfDe(file) { var V = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
    return (window.pdfjsLib ? Promise.resolve() : cargarJs(V + 'pdf.min.js')).then(function () { pdfjsLib.GlobalWorkerOptions.workerSrc = V + 'pdf.worker.min.js'; return file.arrayBuffer(); })
      .then(function (buf) { return pdfjsLib.getDocument({ data: buf }).promise; }).then(function (pdf) { var n = Math.min(pdf.numPages, 4), out = [], ch = Promise.resolve();
        for (var k = 1; k <= n; k++) (function (k) { ch = ch.then(function () { return pdf.getPage(k); }).then(function (pg) { var v0 = pg.getViewport({ scale: 1 }), sc = Math.min(3, 1800 / Math.max(v0.width, v0.height)), vp = pg.getViewport({ scale: sc }), c = document.createElement('canvas');
          c.width = vp.width; c.height = vp.height; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return pg.render({ canvasContext: x, viewport: vp }).promise.then(function () { out.push(aImagen(c)); }); }); })(k);
        return ch.then(function () { return out; }); }); }
  function subirPlano() {
    modal('<div class="fila"><h3>Plano del salón</h3><span class="sp"></span><button class="btn sec peq" id="mX">×</button></div><p class="ayuda">Foto o PDF. Se guarda como imagen y el equipo lo ve directo en la app (del PDF se toman hasta 4 páginas).</p>' +
      '<input type="file" id="plF" accept="image/*,application/pdf"><div id="plE" class="ayuda"></div><div class="fila"><button class="btn" id="plOk">Subir</button>' + (D.plano ? '<span class="sp"></span><button class="btn sec peq" id="plB">Sacar el plano</button>' : '') + '</div>');
    $('plOk').onclick = function () { var f = $('plF').files[0], b = this; if (!f) return toast('Elegí el archivo', true); b.disabled = true; $('plE').textContent = 'Preparando…';
      (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name) ? pdfDe(f) : imgDe(f)).then(function (pg) { $('plE').textContent = 'Subiendo…'; return mandar('ev_plano_subir', { p: { paginas: pg, nombre: f.name } }, '✓ Plano subido: el equipo ya lo ve'); })
        .then(function () { PLC = null; cerrar(); }).catch(function (e) { b.disabled = false; $('plE').textContent = ''; toast(e.message || 'No se pudo subir', true); }); };
    if ($('plB')) $('plB').onclick = function () { if (confirm('¿Sacamos el plano?')) mandar('ev_plano_subir', { p: { paginas: [] } }, 'Plano sacado').then(function () { PLC = null; cerrar(); }).catch(function () {}); };
  }
  /* Chequeo de mesas y cubiertos contra la lista */
  function mesas() { var MS = D.mesas || [];
    modal('<div class="fila"><h3>Mesas y cubiertos</h3><span class="sp"></span><button class="btn sec peq" id="mX">×</button></div><p class="ayuda">Según la lista, cada mesa tiene que tener esta cantidad de lugares y cubiertos. Chequeá en el salón y marcá.</p>' +
      (D.plano ? '<button class="btn sec peq" id="msPl" style="align-self:flex-start">Ver el plano</button>' : '') +
      MS.map(function (m) { return '<div class="xRow"><div class="fila"><b style="min-width:72px">Mesa ' + esc(m.mesa) + '</b><span style="flex:1">' + m.n + ' lugares' + (m.menores ? ' <span class="ayuda">(' + m.menores + ' menores)</span>' : '') + '</span>' +
        '<button type="button" class="btn ' + (m.ok === true ? 'ok' : 'sec') + ' peq" data-mc="' + esc(m.mesa) + '|1">Coincide</button><button type="button" class="btn ' + (m.ok === false ? 'rojo' : 'sec') + ' peq" data-mc="' + esc(m.mesa) + '|0">No coincide</button></div>' +
        (m.ok === false || m.nota ? '<div class="ayuda">' + esc(m.nota || 'Sin nota') + (m.por ? ' · ' + esc(m.por) : '') + '</div>' : m.ok ? '<div class="ayuda">✓ ' + esc(m.por) + ' ' + hhmm(m.at) + '</div>' : '') + '</div>'; }).join(''));
    if ($('msPl')) $('msPl').onclick = planoGrande;
    document.querySelectorAll('[data-mc]').forEach(function (b) { b.onclick = function () { var x = b.getAttribute('data-mc').split('|'), ok = x[1] === '1', nota = '';
      if (!ok) { nota = prompt('¿Qué no coincide en la mesa ' + x[0] + '? (ej: hay 9 sillas, faltan 2 cubiertos)'); if (nota == null) return; }
      mandar('ev_mesa_check', { p: { mesa: x[0], ok: ok, nota: nota } }, ok ? '✓ Mesa ' + x[0] : 'Anotado').then(mesas).catch(function () {}); }; });
  }
  /* ───── Tareas conectadas con la app: cada tarea que tiene su lugar acá lleva directo ───── */
  var DEST = [
    [/valija/i, 'Valija', function () { var V = D.valija || {}; (V.llegada_hecha ? valijaCierre : valijaLlegada)(); }],
    [/plano|mesa|cubierto|silla/i, 'Plano y mesas', function () { if ((D.mesas || []).length) mesas(); else if (D.plano) planoGrande(); else { TAB = 'ahora'; pintar(); setTimeout(function () { var c = $('xPlanoC'); if (c) c.scrollIntoView({ behavior: 'smooth' }); }, 60); } }],
    [/remit|devol|handie|bebida|recib/i, 'Remitos', function () { TAB = 'remitos'; pintar(); window.scrollTo(0, 0); }],
    [/sobrante/i, 'Sobrantes', function () { TAB = 'sobrantes'; pintar(); window.scrollTo(0, 0); }],
    [/merienda/i, 'Merienda', function () { TAB = 'ahora'; pintar(); }],
    [/acredit|puerta|souvenir|ingreso|recepci/i, 'Puerta', function () { if (D.evento && D.evento.rsvp) location.href = 'acreditar.html?e=' + D.evento.rsvp; else toast('Este evento no tiene lista de invitados', true); }],
    [/aviso|staff a pos/i, 'Avisar', function () { if ($('xAv')) $('xAv').click(); }]];
  function destino(k) { var t = (k.tarea || '') + ' ' + (k.responsables || ''); for (var i = 0; i < DEST.length; i++) if (DEST[i][0].test(t)) return DEST[i]; return null; }
  function linkear() {
    if (!D || !D.tareas) return;
    document.querySelectorAll('#vista [data-tk], #vista [data-tp]').forEach(function (inp) {
      var id = (inp.getAttribute('data-tk') || inp.getAttribute('data-tp') || '').split('|')[0], fila = inp.closest('.tarea'); if (!fila || fila.querySelector('.xIr')) return;
      var k = D.tareas.filter(function (x) { return String(x.id) === id; })[0], d = k && destino(k); if (!d) return;
      var tx = fila.querySelector('.tx'); if (!tx) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn sec peq xIr noimp'; b.style.cssText = 'align-self:flex-start;margin-top:4px;min-height:30px;padding:3px 10px;font-size:13px'; b.textContent = 'Ir a ' + d[1] + ' ›';
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); d[2](); }); tx.appendChild(b); });
  }
  // v0.46: editar el stock de la valija (Fonzi y el/la encargado/a de Remitos)
  function valijaStock() {
    var V = D.valija || { items: [] }, gr = {};
    V.items.forEach(function (i) { (gr[i.grupo || 'Sin cajita'] = gr[i.grupo || 'Sin cajita'] || []).push(i); });
    modal('<div class="fila"><h3>Stock de la valija</h3><span class="sp"></span><button class="btn sec peq" id="mX">×</button></div><p class="ayuda">Poné cuánto hay de cada cosa. Mínimo: si queda eso o menos, avisa que hay poco.</p>' +
      '<div style="display:grid;grid-template-columns:1fr 140px 60px;gap:6px;font-size:12px;color:var(--sub,#777)"><span></span><span>Hay</span><span>Mínimo</span></div>' +
      Object.keys(gr).map(function (g) { return '<div style="margin-top:8px"><b>' + esc(g) + '</b></div>' + gr[g].map(function (i) {
        return '<div style="display:grid;grid-template-columns:1fr 140px 60px;gap:6px;align-items:center;margin-top:5px" data-st="' + i.id + '"><span>' + esc(i.nombre) + ' <span class="ayuda">' + esc(i.unidad || '') + '</span></span>' +
          '<span style="display:flex;gap:3px"><button class="btn sec peq" data-sm="-1" style="padding:0 9px">−</button><input data-k="stock" inputmode="decimal" style="width:52px;text-align:center" value="' + (i.stock == null ? '' : +i.stock) + '" placeholder="Hay"><button class="btn sec peq" data-sm="1" style="padding:0 9px">+</button></span><input data-k="minimo" inputmode="decimal" value="' + (i.minimo == null ? '' : i.minimo) + '" placeholder="Mín."></div>'; }).join(''); }).join('') +
      '<div style="display:grid;grid-template-columns:1fr 1fr 70px;gap:6px;margin-top:12px"><input id="stN" placeholder="Agregar una cosa nueva"><input id="stG" placeholder="Dónde va (ej Cajita 1)"><input id="stC" inputmode="decimal" placeholder="Hay"></div>' +
      '<button class="btn" id="stOk" style="width:100%;margin-top:12px">Guardar</button>');
    $('mX').onclick = cerrar;
    document.querySelectorAll('[data-sm]').forEach(function (b) { b.onclick = function () { var inp = b.parentNode.querySelector('[data-k="stock"]'); inp.value = Math.max(0, (+inp.value || 0) + +b.getAttribute('data-sm')); }; });
    $('stOk').onclick = function () {
      var ops = [];
      document.querySelectorAll('[data-st]').forEach(function (r) { var id = r.getAttribute('data-st'), i = V.items.filter(function (x) { return x.id === id; })[0];
        var st = r.querySelector('[data-k="stock"]').value.trim(), mi = r.querySelector('[data-k="minimo"]').value.trim();
        if ((st !== '' && +st !== +i.stock) || (mi !== '' && +mi !== +i.minimo)) ops.push({ que: 'item', item: id, stock: st, minimo: mi }); });
      if ($('stN').value.trim()) ops.push({ que: 'item', nombre: $('stN').value.trim(), grupo: $('stG').value.trim(), stock: $('stC').value.trim() });
      if (!ops.length) { cerrar(); return; }
      $('stOk').disabled = true; $('stOk').textContent = 'Guardando…';
      ops.reduce(function (pr, o) { return pr.then(function () { return mandar('ev_valija', { p: o }); }); }, Promise.resolve())
        .then(function () { toast('✓ Stock guardado'); cerrar(); }).catch(function () { $('stOk').disabled = false; $('stOk').textContent = 'Guardar'; });
    };
  }
  // Pestaña "Logística" (la usa la ficha del evento): remitos, handies, devoluciones + proveedores, merienda, valija y plano
  function vLogistica() { vRemitos(); $('vista').insertAdjacentHTML('afterbegin', cardsLog()); enganchar(); }
  var pintar0 = window.pintar, ULT = null; window.pintar = function () {
    var y = window.scrollY, mismo = ULT === TAB; ULT = TAB;
    try { pintarX(); } finally { if (mismo) window.scrollTo(0, y); } };   // al guardar algo no vuelve arriba: queda donde estabas
  function pintarX() {
    if (TAB === 'logistica') { document.querySelectorAll('#nav [data-t]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === 'remitos'); }); vLogistica(); }
    else pintar0();
    try { linkear(); } catch (x) {} }
  /* Botón "Pasó algo": cualquiera del equipo, en cualquier pestaña */
  var b = document.createElement('button'); b.id = 'pasoB'; b.className = 'oculto'; b.innerHTML = ico('alerta', 18) + ' Pasó algo'; document.body.appendChild(b);
  setInterval(function () { b.classList.toggle('oculto', !D || !$('modal').classList.contains('oculto')); }, 700);
  function achicar(f) { return new Promise(function (ok) { var img = new Image(), u = URL.createObjectURL(f); img.onload = function () { var k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .72)); }; img.onerror = function () { ok(''); }; img.src = u; }); }
  b.onclick = function () {
    var areas = Object.keys(D.encargados || {});
    modal('<div class="fila"><h3>Pasó algo</h3><span class="sp"></span><button class="btn sec peq" id="mX">×</button></div><p class="ayuda">Le llega a Fonzi al instante y queda en el reporte del evento.</p>' +
      '<textarea id="paT" rows="3" placeholder="Qué pasó, dónde, a quién" style="width:100%;padding:11px;border:1px solid #D6D2CA;border-radius:12px;font:inherit"></textarea>' +
      '<select id="paA"><option value="">Área (opcional)</option>' + areas.concat(['Salón', 'Catering', 'Invitados', 'Proveedores', 'Otro']).map(function (a) { return '<option>' + esc(a) + '</option>'; }).join('') + '</select>' +
      '<label class="fila" style="gap:8px"><input type="checkbox" id="paU" style="width:20px;height:20px"> <b>Es urgente</b> <span class="ayuda">(necesita a Fonzi ya)</span></label>' +
      '<label class="ayuda" style="display:flex;flex-direction:column;gap:4px">Foto (opcional)<input type="file" id="paF" accept="image/*" capture="environment"></label><button class="btn" id="paOk">Mandar</button>');
    $('paOk').onclick = function () { var t = $('paT').value.trim(), btn = this; if (t.length < 3) return toast('Contá qué pasó', true); btn.disabled = true;
      var f = $('paF').files[0]; (f ? achicar(f) : Promise.resolve('')).then(function (foto) { return mandar('ev_pasoalgo', { p: { texto: t, area: $('paA').value, urgente: $('paU').checked, foto: foto } }, '✓ Enviado a Fonzi'); })
        .then(function () { if (window.fzAvisosYa) fzAvisosYa(); cerrar(); }).catch(function () { btn.disabled = false; }); };
  };
})();
