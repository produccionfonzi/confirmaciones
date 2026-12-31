/* Editor de la marca del evento (Personalizar). MarcaEditor(contenedor, marca, alCambiar) → { valor() } */
function MarcaEditor(cont, inicial, alCambiar) {
  var m = Marca.limpiar(inicial), $c = function (s) { return cont.querySelector(s); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var COL = [['principal', 'Botones y detalles'], ['encabezado', 'Encabezado'], ['fondo', 'Fondo'], ['tarjeta', 'Tarjetas'], ['letra', 'Letra']];
  var PEDIDO = 'Haceme una textura para usar de fondo en una página web de invitación. Requisitos: imagen cuadrada (1:1) de 2048 x 2048 px, en JPG o PNG. Tiene que ser pareja en toda la superficie, sin textos, logos, caras ni un dibujo principal, porque en el celular se ve solo la franja central (cerca de la mitad del ancho) y en la computadora se recorta arriba y abajo. Sin marco ni viñeta en los bordes. Contraste suave, para que lo que va encima se lea. Colores de la marca: ';
  function seg(k, ops) { return '<div class="mSeg" role="group">' + ops.map(function (o) { return '<button type="button" data-seg="' + k + '" data-v="' + o[0] + '" aria-pressed="' + (m[k] === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function subir(k, txt, acc) { return '<label class="mSubir">' + txt + '<input type="file" data-arch="' + k + '" accept="' + acc + '"></label>'; }
  function letra(k, t) {
    var lista = [].concat.apply([], Marca.FUENTES.map(function (g) { return g[1]; })), propia = !!m[k + '_arch'], otra = !propia && lista.indexOf(m[k]) < 0;
    return '<div class="mLetra"><label class="f">' + t + '<select data-fu="' + k + '">' + (propia ? '<option value="*" selected>' + e(m[k + '_nom'] || 'Archivo propio') + ' (archivo propio)</option>' : '') +
      Marca.FUENTES.map(function (g) { return '<optgroup label="' + g[0] + '">' + g[1].map(function (n) { return '<option' + (!propia && m[k] === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</optgroup>'; }).join('') +
      '<option value="?"' + (otra ? ' selected' : '') + '>Otra de Google Fonts…</option></select></label>' +
      '<div class="mOtra' + (otra ? '' : ' oculto') + '" data-otra="' + k + '"><label class="f">Nombre exacto en Google Fonts<input data-gf="' + k + '" value="' + (otra ? e(m[k]) : '') + '" placeholder="Ej: Abril Fatface"></label></div>' +
      subir(k + '_arch', 'Subir el archivo de la letra', '.woff2,.woff,.ttf,.otf') + '</div>';
  }
  var ultimoLogo = null;
  function pintar() {
    cont.innerHTML = '<label class="chk mOn"><input type="checkbox" data-on' + (m.on ? ' checked' : '') + '>Usar la marca propia del evento</label>' +
      '<p class="ayuda">Reemplaza el estilo de letra, el color y el fondo de siempre. Si la apagás, la invitación vuelve a verse como antes y lo cargado no se pierde.</p>' +
      '<div class="mTodo' + (m.on ? '' : ' oculto') + '">' +
      '<section><h3>Logo</h3><div class="mFila">' + (m.logo ? '<div class="mMuestra" style="background:' + Marca.colorEncabezado(m) + '"><img src="' + e(m.logo) + '" alt="Logo cargado"></div>' : '') + '<div class="mCol">' + subir('logo', m.logo ? 'Cambiar logo' : 'Subir logo', 'image/*') + (m.logo ? '<button type="button" class="mQuitar" data-quitar="logo">Quitar</button>' : '') + '</div></div>' +
      '<p class="ayuda">PNG con fondo transparente, de 1500 px en el lado más largo (mínimo 600). Sirve cualquier forma: los márgenes vacíos se recortan solos.</p><p class="mAviso oculto" data-aviso="logo"></p><button type="button" class="mSubir oculto" data-blanco>Sacarle el fondo blanco</button>' + (m.logo ? seg('logo_tam', [['s', 'Chico'], ['m', 'Mediano'], ['l', 'Grande']]) + '<label class="chk"><input type="checkbox" data-solo' + (m.logo_solo ? ' checked' : '') + '>El logo va en lugar del título</label>' : '') + '</section>' +
      '<section><h3>Colores</h3><div class="mColores">' + COL.map(function (c) { return '<div class="mColor"><input type="color" data-col="' + c[0] + '" value="' + m[c[0]].toLowerCase() + '" aria-label="' + c[1] + '"><label>' + c[1] + '<input type="text" data-hex="' + c[0] + '" value="' + m[c[0]].toUpperCase() + '" maxlength="7" spellcheck="false"></label></div>'; }).join('') + '</div><p class="mAviso oculto" data-aviso="col"></p></section>' +
      '<section><h3>Textura</h3><div class="mFila">' + (m.textura ? '<div class="mMuestra" style="background:url(&quot;' + e(m.textura) + '&quot;) center/110px ' + m.encabezado + '"></div>' : '') + '<div class="mCol">' + subir('textura', m.textura ? 'Cambiar textura' : 'Subir textura', 'image/*') + (m.textura ? '<button type="button" class="mQuitar" data-quitar="textura">Quitar</button>' : '') + '</div></div>' +
      (m.textura ? seg('tex_donde', [['ambos', 'En todo'], ['encabezado', 'Encabezado'], ['fondo', 'Fondo']]) + seg('tex_modo', [['repetir', 'Se repite'], ['cubrir', 'Cubre todo']]) +
        '<label class="mRango">Cuánto se nota<input type="range" min="5" max="100" data-ran="tex_fuerza" value="' + m.tex_fuerza + '"></label>' + (m.tex_modo === 'repetir' ? '<label class="mRango">Tamaño del dibujo<input type="range" min="40" max="600" step="10" data-ran="tex_tam" value="' + m.tex_tam + '"></label>' : '') +
        '<p class="ayuda">' + (m.tex_donde === 'ambos' ? 'El encabezado y el fondo quedan como una sola imagen. ' : '') + 'Si hay foto de portada, el encabezado muestra la foto.</p>' : '') + '<p class="mAviso oculto" data-aviso="tex"></p><p class="ayuda">Imagen cuadrada de 2048 × 2048 px (mínimo 1200), en JPG o PNG. Sin textos ni un dibujo principal: en el celu se ve la franja del medio. El color de fondo se ajusta solo al de la textura, para que la letra se lea.</p><button type="button" class="mQuitar" style="width:fit-content" data-pedido>Copiar el pedido para armarla en otro chat</button><textarea class="oculto" data-pedidot rows="6" readonly aria-label="Pedido para armar la textura"></textarea></section>' +
      '<section><h3>Tipografía</h3><div class="mLetras">' + letra('f_titulo', 'Títulos') + letra('f_texto', 'Textos') + '</div><p class="mAviso oculto" data-aviso="fu"></p></section>' +
      '<section><h3>Esquinas</h3>' + seg('esquinas', [['redondas', 'Redondas'], ['suaves', 'Suaves'], ['rectas', 'Rectas']]) + '</section></div>';
    contraste();
  }
  function aviso(k, t) { var a = $c('[data-aviso="' + k + '"]'); if (!a) return; a.textContent = t; a.classList.toggle('oculto', !t); }
  function contraste() {
    var x = Marca.contraste(m.letra, m.tarjeta);
    aviso('col', x < 4.5 ? 'La letra casi no se lee sobre las tarjetas. Oscurecé una o aclará la otra.' : Marca.contraste(m.principal, m.tarjeta) < 1.6 ? 'Los botones se confunden con las tarjetas: son casi del mismo color.' : '');
  }
  function cambio() { alCambiar(Object.assign({}, m)); }
  function leer(f) { return new Promise(function (ok, mal) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = mal; r.readAsDataURL(f); }); }
  function recortar(c) {   // saca los márgenes transparentes: el logo queda siempre del tamaño que se elige
    var w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, a = w, b = h, x2 = -1, y2 = -1;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 12) { if (x < a) a = x; if (x > x2) x2 = x; if (y < b) b = y; if (y > y2) y2 = y; }
    if (x2 < 0 || (!a && !b && x2 === w - 1 && y2 === h - 1)) return c;
    var r = document.createElement('canvas'); r.width = x2 - a + 1; r.height = y2 - b + 1; r.getContext('2d').drawImage(c, -a, -b); return r;
  }
  function sinBlanco(c) {   // borra el blanco que toca los bordes; el blanco de adentro del dibujo queda
    var w = c.width, h = c.height, x = c.getContext('2d'), im = x.getImageData(0, 0, w, h), d = im.data, v = new Uint8Array(w * h), pila = [], i, n;
    for (i = 0; i < w; i++) pila.push(i, (h - 1) * w + i); for (i = 0; i < h; i++) pila.push(i * w, i * w + w - 1);
    while (pila.length) { n = pila.pop(); if (v[n]) continue; v[n] = 1; var o = n * 4, min = Math.min(d[o], d[o + 1], d[o + 2]); if (min < 200) continue;
      d[o + 3] = min > 245 ? 0 : Math.round(d[o + 3] * (255 - min) / 55); var cx = n % w; if (cx) pila.push(n - 1); if (cx < w - 1) pila.push(n + 1); if (n >= w) pila.push(n - w); if (n < w * (h - 1)) pila.push(n + w); }
    x.putImageData(im, 0, 0); return c;
  }
  function logoSeVe() {   // avisa si el logo se pierde contra el encabezado
    if (!m.logo) return; var im = new Image(); im.onload = function () {
      var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 40; x.drawImage(im, 0, 0, 40, 40); var d = x.getImageData(0, 0, 40, 40).data, ok = 0, t = 0;
      for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { t++; var hx = '#' + [0, 1, 2].map(function (j) { return ('0' + d[i + j].toString(16)).slice(-2); }).join(''); if (Marca.contraste(hx, Marca.colorEncabezado(m)) >= 1.7) ok++; }
      if (t && ok / t < .25) aviso('logo', 'El logo casi no se ve sobre el encabezado. Cambiá el color o subí la versión clara u oscura del logo.'); };
    im.src = m.logo;
  }
  function imagen(f, max, tope, prep) {   // achica sin perder la transparencia
    return new Promise(function (ok, mal) {
      var im = new Image(), u = URL.createObjectURL(f);
      im.onerror = function () { URL.revokeObjectURL(u); mal(new Error('No pude leer esa imagen. Probá con un PNG o un JPG.')); };
      im.onload = function () {
        var w = im.naturalWidth || 1500, h = im.naturalHeight || 1500, w0 = w, h0 = h, lado = max, d, transp, img = im;
        if (prep) { var kk = Math.min(1, 1600 / Math.max(w, h)), c0 = document.createElement('canvas'); c0.width = Math.max(1, Math.round(w * kk)); c0.height = Math.max(1, Math.round(h * kk)); c0.getContext('2d').drawImage(im, 0, 0, c0.width, c0.height); img = prep(c0); w = img.width; h = img.height; }
        do { var k = Math.min(1, lado / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); var x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height);
          transp = [[0, 0], [c.width - 1, 0], [0, c.height - 1], [c.width - 1, c.height - 1]].some(function (p) { return x.getImageData(p[0], p[1], 1, 1).data[3] < 250; }); var esq = x.getImageData(0, 0, 1, 1).data, blanco = !transp && Math.min(esq[0], esq[1], esq[2]) > 235;
          d = c.toDataURL('image/png'); if (d.length > tope) { var q = c.toDataURL('image/webp', .86); if (/^data:image\/webp/.test(q)) d = q; else if (!transp) d = c.toDataURL('image/jpeg', .84); } lado *= .8; } while (d.length > tope && lado > 120);
        URL.revokeObjectURL(u); var mc = document.createElement('canvas'), mx = mc.getContext('2d'); mc.width = mc.height = 24; mx.drawImage(im, 0, 0, 24, 24); var md = mx.getImageData(0, 0, 24, 24).data, su = [0, 0, 0]; for (var i = 0; i < md.length; i += 4) for (var j = 0; j < 3; j++) su[j] += md[i + j];
        ok({ medio: '#' + su.map(function (v) { return ('0' + Math.round(v / 576).toString(16)).slice(-2); }).join(''), d: d, transp: transp, blanco: blanco, w: w0, h: h0 });
      }; im.src = u;
    });
  }
  function ponerLogo(f, prep) {
    return imagen(f, 900, 300000, prep).then(function (r) { ultimoLogo = f; m.logo = r.d; pintar(); cambio();
      if (!r.transp && r.blanco && prep === recortar) { aviso('logo', 'Este logo tiene fondo blanco y se va a ver un recuadro.'); $c('[data-blanco]').classList.remove('oculto'); }
      else if (Math.max(r.w, r.h) < 600) aviso('logo', 'Mide ' + r.w + ' × ' + r.h + ' px: puede verse borroso. Pedilo de 1500 px.');
      else logoSeVe(); });
  }
  function fuente(f) {
    if (f.size > 400000) return Promise.reject(new Error('Ese archivo pesa más de 400 KB. Pedilo en formato WOFF2, que es más liviano.'));
    return leer(f).then(function (d) { var b = d.split(',')[1] || '', cab = atob(b.slice(0, 8)).slice(0, 4), t = { 'wOF2': 'woff2', 'wOFF': 'woff', 'OTTO': 'otf', '\0\x01\0\0': 'ttf', 'true': 'ttf' }[cab];
      if (!t) throw new Error('Ese archivo no es una tipografía. Tiene que ser WOFF2, WOFF, TTF u OTF.');
      d = 'data:font/' + t + ';base64,' + b; return new FontFace('prueba', 'url("' + d + '")').load().then(function () { return d; }, function () { throw new Error('No pude abrir esa tipografía: el archivo parece dañado.'); }); });
  }
  cont.onchange = function (ev) {
    var t = ev.target, k;
    if (t.hasAttribute('data-on')) { m.on = t.checked; pintar(); cambio(); }
    else if (t.hasAttribute('data-solo')) { m.logo_solo = t.checked; cambio(); }
    else if ((k = t.getAttribute('data-hex'))) { t.value = m[k].toUpperCase(); }
    else if ((k = t.getAttribute('data-fu'))) {
      if (t.value === '?') { $c('[data-otra="' + k + '"]').classList.remove('oculto'); $c('[data-gf="' + k + '"]').focus(); return; }
      if (t.value === '*') return; m[k] = t.value; m[k + '_arch'] = ''; m[k + '_nom'] = ''; pintar(); cambio();
    }
    else if ((k = t.getAttribute('data-gf'))) { var n = t.value.trim().replace(/\s+/g, ' '); if (!n) return;
      if (!/^[A-Za-z0-9][A-Za-z0-9 ]{1,39}$/.test(n)) return aviso('fu', 'Escribí solo el nombre, como figura en Google Fonts.');
      Marca.pedirFuente(n).then(function (ok) { if (!ok) return aviso('fu', 'No encontré "' + n + '" en Google Fonts. Fijate que esté escrito igual, con mayúsculas y espacios, o subí el archivo.'); m[k] = n; m[k + '_arch'] = ''; m[k + '_nom'] = ''; pintar(); cambio(); }); }
    else if ((k = t.getAttribute('data-arch'))) { var f = t.files[0]; if (!f) return;
      if (/_arch$/.test(k)) fuente(f).then(function (d) { m[k] = d; m[k.replace('_arch', '_nom')] = f.name.replace(/\.\w+$/, '').slice(0, 60); pintar(); cambio(); }).catch(function (x) { t.value = ''; aviso('fu', x.message); });
      else if (k === 'logo') ponerLogo(f, recortar).catch(function (x) { t.value = ''; aviso('logo', x.message); });
      else imagen(f, 1600, 650000).then(function (r) { var min = Math.min(r.w, r.h), p = r.w / r.h; m.textura = r.d; m.fondo = r.medio; m.tex_fuerza = 100; m.tex_modo = min < 1000 ? 'repetir' : 'cubrir'; pintar(); cambio();
        aviso('tex', min < 1000 ? 'Mide ' + r.w + ' × ' + r.h + ' px: es chica para cubrir la pantalla sin verse borrosa, así que la puse repetida. Si se notan las uniones, subila más grande.' : p > 1.25 ? 'Es apaisada: en el celu se ve solo la franja del medio y se pierden los costados. Cuadrada funciona mejor.' : p < .8 ? 'Es vertical: en el celu va perfecto, pero en la compu se recorta mucho arriba y abajo.' : ''); }).catch(function (x) { t.value = ''; aviso('tex', x.message); });
    }
  };
  cont.oninput = function (ev) {
    var t = ev.target, k;
    if ((k = t.getAttribute('data-col'))) { m[k] = t.value; $c('[data-hex="' + k + '"]').value = t.value.toUpperCase(); }
    else if ((k = t.getAttribute('data-hex'))) { var v = '#' + t.value.replace(/[^0-9a-f]/gi, ''); if (v.length !== 7) return; m[k] = v; $c('[data-col="' + k + '"]').value = v.toLowerCase(); }
    else if ((k = t.getAttribute('data-ran'))) m[k] = +t.value;
    else return;
    if (k === 'encabezado' || k === 'fondo') { aviso('logo', ''); logoSeVe(); cont.querySelectorAll('.mMuestra').forEach(function (x) { x.style.backgroundColor = Marca.colorEncabezado(m); }); }
    contraste(); cambio();
  };
  cont.onclick = function (ev) {
    var b = ev.target.closest('button'), k; if (!b) return;
    if (b.hasAttribute('data-blanco')) { ponerLogo(ultimoLogo, function (c) { return recortar(sinBlanco(c)); }).catch(function (x) { aviso('logo', x.message); }); return; }
    if (b.hasAttribute('data-pedido')) { var pt = $c('[data-pedidot]'), tx = PEDIDO + [m.principal, m.encabezado, m.fondo].join(', ').toUpperCase() + '.'; pt.value = tx;
      (navigator.clipboard ? navigator.clipboard.writeText(tx) : Promise.reject()).then(function () { b.textContent = 'Pedido copiado'; }).catch(function () { pt.classList.remove('oculto'); pt.focus(); pt.select(); }); return; }
    if ((k = b.getAttribute('data-seg'))) { m[k] = b.getAttribute('data-v'); if (k === 'tex_modo' || k === 'tex_donde') pintar(); else cont.querySelectorAll('[data-seg="' + k + '"]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); cambio(); }
    else if ((k = b.getAttribute('data-quitar'))) { m[k] = ''; pintar(); cambio(); }
  };
  pintar();
  return { valor: function () { return Object.assign({}, m); } };
}
