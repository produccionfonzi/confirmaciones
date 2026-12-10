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
      h += '<div class="card noimp"' + (!V.llegada_hecha ? ' style="border:2px solid #A8644A"' : V.llegada_hecha && !V.cierre_hecho ? ' style="border:2px solid #B8935A"' : '') + '>' + xc('caja', 'Valija Fonzi', 'pizarra', '<a class="btn sec peq" href="valija.html">Stock</a>') +
        (!V.llegada_hecha ? '<div><b>Al llegar: remitá la valija.</b> <span class="ayuda">Marcá si está o no está cada cosa. Es obligatorio.</span></div><button class="btn" id="xVaL">Remito de llegada</button>'
          : !V.cierre_hecho ? '<div class="ayuda">Llegó ✓ ' + hhmm(V.llegada_at) + ' · ' + esc(V.llegada_por) + '</div><div><b>Al terminar: cerrá la valija con cantidades.</b> <span class="ayuda">Contá lo que queda de cada cosa.</span></div><button class="btn" id="xVaC">Cierre con cantidades</button>'
          : '<div class="ayuda">Llegó ✓ ' + hhmm(V.llegada_at) + ' · Cerrada ✓ ' + hhmm(V.cierre_at) + ' · ' + esc(V.cierre_por) + '</div>' +
            (V.consumo.length ? '<div class="ayuda">Se usó: ' + V.consumo.map(function (c) { return esc(c.nombre) + ' ' + c.cant + ' ' + esc(c.unidad); }).join(' · ') + '</div>' : '') + '<button class="btn sec peq" id="xVaC">Corregir el cierre</button>') +
        '<div class="fila" style="gap:6px">' + (V.comprar.length ? '<span class="chip av">' + V.comprar.length + ' para comprar</span>' : '') + (pocos ? '<span class="chip mal">' + pocos + ' sin stock o con poco</span>' : '') + '</div></div>';
    }
    var tgt = document.querySelector('#vista #reloj');
    if (tgt) tgt.insertAdjacentHTML('beforebegin', h); else $('vista').insertAdjacentHTML('afterbegin', h);
    if ($('tPl0') && D.admin) $('tPl0').insertAdjacentHTML('afterend', '<button class="btn sec noimp" id="xCop" style="margin-top:6px">Copiar timing y tareas de otro evento</button>');
    enganchar();
  };
  function enganchar() {
    if ($('xVaL')) $('xVaL').onclick = valijaLlegada;
    if ($('xVaC')) $('xVaC').onclick = valijaCierre;
    if ($('xAl')) $('xAl').onclick = function () {
      modal('<div class="fila"><h3>Aviso programado</h3><span class="sp"></span><button class="btn sec peq" id="mX">×</button></div><p class="ayuda">Sale a esa hora exacta al celular. Ej: 21:58 · Cortar la música para el vals.</p>' +
        '<div style="display:grid;grid-template-columns:110px 1fr;gap:8px"><input id="alH" placeholder="21:58" inputmode="numeric"><input id="alT" maxlength="160" placeholder="Qué hay que hacer"></div>' +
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
