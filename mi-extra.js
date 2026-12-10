/* Mi Fonzi · v0.38: briefing "Leído", "Contanos cómo te fue" (y califican a Fonzi), lo que reportaron. Las calificaciones de Fonzi al staff son internas: acá no se muestran. */
(function () {
  var F = null, tabs = $('tabs');
  tabs.insertAdjacentHTML('beforeend', '<button data-t="fb">Contanos</button>');
  tabs.style.gridTemplateColumns = 'repeat(auto-fit, minmax(118px, 1fr))';
  tabs.querySelector('[data-t="fb"]').onclick = function () { TAB = 'fb'; pintar(); };
  // íconos en lugar de emojis
  var st = document.createElement('style'); st.textContent = '.fbR{border-top:1px solid var(--line2);padding-top:8px;display:flex;flex-direction:column;gap:6px}.est{display:grid;grid-template-columns:1fr repeat(5,38px);gap:4px;align-items:center}.est button{border:1px solid #D6D2CA;background:#fff;border-radius:9px;height:36px;font:inherit;cursor:pointer}.est button.on{background:var(--txt);color:#fff;border-color:var(--txt)}.punto{display:inline-block;width:8px;height:8px;border-radius:50%;background:#A8644A;margin-left:6px;vertical-align:2px}';
  document.head.appendChild(st);
  function cargarF() { return rpc('yo_feedback').then(function (f) { F = f; marca(); return f; }); }
  function marca() { var b = tabs.querySelector('[data-t="fb"]'), n = F.pendientes.length; b.innerHTML = 'Contanos' + (n ? '<span class="punto"></span>' : ''); }
  var pintar0 = window.pintar;
  window.pintar = function () {
    if (TAB === 'fb') { document.querySelectorAll('#tabs [data-t]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-t') === 'fb'); }); return pFb(); }
    pintar0();
    if (TAB === 'conv' && Y) (F ? Promise.resolve(F) : cargarF()).then(leidos).catch(function () {});
  };
  function leidos() {
    document.querySelectorAll('#vista [data-no]').forEach(function (b) { var id = b.getAttribute('data-no'), c = (Y.convocatorias || []).filter(function (x) { return x.id === id; })[0];
      if (!c || c.estado !== 'confirmada' || b.parentNode.querySelector('[data-leido]')) return;
      var ok = F.leidos.indexOf(id) >= 0;
      b.insertAdjacentHTML('beforebegin', ok ? '<span class="chip ok" data-leido>✓ Leíste el briefing</span>' : '<button class="btn ok peq" data-leido="' + esc(id) + '">Leí todo, entendido</button>'); });
    document.querySelectorAll('button[data-leido]').forEach(function (b) { b.onclick = function () { b.disabled = true; rpc('yo_leido', { p_id: b.getAttribute('data-leido') }).then(function (f) { F = f; toast('✓ Gracias, Fonzi ya sabe que lo leíste'); pintar(); }).catch(function (e) { b.disabled = false; toast(e.message, true); }); }; });
  }
  var ASP = [['organizacion', 'Organización del evento'], ['info', 'Información previa'], ['trato', 'Trato de Fonzi'], ['pago', 'Pago a tiempo']];
  function pFb() {
    $('vista').innerHTML = '<div class="ayuda" style="text-align:center;padding:20px"><span class="spin"></span></div>';
    cargarF().then(function () {
      var h = '';
      F.pendientes.forEach(function (e) {
        h += '<div class="card" data-pe="' + e.id + '"><b style="font-size:17px">¿Cómo te fue en ' + esc(e.nombre) + '?</b><div class="ayuda">' + esc(fecha(e.fecha)) + ' · Le llega a Fonzi con tu nombre. Nos sirve para mejorar.</div>' +
          ASP.map(function (a) { return '<div class="est" data-a="' + a[0] + '"><span style="font-size:14.5px">' + a[1] + '</span>' + [1, 2, 3, 4, 5].map(function (k) { return '<button type="button" data-v="' + k + '">' + k + '</button>'; }).join('') + '</div>'; }).join('') +
          '<textarea data-tx rows="3" placeholder="Qué salió bien, qué faltó, qué mejorarías" style="width:100%;padding:11px;border:1px solid #D6D2CA;border-radius:12px;font:inherit"></textarea><button class="btn" data-ok>Mandar</button></div>';
      });
      if (!F.pendientes.length && !F.mios.length) h += '<div class="card"><b>Nada pendiente.</b><div class="ayuda">Después de cada evento te aparece acá para contarnos cómo te fue. Lo que reportes durante el evento con "Pasó algo" también queda acá con la respuesta de Fonzi.</div></div>';
      if (F.mios.length) h += '<h2>Lo que mandaste</h2><div class="card">' + F.mios.map(function (m) { return '<div class="fbR"><div style="display:flex;justify-content:space-between;gap:8px"><b>' + (m.tipo === 'incidente' ? 'Reporte' : 'Feedback') + ' · ' + esc(m.evento || '') + '</b><span class="chip ' + (m.estado === 'resuelto' ? 'ok' : m.estado === 'visto' ? 'az' : '') + '">' + (m.estado === 'nuevo' ? 'enviado' : m.estado) + '</span></div><div>' + esc(m.texto) + '</div>' + (m.respuesta ? '<div class="ayuda">Fonzi: ' + esc(m.respuesta) + '</div>' : '') + '</div>'; }).join('') + '</div>';
      $('vista').innerHTML = h;
      document.querySelectorAll('.est button').forEach(function (b) { b.onclick = function () { b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
      document.querySelectorAll('[data-pe] [data-ok]').forEach(function (b) { b.onclick = function () { var c = b.closest('[data-pe]'), p = { texto: c.querySelector('[data-tx]').value.trim() };
        c.querySelectorAll('.est').forEach(function (r) { var on = r.querySelector('.on'); p[r.getAttribute('data-a')] = on ? +on.getAttribute('data-v') : null; });
        if (!p.texto && !ASP.some(function (a) { return p[a[0]]; })) return toast('Poné al menos una nota o un comentario', true);
        b.disabled = true; rpc('yo_contar', { p_evento: c.getAttribute('data-pe'), p: p }).then(function (f) { F = f; toast('✓ ¡Gracias! Le llegó a Fonzi'); pFb(); }).catch(function (e) { b.disabled = false; toast(e.message, true); }); }; });
      document.querySelectorAll('[data-rdb]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-rdb'), t = document.querySelector('[data-rd="' + id + '"]').value.trim(); if (!t) return;
        rpc('yo_responder_dev', { p_id: id, p_texto: t }).then(function (f) { F = f; toast('✓ Enviado'); pFb(); }).catch(function (e) { toast(e.message, true); }); }; });
    }).catch(function (e) { $('vista').innerHTML = '<div class="aviso mal">' + esc(e.message) + '</div>'; });
  }
})();
