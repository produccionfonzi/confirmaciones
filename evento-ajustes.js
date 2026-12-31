/* v0.65 · Piezas de Personalizar (marca propia y escaneos) y la pestaña "Cargar lista". Usa lo que ya está en panel.html. */
// ───────── marca propia: ventana grande con la invitación al lado ─────────
function modalMarca() {
  var id = S.ev.evento.id;
  rpc('panel_marca', { p_evento: id }).then(function (m) {
    if (!S.ev || S.ev.evento.id !== id) return;
    var act = m || {}, sucio = false, paso = 'form', cuadro, e = S.ev.evento;
    abrir('<div class="fila entre"><h2>Marca propia del evento</h2><div class="fila"><div class="seg soloCel" role="group" aria-label="Qué mirar"><button type="button" data-mv="ed" class="on">Editar</button><button type="button" data-mv="ver">Ver</button></div><button class="btn sec peq" id="mX">Cerrar</button></div></div>' +
      '<div class="marcaW" data-v="ed"><div class="mEd" id="mkEd"></div><div class="marcaV"><div class="seg" role="group" aria-label="Qué pantalla"><button type="button" data-mp="form" class="on">Al confirmar</button><button type="button" data-mp="listo">Ya confirmó</button></div><div class="marcaT"><iframe id="mkF" src="i.html#muestra" title="Así se ve la invitación"></iframe></div><span class="ayuda">Los nombres son de ejemplo.</span></div></div>' +
      '<div class="fila entre marcaP"><span class="ayuda" id="mkS" role="status"></span><button class="btn" id="mkOk">Guardar marca</button></div>');
    $('modal').style.maxWidth = '1120px'; $('modal').dataset.fijo = '1';
    function dibujar() {
      var w = cuadro.contentWindow, si = paso === 'listo'; if (!w || !w.muestra) return;
      function p(n, a, i) { return { id: String(i), nombre: n, apellido: a, asiste: si ? true : null, restricciones: si ? ['Ninguna'] : [], restriccion_otra: '', codigo: si && qrPersona() ? 'EJEMPLO12' + i : '' }; }
      w.muestra({ evento: Object.assign({}, e, { cerrado: false }), grupo: { nombre: 'Juana y Tomás', saludo: 'Juana y Tomás', cupo: 2, respondido: si ? 'si' : null, nota: '', email: '', codigo: si && !qrPersona() && e.usar_qr ? 'FZ-EJEMPLO123' : '' }, invitados: [p('Juana', 'Ríos', 1), p('Tomás', 'Ríos', 2)], restricciones: S.ev.restricciones || [] }, act);
      w.scrollTo(0, 0);
    }
    cuadro = $('mkF'); cuadro.onload = dibujar;
    MarcaEditor($('mkEd'), act, function (v) { act = v; sucio = true; $('mkS').textContent = 'Hay cambios sin guardar'; var w = cuadro.contentWindow; if (w && w.ponerMarca && w.D) { w.MARCA = v; w.ponerMarca(v); } });
    $('modal').querySelectorAll('[data-mp],[data-mv]').forEach(function (b) { b.onclick = function () { b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); var v = b.getAttribute('data-mv'); if (v) { $('modal').querySelector('.marcaW').setAttribute('data-v', v); return; } paso = b.getAttribute('data-mp'); dibujar(); }; });
    $('mX').onclick = function () { if (!sucio || confirm('Hay cambios sin guardar en la marca. ¿Cerrar igual?')) cerrar(); };
    $('mkOk').onclick = function () { var b = this; ocupado(b, 'Guardando…'); rpc('panel_guardar_marca', { p_evento: id, p: act }).then(function (r) { cerrar(); toast(r.on ? 'Marca guardada: la invitación ya se ve así' : 'Guardada, pero apagada: la invitación se ve como siempre', false, 4000); }).catch(function (x) { libre(b); falla(x); }); };
  }).catch(falla);
}
// ───────── escaneos con nombre propio (Puerta). null = ingreso y souvenir, como siempre ─────────
var ESC_M = { este: [['Vaso', 'Vaso entregado'], ['Merch', 'Merch entregado']], base: [['Ingreso', 'Ingreso registrado'], ['Souvenir', 'Souvenir entregado']] };
function cardEscaneos(e) {
  var x = e.escaneos, on = Array.isArray(x);
  function cajas(k) { var v = on && x[k] || (k < 2 ? { n: ESC_M.base[k][0], t: ESC_M.base[k][1] } : { n: '', t: '' }); return '<fieldset class="escP' + (k === 2 && !(on && x[2]) ? ' oculto' : '') + '" data-ep="' + k + '"><legend>Escaneo ' + (k + 1) + '</legend><label class="f">Nombre<input data-en maxlength="18" value="' + esc(v.n) + '"></label><label class="f">Lo que dice al escanear<input data-et maxlength="32" value="' + esc(v.t) + '"></label>' + (k === 1 ? '<small class="ayuda" style="grid-column:1/-1">A quién le corresponde se elige arriba, en Souvenirs.</small>' : '') + '</fieldset>'; }
  return '<div class="card"><h2>Escaneos en la puerta</h2><label class="f" style="max-width:360px">Qué se marca al leer el QR<select id="esOn"><option value="">Ingreso y souvenir, como siempre</option><option value="1"' + (on ? ' selected' : '') + '>Con nombres propios</option></select><small>Con nombres propios, el staff elige qué está marcando y la mesa se ve en cada escaneo.</small></label>' +
    '<div id="esD" class="' + (on ? '' : 'oculto') + '" style="display:flex;flex-direction:column;gap:12px"><div class="fila"><span class="ayuda">Empezar con:</span><button type="button" class="btn sec peq" data-es="este">Vaso y merch</button><button type="button" class="btn sec peq" data-es="base">Ingreso y souvenir</button></div>' + [0, 1, 2].map(cajas).join('') + '<button type="button" class="btn sec peq" id="es3" style="align-self:flex-start"></button></div></div>';
}
function enganchesEscaneos() {
  var c3 = document.querySelector('[data-ep="2"]');
  function b3() { $('es3').textContent = c3.classList.contains('oculto') ? 'Agregar un tercer escaneo' : 'Quitar el tercer escaneo'; }
  $('esOn').onchange = function () { $('esD').classList.toggle('oculto', !this.value); };
  $('es3').onclick = function () { if (!c3.classList.contains('oculto') && S.ev.grupos.some(function (g) { return g.invitados.some(function (i) { return i.paso3_hora; }); })) return toast('No se puede quitar: ya hay gente marcada en ese escaneo.', true); c3.classList.toggle('oculto'); b3(); };
  document.querySelectorAll('[data-es]').forEach(function (b) { b.onclick = function () { ESC_M[b.getAttribute('data-es')].forEach(function (v, k) { var f = document.querySelector('[data-ep="' + k + '"]'); f.querySelector('[data-en]').value = v[0]; f.querySelector('[data-et]').value = v[1]; }); }; });
  b3();
}
function valorEscaneos() {
  if (!$('esOn').value) return null;
  return Array.prototype.filter.call(document.querySelectorAll('[data-ep]'), function (f) { return !f.classList.contains('oculto'); }).map(function (f) { return { n: f.querySelector('[data-en]').value.trim(), t: f.querySelector('[data-et]').value.trim() }; });
}
// ───────── pestaña "Cargar lista": el cliente sube su Excel y Fonzi la revisa ─────────
var CARGA = null;
function hayCarga() { return !!(S.ev.evento.carga_cliente && !esLista()); }
function cargaPend() { return !!(S.ev.admin && S.ev.carga && S.ev.carga.estado === 'enviada'); }
function tabCarga() {
  var e = S.ev.evento, id = e.id, fz = S.ev.admin && !PUB;
  function R(fn, a) { return PUB ? rpc('cli_' + fn, Object.assign({ p_token: PUB }, a)) : rpc('panel_' + fn, Object.assign({ p_evento: id }, a)); }
  if (!CARGA || CARGA.ev !== id) CARGA = { ev: id, S: { vista: fz ? 'fonzi' : 'cliente', borrador: null } };
  var X = CARGA.S;
  function tomar(d) { d = d || {}; X.enviada = d.lista || null; X.enviadaEn = d.enviada; X.comentario = d.estado === 'devuelta' ? d.comentario : ''; S.ev.carga = d.estado ? { estado: d.estado, enviada: d.enviada } : null; }
  function actuales() { X.todas = CL.deGrupos(S.ev.grupos, catDe); X.cargadas = X.todas.filter(function (p) { return !p.fuera; }); }
  $('tab').innerHTML = '<div class="card vacio"><span class="spin"></span></div>';
  R('carga').then(function (d) {
    if (!S.ev || S.ev.evento.id !== id || S.tab !== 'car') return;
    tomar(d); actuales(); $('tab').innerHTML = '<div class="carga" id="cgV"></div>';
    Carga($('cgV'), { evento: e.titulo || e.nombre, marca: sinMarcaCli() ? '' : 'Fonzi', S: X, toast: toast,
      guardar: function (b, n) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n.replace(/[\\\/:*?"<>|]/g, ''); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); },
      enviar: function (l) { return R('carga_enviar', { p: { personas: l.personas, ok: l.ok, archivo: l.archivo } }).then(tomar); },
      devolver: function (t) { return R('carga_devolver', { p_enviada: X.enviadaEn, p_txt: t }).then(tomar); },
      aplicar: function (p) { return R('carga_aplicar', { p_enviada: X.enviadaEn, p: p }).then(function (r) { S.ev = r; tomar(r.carga); X.enviada = null; pintarEvento(); }); } });
  }).catch(function (x) { if ($('tab') && S.tab === 'car') $('tab').innerHTML = '<div class="card vacio">No se pudo abrir la lista. ' + esc(x.message) + '</div>'; });
}
