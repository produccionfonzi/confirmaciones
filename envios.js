/* Invitados y envíos (v0.65): tablero, filtros combinables, lista por grupo y armado de los mensajes de WhatsApp.
   Usa lo que ya está en panel.html (S, rpc, resumen, claveBusqueda, imagenQR…). En la base los mensajes se guardan con las claves de siempre: {saludo}, {evento}… */
// ───────── filtros: respuesta por un lado, envíos por el otro; se combinan ─────────
var FIL0 = { r: '', inv: '', rec: '', qr: '', x: '' };   // x: '' · 'rev' (nombres para revisar) · 'sinmail'
function filNuevo(o) { return Object.assign({}, FIL0, o || {}); }
S.f = filNuevo();
function conEnvios() { return !!(S.ev.admin && !PUB && !esLista()); }
function recDe(g) { return g.recordatorios || []; }
function mandado(g, que) { return que === 'inv' ? !!g.enviado : que === 'rec' ? recDe(g).length > 0 : !!(g.qr_enviado || g.qr_mail); }
/* Texto de una persona donde busca el buscador. El detalle de la restricción también cuenta ("maní"). */
function textoDe(i, g) { return norm2(nc(i) + ' ' + g.nombre + ' ' + mesaTxt(i.mesa) + ' ' + (i.restriccion_otra ? restrTxt(i) : '')); }
function buscaEn(t, q) { return q.split(' ').every(function (w) { return t.indexOf(w) >= 0; }); }
function pasaEnvio(g, f) {
  if ((f.inv || f.rec || f.qr) && g.fuera) return false;
  if (['inv', 'rec', 'qr'].some(function (k) { return f[k] && mandado(g, k) !== (f[k] === 'si'); })) return false;
  return f.x !== 'sinmail' || filtroEnvio(g, 'sinmail');
}
function pasaPersona(i, g, f, q, K) {
  if (f.x === 'rev' && !esRev(i)) return false;
  if (f.r && estadoP(i, g) !== f.r) return false;
  return !q || (K && !i.fuera && K.f(i, g)) || buscaEn(textoDe(i, g), q);
}
function pasaGrupo(g, f, q, K) {
  if (!pasaEnvio(g, f)) return false;
  if (g.invitados.some(function (i) { return pasaPersona(i, g, f, q, K); })) return true;
  if (g.invitados.length && !(f.r === 'pend' && !g.respondido && !g.fuera)) return false;   // lugares todavía sin nombre: cuentan como sin respuesta
  return f.x !== 'rev' && (!f.r || estadoG(g) === f.r) && (!q || buscaEn(norm2(g.nombre + ' ' + g.invitados.map(nc).join(' ')), q));
}
function igualF(a, b) { return ['r', 'inv', 'rec', 'qr', 'x'].every(function (k) { return a[k] === b[k]; }); }
function atajos() {
  return [['Falta invitar', { r: 'pend', inv: 'no' }], ['Falta recordar', { r: 'pend', inv: 'si', rec: 'no' }], ['Recordados sin responder', { r: 'pend', rec: 'si' }]]
    .concat(S.ev.evento.usar_qr ? [['Falta el QR', { r: 'si', qr: 'no' }]] : []).map(function (a) { return { n: a[0], f: filNuevo(a[1]) }; });
}
/* Qué toca mandarle ahora a este grupo */
function sigEnvio(g) {
  if (g.fuera) return '';
  var act = activos(g), pend = !g.respondido || act.some(function (i) { return i.asiste !== true && i.asiste !== false; });
  return pend && !(vieneAlguno(g) && g.respondido) ? (g.enviado ? 'rec' : 'inv') : S.ev.evento.usar_qr && vieneAlguno(g) && !mandado(g, 'qr') ? 'qr' : '';
}
// ───────── tablero ─────────
function tablero(r) {
  var e = S.ev.evento, resp = r.si + r.no, lim = e.limite ? new Date(e.limite) : null, d = lim ? Math.ceil((lim - Date.now()) / 864e5) : 0;
  var cuando = !lim ? 'Sin fecha límite para confirmar' : d < 0 ? 'La fecha para confirmar ya pasó (' + lim.getDate() + ' de ' + MESES_L[lim.getMonth()] + ')' : 'Confirman hasta el ' + lim.getDate() + ' de ' + MESES_L[lim.getMonth()] + (d <= 1 ? ', es ' + (new Date().toDateString() === lim.toDateString() ? 'hoy' : 'mañana') : ', faltan ' + d + ' días');
  return !r.inv ? '' : '<div class="card tabl"><div class="fila entre"><b>Respondieron ' + resp + ' de ' + r.inv + ' personas</b><span class="ayuda">' + cuando + '</span></div><div class="tBar" aria-hidden="true">' +
    [['si', r.si], ['no', r.no], ['pend', r.pend]].map(function (x) { return '<i class="' + x[0] + '" style="flex:' + x[1] + '"></i>'; }).join('') + '</div></div>';
}
function numF(k, cls, n, t) { return '<button type="button" class="' + cls + (S.tab === 'inv' && igualF(S.f, filNuevo({ r: k })) ? ' on' : '') + '" data-fr="' + k + '" title="Ver quiénes son"><b>' + n + '</b><span>' + t + '</span></button>'; }
function enganchesTablero() {
  document.querySelectorAll('[data-fr]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-fr'), ya = S.tab === 'inv' && igualF(S.f, filNuevo({ r: k })); S.f = filNuevo(ya ? {} : { r: k }); S.q = ''; S.tab = 'inv'; pintarEvento(); }; });
}
// ───────── pestaña Invitados ─────────
function tabInvitados() {
  var rr = resumen(), rev = S.ev.admin ? rr.revisar : 0, env = conEnvios();
  if ((S.f.x === 'rev' && !rev) || (S.f.x === 'sinmail' && !(S.ev.admin && S.ev.evento.mail_qr))) S.f.x = '';
  if (!env) S.f = filNuevo({ r: S.f.r, x: S.f.x });
  var botTodos = S.ev.admin && !PUB && rr.pend > 0 ? '<div class="aviso" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between"><span><b>' + rr.pend + ' invitados sin confirmar.</b> ' + (esLista() ? 'Es la lista del cliente: si vienen todos, confirmalos de una.' : 'Si ya sabés que vienen, podés confirmarlos a todos juntos.') + '</span><button class="btn peq" id="confTodos">✓ Confirmar a todos (' + rr.pend + ')</button></div>' : '';
  $('tab').innerHTML = botTodos + cartelCliente() + (S.ev.admin && usaYo() && !yoNombre() ? '<div class="aviso" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span>Los mensajes dicen quién escribe. Tu nombre:</span><input id="yoIn" value="" placeholder="Ej: Gero" style="width:160px"><button class="btn sec peq" id="yoOk">Listo</button><span class="ayuda">Queda guardado en esta compu.</span></div>' : '') +
    (rev ? '<div class="aviso" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center"><span><b>' + rev + ' nombre' + (rev > 1 ? 's' : '') + ' para revisar:</b> apellido mal separado, sin apellido, acompañantes sin nombre o notas pegadas al nombre. Así salen prolijos en los listados.</span><span class="fila"><button class="btn peq" id="bRevC">Corregir</button><button class="btn sec peq" id="bRev">Ver cuáles</button></span></div>' : '') +
    (env ? '<div class="ata" id="ata"></div>' : '') +
    '<div class="fila entre"><div class="fila"><input id="q" type="search" aria-label="Buscar" placeholder="Buscar persona, grupo o: ' + (usaMom() ? 'ceremonia, after, ' : '') + 'vegetariano, mesa 5…" value="' + esc(S.q) + '" style="width:300px;max-width:100%">' +
    '<div class="seg" role="group" aria-label="Ver"><button type="button" data-vw="g" class="' + (S.vista !== 'p' ? 'on' : '') + '">Por grupo</button><button type="button" data-vw="p" class="' + (S.vista === 'p' ? 'on' : '') + '">Por persona</button></div></div>' +
    (S.ev.admin ? '<div class="fila">' + (S.ev.evento.usar_qr && qrPersona() ? '<button class="btn sec" id="bCod">Códigos para el molinete</button>' : '') + '<button class="btn sec" id="bPegar">Pegar lista</button><button class="btn" id="bGrupo">+ Grupo</button></div>' : '') + '</div>' +
    '<div class="fil" id="fil"></div><div class="fila qChips"><span class="fila qChips" id="qChips">' + chipsBusqueda() + '</span>' + (S.ev.evento.souvenir_modo === 'marcados' ? '<button type="button" class="btn sec peq" id="bSouv">Souvenirs: ' + conSouv().filter(function (x) { return x.i.souvenir; }).length + ' de ' + conSouv().length + '</button>' : '') + '</div>' +
    '<div id="lista" style="display:flex;flex-direction:column;gap:8px"></div>';
  $('q').oninput = function () { S.q = this.value; pintarChipsQ(); pintarFiltros(); lista(); };
  enganchesBusqueda();
  document.querySelectorAll('[data-vw]').forEach(function (b) { b.onclick = function () { S.vista = b.getAttribute('data-vw'); tabInvitados(); }; });
  if ($('bRev')) $('bRev').onclick = function () { S.f = filNuevo({ x: 'rev' }); S.vista = 'p'; tabInvitados(); };
  if ($('bRevC')) $('bRevC').onclick = function () { modalNombres(function () { pintarEvento(); }); };
  if ($('yoOk')) $('yoOk').onclick = function () { yoGuardar($('yoIn').value); if (yoNombre()) toast('Listo: los mensajes salen con tu nombre'); tabInvitados(); };
  if ($('bCod')) $('bCod').onclick = exportarCodigos;
  if ($('bSouv')) $('bSouv').onclick = modalSouvenirs;
  if ($('bPegar')) { $('bPegar').onclick = modalPegar; $('bGrupo').onclick = function () { modalGrupo(null); }; }
  enganchesCliente(); enganchesTodos();
  pintarFiltros(); lista();
}
function pintarFiltros() {
  if (!$('fil')) return;
  var q = norm2(S.q), K = claveBusqueda(S.q), env = conEnvios(), gs = S.ev.grupos;
  function n(f, sinQ) { return gs.filter(function (g) { return pasaGrupo(g, f, sinQ ? '' : q, sinQ ? null : K); }).length; }
  if ($('ata')) {
    $('ata').innerHTML = atajos().map(function (a, k) { var on = igualF(a.f, S.f); return '<button type="button" data-ata="' + k + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '"><b>' + n(a.f, true) + '</b><span>' + a.n + '<small>grupos</small></span></button>'; }).join('');
    $('ata').querySelectorAll('button').forEach(function (b) { b.onclick = function () { var a = atajos()[+b.getAttribute('data-ata')]; S.f = igualF(a.f, S.f) ? filNuevo() : a.f; S.q = ''; tabInvitados(); }; });
  }
  function sel(k, t, ops) { return '<label>' + t + '<select data-fk="' + k + '" class="' + (S.f[k] ? 'on' : '') + '">' + ops.map(function (o) { var f = Object.assign({}, S.f); f[k] = o[0]; return '<option value="' + o[0] + '"' + (S.f[k] === o[0] ? ' selected' : '') + '>' + o[1] + ' (' + n(f) + ')</option>'; }).join('') + '</select></label>'; }
  $('fil').innerHTML = sel('r', 'Respuesta', [['', 'Todas'], ['si', 'Vienen'], ['no', 'No vienen'], ['pend', 'Sin respuesta']]) +
    (env ? sel('inv', 'Invitación', [['', 'Todas'], ['si', 'Mandada'], ['no', 'Sin mandar']]) + sel('rec', 'Recordatorio', [['', 'Todos'], ['si', 'Mandado'], ['no', 'Sin mandar']]) + (S.ev.evento.usar_qr ? sel('qr', 'QR', [['', 'Todos'], ['si', 'Mandado'], ['no', 'Sin mandar']]) : '') : '') +
    (S.ev.admin && (S.ev.evento.mail_qr || S.f.x === 'rev') ? sel('x', 'Otros', [['', 'Todos']].concat(S.ev.evento.mail_qr ? [['sinmail', 'Vienen y no tienen mail']] : []).concat(resumen().revisar ? [['rev', 'Nombres para revisar']] : [])) : '') +
    (igualF(S.f, FIL0) && !S.q ? '' : '<button type="button" class="btn sec peq" id="filX">Limpiar filtros</button>');
  $('fil').querySelectorAll('select').forEach(function (s) { s.onchange = function () { var k = s.getAttribute('data-fk'); S.f[k] = s.value; pintarFiltros(); lista(); var o = $('fil').querySelector('[data-fk="' + k + '"]'); if (o) o.focus(); }; });
  if ($('filX')) $('filX').onclick = function () { S.f = filNuevo(); S.q = ''; tabInvitados(); };
}
var QUE_E = { inv: 'Invitación', rec: 'Recordatorio', qr: 'QR' }, BOT_E = { inv: 'Invitar', rec: 'Recordar', qr: 'Mandar QR' }, MENU_E = '', ENV = null;
function diaMesC(iso) { var d = new Date(iso); return d.getDate() + '/' + (d.getMonth() + 1); }
function estEnvio(g, k) {
  if (k === 'inv') return g.enviado ? diaMesC(g.enviado) : '';
  if (k === 'rec') { var r = recDe(g); return r.length ? diaMesC(r[r.length - 1]) + (r.length > 1 ? ' (' + r.length + ' veces)' : '') : ''; }
  return g.qr_enviado ? diaMesC(g.qr_enviado) : g.qr_mail ? diaMesC(g.qr_mail) + ' por mail' : '';
}
function botEnvio(g, k, cls, txt) { return k === 'qr' ? '<button type="button" class="' + cls + '" data-env="qr">' + txt + '</button>' : '<a class="' + cls + '" target="fonziwa" data-env="' + k + '" href="' + esc(wa(g, k === 'rec' ? 'rec' : '')) + '">' + txt + '</a>'; }
function ordenGrupos(a, b) {
  if (!!a.fuera !== !!b.fuera) return a.fuera ? 1 : -1;
  var pa = activos(a)[0] || a.invitados[0], pb = activos(b)[0] || b.invitados[0];
  return (pa ? claveOrden(pa) : a.nombre.toLowerCase()).localeCompare(pb ? claveOrden(pb) : b.nombre.toLowerCase(), 'es');
}
function gruposVistos() { var q = norm2(S.q), K = claveBusqueda(S.q); return S.ev.grupos.filter(function (g) { return pasaGrupo(g, S.f, q, K); }).sort(ordenGrupos); }
function lista() {
  if (S.vista === 'p') return listaPersonas(norm2(S.q));
  var K = claveBusqueda(S.q), gs = gruposVistos(), env = conEnvios(), usaQ = S.ev.evento.usar_qr;
  $('lista').innerHTML = cartelClave(K, K ? (K.g ? gs.length : gs.reduce(function (n, g) { return n + g.invitados.filter(function (i) { return !i.fuera && K.f(i, g); }).length; }, 0)) : 0) +
    (gs.length && gs.length < S.ev.grupos.length ? '<span class="ayuda" aria-live="polite">' + gs.length + (gs.length === 1 ? ' grupo' : ' grupos') + '</span>' : '') + gs.map(function (g) {
    var st = estadoG(g), act = activos(g), van = act.filter(function (i) { return i.asiste; }).length, sg = env ? sigEnvio(g) : '', ops = [];
    if (env && !g.fuera) {
      if (sg !== 'inv') ops.push(botEnvio(g, 'inv', '', g.enviado ? 'Volver a mandar la invitación' : 'Mandar invitación'));
      if (st === 'pend' && sg !== 'rec') ops.push(botEnvio(g, 'rec', '', 'Recordar'));
      if (usaQ && vieneAlguno(g) && sg !== 'qr') ops.push(botEnvio(g, 'qr', '', 'Mandar QR'));
      ops.push('<button type="button" data-c="' + g.id + '">Copiar link</button>');
    }
    return '<div class="gr ' + st + (env ? ' n3' : '') + '" data-g="' + g.id + '"><div class="c"><b>' + esc(g.nombre) + '</b> <span class="chip ' + (g.fuera ? 'mal">Fuera de la lista' : st === 'si' ? 'ok">Vienen ' + van + ' de ' + g.cupo : st === 'no' ? 'mal">No vienen' : esLista() ? '" style="background:#E3ECF8;color:#1F4A80">En la lista' : 'av">Sin respuesta · ' + g.cupo + ' lugar' + (g.cupo > 1 ? 'es' : '')) + '</span>' +
      (g.ver_alias ? ' <span class="chip ac" title="Ve la urna y los datos para transferencia">🎁 ve info de regalos</span>' : '') +
      (S.ev.admin && S.ev.evento.mail_qr && !g.fuera ? chipMail(g) : '') +
      '<div class="ps">' + (g.invitados.length ? g.invitados.slice().sort(function (a, b) { return (a.fuera - b.fuera) || porApellido(a, b); }).map(function (i) { var es = estadoP(i, g), rr = restrTxt(i);
        return '<i class="' + (es === 'pend' ? '' : es) + '">' + esc(nc(i) || '(sin nombre)') + '</i>' + chipCat(i) + chipMom(i) + (i.ingreso ? ' <span class="chip ok" style="font-size:11px;padding:1px 6px"' + (i.ingreso_por ? ' title="Lo acreditó ' + esc(i.ingreso_por) + '"' : '') + '>✓ Ingresó ' + horaC(i.ingreso) + (i.ingreso_por ? ' · ' + esc(String(i.ingreso_por).split('@')[0]) : '') + '</span>' : '') + (i.puerta ? ' <span class="chip" style="font-size:11px;padding:1px 6px">en puerta</span>' : '') + (i.souvenir_hora ? ' <span class="chip" style="font-size:11px;padding:1px 6px">🎁</span>' : '') + (i.fuera && !g.fuera ? ' <small>(fuera de la lista)</small>' : '') +
        (rr ? ' <span class="chip" style="font-size:11px;padding:1px 6px">' + esc(rr) + '</span>' : '') + (i.agregado ? ' <small>(lo sumó el invitado)</small>' : '') + (mesaTxt(i.mesa) ? ' <span class="chip" style="font-size:11px;padding:1px 6px">🍽 ' + esc(mesaTxt(i.mesa)) + '</span>' : '') + (sillaTxt(i.silla) ? ' <span class="chip" style="font-size:11px;padding:1px 6px" title="' + esc(sillaTxt(i.silla)) + '">💺 ' + esc(sillaTxt(i.silla, null, true)) + '</span>' : ''); }).join(' · ') : '<i>Sin nombres: los completa el invitado</i>') + '</div>' +
      (g.nota ? '<div class="ayuda" style="margin-top:4px">💬 “' + esc(g.nota) + '”</div>' : '') + '</div>' +
      (env ? g.fuera ? '<div class="envE"></div>' : '<div class="envE">' + ['inv', 'rec'].concat(usaQ ? ['qr'] : []).map(function (k) { var t = estEnvio(g, k); return '<span class="' + (t ? 'ya' : '') + '">' + QUE_E[k] + '<b>' + (t || 'Sin mandar') + '</b></span>'; }).join('') + '</div>' : '') +
      (!S.ev.admin ? '' : '<div class="acc">' + (sg ? botEnvio(g, sg, 'btn peq', BOT_E[sg]) : '') + '<button class="btn sec peq" data-ed="' + g.id + '">Editar</button>' +
        (ops.length ? '<button type="button" class="btn sec peq" data-mas aria-expanded="' + (MENU_E === g.id) + '" aria-label="Más opciones de ' + esc(g.nombre) + '">Más</button>' + (MENU_E === g.id ? '<div class="menuE">' + ops.join('') + '</div>' : '') : '') + '</div>') + '</div>';
  }).join('') + (gs.length ? '' : '<div class="card vacio">' + (S.ev.grupos.length ? 'No hay grupos con ese filtro.' : S.ev.admin ? 'Todavía no hay invitados. Tocá <b>Pegar lista</b> para cargar todos de una vez.' : 'Todavía no hay invitados cargados.') + '</div>');
  engancheX();
}
/* Un solo escucha para toda la lista: los botones se vuelven a dibujar seguido */
document.addEventListener('click', function (ev) {
  var t = ev.target; if (!t.closest) return;
  var fila = t.closest('#lista .gr[data-g]'), b = fila && t.closest('button, a');
  if (b) {
    var g = grupo(fila.getAttribute('data-g')), que = b.getAttribute('data-env'); if (!g) return;
    if (que) return enviar(g, que, ev);
    if (b.hasAttribute('data-mas')) { MENU_E = MENU_E === g.id ? '' : g.id; return lista(); }
    if (b.hasAttribute('data-c')) copiar(linkDe(g)); else if (b.hasAttribute('data-ed')) modalGrupo(g);
  }
  if (MENU_E && $('lista')) { MENU_E = ''; if (S.vista !== 'p') lista(); }
});
/* Mandar: abre WhatsApp (el link se abre solo), queda anotado con la fecha y ofrece pasar al siguiente. "No salió" deshace la anotación. */
function enviar(g, que, ev) {
  if (/\{yo\}/.test(plantillaDe(g, que === 'inv' ? '' : que)) && !yoNombre()) { ev.preventDefault(); toast('Primero poné tu nombre: el mensaje dice quién escribe.', true); if ($('yoIn')) $('yoIn').focus(); return; }
  var cola = gruposVistos(), k = cola.indexOf(g), sig = cola.slice(k + 1).concat(cola.slice(0, Math.max(k, 0))).filter(function (x) { return sigEnvio(x) === que; })[0], ya = que === 'rec' ? false : que === 'inv' ? !!g.enviado : !!g.qr_enviado;
  MENU_E = ''; ENV = { ev: S.ev.evento.id, id: g.id, que: que, ya: ya, sig: sig && sig.id, p: Promise.resolve() };
  if (que === 'qr') ENV.p = mandarQR(g) || ENV.p; else if (!ya) setTimeout(function (x) { x.p = marcarEnvio(g, que, true); }, 0, ENV);
  setTimeout(panelEnvio, 0);
}
function panelEnvio() {
  var p = $('envPan'), g, s; if (!p) return;
  if (!ENV || !S.ev || S.ev.evento.id !== ENV.ev || S.tab !== 'inv' || !(g = grupo(ENV.id))) { ENV = null; p.classList.add('oculto'); p.innerHTML = ''; return; }
  s = ENV.sig && grupo(ENV.sig); p.classList.remove('oculto');
  p.innerHTML = '<div><div><b>' + QUE_E[ENV.que] + ' para ' + esc(g.nombre) + '</b><span class="ayuda">' + (ENV.ya ? 'Ya estaba anotad' + (ENV.que === 'inv' ? 'a' : 'o') + ' como mandad' + (ENV.que === 'inv' ? 'a.' : 'o.') : 'Quedó como mandad' + (ENV.que === 'inv' ? 'a' : 'o') + '. Si WhatsApp no te dejó, tocá “No salió”.') + '</span></div>' +
    '<div class="fila">' + (ENV.ya ? '' : '<button class="btn sec" data-pe="no">No salió</button>') + (s ? botEnvio(s, ENV.que, 'btn', 'Siguiente: ' + esc(s.nombre)) : '') + '<button class="btn sec" data-pe="x">Cerrar</button></div></div>';
  p.onclick = function (ev) {
    var b = ev.target.closest('button, a'); if (!b) return; var x = ENV, gg = grupo(x.id);
    if (b.hasAttribute('data-env')) return enviar(grupo(x.sig), x.que, ev);
    ENV = null; panelEnvio();
    if (b.getAttribute('data-pe') === 'no') x.p.then(function () { return marcarEnvio(gg, x.que, false); }).then(function () { toast('Volvió a quedar sin mandar'); });
  };
}
// ───────── mensajes: qué dato es cada uno. k = clave con la que se guarda (la de siempre), n = nombre que se lee en pantalla ─────────
function fechaL(d) { return DIAS_L[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES_L[d.getMonth()]; }
var DATOS_M = [
  ['saludo', 'Saludo del grupo', 'Personas', 'Lo que cargaste en “Cómo saludarlos”. Si está vacío, el nombre del grupo.', function (e, g) { return saludoDe(g); }],
  ['titular', 'Dueño del celular', 'Personas', 'Solo el nombre de quien recibe el WhatsApp.', function (e, g) { return titularDe(g) ? pila(titularDe(g)) : saludoDe(g); }],
  ['invitados', 'Todos los del grupo', 'Personas', 'Los nombres de todas las personas del grupo.', function (e, g) { return juntaY(conNombre(g).map(pila)); }],
  ['asistencia', 'Tu asistencia y la de los demás', 'Personas', 'Para pedir la confirmación nombrando al resto del grupo.', function (e, g) { return asistenciaDe(g); }],
  ['lugares', 'Cantidad de lugares', 'Personas', 'Cuántas personas pueden confirmar.', function (e, g) { return String(g.cupo); }],
  ['mesa', 'Mesa', 'Personas', 'La mesa del grupo, si ya está asignada.', function (e, g) { return S.ev && S.ev.grupos && g.id ? mesasGrupo(g) : ''; }],
  ['yo', 'Quién escribe', 'Personas', 'Tu nombre, el de esta compu.', function () { return yoNombre(); }],
  ['evento', 'Nombre del evento', 'Evento', 'Se arma con el tipo de evento y los nombres de arriba.', function (e) { return fraseEvento(e); }],
  ['fecha', 'Fecha del evento', 'Evento', 'Con el día de la semana.', function (e) { return e.fecha ? fechaL(fechaObj2(e.fecha)) : ''; }],
  ['hora', 'Hora de inicio', 'Evento', 'La hora general del evento.', function (e) { return e.hora || ''; }],
  ['ceremonia', 'Hora de la ceremonia', 'Evento', 'Si el evento tiene ceremonia.', function (e) { return e.hora_ceremonia || ''; }],
  ['fiesta', 'Hora de la fiesta', 'Evento', 'El horario de la fiesta.', function (e) { return e.hora_fiesta || ''; }],
  ['limite', 'Aviso de fecha límite', 'Evento', 'La frase entera. Si no hay fecha límite, no aparece.', function (e) { var d = e.limite && new Date(e.limite); return d ? 'Confirmá antes del ' + d.getDate() + ' de ' + MESES_L[d.getMonth()] + '.' : ''; }],
  ['fecha_limite', 'Fecha límite', 'Evento', 'Solo la fecha, para escribir tu propia frase.', function (e) { var d = e.limite && new Date(e.limite); return d ? d.getDate() + ' de ' + MESES_L[d.getMonth()] : ''; }],
  ['lugar', 'Lugar', 'Lugar', 'Como lo escribiste en “El lugar, en los mensajes”.', function (e) { return e.lugar_msg || e.salon || ''; }],
  ['direccion', 'Dirección', 'Lugar', 'La dirección del salón.', function (e) { return e.direccion || ''; }],
  ['mapa', 'Link del mapa', 'Lugar', 'Abre la ubicación en Google Maps.', function (e) { return e.mapa || ''; }],
  ['link', 'Link para confirmar', 'Links', 'El link personal de cada grupo.', function (e, g) { return linkDe(g); }],
  ['qr', 'Link del QR', 'Links', 'Abre directo el código de ingreso.', function (e, g) { return linkDe(g) + '-qr'; }],
  ['nombre', 'Primera persona del grupo', '', '', function (e, g) { return g.invitados && g.invitados[0] && g.invitados[0].nombre ? g.invitados[0].nombre.split(' ')[0] : saludoDe(g); }]   // de los mensajes viejos: funciona, no se ofrece
].map(function (x) { return { k: x[0], n: x[1], de: x[2], q: x[3], v: x[4] }; });
function datoK(k) { return DATOS_M.filter(function (d) { return d.k === k; })[0]; }
function datoN(n) { return DATOS_M.filter(function (d) { return norm2(d.n) === norm2(n); })[0]; }
/* Se guarda {saludo}, se lee [Saludo del grupo]. Ida y vuelta sin perder nada. */
function aPantalla(t) { return String(t || '').replace(/\{(\w+)\}/g, function (m, k) { var d = datoK(k); return d ? '[' + d.n + ']' : m; }); }
function aGuardar(t) { return String(t || '').replace(/\[([^\[\]\n]+)\]/g, function (m, n) { var d = datoN(n); return d ? '{' + d.k + '}' : m; }); }
/* Parte el mensaje en pedazos {t, d}: d = de qué dato salió. "a el" y "de el" quedan "al" y "del"; si no hay lugar cargado, "en …" no se escribe. */
function partesMsg(txt, g, e) {
  var out = [], vacios = [], raros = [], fin = 0, re = /\{(\w+)\}/g, m; txt = String(txt || '');
  if (!datoK('lugar').v(e)) { if (/\{lugar\}/.test(txt)) vacios.push('Lugar'); txt = txt.replace(/,? en \{lugar\}/g, ''); }
  function lit(x) { if (x) out.push({ t: x }); }
  while ((m = re.exec(txt))) {
    lit(txt.slice(fin, m.index)); fin = re.lastIndex; var d = datoK(m[1]);
    if (!d) { lit(m[0]); continue; }
    var v = d.v(e, g); if (!v && d.k === 'fecha') { v = 'la fecha del evento'; vacios.push(d.n); } if (!v && d.k === 'yo') { v = '…'; vacios.push(d.n); }
    if (!v) { if (d.k !== 'limite' && vacios.indexOf(d.n) < 0) vacios.push(d.n); continue; }
    var p = out[out.length - 1]; if (p && !p.d && /^el /.test(v) && /(^|[^\wáéíóúñÁÉÍÓÚÑ])(a|de) $/i.test(p.t)) { p.t = p.t.slice(0, -1) + 'l '; v = v.slice(3); }
    out.push({ t: v, d: d });
  }
  lit(txt.slice(fin));
  txt.replace(/\[([^\[\]\n]+)\]/g, function (_, n) { raros.push(n); });
  return { partes: out, vacios: vacios, raros: raros };
}
function armarMsg(plantilla, g, e) { return partesMsg(plantilla, g, e).partes.map(function (p) { return p.t; }).join('').replace(/\b([Aa]) el\b/g, '$1l').replace(/\b([Dd])e el\b/g, '$1el').replace(/\n{3,}/g, '\n\n').trim(); }
// ───────── textos: "siempre" = los de los eventos que ya existían · "nuevo" = los que arrancan con los eventos nuevos (evento.msg_v = 2) ─────────
var TXT_M = {
  siempre: {
    msg_sin_alias: '¡Hola {saludo}!\nTe invitamos a {evento}, el {fecha}.\nConfirmá tu asistencia acá: {link}\n{limite}',
    msg_con_alias: '¡Hola {saludo}!\nTe invitamos a {evento}, el {fecha}.\nConfirmá tu asistencia acá: {link}\nAhí también vas a encontrar los datos por si querés hacernos un regalo.\n{limite}',
    msg_recordatorio: '¡Hola {saludo}! Te recordamos confirmar si venís a {evento}. {limite}\nEs un minuto: {link}',
    msg_qr: '¡Hola {titular}! Te mandamos el código QR para entrar a {evento}, el {fecha}. Lo muestran desde el celular en la acreditación y sirve para todo el grupo. También lo tienen siempre en este link:\n{qr}',
    qr_persona: '¡Hola {titular}! Te mandamos los códigos QR para entrar a {evento}, el {fecha}. Es uno por persona: cada uno muestra el suyo desde el celular y sirve una sola vez para entrar. También los tienen siempre en este link:\n{qr}' },
  nuevo: {
    msg_sin_alias: '¡Hola {titular}! Soy {yo} y te escribo por {evento}.\nVa a ser el {fecha} en {lugar}. ¿Nos confirmás {asistencia}?\nEs un minuto, desde este link: {link}\n{limite}',
    msg_con_alias: '¡Hola {titular}! Soy {yo} y te escribo por {evento}.\nVa a ser el {fecha} en {lugar}. ¿Nos confirmás {asistencia}?\nEs un minuto, desde este link: {link}\nAhí también están los datos, por si querés hacer un regalo.\n{limite}',
    msg_recordatorio: '¡Hola {titular}! Soy {yo}, te escribí por {evento}.\nTodavía nos falta confirmar {asistencia}. Es un minuto, desde este link: {link}\n{limite}',
    msg_qr: '¡Hola {titular}! Te paso el código QR para entrar a {evento}, el {fecha} en {lugar}.\nMostralo desde el celular al llegar. Sirve para todo el grupo.\nTambién lo tenés siempre en este link: {qr}',
    qr_persona: '¡Hola {titular}! Te paso los códigos QR para entrar a {evento}, el {fecha} en {lugar}.\nEs uno por persona: cada uno muestra el suyo desde el celular y sirve una sola vez para entrar.\nTambién los tenés siempre en este link: {qr}' }
};
var ULTIMO_M = '¡Hola {titular}! Soy {yo}, te escribo por {evento}.\nEstamos cerrando la lista para el {fecha} y nos falta confirmar {asistencia}.\n¿Nos avisás hoy, aunque no puedas venir? Es desde este link: {link}';
function estiloM(e) { return e.msg_v === 2 ? 'nuevo' : 'siempre'; }
/* Texto que corresponde: el guardado o el de fábrica. El del QR cambia solo entre "por grupo" y "por persona" mientras nadie lo haya editado. */
function textoMsg(k, e, guardado) {
  var t = String(guardado || '').trim(), est = estiloM(e);
  if (k !== 'msg_qr') return t ? guardado : TXT_M[est][k];
  ['siempre', 'nuevo'].forEach(function (x) { if (t === TXT_M[x].msg_qr || t === TXT_M[x].qr_persona) { est = x; t = ''; } });
  return t ? guardado : TXT_M[est][e.qr_modo === 'persona' ? 'qr_persona' : 'msg_qr'];
}
function plantillaDe(g, tipo) { var e = S.ev.evento, k = tipo === 'qr' ? 'msg_qr' : tipo === 'rec' ? 'msg_recordatorio' : g.ver_alias && e.alias_texto ? 'msg_con_alias' : 'msg_sin_alias'; return textoMsg(k, e, e[k]); }
function usaYo() { var e = S.ev && S.ev.evento || {}; return ['msg_sin_alias', 'msg_con_alias', 'msg_recordatorio'].some(function (k) { return /\{yo\}/.test(textoMsg(k, e, e[k])); }); }
// ───────── editor de mensajes (Personalizar) · EditorMsg(caja, dameEvento) → { valores(), refrescar() } ─────────
function EditorMsg(cont, dame) {
  var TIP = [['msg_sin_alias', 'Invitación'], ['msg_con_alias', 'Invitación con regalo'], ['msg_recordatorio', 'Recordatorio'], ['msg_qr', 'Código QR']], M = {}, tip = 'msg_sin_alias', para = 0, ops = [], act = 0, desde = -1;
  var gs = S.ev.grupos.filter(function (g) { return !g.fuera; }); if (!gs.length) gs = [{ nombre: 'Familia Pérez', cupo: 3, corto: 'EJEMPLO', invitados: [{ nombre: 'Juan', apellido: 'Pérez' }, { nombre: 'Ana', apellido: 'Pérez' }, { nombre: 'Tomi', apellido: 'Pérez' }] }];
  TIP.forEach(function (t) { M[t[0]] = textoMsg(t[0], S.ev.evento, S.ev.evento[t[0]]); });
  cont.innerHTML = '<div class="segM" id="mTip" role="group" aria-label="Qué mensaje">' + TIP.map(function (t) { return '<button type="button" data-tm="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><p class="ayuda" id="mCuando" style="margin:0"></p>' +
    '<div class="dosM"><div class="colM"><div class="fila entre"><b>El mensaje</b><button type="button" class="btn sec peq" id="mIns" aria-expanded="false">Insertar dato</button></div><div class="cajaM"><textarea id="mTxt" rows="9" aria-label="Texto del mensaje"></textarea><div class="ayudaM oculto" id="mAyu"></div></div>' +
    '<span class="ayuda">Escribí <b>[</b> y elegí el dato: al lado ves qué pone en este evento.</span><div class="fila"><button type="button" class="btn sec peq" data-ut="nuevo">Usar texto sugerido</button><button type="button" class="btn sec peq" data-ut="siempre">Usar texto de siempre</button><button type="button" class="btn sec peq" data-ut="ult">Usar último aviso</button></div></div>' +
    '<div class="colM"><label class="f">Así le llega a<select id="mPara">' + gs.map(function (g, i) { return '<option value="' + i + '">' + esc(g.nombre) + '</option>'; }).join('') + '</select></label><div class="waM"><div id="mGlo"></div></div><span class="ayuda" id="mDe">Lo marcado se completa solo. Tocalo para ver de dónde sale.</span><div id="mAvi" class="colM"></div></div></div>';
  function ev() { return dame(); }
  function pintar() {
    $('mTip').querySelectorAll('button').forEach(function (b) { var on = b.getAttribute('data-tm') === tip; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('mCuando').textContent = { msg_sin_alias: 'Para los grupos sin datos de regalo.', msg_con_alias: 'Para los grupos que tienen tildado "Mostrarle info de regalos".', msg_recordatorio: 'Para los que no respondieron.', msg_qr: 'Para los que confirmaron, con el botón "Mandar QR". Necesita el QR activado en Confirmaciones.' }[tip];
    cont.querySelector('[data-ut="ult"]').classList.toggle('oculto', tip !== 'msg_recordatorio');
    $('mTxt').value = aPantalla(M[tip]); $('mPara').value = para; previa();
  }
  function previa() {
    var m = partesMsg(M[tip], gs[para], ev());
    $('mGlo').innerHTML = m.partes.map(function (p) { return p.d ? '<mark data-de="' + esc(p.d.n) + '">' + esc(p.t) + '</mark>' : esc(p.t); }).join('').trim();
    $('mAvi').innerHTML = m.vacios.map(function (n) { return '<div class="aviso">' + (n === 'Quién escribe' ? 'Falta tu nombre: escribilo más abajo.' : '<b>' + esc(n) + '</b> está vacío' + (n === 'Mesa' ? ' para este grupo' : ' en este evento') + '.') + '</div>'; }).concat(m.raros.map(function (n) { return '<div class="aviso">No existe el dato <b>[' + esc(n) + ']</b>: se mandaría escrito así. Elegilo de la lista.</div>'; })).join('');
  }
  function cerrarA() { $('mAyu').classList.add('oculto'); $('mIns').setAttribute('aria-expanded', 'false'); act = 0; }
  function abrirA(q, ini) {
    var e = ev(), g = gs[para], n = norm2(q); desde = ini;
    ops = DATOS_M.filter(function (d) { return d.de && (!n || norm2(d.n + ' ' + d.k).indexOf(n) >= 0); }); if (!ops.length) return cerrarA();
    act = Math.min(act, ops.length - 1); var de = '';
    $('mAyu').innerHTML = ops.map(function (d, i) { var v = d.v(e, g), h = !n && d.de !== de ? '<h3>' + (de = d.de) + '</h3>' : ''; return h + '<button type="button" data-i="' + i + '" class="' + (i === act ? 'on' : '') + '"><b>' + d.n + '</b><em class="' + (v ? '' : 'nada') + '">' + (esc(v) || 'Sin cargar') + '</em><small>' + d.q + '</small></button>'; }).join('');
    $('mAyu').classList.remove('oculto'); $('mIns').setAttribute('aria-expanded', 'true'); var on = $('mAyu').querySelector('.on'); if (on && act) on.scrollIntoView({ block: 'nearest' });
  }
  function corchete() { var t = $('mTxt'), x = /\[([^\[\]\n]{0,40})$/.exec(t.value.slice(0, t.selectionStart)); if (x) abrirA(x[1], x.index); else cerrarA(); }
  function poner(d) { var t = $('mTxt'), i = desde < 0 ? t.selectionStart : desde, r = t.value.slice(t.selectionEnd), n = '[' + d.n + ']'; t.value = t.value.slice(0, i) + n + (r[0] === ']' && desde >= 0 ? r.slice(1) : r); t.focus(); t.selectionStart = t.selectionEnd = i + n.length; cerrarA(); M[tip] = aGuardar(t.value); previa(); }
  $('mTip').onclick = function (x) { var b = x.target.closest('button'); if (b) { tip = b.getAttribute('data-tm'); cerrarA(); pintar(); } };
  $('mTxt').oninput = function () { M[tip] = aGuardar(this.value); act = 0; previa(); corchete(); };
  $('mTxt').onkeydown = function (x) { if ($('mAyu').classList.contains('oculto')) return; var k = x.key;
    if (k === 'ArrowDown' || k === 'ArrowUp') { x.preventDefault(); act = (act + (k === 'ArrowDown' ? 1 : ops.length - 1)) % ops.length; if (desde < 0) abrirA('', -1); else corchete(); } else if (k === 'Enter' || k === 'Tab') { x.preventDefault(); poner(ops[act]); } else if (k === 'Escape') cerrarA(); };
  $('mAyu').onmousedown = function (x) { x.preventDefault(); }; $('mAyu').onclick = function (x) { var b = x.target.closest('[data-i]'); if (b) poner(ops[+b.getAttribute('data-i')]); };
  $('mIns').onclick = function () { if (!$('mAyu').classList.contains('oculto')) return cerrarA(); act = 0; abrirA('', -1); };
  $('mPara').onchange = function () { para = +this.value; previa(); };
  $('mGlo').onclick = function (x) { var m = x.target.closest('mark'); if (m) $('mDe').innerHTML = 'Sale de: <b>' + esc(m.getAttribute('data-de')) + '</b>'; };
  cont.querySelectorAll('[data-ut]').forEach(function (b) { b.onclick = function () { var u = b.getAttribute('data-ut'); M[tip] = u === 'ult' ? ULTIMO_M : TXT_M[u][tip === 'msg_qr' && ev().qr_modo === 'persona' ? 'qr_persona' : tip]; pintar(); }; });
  pintar();
  return { valores: function () { return M; }, refrescar: function () { M.msg_qr = textoMsg('msg_qr', ev(), M.msg_qr); $('mTxt').value = aPantalla(M[tip]); previa(); } };
}
