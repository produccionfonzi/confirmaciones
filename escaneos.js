/* Puerta con escaneos de nombre propio (v0.65): vaso, merch, lo que defina el evento. Solo actúa si el evento los tiene cargados
   (evento.escaneos); si no, la Puerta funciona como siempre. El 1 es el ingreso, el 2 el souvenir (respeta a quién le corresponde) y el 3 es aparte. */
function conPasos() { return !!(A.ev && Array.isArray(A.ev.evento.escaneos)); }
function pasosE() { return A.ev.evento.escaneos.map(function (x, k) { return { k: k, n: x.n, t: x.t || x.n + ' listo' }; }).filter(function (x) { return x.k !== 1 || A.ev.evento.souvenir_modo !== 'no'; }); }
function clavePaso() { return 'acr_paso_' + A.ev.evento.id; }
function pasoAct() { var ps = pasosE(); if (A.paso == null || A.pasoEv !== A.ev.evento.id) { A.pasoEv = A.ev.evento.id; A.paso = 0; try { A.paso = +localStorage.getItem(clavePaso()) || 0; } catch (x) {} } return ps.filter(function (x) { return x.k === A.paso; })[0] || ps[0]; }
function esFam(k) { return k === 1 && A.ev.evento.souvenir_modo === 'familia'; }
/* Quién lo tiene marcado (con "uno por familia" puede ser otro de la invitación) y a qué hora */
function dioP(p, k) { return k === 1 ? dioSouv(p) : (k === 0 ? p.ingreso : p.p3_h) ? p : null; }
function horaP(p, k) { return hora(k === 0 ? p.ingreso : k === 1 ? p.souv_h : p.p3_h); }
function tocaP(p, k) { return k === 1 ? !!p.souv : true; }
function dudaP(p) { return !p.ingreso && (p.fuera || p.asiste === false) ? 'había dicho que no' : !p.ingreso && p.asiste !== true && !A.sinRsvp ? 'no había confirmado' : ''; }
function hacerP(ids, k, valor) {
  if (k === 0) return marcar(ids, valor, true);
  ids.forEach(function (id) { var p = A.ps[id]; if (!p) return; var h = valor ? new Date().toISOString() : null;
    if (k === 1) { p.souv_h = h; if (valor) p.souv = true; } else p.p3_h = h;
    encolar(k === 1 ? 'acr_souvenir' : 'acr_paso3', { p_evento: A.ev.evento.id, p_id: id, p_entregado: !!valor }, [id]); });
  refrescar();
}
function chipsPasos(p) {
  return pasosE().map(function (x) { var d = dioP(p, x.k); return '<span class="chip ' + (d ? 'ok' : tocaP(p, x.k) ? 'av' : '') + '">' + esc(x.n) + ': ' + (d ? (d !== p ? 'lo retiró ' + esc(d.n) + ' ' : '') + horaP(d, x.k) : tocaP(p, x.k) ? 'falta' : 'no le corresponde') + '</span>'; }).join('');
}
function barraPasos() {
  var a = pasoAct(), ps = pasosE();
  return '<div class="pasosE"><span>Estás marcando</span>' + (ps.length > 1 ? '<div class="seg" role="group" aria-label="Qué estás marcando">' + ps.map(function (x) { return '<button data-paso="' + x.k + '" class="' + (x.k === a.k ? 'on' : '') + '" aria-pressed="' + (x.k === a.k) + '">' + esc(x.n) + '</button>'; }).join('') + '</div>' : '<b>' + esc(a.n) + '</b>') + '</div>';
}
function enganchesPasos() {
  document.querySelectorAll('[data-paso]').forEach(function (b) { b.onclick = function () { A.paso = +b.getAttribute('data-paso'); try { localStorage.setItem(clavePaso(), A.paso); } catch (x) {} A.q = ''; A.filtro = 'faltan'; pintar(); }; });
}
function vaP(p) { return p.ingreso || (!p.fuera && p.asiste !== false); }
function contadorPasos() {
  var a = pasoAct(), hay = 0, tot = 0, vis = {};
  Object.keys(A.ps).forEach(function (id) { var p = A.ps[id], d = dioP(p, a.k); if (!d && !(vaP(p) && tocaP(p, a.k))) return; if (esFam(a.k)) { if (vis[p.g]) return; vis[p.g] = 1; } tot++; if (d) hay++; });
  return '<div><b>' + hay + '</b><span>de ' + tot + (esFam(a.k) ? ' familias' : '') + ' con ' + esc(a.n) + '</span></div>';
}
function filtrosPasos() { var a = pasoAct(); return [['faltan', 'Falta ' + esc(a.n)], ['in', 'Con ' + esc(a.n)], ['todos', 'Todos'], ['restr', 'Con restricción']].concat(A.sinRsvp ? [] : [['no', 'No confirmados']], [['puerta', 'Agregados en puerta']]); }
function filtraPaso(p, f) { var a = pasoAct(); return f === 'faltan' ? vaP(p) && tocaP(p, a.k) && !dioP(p, a.k) : !!dioP(p, a.k); }
function accPaso(p) { var a = pasoAct(), d = dioP(p, a.k); return d ? '<span class="hora">' + horaP(d, a.k) + '</span>' : '<button class="btn ok peq" data-mp="' + p.id + '">' + esc(a.n) + '</button>'; }
function enganchesLista() { document.querySelectorAll('[data-mp]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); A.desdeCam = false; leido(A.ps[b.getAttribute('data-mp')], false); }; }); }
/* Un QR de una persona, o su botón en la lista: si corresponde se marca solo; si hay algo raro, avisa y decide el staff */
function leido(p, qr) {
  var a = pasoAct(), d = dioP(p, a.k), du = a.k === 0 ? dudaP(p) : '';
  if (d) return resultado([p.id], 'ya', (d !== p ? 'Uno por familia: ya lo retiró ' + d.n : (qr ? 'Ojo, este QR ya se leyó. ' : 'Ya estaba marcado. ') + a.t) + ' a las ' + horaP(d, a.k));
  if (!tocaP(p, a.k)) return resultado([p.id], 'no', 'No le corresponde: ' + a.n);
  if (du) return resultado([p.id], 'no', p.n + ' ' + du);
  hacerP([p.id], a.k, true); resultado([p.id], 'ok', a.t);
}
/* La mesa siempre a la vista, y queda en pantalla hasta pasar al siguiente */
function resultado(ids, est, txt) {
  var a = pasoAct(), ps = ids.map(function (id) { return A.ps[id]; }).filter(Boolean), v = mesasDe(ps), sin = ps.filter(function (p) { return !p.mesa; }), cam = A.desdeCam, uno = ps.length === 1 ? ps[0] : null, d = uno && dioP(uno, a.k), otros = Object.keys(A.ps).filter(function (id) { return A.ps[id].g === ps[0].g; }).length > 1;
  A.fichaG = null;
  abrir('<div class="vm' + (est === 'ok' ? '' : ' ojo') + '" role="status"><b class="vmN">' + esc(uno ? uno.n + ' ' + uno.a : ps.map(function (p) { return p.n; }).join(', ')) + '</b>' +
    (!v.length ? '<span class="vmS">Sin mesa asignada</span><span>Avisale a coordinación.</span>' : v.length === 1 && !sin.length ? '<span>Mesa</span><strong' + (String(v[0]).length > 3 ? ' class="lar"' : '') + '>' + esc(v[0]) + '</strong>'
      : '<div class="vmL">' + v.map(function (m) { return '<div><strong>Mesa ' + esc(m) + '</strong><span>' + esc(ps.filter(function (p) { return p.mesa === m; }).map(function (p) { return p.n; }).join(', ')) + '</span></div>'; }).join('') + (sin.length ? '<div><strong>Sin mesa</strong><span>' + esc(sin.map(function (p) { return p.n; }).join(', ')) + '</span></div>' : '') + '</div>') +
    '<span class="vmT">' + esc(txt) + '</span>' + (uno ? '<small>' + pasosE().filter(function (x) { return x.k !== a.k; }).map(function (x) { var o = dioP(uno, x.k); return esc(x.n) + ': ' + (o ? horaP(o, x.k) : tocaP(uno, x.k) ? 'falta' : 'no le corresponde'); }).join(' · ') + '</small>' : '') + '</div>' +
    (est === 'no' ? '<button class="btn ok" id="vmIg" style="min-height:52px">Marcar ' + esc(a.n) + ' igual</button>' : '') +
    '<button class="btn" id="vmSig" style="font-size:18px;min-height:56px">' + (cam ? 'Leer el siguiente QR' : 'Listo') + '</button><div class="vmB">' + (otros ? '<button class="btn sec" id="vmGr">Ver su grupo</button>' : '') + (est !== 'no' && (!uno || d === uno) ? '<button class="btn sec" id="vmDes">Deshacer</button>' : '') + '</div>');
  $('vmSig').onclick = function () { cerrar(); if (cam) abrirCamara(); };
  if ($('vmGr')) $('vmGr').onclick = function () { fichaP(ps[0].g); };
  if ($('vmIg')) $('vmIg').onclick = function () { hacerP(ids, a.k, true); resultado(ids, 'ok', a.t); };
  if ($('vmDes')) $('vmDes').onclick = function () { if (est === 'ya' && !confirm('¿Deshacer ' + a.n + ' de ' + uno.n + '?')) return; hacerP(ids, a.k, false); cerrar(); toast('Se deshizo: ' + a.n); if (cam) abrirCamara(); };
}
/* Toda la invitación (QR por grupo, o tocando a alguien en la lista) */
function fichaP(gid, sel, repintar) {
  var a = pasoAct(), fam = esFam(a.k), ms = Object.keys(A.ps).map(function (id) { return A.ps[id]; }).filter(function (p) { return p.g === gid; }).sort(function (x, y) { return (x.a + x.n).localeCompare(y.a + y.n, 'es'); });
  if (!ms.length) return;
  var libres = ms.filter(function (p) { return !dioP(p, a.k); });
  if (!sel) { var c = libres.filter(function (p) { return vaP(p) && tocaP(p, a.k); }), si = c.filter(function (p) { return p.asiste === true || p.ingreso; }); sel = (si.length ? si : c).map(function (p) { return p.id; }); if (fam) sel = sel.slice(0, 1); }
  if (repintar) sel = sel.filter(function (id) { return A.ps[id] && !dioP(A.ps[id], a.k); });
  A.fichaG = gid; A.fichaSel = sel;
  var ojo = ms.filter(function (p) { return sel.indexOf(p.id) >= 0 && (!tocaP(p, a.k) || (a.k === 0 && dudaP(p))); }), m = mesasDe(ms);
  abrir('<div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><h2>' + esc(ms[0].gn) + '</h2><button class="btn sec peq" id="fX">Cerrar</button></div>' +
    '<div class="vmF">' + (m.length ? (m.length > 1 ? 'Mesas ' : 'Mesa ') + esc(m.join(', ')) : 'Sin mesa asignada') + '</div>' +
    (!libres.length ? '<div class="banda av"><b>Ojo, ya está marcado.</b> ' + (fam ? 'Uno por familia: lo retiró ' + esc(dioP(ms[0], 1).n) + ' a las ' + horaP(dioP(ms[0], 1), 1) : esc(a.t) + (ms.length > 1 ? ' para todos' : ' a las ' + horaP(ms[0], a.k))) + '.</div>' : '') +
    (ojo.length ? '<div class="banda av">' + ojo.map(function (p) { return esc(p.n) + ' ' + (!tocaP(p, a.k) ? 'no tiene asignado ' + esc(a.n) : dudaP(p)); }).join(', ') + '. Podés marcarlo igual.</div>' : '') +
    (ms[0].nota ? '<div class="banda" style="background:#F6F4F0">“' + esc(ms[0].nota) + '”</div>' : '') +
    ms.map(function (p) { var d = dioP(p, a.k); return '<div class="fp"><input type="checkbox" data-s="' + p.id + '"' + (d ? ' disabled checked' : sel.indexOf(p.id) >= 0 ? ' checked' : '') + ' aria-label="Marcar a ' + esc(p.n) + '"><div class="c"><b>' + esc(p.n + ' ' + p.a) + '</b><div class="ch" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:5px">' + chips(p) + '</div>' +
      '<div class="ayuda" style="margin-top:4px">' + (d === p ? '<a href="#" data-ud="' + p.id + '">Deshacer ' + esc(a.n) + '</a> · ' : '') + '<a href="#" data-pc="' + p.id + '">Pedir un cambio</a></div></div></div>'; }).join('') +
    (libres.length ? '<button class="btn ok" id="fOk"' + (sel.length ? '' : ' disabled') + ' style="font-size:18px;min-height:56px">' + (sel.length ? 'Marcar ' + esc(a.n) + ' a ' + (sel.length === 1 ? esc(A.ps[sel[0]].n) : sel.length + ' personas') : 'Elegí a quién') + '</button>' : '') +
    (A.desdeCam ? '<button class="btn sec" id="fSig">Leer el siguiente QR</button>' : '') + '<button class="btn sec peq" id="fAdd" style="align-self:flex-start">+ Sumar a alguien a este grupo</button>');
  $('fX').onclick = function () { A.fichaG = null; A.desdeCam = false; cerrar(); };
  if ($('fSig')) $('fSig').onclick = function () { A.fichaG = null; cerrar(); abrirCamara(); };
  document.querySelectorAll('[data-s]').forEach(function (c) { c.onchange = function () { var id = c.getAttribute('data-s'), s = sel.filter(function (x) { return x !== id; }); fichaP(gid, c.checked ? (fam ? [id] : s.concat(id)) : s, true); }; });
  if ($('fOk')) $('fOk').onclick = function () { var ids = sel.slice(); A.fichaG = null; hacerP(ids, a.k, true); resultado(ids, 'ok', a.t); if (A.q) { A.q = ''; if ($('q')) $('q').value = ''; lista(); } };
  document.querySelectorAll('[data-ud]').forEach(function (b) { b.onclick = function (e) { e.preventDefault(); var p = A.ps[b.getAttribute('data-ud')]; if (confirm('¿Deshacer ' + a.n + ' de ' + p.n + '?')) { hacerP([p.id], a.k, false); fichaP(gid); } }; });
  $('fAdd').onclick = function () { agregar(gid); };
  document.querySelectorAll('[data-pc]').forEach(function (x) { x.onclick = function (e) { e.preventDefault(); pedirCambio(x.getAttribute('data-pc')); }; });
}
