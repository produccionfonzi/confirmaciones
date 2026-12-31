/* Salón · ubicar invitados arrastrando (v0.65). Usa lo que ya existe en panel.html: S.ev, SS.plano, lienzo(), cli_mesas / panel_mesas.
   Los grupos editables ("circulo") aparecen solos cuando la base los tiene; sin eso, el grupo es el de la invitación. */
var SZ = (function () {
  var Z = { ver: 'plano', junto: false, pista: true, q: '', fil: 'sin', varios: null, foco: null, mesa: null, ev: null, hist: [] };
  var $ = function (id) { return document.getElementById(id); }, D = null, saltar = false, tT, pend = 0, cola = Promise.resolve();
  function norm(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function pl(n, u, v) { return n + ' ' + (n === 1 ? u : v || u + 's'); }
  // ── datos ──
  function cfg() { return SS.plano || salonCfg(); }
  function M(id) { return mesaDe(cfg(), id); }
  function ordM() { return cfg().mesas.slice().sort(function (a, b) { return String(a.nombre).localeCompare(String(b.nombre), 'es', { numeric: true }); }); }
  function et(m) { return /^\d+$/.test(m.nombre) ? 'Mesa ' + m.nombre : m.nombre; }
  function en2(m) { return /^\d+$/.test(m.nombre) ? 'la mesa ' + m.nombre : m.nombre; }
  function todos() { var r = []; S.ev.grupos.forEach(function (g) { if (!g.fuera) g.invitados.forEach(function (i) { if (!i.fuera && i.asiste !== false) { i.g = g; r.push(i); } }); }); return r; }
  function cenan() { return todos().filter(function (i) { return !i.momento; }); }
  function P(id) { return todos().filter(function (i) { return i.id === id; })[0]; }
  function mesaI(i) { return M(i.mesa) ? i.mesa : ''; }
  function en(id) { return cenan().filter(function (i) { return mesaI(i) === id; }); }
  function N(i) { return nc(i) || '(sin nombre)'; }
  function restr(i) { return (i.restricciones || []).filter(function (x) { return x !== 'Ninguna'; }).join(', ') + (i.restriccion_otra ? ': ' + i.restriccion_otra : ''); }
  function hayCirc() { return S.ev.grupos.some(function (g) { return g.invitados.some(function (i) { return 'circulo' in i; }); }); }
  function activosG(g) { return g.invitados.filter(function (i) { return !i.fuera && i.asiste !== false; }); }
  function gru(i) { return i.circulo != null ? i.circulo : activosG(i.g).length > 1 ? i.g.nombre : ''; }
  function circ(i) { if (hayCirc()) { var c = gru(i); return c ? todos().filter(function (x) { return gru(x) === c; }) : [i]; } return activosG(i.g).map(function (x) { x.g = i.g; return x; }); }
  function grupos() { var o = {}; todos().forEach(function (i) { var c = gru(i); if (c) o[c] = 1; }); return Object.keys(o).sort(function (a, b) { return a.localeCompare(b, 'es'); }); }
  function porG(a, b) { return (gru(a) || '\uffff').localeCompare(gru(b) || '\uffff', 'es') || porApellido(a, b); }

  // ── avisos y guardado ──
  function aviso(t, mal, des) {
    var b = $('szTo'); if (!b) { b = document.createElement('div'); b.id = 'szTo'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    b.style.background = mal ? 'var(--mal)' : ''; b.style.setProperty('--szb', ($('szB') ? $('szB').offsetHeight : 0) + 'px'); b.innerHTML = '<span>' + esc(t) + '</span>' + (des ? '<button type="button">Deshacer</button>' : '<span></span>'); b.hidden = false;
    if (des) b.querySelector('button').onclick = function () { b.hidden = true; des(); };
    clearTimeout(tT); tT = setTimeout(function () { b.hidden = true; }, des ? 6000 : 4000);
  }
  /* campo: 'mesa' o 'circulo' · cs: [{id, v}]. Se ve al instante; si el servidor no lo acepta, vuelve atrás y dice por qué. */
  function aplicar(campo, cs, msg, esDes) {
    var ev = S.ev, antes = cs.map(function (c) { return { id: c.id, v: campo === 'mesa' ? P(c.id).mesa || '' : P(c.id).circulo }; });
    function poner(xs) { xs.forEach(function (c) { var i = P(c.id); if (i) i[campo] = c.v; }); }
    poner(cs); cerrarTodo(); pintar(); pend++;
    if (!esDes) Z.hist = Z.hist.concat({ campo: campo, cs: antes, msg: msg }).slice(-30); botDes(); aviso(msg, false, esDes ? null : deshacer);
    cola = cola.then(function () {
      var p = cs.map(function (c) { var o = { id: c.id }; o[campo] = c.v; return o; }), fn = campo === 'mesa' ? 'mesas' : 'circulos';
      return PUB ? rpc('cli_' + fn, { p_token: PUB, p: p }) : rpc('panel_' + fn, { p_evento: ev.evento.id, p: p });
    }).then(function (r) { pend--; if (S.ev === ev && !pend) { S.ev = r; if (!SS.sucio) SS.plano = JSON.parse(JSON.stringify(salonCfg())); if (!D) pintar(); } })
      .catch(function (e) {   // se vuelve a pedir la lista: así queda lo que de verdad está guardado
        pend--; Z.hist = []; aviso(e.message || String(e), true);
        return (PUB ? rpc('cli_evento', { p_token: PUB }) : rpc('panel_evento', { p_evento: ev.evento.id })).then(function (r) { if (S.ev === ev) { S.ev = r; if (!D) pintar(); } }, function () { if (S.ev === ev) { poner(antes); if (!D) pintar(); } });
      });
  }
  /* Deshacer: el cartel dura unos segundos, pero el botón de arriba queda y va para atrás de a un cambio */
  function deshacer() { var h = Z.hist.pop(); if (!h) return; var cs = h.cs.filter(function (c) { return P(c.id); }); if (cs.length) aplicar(h.campo, cs, 'Deshecho: ' + h.msg, true); else pintar(); }
  function botDes() { var b = $('szDes'); if (b) { b.disabled = !Z.hist.length; b.title = Z.hist.length ? Z.hist[Z.hist.length - 1].msg : ''; } }
  function sentar(ids, mesa) {
    var xs = ids.map(P).filter(function (i) { return i && !i.momento && mesaI(i) !== mesa; }); if (!xs.length) return;
    var uno = xs.length === 1, quien = uno ? N(xs[0]) : pl(xs.length, 'persona'), cs = xs.map(function (i) { return { id: i.id, v: mesa }; });
    if (!mesa) return aplicar('mesa', cs, quien + (uno ? ' quedó sin mesa' : ' quedaron sin mesa'));
    var m = M(mesa), lib = m.lugares - en(mesa).length;
    if (xs.length > lib) { if (uno) return permutar(xs[0], m); return aviso('No entran: son ' + xs.length + ' y en ' + en2(m) + (lib > 0 ? (lib > 1 ? ' quedan ' : ' queda ') + pl(lib, 'lugar', 'lugares') : ' no quedan lugares'), true); }
    aplicar('mesa', cs, quien + ' a ' + en2(m));
  }
  function permutar(i, m) {
    hoja('<h2>' + esc(et(m)) + ' está completa</h2><p class="ayuda" style="margin:0">¿Con quién cambia de lugar ' + esc(N(i)) + '? Esa persona pasa a ' + (mesaI(i) ? esc(en2(M(i.mesa))) : 'quedar sin mesa') + '.</p><div class="szL">' +
      en(m.id).sort(porApellido).map(function (x) { return fila(x, 'x'); }).join('') + '</div><button class="btn sec" data-cer>Cancelar</button>',
      function (d) { if (d.x) { var o = P(d.x); aplicar('mesa', [{ id: o.id, v: mesaI(i) }, { id: i.id, v: m.id }], N(i) + ' y ' + N(o) + ' cambiaron de lugar'); } });
  }

  // ── hojas y mini pop-up ──
  function hoja(h, fn) { cerrarPop(); abrir('<div class="szH">' + h + '</div>'); $('modal').firstChild.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-cer')) cerrar(); else fn(b.dataset, b); }; }
  function cerrarPop() { var p = $('szPop'); if (p) p.hidden = true; if (Z.foco) { Z.foco = null; marcar(); } }
  function cerrarTodo() { cerrarPop(); if ($('modal').querySelector('.szH')) cerrar(); }
  function fila(i, k, extra) { return '<button type="button" class="r" data-' + k + '="' + i.id + '">' + (extra || '') + '<span>' + esc(N(i)) + '<small>' + esc([gru(i) || 'Sin grupo', catDe(i) !== 'Adulto' && catDe(i), restr(i), i.asiste == null && 'Sin confirmar'].filter(Boolean).join(', ')) + '</small></span></button>'; }
  function marcar() {
    var f = Z.foco && P(Z.foco), js = f ? circ(f).map(function (i) { return i.id; }) : [];
    document.querySelectorAll('.szP').forEach(function (b) { b.classList.toggle('yo', b.dataset.szp === Z.foco); b.classList.toggle('jun', b.dataset.szp !== Z.foco && js.indexOf(b.dataset.szp) >= 0); });
    var ms = f ? circ(f).map(mesaI) : [];
    document.querySelectorAll('#sCan [data-mesa]').forEach(function (b) { var id = b.dataset.mesa; b.classList.toggle('marca', ms.indexOf(id) >= 0); b.classList.toggle('sel', Z.mesa === id); });
  }
  function ficha(id, el) {
    var i = P(id); if (!i) return; var pop = $('szPop'), otros = circ(i).filter(function (x) { return x !== i; }), ct = circ(i).filter(function (x) { return !x.momento; }), r = el.getBoundingClientRect();
    if (!pop) { pop = document.createElement('div'); pop.id = 'szPop'; pop.setAttribute('role', 'dialog'); document.body.appendChild(pop); }
    cerrarPop(); Z.foco = id; marcar();
    function dato(a, b) { return '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>'; }
    pop.innerHTML = '<div class="fila entre" style="flex-wrap:nowrap"><h3>' + esc(N(i)) + '</h3><button type="button" class="szX" data-cer>Cerrar</button></div><div class="fila" style="gap:6px"><span class="chip ' + (i.asiste ? 'ok">Confirmó' : 'av">Sin confirmar') + '</span>' + (catDe(i) !== 'Adulto' ? '<span class="chip">' + esc(catDe(i)) + '</span>' : '') + (i.momento ? '<span class="chip">' + esc(momTxt(i.momento)) + '</span>' : '') + '</div><dl>' +
      (i.momento ? '' : dato('Mesa', mesaI(i) ? esc(M(i.mesa).nombre) : 'Todavía sin mesa')) + (restr(i) ? dato('Comida', '<b>' + esc(restr(i)) + '</b>') : '') +
      dato('Grupo', otros.length || gru(i) ? '<b>' + esc(gru(i) || i.g.nombre) + '</b><br>' + otros.slice(0, 5).map(function (x) { return esc(String(x.nombre || '').split(' ')[0] || 'Sin nombre') + (!x.momento && mesaI(x) !== mesaI(i) ? ' <span class="ayuda">(' + (mesaI(x) ? esc(et(M(x.mesa)).toLowerCase()) : 'sin mesa') + ')</span>' : ''); }).join(', ') + (otros.length > 5 ? ' y ' + (otros.length - 5) + ' más' : '') : 'Sin grupo') + '</dl><div class="szBs">' +
      (i.momento ? '' : '<button type="button" class="btn" data-a="m">' + (mesaI(i) ? 'Cambiar de mesa' : 'Elegir mesa') + '</button>' + (ct.length > 1 ? '<button type="button" class="btn sec" data-a="t">Mover a los ' + ct.length + ' del grupo</button>' : '')) +
      (hayCirc() ? '<button type="button" class="btn sec" data-a="g">Cambiar de grupo</button>' : '') + (mesaI(i) ? '<button type="button" class="btn rojo" data-a="s">Sacar de la mesa</button>' : '') + '</div>';
    pop.hidden = false; var w = pop.offsetWidth, h = pop.offsetHeight, ab = r.bottom + 8 + h < innerHeight || r.top < h + 8;
    pop.style.left = Math.max(12, Math.min(document.documentElement.clientWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px';
    pop.style.top = scrollY + Math.max(8, Math.min(innerHeight - h - 8, ab ? r.bottom + 8 : r.top - h - 8)) + 'px';
    pop.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; var a = b.dataset.a; if (!a) return cerrarPop();
      if (a === 'm') elegirMesa([id]); if (a === 't') elegirMesa(ct.map(function (x) { return x.id; })); if (a === 's') sentar([id], ''); if (a === 'g') elegirGrupo([id]); };
  }
  function mini(xs, tag) { return ordM().map(function (m) { var n = en(m.id).length, ll = n >= m.lugares; return '<' + tag + ' data-mesa="' + esc(m.id) + '" class="' + (ll ? 'll' : '') + (xs.every(function (i) { return mesaI(i) === m.id; }) ? ' aca' : '') + '"><b>' + esc(m.nombre) + '</b><span>' + n + '/' + m.lugares + '</span></' + tag + '>'; }).join(''); }
  function miniVar() { var n = cfg().mesas.length; return n <= 12 ? '--cc:4;--ca:54px' : n <= 25 ? '--cc:5;--ca:46px' : '--cc:7;--ca:40px'; }
  function elegirMesa(ids) {
    var xs = ids.map(P).filter(function (i) { return i && !i.momento; }); if (!xs.length) return aviso('Esas personas vienen solo a una parte del evento: no llevan mesa', true);
    hoja('<h2>¿A qué mesa ' + (xs.length === 1 ? 'va ' + esc(N(xs[0])) : 'van estas ' + xs.length + ' personas') + '?</h2><div class="szMi" style="' + miniVar() + '">' + mini(xs, 'button') + '</div><button class="btn sec" data-cer>Cancelar</button>',
      function (d) { Z.varios = null; cerrar(); pintar(); sentar(xs.map(function (i) { return i.id; }), d.mesa); });
  }
  function verMesa(id) {
    var m = M(id), xs = en(id).sort(porApellido), sm = en('');
    hoja('<div class="fila entre"><h2>' + esc(et(m)) + '</h2><span class="szQ">' + xs.length + ' de ' + m.lugares + '</span></div>' + (xs.length ? '<p class="ayuda" style="margin:0">Tocá a alguien para cambiarlo de mesa.</p><div class="szL">' + xs.map(function (i) { return fila(i, 'v'); }).join('') + '</div>' : '<p class="ayuda" style="margin:0">Todavía no hay nadie en esta mesa.</p>') +
      '<div class="szBs">' + (xs.length < m.lugares && sm.length ? '<button class="btn" data-s>Sumar gente sin mesa</button>' : '') + '<button class="btn sec" data-cer>Cerrar</button></div>',
      function (d) { if (d.v) elegirMesa([d.v]); else sumar('Sumar a ' + en2(m), sm, m.lugares - xs.length, function (ids) { sentar(ids, id); }); });
  }
  function sumar(tit, xs, max, listo) {
    var el = [];
    hoja('<h2>' + esc(tit) + '</h2>' + (max < 999 ? '<p class="ayuda" style="margin:0">Lugares libres: ' + max + '</p>' : '') + '<div class="szL" style="max-height:55vh;overflow:auto">' + xs.slice().sort(porG).map(function (i) { return fila(i, 'i', '<i class="szC"></i>'); }).join('') + '</div><div class="szBs"><button class="btn sec" data-cer>Cancelar</button><button class="btn" data-ok disabled>Sumar</button></div>',
      function (d, b) { if (!d.i) return listo(el); var k = el.indexOf(d.i); if (k >= 0) el.splice(k, 1); else if (el.length < max) el.push(d.i); else return aviso('No quedan más lugares', true);
        b.classList.toggle('on', k < 0); b.setAttribute('aria-pressed', k < 0); var o = $('modal').querySelector('[data-ok]'); o.disabled = !el.length; o.textContent = 'Sumar' + (el.length ? ' (' + el.length + ')' : ''); });
  }
  // ── grupos editables ──
  function agrupar(ids, c) {
    var xs = ids.map(P).filter(function (i) { return i && gru(i) !== c; }); if (!xs.length) { cerrarTodo(); return pintar(); }
    aplicar('circulo', xs.map(function (i) { return { id: i.id, v: c }; }), (xs.length === 1 ? N(xs[0]) : pl(xs.length, 'persona')) + (c ? ' a ' + c : ' sin grupo'));
  }
  function elegirGrupo(ids) {
    hoja('<h2>¿A qué grupo?</h2><p class="ayuda" style="margin:0">Los grupos son para ordenarte al sentarlos. No cambian la invitación ni el QR de nadie.</p><div class="fila" style="flex-wrap:nowrap"><input id="szGn" style="flex:1;font-size:16px" placeholder="Nombre de un grupo nuevo" aria-label="Nombre de un grupo nuevo" maxlength="40"><button class="btn" data-n>Crear</button></div><div class="szL">' + grupos().concat(['']).map(function (c) { return '<button type="button" class="r" data-c="' + esc(c) + '"><span>' + esc(c || 'Sin grupo') + '</span></button>'; }).join('') + '</div><button class="btn sec" data-cer>Cancelar</button>',
      function (d) { var nu = 'n' in d, c = nu ? $('szGn').value.trim() : d.c; if (nu && !c) return $('szGn').focus(); Z.varios = null; agrupar(ids, c); });
  }
  function repetido(n) { if (grupos().some(function (c) { return norm(c) === norm(n); })) { aviso('Ya hay un grupo con ese nombre', true); return true; } }
  function grupoNuevo() {
    hoja('<h2>Grupo nuevo</h2><input id="szGn" style="font-size:16px" placeholder="Por ejemplo, Amigos del club" aria-label="Nombre del grupo" maxlength="40"><div class="szBs"><button class="btn sec" data-cer>Cancelar</button><button class="btn" data-ok>Elegir a la gente</button></div>',
      function () { var n = $('szGn').value.trim(); if (!n) return $('szGn').focus(); if (!repetido(n)) sumar('¿Quiénes van en ' + n + '?', todos(), 999, function (ids) { agrupar(ids, n); }); });
  }
  function editarGrupo(c) {
    var xs = todos().filter(function (i) { return gru(i) === c; }).sort(porApellido), ce = xs.filter(function (i) { return !i.momento; });
    hoja('<h2>Editar grupo</h2><div class="fila" style="flex-wrap:nowrap"><input id="szGn" style="flex:1;font-size:16px" value="' + esc(c) + '" aria-label="Nombre del grupo" maxlength="40"><button class="btn" data-ok>Guardar</button></div><div class="szL">' + xs.map(function (i) { return '<div class="r" style="cursor:default"><span>' + esc(N(i)) + '</span><button type="button" class="btn sec peq" data-q="' + i.id + '" style="min-height:44px">Quitar</button></div>'; }).join('') + '</div><div class="szBs"><button class="btn sec" data-s>Sumar gente</button>' + (ce.length ? '<button class="btn sec" data-m>Sentar juntos</button>' : '') + '<button class="btn rojo" data-x>Deshacer el grupo</button></div><button class="btn sec" data-cer>Cerrar</button>',
      function (d) {
        if (d.q) { agrupar([d.q], ''); if (xs.length > 1) editarGrupo(c); return; }
        if ('s' in d) return sumar('Sumar a ' + c, todos().filter(function (i) { return gru(i) !== c; }), 999, function (ids) { agrupar(ids, c); });
        if ('m' in d) return elegirMesa(ce.map(function (i) { return i.id; })); if ('x' in d) return agrupar(xs.map(function (i) { return i.id; }), '');
        var n = $('szGn').value.trim(); if (!n || n === c) return cerrar(); if (norm(n) !== norm(c) && repetido(n)) return;
        aplicar('circulo', xs.map(function (i) { return { id: i.id, v: n }; }), 'Ahora se llama ' + n); });
  }

  /* Solo Fonzi, desde "Editar grupo": pasar gente de una invitación a otra */
  function pasar(gid, trae) {
    var g = grupo(gid), otros = S.ev.grupos.filter(function (x) { return x.id !== gid && !x.fuera; }).sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); }), el = [];
    function guardar(ids, dest) { cerrar(); rpc('panel_pasar_personas', { p_evento: S.ev.evento.id, p_ids: ids, p_destino: dest }).then(function (r) { S.ev = r; pintarEvento(); toast(ids.length === 1 ? 'Listo, cambió de grupo' : 'Listo, cambiaron de grupo'); if (grupo(gid)) modalGrupo(grupo(gid)); }).catch(falla); }
    function destino() { var ult = activos(g).length === el.length;
      hoja('<h2>¿A qué grupo?</h2>' + (ult ? '<div class="aviso">No queda nadie en ' + esc(g.nombre) + ': esa invitación se borra y su link deja de andar.</div>' : '') + '<input id="szBg" type="search" style="font-size:16px" placeholder="Buscar grupo" aria-label="Buscar grupo"><div class="szL" style="max-height:50vh;overflow:auto"><button type="button" class="r" data-n><span>En una invitación nueva</span></button>' + otros.map(function (x) { return '<button type="button" class="r" data-d="' + x.id + '" data-t="' + esc(norm(x.nombre + ' ' + x.invitados.map(nc).join(' '))) + '"><span>' + esc(x.nombre) + '<small>' + esc(activos(x).map(nc).join(', ')) + '</small></span></button>'; }).join('') + '</div><button class="btn sec" data-cer>Cancelar</button>', function (d) { guardar(el, d.d || null); }); buscar(); }
    function buscar() { $('szBg').oninput = function () { var q = norm(this.value); $('modal').querySelectorAll('[data-t]').forEach(function (b) { b.style.display = b.dataset.t.indexOf(q) >= 0 ? '' : 'none'; }); }; }
    var xs = trae ? [].concat.apply([], otros.map(function (x) { return activos(x).map(function (i) { return { i: i, g: x }; }); })).sort(function (a, b) { return porApellido(a.i, b.i); }) : activos(g).map(function (i) { return { i: i, g: g }; });
    hoja('<h2>' + (trae ? '¿A quién traés a ' : '¿A quién sacás de ') + esc(g.nombre) + '?</h2><p class="ayuda" style="margin:0">Pasan a usar el link y el QR de la otra invitación. Lo que ya contestaron y su mesa no se pierden.</p>' + (trae ? '<input id="szBg" type="search" style="font-size:16px" placeholder="Buscar persona o grupo" aria-label="Buscar persona o grupo">' : '') + '<div class="szL" style="max-height:50vh;overflow:auto">' + xs.map(function (x) { return '<button type="button" class="r" data-i="' + x.i.id + '" data-t="' + esc(norm(nc(x.i) + ' ' + x.g.nombre)) + '"><i class="szC"></i><span>' + esc(N(x.i)) + (trae ? '<small>' + esc(x.g.nombre) + '</small>' : '') + '</span></button>'; }).join('') + '</div><div class="szBs"><button class="btn sec" data-cer>Cancelar</button><button class="btn" data-ok disabled>' + (trae ? 'Traer' : 'Seguir') + '</button></div>',
      function (d, b) { if (d.i) { var k = el.indexOf(d.i); if (k >= 0) el.splice(k, 1); else el.push(d.i); b.classList.toggle('on', k < 0); $('modal').querySelector('[data-ok]').disabled = !el.length; return; } if (trae) guardar(el, gid); else destino(); });
    if (trae) buscar();
  }
  // ── pantallas ──
  // debajo del nombre va escrito lo que hay que saber de esa persona (sin puntos de color que haya que descifrar)
  function fp(i) { var d = [catDe(i) !== 'Adulto' && catDe(i), restr(i), i.asiste == null && 'Sin confirmar'].filter(Boolean).join(', '); return '<button type="button" class="szP" data-szp="' + i.id + '"><span>' + esc(N(i)) + (d ? '<small>' + esc(d) + '</small>' : '') + '</span></button>'; }
  var FIL = { sin: ['Sin mesa', function (i) { return !i.momento && !mesaI(i); }], todos: ['Todos', function () { return true; }], con: ['Con mesa', function (i) { return !!mesaI(i); }], conf: ['Sin confirmar', function (i) { return i.asiste == null; }], esp: ['Come especial', restr], men: ['Menores', function (i) { return catDe(i) !== 'Adulto'; }] };
  function ayuda(t) { return (Z.pista ? '<div class="szT"><span>' + t + '</span><button type="button" data-z="pista">Entendido</button></div>' : '') + '<div class="seg"><button type="button" data-junto="0" class="' + (Z.junto ? '' : 'on') + '">Mover de a uno</button><button type="button" data-junto="1" class="' + (Z.junto ? 'on' : '') + '">Con su grupo</button></div>'; }
  var V = {
    plano: function () {
      var c = cfg(), oc = {}, m = Z.mesa && M(Z.mesa); cenan().forEach(function (i) { if (mesaI(i)) (oc[i.mesa] = oc[i.mesa] || []).push(i); });
      return ayuda('Tocá una mesa y abajo aparece su gente. Mantené apretado un nombre y arrastralo a otra mesa.') + '<div class="card szPl"><div style="min-width:0">' + zoomBar() + '<div class="salonWrap"><div class="salonZ">' + lienzo(c, oc, false) + '</div></div></div>' +
        (m ? '<div id="szGe"><div class="fila entre"><span><b style="font-size:19px">' + esc(et(m)) + '</b><br><span class="ayuda">' + en(m.id).length + ' de ' + m.lugares + ' lugares ocupados</span></span><span class="fila" style="gap:8px"><button type="button" class="btn sec peq" data-szver="' + esc(m.id) + '" style="min-height:44px">Ver lista</button></span></div><div class="szPs">' + (en(m.id).sort(porG).map(fp).join('') || '<span class="szV">Vacía. Arrastrá gente desde “Falta ubicar”.</span>') + '</div></div>'
          : '<span class="ayuda">La mesa se va llenando de color. Negra es completa y roja es que se pasó de lugares.</span>') + '</div>'; },
    mesas: function () { return ayuda('Mantené apretado un nombre y arrastralo a otra mesa. Tocalo para ver quién es.') + '<div class="szMs">' + ordM().map(function (m) { var xs = en(m.id).sort(porG);
      return '<section class="szM" data-mesa="' + esc(m.id) + '"><header><button type="button" data-szver="' + esc(m.id) + '">' + esc(et(m)) + '</button><span class="szQ' + (xs.length >= m.lugares ? ' si' : '') + '"' + (xs.length > m.lugares ? ' style="background:var(--mal)"' : '') + '>' + xs.length + '/' + m.lugares + '</span></header>' + (xs.map(fp).join('') || '<div class="szV">Arrastrá gente acá</div>') + '</section>'; }).join('') + '</div>'; },
    lista: function () { var xs = todos().filter(FIL[Z.fil][1]).sort(porApellido);
      return '<div class="szF">' + Object.keys(FIL).map(function (k) { return '<button type="button" data-szf="' + k + '" class="' + (Z.fil === k ? 'on' : '') + '">' + FIL[k][0] + ' ' + todos().filter(FIL[k][1]).length + '</button>'; }).join('') + '</div><div class="fila entre"><span class="ayuda">' + pl(xs.length, 'persona') + '</span><span class="fila" style="gap:6px">' + (hayCirc() && !Z.varios ? '<button type="button" class="szX" data-szv="grupos" style="text-decoration:underline">Ver grupos</button>' : '') + '<button type="button" class="btn sec" data-z="varios">' + (Z.varios ? 'Cancelar' : 'Elegir varios') + '</button></span></div>' +
        (xs.length ? '<div class="szL">' + xs.map(function (i) { return '<button type="button" class="r' + (Z.varios && Z.varios.indexOf(i.id) >= 0 ? ' on' : '') + '" data-szl="' + i.id + '">' + (Z.varios ? '<i class="szC"></i>' : '') + '<span><b style="font-weight:600">' + esc(apnom(i) || '(sin nombre)') + '</b><small>' + esc([gru(i) || 'Sin grupo', i.asiste == null && 'sin confirmar'].filter(Boolean).join(', ')) + '</small></span>' + donde(i) + '</button>'; }).join('') + '</div>' : '<div class="card vacio">' + (Z.fil === 'sin' ? 'Todos tienen mesa.' : 'Nadie con ese filtro.') + '</div>'); },
    grupos: function () { function card(c, xs) { var ms = []; xs.forEach(function (i) { var m = M(i.mesa); if (m && ms.indexOf(m.nombre) < 0) ms.push(m.nombre); }); var f = xs.filter(FIL.sin[1]).length;
        return '<section class="szG" data-szg="' + esc(c) + '"><div class="fila entre" style="flex-wrap:nowrap"><span><b style="font-size:16px">' + esc(c || 'Sin grupo') + '</b><br><span class="ayuda">' + pl(xs.length, 'persona') + (ms.length ? ', mesa' + (ms.length > 1 ? 's ' : ' ') + esc(juntaY(ms)) : '') + (f ? ', ' + f + ' sin mesa' : '') + '</span></span>' + (c ? '<button type="button" class="btn sec" data-szeg="' + esc(c) + '">Editar</button>' : '') + '</div><div class="szPs">' + xs.sort(porApellido).map(fp).join('') + '</div></section>'; }
      return '<div class="szT"><span>Arrastrá a alguien de un grupo a otro. No cambia la invitación ni el QR de nadie.</span></div><div class="szBs"><button type="button" class="btn sec" data-szv="lista">Volver a la lista</button><button type="button" class="btn sec" data-z="nuevo">Crear un grupo</button></div><div class="szGs">' + grupos().map(function (c) { return card(c, todos().filter(function (i) { return gru(i) === c; })); }).join('') + card('', todos().filter(function (i) { return !gru(i); })) + '</div>'; }
  };
  function donde(i) { return '<span class="szQ' + (mesaI(i) ? ' si' : '') + '">' + (i.momento ? esc(momTxt(i.momento)) : mesaI(i) ? esc(et(M(i.mesa))) : 'Sin mesa') + '</span>'; }
  function resBus() {
    var b = $('szRes'), q = norm(Z.q).split(/\s+/).filter(Boolean); if (!b) return; b.hidden = !q.length; if (!q.length) return;
    var xs = todos().filter(function (i) { var t = norm(N(i) + ' ' + gru(i) + ' ' + i.g.nombre + ' ' + (mesaI(i) ? et(M(i.mesa)) : 'sin mesa')); return q.every(function (w) { return t.indexOf(w) >= 0; }); }).sort(porApellido);
    b.innerHTML = xs.slice(0, 30).map(function (i) { return '<button type="button" data-szb="' + i.id + '"><span><b style="font-weight:600">' + esc(N(i)) + '</b><small>' + esc(gru(i) || 'Sin grupo') + '</small></span>' + donde(i) + '</button>'; }).join('') || '<div class="szV" style="padding:16px">No hay nadie con ese nombre.</div>';
  }
  function pintar() {
    var r = $('szRoot'); if (!r) { bandeja(); return; }
    if (Z.ver === 'grupos' && !hayCirc()) Z.ver = 'plano'; if (Z.mesa && !M(Z.mesa)) Z.mesa = null;
    var y = scrollY, t = document.querySelector('.szTi'), tx = t ? t.scrollLeft : 0, w = document.querySelector('.salonWrap'), wx = w ? [w.scrollLeft, w.scrollTop] : null, f = document.querySelector('.szF'), fx = f ? f.scrollLeft : 0, n = cenan().length, s = en('').length, foc = document.activeElement && document.activeElement.id === 'szQ';
    var lug = cfg().mesas.reduce(function (a, m) { return a + m.lugares; }, 0);
    if (!$('szQ')) { r.innerHTML = '<div class="szBus"><input id="szQ" type="search" autocomplete="off" placeholder="Buscar a alguien y ver en qué mesa está" aria-label="Buscar a alguien"><div class="szRes" id="szRes" hidden></div></div><div id="szIn" class="sz"></div>'; $('szQ').value = Z.q; }
    $('szIn').innerHTML = '<div><div class="fila entre" style="margin-bottom:8px"><span><b>' + (n - s) + ' de ' + n + ' sentados</b><br><span class="ayuda">' + pl(cfg().mesas.length, 'mesa') + ', ' + lug + ' lugares</span></span><button type="button" class="btn sec" id="szDes" data-z="des"' + (Z.hist.length ? '' : ' disabled') + '>Deshacer</button></div><div class="szBar"><i style="width:' + (n ? (n - s) / n * 100 : 0) + '%"></i></div></div>' +
      '<div class="seg">' + [['plano', 'Plano'], ['mesas', 'Mesas'], ['lista', 'Lista']].map(function (o) { return '<button type="button" data-szv="' + o[0] + '" class="' + (Z.ver === o[0] || o[0] === 'lista' && Z.ver === 'grupos' ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div>' + V[Z.ver]();
    if (Z.ver === 'plano') { cfg().mesas.forEach(function (m) { var el = document.querySelector('#sCan [data-mesa="' + m.id + '"]'); if (el) el.style.setProperty('--ll', Math.round(en(m.id).length / m.lugares * 100) + '%'); }); ajustarLienzo();
      document.querySelectorAll('#szIn [data-zm]').forEach(function (b) { b.onclick = function () { var z = [50, 75, 100, 150, 200, 300, 400], k = z.indexOf(SS.zoom) + (+b.dataset.zm); SS.zoom = z[Math.max(0, Math.min(z.length - 1, k))]; $('zTx').textContent = SS.zoom + '%'; ajustarLienzo(); }; }); }
    bandeja(); resBus(); marcar(); t = document.querySelector('.szTi'); if (t) t.scrollLeft = tx; w = document.querySelector('.salonWrap'); if (w && wx) { w.scrollLeft = wx[0]; w.scrollTop = wx[1]; } f = document.querySelector('.szF'); if (f) f.scrollLeft = fx; if (foc) $('szQ').focus(); scrollTo(0, y);
  }
  function bandeja() {
    var b = $('szB'); if (!b) { b = document.createElement('div'); b.id = 'szB'; document.body.appendChild(b); }
    if (!$('szRoot')) { b.innerHTML = ''; document.body.style.paddingBottom = ''; cerrarPop(); return; }
    var xs = Z.ver === 'plano' || Z.ver === 'mesas' ? en('') : [];
    b.className = !Z.varios && xs.length ? 'falta' : ''; b.innerHTML = Z.varios ? '<div><b>' + (Z.varios.length ? pl(Z.varios.length, 'persona') : 'Tocá a quiénes querés mover') + '</b><div class="szBs" style="margin-top:8px"><button type="button" class="btn" data-z="vm"' + (Z.varios.length ? '' : ' disabled') + '>Sentar en…</button>' + (hayCirc() ? '<button type="button" class="btn sec" data-z="vg"' + (Z.varios.length ? '' : ' disabled') + '>Poner en un grupo</button>' : '') + '</div></div>'
      : Z.ver === 'plano' || Z.ver === 'mesas' ? '<div data-mesa=""><b>' + (xs.length ? 'Falta ubicar a ' + pl(xs.length, 'persona') : 'Todos tienen mesa') + '</b>' + (xs.length ? '<div class="szTi">' + xs.sort(porG).map(fp).join('') + '</div>' : '') + '</div>' : '';
    document.body.style.paddingBottom = b.offsetHeight + 'px';
  }

  // ── arrastrar: en el celu, manteniendo apretado (así se puede bajar la pantalla sin mover a nadie); con mouse, directo ──
  document.addEventListener('pointerdown', function (e) {
    var pop = $('szPop'); if (pop && !pop.hidden && !e.target.closest('#szPop') && !e.target.closest('.szP')) cerrarPop();
    if (Z.q && !e.target.closest('.szBus') && !e.target.closest('#szPop')) { Z.q = ''; if ($('szQ')) $('szQ').value = ''; resBus(); }
    var el = e.target.closest('.szP'); saltar = false; if (!el || e.button || D || !$('szRoot')) return; var i = P(el.dataset.szp); if (!i) return;
    D = { id: i.id, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, pid: e.pointerId, touch: e.pointerType !== 'mouse', g: Z.ver === 'grupos' };
    D.ids = !D.g && Z.junto ? circ(i).filter(function (x) { return !x.momento; }).map(function (x) { return x.id; }) : [i.id];
    if (D.touch) D.t = setTimeout(function () { if (D) arrancar(); }, 230);
  });
  document.addEventListener('pointermove', function (e) {
    if (!D || e.pointerId !== D.pid) return; D.px = e.clientX; D.py = e.clientY; var d = Math.hypot(D.px - D.x, D.py - D.y);
    if (!D.on) { if (D.touch) { if (d > 9) { clearTimeout(D.t); D = null; } } else if (d > 6) arrancar(); return; }
    if (d > 14) D.lejos = true; seguir();
  });
  document.addEventListener('pointerup', function (e) { if (D && e.pointerId === D.pid) soltar(false); });
  document.addEventListener('pointercancel', function (e) { if (D && e.pointerId === D.pid) soltar(true); });
  document.addEventListener('touchmove', function (e) { if (D && D.on) e.preventDefault(); }, { passive: false });
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('.szP')) e.preventDefault(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (D && D.on) soltar(true); else cerrarTodo(); } });
  document.addEventListener('click', function (e) { if (saltar) { saltar = false; e.stopPropagation(); e.preventDefault(); } }, true);
  function arrancar() {
    if (!D.ids.length || !D.g && P(D.id).momento) { D = null; return; }
    cerrarPop(); D.on = true; document.body.classList.add('szArr'); if (navigator.vibrate) try { navigator.vibrate(12); } catch (x) {}
    document.querySelectorAll('.szP').forEach(function (b) { b.classList.toggle('mov', D.ids.indexOf(b.dataset.szp) >= 0); });
    D.f = document.createElement('div'); D.f.className = 'szFa'; D.f.textContent = N(P(D.id)) + (D.ids.length > 1 ? ' + ' + (D.ids.length - 1) : ''); document.body.appendChild(D.f);
    // mientras se arrastra, abajo aparecen todas las mesas: se puede soltar ahí sin recorrer la pantalla
    if (!D.g && cfg().mesas.length <= 60) $('szB').innerHTML = '<div><b>Soltá en una mesa</b><div class="szMi" style="' + miniVar() + '">' + mini(D.ids.map(P), 'div') + '<div class="todo" data-mesa="">' + (mesaI(P(D.id)) ? 'Dejar sin mesa' : 'Soltá acá para cancelar') + '</div></div></div>';
    // y el plano se acomoda en lo que queda libre de la pantalla
    var cv = !D.g && $('sCan'), hd = document.querySelector('header.top'); if (cv) { var rc = cv.getBoundingClientRect(), ar = (hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0) + 8, ab = innerHeight - $('szB').offsetHeight - 8; if (rc.height <= ab - ar) scrollBy(0, rc.top < ar ? rc.top - ar : rc.bottom > ab ? rc.bottom - ab : 0); }
    seguir(); D.r = requestAnimationFrame(rodar);
  }
  function seguir() {
    D.f.style.left = Math.max(D.f.offsetWidth / 2 + 6, Math.min(document.documentElement.clientWidth - D.f.offsetWidth / 2 - 6, D.px)) + 'px'; D.f.style.top = Math.max(60, D.py) + 'px';
    var o = document.elementFromPoint(D.px, D.py), t = D.lejos && o ? o.closest(D.g ? '[data-szg]' : '[data-mesa]') : null;
    if (t === D.d) return; if (D.d) D.d.classList.remove('szDest', 'szNo'); D.d = t; if (!t) return; t.classList.add('szDest');
    var id = t.dataset.mesa; if (!D.g && id && D.ids.length > 1) t.classList.toggle('szNo', en(id).length + D.ids.filter(function (x) { return mesaI(P(x)) !== id; }).length > M(id).lugares);
  }
  function rodar() {
    if (!D || !D.on) return; var ab = innerHeight - $('szB').offsetHeight, v = D.py < 80 ? -9 : D.py > ab - 60 && D.py < ab ? 9 : 0;
    if (v && D.lejos) { scrollBy(0, v); seguir(); } D.r = requestAnimationFrame(rodar);
  }
  function soltar(no) {
    var d = D; D = null; clearTimeout(d.t); if (!d.on) return; cancelAnimationFrame(d.r); d.f.remove(); document.body.classList.remove('szArr'); saltar = true; setTimeout(function () { saltar = false; }, 60);
    var t = !no && d.d; pintar(); if (!t) return; if (d.g) agrupar(d.ids, t.dataset.szg); else sentar(d.ids, t.dataset.mesa);
  }
  // ── toques ──
  document.addEventListener('click', function (e) {
    if (!$('szRoot') || !e.target.closest) return; var b = e.target.closest('#szRoot button,#szRoot [data-mesa],#szB button'); if (!b) return; var d = b.dataset;
    if (d.szp) return Z.foco === d.szp ? cerrarPop() : ficha(d.szp, b);
    if (d.szb) { var i = P(d.szb); Z.q = ''; $('szQ').value = ''; if (mesaI(i)) Z.mesa = i.mesa; if (Z.ver !== 'plano') { Z.ver = 'plano'; Z.varios = null; } pintar(); var el = document.querySelector('.szP[data-szp="' + i.id + '"]') || $('szQ'); el.scrollIntoView({ block: 'center', inline: 'center' }); return ficha(i.id, el); }
    if (d.szl) { if (!Z.varios) return ficha(d.szl, b); var k = Z.varios.indexOf(d.szl); if (k >= 0) Z.varios.splice(k, 1); else Z.varios.push(d.szl); return pintar(); }
    if (d.szver) return verMesa(d.szver); if (d.szeg) return editarGrupo(d.szeg);
    if (d.szv) { cerrarPop(); Z.varios = null; Z.ver = d.szv; return pintar(); } if (d.junto) { Z.junto = d.junto === '1'; return pintar(); } if (d.szf) { Z.fil = d.szf; return pintar(); }
    if (d.z === 'pista') { Z.pista = false; return pintar(); } if (d.z === 'des') return deshacer(); if (d.z === 'varios') { Z.varios = Z.varios ? null : []; return pintar(); } if (d.z === 'vm') return elegirMesa(Z.varios.slice()); if (d.z === 'vg') return elegirGrupo(Z.varios.slice()); if (d.z === 'nuevo') return grupoNuevo();
    if (d.mesa && b.closest('#sCan')) { Z.mesa = Z.mesa === d.mesa ? null : d.mesa; pintar(); var ge = $('szGe'), f = ge ? ge.getBoundingClientRect().bottom - (innerHeight - $('szB').offsetHeight - 12) : 0; if (f > 0) scrollBy(0, Math.min(f, ge.getBoundingClientRect().top - 90)); }
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'szQ') { Z.q = e.target.value; cerrarPop(); resBus(); } });
  /* panel.html redibuja #tab entero al cambiar de pestaña: la tira de abajo se va con el salón */
  new MutationObserver(function () { $('vista').classList.toggle('szOn', !!$('szRoot')); if (!$('szRoot') && $('szB') && $('szB').innerHTML) bandeja(); }).observe($('vista'), { childList: true, subtree: true });
  return { html: '<div id="szRoot" class="sz noPrint"></div>', pasar: pasar, montar: function () { if (Z.ev !== S.ev.evento.id) { Z.ev = S.ev.evento.id; Z.mesa = null; Z.varios = null; Z.q = ''; Z.fil = 'sin'; Z.hist = []; } pintar(); } };
})();
