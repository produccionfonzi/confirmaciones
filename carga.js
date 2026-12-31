/* Pantalla de carga: lo que ve el cliente (bajar, completar, subir, corregir, enviar) y lo que ve Fonzi (revisar y cargar).
   Carga(el, { evento, marca, S, guardar(blob, nombre), enviar(lista), devolver(texto), aplicar(datos), toast }) · marca = '' en las coproducciones: el cliente no ve a Fonzi.
   S = { vista, borrador, enviada, comentario, cargadas, todas } · enviar, devolver y aplicar devuelven una promesa. */
function Carga(el, op) {
  'use strict';
  var S = op.S, edit = '', verDev = false, fallo = '';
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function I(d) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var ICO = { baja: I('M12 3v12m-5-5 5 5 5-5M4 20h16'), sube: I('M12 16V4M7 9l5-5 5 5M4 20h16'), ok: I('m4 12 5 5L20 6'), ojo: I('M12 8v5m0 3.5v.1M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z') };
  var quien = op.marca || 'el equipo organizador';
  function s(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  var toast = op.toast;
  function chipE(p) { return p.edad === 'Adulto' ? '' : p.edad ? '<span class="chip">' + p.edad + '</span>' : '<span class="chip mal">Falta la edad</span>'; }
  function opEdad(v) { return (v ? '' : '<option value="">Elegí</option>') + CL.EDADES.map(function (e) { return '<option' + (e === v ? ' selected' : '') + '>' + e + '</option>'; }).join(''); }

  // ───────── archivos
  var ERR = {
    formato: ['Ese archivo no es un Excel.', 'Subí la misma plantilla que bajaste, con los invitados completados. El nombre termina en .xlsx.'],
    viejo: ['Ese archivo es de un Excel viejo o tiene contraseña.', 'Abrilo, sacale la contraseña si tiene, elegí "Guardar como" y después "Libro de Excel (.xlsx)". Subí ese archivo nuevo.'],
    plantilla: ['No encontramos los títulos de la plantilla.', 'La fila que dice Nombre, Apellido, Familia o grupo tiene que quedar como estaba. Lo más fácil es bajar la plantilla de nuevo y copiar ahí los nombres.'],
    sinfilas: ['La plantilla está vacía.', 'Escribí los invitados en la hoja "Invitados", debajo de los títulos. Lo que se escribe en la hoja "Ejemplo" no se carga. Acordate de guardar antes de subirla.'],
    vacio: ['El archivo está vacío.', 'Volvé a guardarlo desde Excel y subilo otra vez.'], grande: ['El archivo es demasiado pesado.', 'Usá la plantilla solo con los nombres, sin fotos ni otras hojas.'],
    muchas: ['Son más de 3.000 filas.', 'Es demasiado para un solo archivo. Escribinos y lo cargamos juntos.'], navegador: ['Este navegador es muy viejo para leer el Excel.', 'Probá abrir esta página con Chrome actualizado o desde otra computadora.'],
    roto: ['No pudimos abrir el archivo.', 'Puede haberse guardado mal. Abrilo en Excel, guardalo de nuevo y volvé a subirlo.'] };
  function recibir(file) {
    if (!file) return Promise.resolve(); fallo = '';
    return XL.leer(file).then(CL.interpretar).then(function (ps) { S.borrador = { personas: ps, ok: {}, archivo: file.name }; edit = ''; pintar(); window.scrollTo(0, 0); })
      .catch(function (e) { fallo = ERR[e.cod] ? e.cod : 'roto'; if (!ERR[e.cod]) console.error(e); pintar(); });
  }
  function bajar(personas) {
    var gs = personas && CL.agrupar(personas), ps = gs && gs.reduce(function (a, g) { return a.concat(g.personas); }, []);
    return Promise.resolve(op.guardar(CL.plantilla(op.evento, ps), (ps ? 'Mi lista' : 'Plantilla de invitados') + ' - ' + op.evento + '.xlsx')).then(function (r) { if (r !== false) toast('Listo, se bajó el Excel'); }, function () { toast('No se bajó. Probá de nuevo.'); });
  }

  // ───────── vista del cliente
  function zona(t) { return '<div class="zona" data-zona><button class="btn xl" data-a="elegir">' + ICO.sube + t + '</button><span class="sub chico">o arrastrá el archivo hasta acá</span></div>'; }
  function falloH() { return fallo ? '<div class="aviso mal" role="alert">' + ICO.ojo + '<div><b>' + ERR[fallo][0] + '</b><br>' + ERR[fallo][1] + '</div></div>' : ''; }
  function inicio() {
    return '<div><h2 class="cT">Tu lista de invitados</h2><p class="sub">La armás en Excel y la subís acá mismo. Podés hacerlo en varias veces.</p></div>' + falloH() +
      '<div class="pasos"><section class="paso"><h2>1. Bajá la plantilla</h2><p class="sub">Es un Excel que ya viene con los títulos puestos.</p><button class="btn xl" data-a="plantilla">' + ICO.baja + 'Bajar plantilla</button></section>' +
      '<section class="paso"><h2>2. Completala</h2><table class="mini"><thead><tr><th>Nombre</th><th>Apellido</th><th>Familia o grupo</th></tr></thead><tbody><tr><td>Laura</td><td>Pérez</td><td class="fam">Familia Pérez</td></tr><tr><td>Tomi</td><td>Pérez</td><td class="fam">Familia Pérez</td></tr><tr><td>Marta</td><td>Gómez</td><td></td></tr></tbody></table>' +
      '<p class="chico">Una persona por fila. Laura y Tomi reciben <b>una sola invitación</b> porque tienen el mismo grupo. Marta va sola, por eso queda vacío.</p></section>' +
      '<section class="paso"><h2>3. Subila</h2>' + zona('Subir mi Excel') + '</section></div>' +
      '<p class="sub chico">Las mesas no van en el Excel: se arman después, cuando la gente ya confirmó.</p>';
  }
  function problema(r) {
    var p = r.persona, k = esc(r.k), n = p && esc(CL.nc(p) || 'Sin nombre'), f = p ? '<span class="sub chico">Fila ' + p.fila + ' de tu Excel</span>' : '', t = '', h = '';
    function inp(c, ph) { return '<input id="r-' + k + '" data-c="' + c + '" value="' + esc(p[c]) + '" placeholder="' + ph + '" aria-label="' + ph + '"' + (c === 'tel' ? ' inputmode="tel"' : '') + '>'; }
    function b(a, x, sec) { return '<button class="btn peq' + (sec ? ' sec' : '') + '" data-a="' + a + '" data-k="' + k + '">' + x + '</button>'; }
    if (r.tipo === 'nombre') { t = 'Falta el nombre' + (p.apellido ? ' de ' + esc(p.apellido) : p.grupo ? ' de alguien de ' + esc(p.grupo) : ''); h = inp('nombre', 'Nombre') + b('guardar', 'Guardar') + (p.grupo ? b('acomp', 'Todavía no sé quién es', 1) : '') + b('sacar', 'Sacar', 1); }
    else if (r.tipo === 'edad') { t = 'En la edad de ' + n + ' dice "' + esc(p.edadTxt) + '". ¿Qué es?'; h = CL.EDADES.map(function (e) { return '<button class="btn peq sec" data-a="edad" data-v="' + e + '" data-k="' + k + '">' + e + '</button>'; }).join(''); }
    else if (r.tipo === 'apellido') { t = '¿Cuál es el apellido de ' + n + '?'; h = inp('apellido', 'Apellido') + b('guardar', 'Guardar') + b('ok', 'Dejarlo sin apellido', 1); }
    else if (r.tipo === 'acomp') { t = 'Hay un acompañante, pero no dice de quién'; h = inp('grupo', 'Familia o grupo') + b('guardar', 'Guardar') + b('sacar', 'Sacar', 1); }
    else if (r.tipo === 'tel') { t = 'El WhatsApp de ' + n + ' parece incompleto'; h = inp('tel', 'WhatsApp') + b('guardar', 'Guardar') + b('sintel', 'Dejarlo sin número', 1); }
    else if (r.tipo === 'repetido') { t = n + ' está dos veces'; f = '<span class="sub chico">Filas ' + r.otra.fila + ' y ' + p.fila + ' de tu Excel</span>'; h = b('sacar', 'Es la misma persona, dejar una') + b('ok', 'Son dos personas distintas', 1); }
    else if (r.tipo === 'suelto') { t = '¿' + n + ' va con ' + esc(r.grupo) + '?'; h = b('sumar', 'Sí, va con ' + esc(r.grupo)) + b('ok', 'No, va por su cuenta', 1); }
    else if (r.tipo === 'grande') { t = esc(r.grupo) + ' tiene ' + r.n + ' personas y el máximo por invitación es 30'; f = ''; h = '<p>Separalo en el Excel en grupos más chicos, por ejemplo "Colegio 1" y "Colegio 2", y volvé a subirlo.</p>'; }
    else { t = 'Separamos el nombre y el apellido de ' + s(r.lista.length, 'persona', 'personas'); f = '<span class="sub chico">Estaban juntos en la misma celda. Mirá si quedaron bien.</span>';
      h = '<details style="width:100%"><summary>Ver cómo quedaron</summary><ul class="lista">' + r.lista.slice(0, 300).map(function (x) { return '<li>' + esc(x.nombre) + ' · <b>' + esc(x.apellido) + '</b></li>'; }).join('') + '</ul></details>' + b('ok', 'Están bien') + '<span class="sub chico">Si alguno quedó mal, tocalo en la lista de abajo.</span>'; }
    return '<div class="rev"><div><h3>' + t + '</h3>' + f + '</div><div class="fila">' + h + '</div></div>';
  }
  function editor(p) {
    return '<div class="edita"><label>Nombre<input id="eN" value="' + esc(p.nombre) + '"></label><label>Apellido<input id="eA" value="' + esc(p.apellido) + '"></label><label class="todo">Familia o grupo<input id="eG" value="' + esc(p.grupo) + '" placeholder="Vacío si va por su cuenta"></label>' +
      '<label>Edad<select id="eE">' + opEdad(p.edad) + '</select></label><label>WhatsApp<input id="eT" inputmode="tel" value="' + esc(p.tel) + '"></label><div class="todo fila"><button class="btn peq" data-a="eOk">Guardar</button><button class="btn peq sec" data-a="eNo">Cancelar</button><button class="lnk" data-a="eSaca">Sacar de la lista</button></div></div>';
  }
  function grupos(ps, toca) {
    return '<div class="grupos">' + CL.agrupar(ps).map(function (g) { return '<div class="g"><h3>' + esc(g.nombre) + '<span>' + (g.personas.length > 1 ? g.personas.length + ' personas' : g.solo ? 'va por su cuenta' : '1 persona') + '</span></h3>' + g.personas.map(function (p) {
      if (toca && edit === p.id) return editor(p); var t = toca ? 'button' : 'div';
      return '<' + t + ' class="p"' + (toca ? ' data-a="edita" data-id="' + esc(p.id) + '"' : '') + '><span>' + (esc(CL.nc(p)) || '<i>Sin nombre</i>') + '</span>' + chipE(p) + '</' + t + '>'; }).join('') + '</div>'; }).join('') + '</div>';
  }
  function nums(ps) { var r = CL.resumen(ps); return '<div class="nums"><div><b>' + r.personas + '</b><span>personas</span></div><div><b>' + r.invitaciones + '</b><span>invitaciones</span></div><div><b>' + r.Adulto + '</b><span>adultos</span></div><div><b>' + r.Adolescente + '</b><span>adolescentes</span></div><div><b>' + r['Niño'] + '</b><span>niños</span></div></div>'; }
  function borrador() {
    var B = S.borrador, rs = CL.revisar(B.personas, B.ok), traba = rs.filter(function (r) { return r.traba; }).length;
    return '<div><h2 class="cT">Revisá tu lista</h2><p class="sub">Leímos ' + esc(B.archivo) + '. Todavía no se envió.</p></div>' + falloH() + '<section class="card">' + nums(B.personas) + '</section>' +
      (rs.length ? '<section class="card"><div><h2>' + s(rs.length, 'cosa para mirar', 'cosas para mirar') + '</h2><p class="sub">Las corregís acá, no hace falta volver al Excel.</p></div>' + rs.slice(0, 40).map(problema).join('') + (rs.length > 40 ? '<p class="sub rev">Y ' + (rs.length - 40) + ' más, que aparecen a medida que resolvés estas.</p>' : '') + '</section>'
        : '<div class="aviso ok">' + ICO.ok + '<div><b>Está todo en orden.</b> Dale una mirada a los grupos y enviala.</div></div>') +
      '<section class="card"><div><h2>Así quedan las invitaciones</h2><p class="sub">Cada recuadro recibe una sola invitación. Tocá a una persona para cambiar algo.</p></div>' + grupos(B.personas, true) + '</section>' +
      '<div class="barra fila entre"><div class="fila"><button class="lnk" data-a="elegir">Subir otro archivo</button><button class="lnk" data-a="descartar">Cancelar</button></div><div class="fila">' + (traba ? '<span class="chico">' + (traba === 1 ? 'Falta resolver 1 cosa para enviar' : 'Falta resolver ' + traba + ' cosas para enviar') + '</span>' : '') + '<button class="btn" data-a="enviar"' + (traba ? ' disabled' : '') + '>Enviar mi lista</button></div></div>';
  }
  function otraVez(ps, t) { return '<section class="card"><h2>¿Hay que sumar o cambiar a alguien?</h2><p>' + t + '</p><div class="fila"><button class="btn sec" data-a="mia">' + ICO.baja + 'Bajar mi lista en Excel</button><button class="btn sec" data-a="elegir">' + ICO.sube + 'Subir la lista cambiada</button></div></section>'; }
  function cliente() {
    if (S.borrador) return borrador();
    var E = S.enviada, C = S.cargadas;
    if (S.comentario) return '<div><h2 class="cT">Tu lista de invitados</h2></div><div class="aviso av">' + ICO.ojo + '<div><b>Hay algo para corregir antes de cargarla:</b><br><span style="white-space:pre-line">' + esc(S.comentario) + '</span></div></div>' + falloH() + '<div class="fila"><button class="btn" data-a="retomar">Corregirla acá</button><button class="btn sec" data-a="mia">' + ICO.baja + 'Bajar mi lista en Excel</button><button class="btn sec" data-a="elegir">' + ICO.sube + 'Subir de nuevo</button></div><section class="card">' + nums(E.personas) + '</section>';
    if (E) return '<div><h2 class="cT">Tu lista de invitados</h2></div><div class="aviso ok" role="status">' + ICO.ok + '<div><b>Recibimos tu lista.</b> ' + esc(quien.charAt(0).toUpperCase() + quien.slice(1)) + ' la revisa y la carga. Las invitaciones no salen hasta entonces.</div></div>' + falloH() + '<section class="card">' + nums(E.personas) + '</section>' + otraVez(E.personas, 'Bajá tu lista como está ahora, cambiala y volvé a subirla. Reemplaza a la que enviaste.');
    if (C.length) return '<div><h2 class="cT">Tu lista de invitados</h2></div><div class="aviso ok" role="status">' + ICO.ok + '<div><b>Tu lista está cargada.</b> El próximo paso son las confirmaciones.</div></div>' + falloH() + '<section class="card">' + nums(C) + '</section>' + otraVez(C, 'Bajá tu lista como está ahora, cambiala y volvé a subirla. Si borrás a alguien del Excel no se elimina solo: ' + esc(quien) + ' lo ve y te consulta.') + '<section class="card"><h2>Invitaciones</h2>' + grupos(C) + '</section>';
    return inicio();
  }

  // ───────── vista de Fonzi
  function fonzi() {
    var E = S.enviada, C = S.cargadas, h = '<div><h2 class="cT">Carga del cliente</h2><p class="sub">' + esc(op.evento) + '</p></div>';
    if (!E || S.comentario) return h + (S.comentario ? '<div class="aviso av">' + ICO.ojo + '<div><b>Se la devolviste al cliente.</b> Esperando que la corrija.<br><span style="white-space:pre-line">' + esc(S.comentario) + '</span></div></div>' : '<section class="card"><h2>No hay listas para revisar</h2><p class="sub">' + (C.length ? 'La última ya está cargada.' : 'Cuando el cliente envíe la suya, aparece acá.') + '</p></section>') + (C.length ? '<section class="card"><h2>Ya cargados</h2>' + nums(C) + grupos(C) + '</section>' : '');
    var d = CL.comparar(S.todas, E.personas), dud = CL.revisar(E.personas, {}).filter(function (r) { return r.tipo !== 'partido'; }), gc = d.cambios.filter(function (x) { return x.cambios.some(function (c) { return c.campo === 'grupo'; }); }).length, sirve = d.nuevas.length + d.cambios.filter(function (x) { return x.cambios.some(function (c) { return c.campo !== 'grupo'; }); }).length;
    var Q = { apellido: 'sin apellido', repetido: 'está dos veces, dijo que son dos personas', suelto: 'va por su cuenta, aunque comparte apellido con el grupo de arriba' };
    function li(a) { return '<ul class="lista">' + a.join('') + '</ul>'; }
    h += '<section class="card"><div><h2>Lista para revisar</h2><p class="sub">' + esc(E.archivo) + '</p></div>' + nums(E.personas) + '</section>';
    if (S.todas.length) h += '<section class="card"><h2>Qué cambia</h2><p>' + s(d.nuevas.length, 'persona nueva', 'personas nuevas') + ', ' + d.cambios.length + " con cambios" + ' y ' + s(d.iguales, 'igual', 'iguales') + '.</p>' +
      (d.nuevas.length ? '<details open><summary>Nuevas</summary>' + li(d.nuevas.map(function (p) { return '<li><b>' + esc(CL.nc(p)) + '</b>' + (p.grupo ? ' · ' + esc(p.grupo) : '') + '</li>'; })) + '</details>' : '') +
      (d.cambios.length ? '<details open><summary>Con cambios</summary>' + li(d.cambios.map(function (x) { return '<li><b>' + esc(CL.nc(x.persona)) + '</b> · ' + x.cambios.map(function (c) { return c.titulo + ': ' + esc(c.antes) + ' pasa a ' + esc(c.despues); }).join(', ') + '</li>'; })) + (gc ? '<p class="sub chico">Los cambios de grupo no se aplican solos, porque cambian el link de la invitación. Los pasás vos desde Invitados, con Editar.</p>' : '') + '</details>' : '') +
      (d.faltan.length ? '<div class="aviso av">' + ICO.ojo + '<div><b>' + s(d.faltan.length, 'persona ya cargada no está', 'personas ya cargadas no están') + ' en este Excel.</b> Nadie se borra solo: consultalo con el cliente.' + li(d.faltan.map(function (p) { return '<li>' + esc(CL.nc(p)) + '</li>'; })) + '</div></div>' : '') +
      (d.fuera.length ? '<div class="aviso av">' + ICO.ojo + '<div><b>' + s(d.fuera.length, 'persona está', 'personas están') + ' en este Excel, pero quedaron fuera de la lista.</b> No vuelven solas: si corresponde, sumalas desde Invitados, con Editar.' + li(d.fuera.map(function (p) { return '<li>' + esc(CL.nc(p)) + '</li>'; })) + '</div></div>' : '') + '</section>';
    if (dud.length) h += '<section class="card"><div><h2>El cliente dejó así</h2><p class="sub">Se le avisó y dijo que estaba bien.</p></div>' + li(dud.map(function (r) { return '<li><b>' + esc(CL.nc(r.persona)) + '</b>: ' + (Q[r.tipo] || 'revisar') + '</li>'; })) + '</section>';
    h += '<section class="card"><h2>Invitaciones</h2>' + grupos(E.personas) + '</section>';
    return h + (verDev ? '<section class="card"><h2>¿Qué tiene que corregir?</h2><textarea id="dev" rows="3" placeholder="Ej: faltan los apellidos de los compañeros del colegio" aria-label="Qué tiene que corregir"></textarea><div class="fila"><button class="btn" data-a="devolver">Devolver al cliente</button><button class="btn sec" data-a="noDev">Cancelar</button></div></section>'
      : '<div class="barra fila entre"><button class="lnk" data-a="verDev">Devolver con un comentario</button><button class="btn" data-a="cargar">' + (S.todas.length ? sirve ? 'Aplicar ' + s(sirve, 'cambio', 'cambios') : 'Marcar como revisada' : 'Cargar ' + s(CL.resumen(E.personas).invitaciones, 'invitación', 'invitaciones')) + '</button></div>');
  }

  function pintar() { el.innerHTML = S.vista === 'fonzi' ? fonzi() : cliente(); }
  /* manda a la base y, si falla, deja todo como estaba */
  function va(b, p, bien) { var t = b.textContent; b.disabled = true; b.textContent = 'Un momento…'; p.then(bien).then(function () { pintar(); window.scrollTo(0, 0); }).catch(function (e) { b.disabled = false; b.textContent = t; toast(e.message || String(e), true); }); return true; }
  function P(id) { return S.borrador.personas.filter(function (p) { return p.id === id; })[0]; }
  function saca(id) { S.borrador.personas = S.borrador.personas.filter(function (p) { return p.id !== id; }); if (!S.borrador.personas.length) S.borrador = null; }
  var inp = document.createElement('input'); inp.type = 'file'; inp.id = 'archivo'; inp.accept = '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'; inp.hidden = true; el.after(inp);
  inp.onchange = function () { var f = inp.files[0]; recibir(f); inp.value = ''; };
  var ACC = {
    plantilla: function () { bajar(); return true; }, mia: function () { bajar(S.enviada ? S.enviada.personas : S.cargadas); return true; }, elegir: function () { inp.click(); return true; },
    descartar: function () { S.borrador = null; fallo = ''; }, retomar: function () { S.borrador = { personas: S.enviada.personas.map(function (p) { return Object.assign({}, p); }), ok: Object.assign({}, S.enviada.ok), archivo: S.enviada.archivo }; },
    enviar: function (r, b) { return va(b, op.enviar(S.borrador), function () { S.borrador = null; fallo = ''; }); },
    ok: function (r) { S.borrador.ok[r.k] = 1; }, sacar: function (r) { saca(r.id); }, edad: function (r, b) { P(r.id).edad = b.getAttribute('data-v'); }, sintel: function (r) { P(r.id).tel = ''; },
    acomp: function (r) { var p = P(r.id); p.nombre = 'Acompañante'; p.apellido = ''; }, sumar: function (r) { P(r.id).grupo = r.grupo; },
    guardar: function (r, b) { var i = b.parentNode.querySelector('input'), v = i.value.trim(); if (!v) { i.focus(); toast('Escribilo en el recuadro'); return true; } P(r.id)[i.getAttribute('data-c')] = v.slice(0, 60); },
    edita: function (r, b) { edit = b.getAttribute('data-id'); }, eNo: function () { edit = ''; }, eSaca: function () { saca(edit); edit = ''; },
    eOk: function () { var p = P(edit); function v(i, n) { return document.getElementById(i).value.trim().slice(0, n); } p.nombre = v('eN', 60); p.apellido = v('eA', 60); p.grupo = v('eG', 100); p.edad = v('eE', 20); p.tel = v('eT', 40); p.partido = false; edit = ''; },
    verDev: function () { verDev = true; }, noDev: function () { verDev = false; }, devolver: function (r, b) { var t = document.getElementById('dev').value.trim(); if (!t) { toast('Contale qué tiene que corregir'); return true; } return va(b, op.devolver(t), function () { verDev = false; }); },
    cargar: function (r, b) { return va(b, op.aplicar(CL.paraAplicar(S.todas, S.enviada.personas, CL.comparar(S.todas, S.enviada.personas))), function () { toast('Lista cargada'); }); }
  };
  el.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; var k = b.getAttribute('data-k'), r = null, a = b.getAttribute('data-a');
    if (k) { r = CL.revisar(S.borrador.personas, S.borrador.ok).filter(function (x) { return x.k === k; })[0]; if (!r) return pintar(); }
    if (ACC[a](r, b) !== true) pintar();
    if (a === 'edita') document.getElementById('eN').focus(); if (a === 'verDev') document.getElementById('dev').focus();
  });
  el.addEventListener('keydown', function (ev) { if (ev.key !== 'Enter' || ev.target.tagName !== 'INPUT') return; var b = ev.target.closest('.edita') ? el.querySelector('[data-a=eOk]') : ev.target.parentNode.querySelector('[data-a=guardar]'); if (b) b.click(); });
  // soltar el archivo en cualquier parte de la página (si cae afuera del recuadro, el navegador lo abriría y se perdería todo)
  function z(on) { var x = el.querySelector('[data-zona]'); if (x) x.classList.toggle('encima', on); }
  Carga.viva = { el: el, z: z, soltar: function (f) { if (S.vista !== 'fonzi' && f) recibir(f); } };
  pintar();
  return { pintar: pintar, recibir: recibir };
}
(function () {
  function viva(e) { var v = Carga.viva; if (!v || !document.contains(v.el)) return null; e.preventDefault(); return v; }
  document.addEventListener('dragover', function (e) { var v = viva(e); if (v) v.z(true); });
  document.addEventListener('dragleave', function (e) { var v = Carga.viva; if (v && !e.relatedTarget) v.z(false); });
  document.addEventListener('drop', function (e) { var v = viva(e); if (v) { v.z(false); v.soltar(e.dataTransfer.files[0]); } });
})();
