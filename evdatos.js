/* FONZI · Datos del evento (nuevo o editar) — un solo formulario para Eventos y para la ficha del evento.
   Al crear: se crean juntas la ficha y la lista de invitados. */
window.fzDatosEvento = function (id, alListo) {
  var TIPOS = ['', 'Boda', 'XV', 'Cumpleaños', 'Bar/Bat Mitzvah', 'Corporativo', 'Otro'];
  function form(e) {
    e = e || {};
    var m = modal('<div class="fila entre"><h2 style="margin:0">' + (e.id ? 'Datos del evento' : 'Nuevo evento') + '</h2><button class="btn sec peq x">Cerrar</button></div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:12px">' +
      '<label class="f">Nombre<input id="dN" value="' + esc(e.nombre || '') + '" placeholder="Fiesta Tucs 2026"></label>' +
      '<label class="f">Fecha<input id="dF" type="date" value="' + esc(e.fecha || '') + '"></label>' +
      '<label class="f">Salón<input id="dS" value="' + esc(e.salon || '') + '" placeholder="Marriott Ezeiza Airport"></label>' +
      '<label class="f">Tipo<select id="dT">' + TIPOS.map(function (t) { return '<option' + ((e.tipo || '') === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></label>' +
      '<label class="f">Horario general<input id="dH" value="' + esc(e.horario || '') + '" placeholder="20 a 4"></label>' +
      '<label class="f">Invitados (pax)<input id="dP" inputmode="numeric" value="' + esc(e.pax || '') + '"></label></div>' +
      '<label class="f" style="margin-top:10px">Mail del cliente<input id="dM" value="' + esc(e.mail_cliente || '') + '" placeholder="cliente@empresa.com"></label>' +
      '<label class="f" style="margin-top:10px">Notas internas<textarea id="dNo" rows="2">' + esc(e.notas || '') + '</textarea></label>' +
      (e.id ? '<label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:14px"><input type="checkbox" id="dC"' + (e.cerrado ? ' checked' : '') + '> Evento cerrado (ya pasó y está todo cobrado y pagado)</label>' : '<p class="ayuda" style="margin-top:10px">Se crean juntas la ficha del evento y la lista de invitados.</p>') +
      '<button class="btn" id="dOk" style="width:100%;margin-top:14px">' + (e.id ? 'Guardar' : 'Crear evento') + '</button>', 640);
    m.querySelector('#dOk').onclick = function () {
      var b = this, p = { id: e.id || '', nombre: m.querySelector('#dN').value.trim(), fecha: m.querySelector('#dF').value, salon: m.querySelector('#dS').value.trim(), tipo: m.querySelector('#dT').value,
        horario: m.querySelector('#dH').value.trim(), pax: m.querySelector('#dP').value.trim(), mail_cliente: m.querySelector('#dM').value.trim(), notas: m.querySelector('#dNo').value };
      if (m.querySelector('#dC')) p.cerrado = m.querySelector('#dC').checked;
      if (!p.nombre) { toast('Poné el nombre del evento.', true); return; }
      if (!p.fecha) { toast('Poné la fecha.', true); return; }
      b.disabled = true; b.textContent = 'Guardando…';
      rpc('ops_guardar_evento', { p: p }).then(function (r) { var nid = r.evento.id;
        return (e.id ? Promise.resolve() : rpc('ops_crear_rsvp', { p_evento: nid })).then(function () { m.cerrar(); toast('✓ Guardado'); if (alListo) alListo(nid, !e.id); }); })
        .catch(function (er) { b.disabled = false; b.textContent = e.id ? 'Guardar' : 'Crear evento'; toast(er.message, true); });
    };
    setTimeout(function () { var n = m.querySelector('#dN'); if (n && !e.id) n.focus(); }, 50);
  }
  if (id) rpc('ops_evento', { p_id: id }).then(function (r) { form(r.evento); }).catch(function (er) { toast(er.message, true); });
  else form(null);
};
