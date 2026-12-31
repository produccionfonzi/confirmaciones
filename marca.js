/* Marca propia del evento: logo, colores, textura, tipografía y esquinas de la página de confirmación.
   Lo usa i.html (la invitación) y el editor de Personalizar. Si el evento no tiene marca, no cambia nada. */
var Marca = (function () {
  var FUENTES = [
    ['Con mucha personalidad', ['Shrikhand', 'Bagel Fat One', 'Rubik Mono One', 'Bungee', 'Monoton', 'Righteous', 'Lobster']],
    ['Modernas', ['Montserrat', 'Poppins', 'Syne', 'Unbounded', 'Outfit', 'Jost', 'Space Grotesk', 'Archivo Black', 'Bebas Neue', 'Anton']],
    ['Elegantes', ['Playfair Display', 'Cormorant Garamond', 'Cinzel', 'Italiana', 'DM Serif Display', 'Marcellus']],
    ['Manuscritas', ['Great Vibes', 'Parisienne', 'Dancing Script', 'Caveat', 'Sacramento']],
    ['Para leer cómodo', ['Inter', 'DM Sans', 'Nunito', 'Lora', 'Quicksand', 'Karla']]
  ];
  var BASE = { on: false, logo: '', logo_tam: 'm', logo_solo: true, principal: '#B8935A', encabezado: '#B8935A', fondo: '#F7F3EC', tarjeta: '#FFFFFF', letra: '#1E1B18',
    textura: '', tex_donde: 'ambos', tex_modo: 'cubrir', tex_tam: 220, tex_fuerza: 100, f_titulo: 'Cormorant Garamond', f_texto: 'Inter', f_titulo_arch: '', f_texto_arch: '', f_titulo_nom: '', f_texto_nom: '', esquinas: 'redondas' };
  var HEX = /^#[0-9a-f]{6}$/i, IMG = /^(data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+|https:\/\/[^\s"'()\\<>]+)$/, ARCH = /^data:font\/(woff2|woff|ttf|otf);base64,[A-Za-z0-9+\/=]+$/, NOM = /^[A-Za-z0-9][A-Za-z0-9 ]{1,39}$/;

  // Nada que venga guardado llega al CSS sin pasar por acá
  function limpiar(m) {
    m = m || {}; var r = Object.assign({}, BASE);
    r.on = m.on === true; r.logo_solo = m.logo_solo !== false;
    ['principal', 'encabezado', 'fondo', 'tarjeta', 'letra'].forEach(function (k) { if (HEX.test(m[k] || '')) r[k] = m[k]; });
    ['logo', 'textura'].forEach(function (k) { if (IMG.test(m[k] || '')) r[k] = m[k]; });
    ['f_titulo_arch', 'f_texto_arch'].forEach(function (k) { if (ARCH.test(m[k] || '')) r[k] = m[k]; });
    ['f_titulo', 'f_texto'].forEach(function (k) { if (NOM.test(m[k] || '')) r[k] = m[k]; });
    ['f_titulo_nom', 'f_texto_nom'].forEach(function (k) { r[k] = String(m[k] || '').slice(0, 60); });
    if (['s', 'm', 'l'].indexOf(m.logo_tam) >= 0) r.logo_tam = m.logo_tam;
    if (['ambos', 'fondo', 'encabezado'].indexOf(m.tex_donde) >= 0) r.tex_donde = m.tex_donde;
    if (['repetir', 'cubrir'].indexOf(m.tex_modo) >= 0) r.tex_modo = m.tex_modo;
    if (['redondas', 'suaves', 'rectas'].indexOf(m.esquinas) >= 0) r.esquinas = m.esquinas;
    if (m.tex_tam != null && isFinite(m.tex_tam)) r.tex_tam = Math.max(40, Math.min(600, +m.tex_tam));
    if (m.tex_fuerza != null && isFinite(m.tex_fuerza)) r.tex_fuerza = Math.max(5, Math.min(100, +m.tex_fuerza));
    return r;
  }
  function lum(h) { var n = [1, 3, 5].map(function (i) { var c = parseInt(h.substr(i, 2), 16) / 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }); return .2126 * n[0] + .7152 * n[1] + .0722 * n[2]; }
  function contraste(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  /* Letra que mejor se lee sobre un color. El blanco se prefiere mientras se lea bien. */
  function sobre(c, letra) { if (contraste(c, '#ffffff') >= 4) return '#ffffff'; return letra && contraste(c, letra) >= 4.5 ? letra : contraste(c, '#1a1512') > contraste(c, '#ffffff') ? '#1a1512' : '#ffffff'; }
  function pedirFuente(n) {   // baja la tipografía de Google una sola vez
    var id = 'gf-' + n.replace(/ /g, '-'), l = document.getElementById(id);
    if (l) return l._p;
    l = document.createElement('link'); l.id = id; l.rel = 'stylesheet';
    l._p = new Promise(function (ok) { l.onload = function () { ok(true); }; l.onerror = function () { ok(false); l.remove(); }; });
    l.href = 'https://fonts.googleapis.com/css?family=' + encodeURIComponent(n).replace(/%20/g, '+') + ':400,600,700&display=swap';
    document.head.appendChild(l); return l._p;
  }
  var VARIAS = /^(Montserrat|Poppins|Syne|Unbounded|Outfit|Jost|Space Grotesk|Playfair Display|Cormorant Garamond|Cinzel|Dancing Script|Caveat|Inter|DM Sans|Nunito|Lora|Quicksand|Karla)$/;   // las que tienen negrita propia
  /* Con la textura en toda la página, el encabezado es transparente: una sola imagen, sin corte */
  function colorEncabezado(m) { return m.textura && m.tex_donde === 'ambos' ? m.fondo : m.encabezado; }
  function css(m) {
    var B = 'body.marca', s = '', tex = function (sel) {
      return sel + '{content:"";position:' + (sel.indexOf('hero') > 0 ? 'absolute' : 'fixed') + ';inset:0;pointer-events:none;z-index:' + (sel.indexOf('hero') > 0 ? 0 : -1) + ';opacity:' + m.tex_fuerza / 100 + ';background:url("' + m.textura + '") center/' + (m.tex_modo === 'cubrir' ? 'cover no-repeat' : m.tex_tam + 'px auto repeat') + '}';
    };
    [['T', 'f_titulo'], ['B', 'f_texto']].forEach(function (x) { if (m[x[1] + '_arch']) s += '@font-face{font-family:"Marca' + x[0] + '";src:url("' + m[x[1] + '_arch'] + '");font-display:swap}'; });
    var sF = sobre(m.fondo, m.letra), enc = colorEncabezado(m), peso = !m.f_titulo_arch && VARIAS.test(m.f_titulo) ? 700 : 400, r = { redondas: null, suaves: [8, 6], rectas: [0, 0] }[m.esquinas];
    s += B + '{--ac:' + m.principal + ';--acT:' + sobre(m.principal, m.letra) + ';--bg:' + m.fondo + ';--card:' + m.tarjeta + ';--txt:' + m.letra + ';--ict:' + m.letra +
      ';--sub:color-mix(in srgb,' + m.letra + ' 74%,' + m.tarjeta + ');--line:color-mix(in srgb,' + m.letra + ' 20%,' + m.tarjeta + ');--okT:' + (contraste('#1F8A4C', m.tarjeta) >= 4 ? '#1F8A4C' : m.letra) + '}' +
      B + '{--fT:' + (m.f_titulo_arch ? '"MarcaT"' : '"' + m.f_titulo + '"') + ',Georgia,serif;--fB:' + (m.f_texto_arch ? '"MarcaB"' : '"' + m.f_texto + '"') + ',system-ui,sans-serif}' +
      B + ' .hero{background:' + m.encabezado + '}' + (m.textura && m.tex_donde === 'ambos' ? B + ' .hero.sinFoto{background:none}' : '') +
      B + ' .hero.sinFoto{color:' + sobre(enc, m.letra) + ';align-items:center;min-height:300px}' + B + ' .hero.sinFoto::after{display:none}' +
      B + ' .hero .in{padding-bottom:52px}' + B + ' .hero h1{font-weight:' + peso + ';font-size:clamp(34px,11vw,50px);overflow-wrap:break-word}' + B + ' .hero .fecha{border-color:currentColor;backdrop-filter:none}' +
      B + ' h2{font-weight:' + peso + ';font-size:26px}' + B + ' .alias{color:' + sF + '}' +
      B + ' #firma>.firma,' + B + ' .pie{color:' + sF + ';opacity:1;background:' + m.fondo + ';width:fit-content;margin-left:auto;margin-right:auto;padding:8px 16px;border-radius:12px}' +
      (sF === '#ffffff' ? B + ' .firma img{filter:brightness(0) invert(1);opacity:1}' : '') +
      B + ' #hLogo{position:static;display:block;object-fit:contain;margin:0 auto 14px;width:auto;height:auto;max-width:' + { s: 150, m: 220, l: 310 }[m.logo_tam] + 'px;max-height:' + { s: 110, m: 170, l: 250 }[m.logo_tam] + 'px}' +
      B + '.logoSolo .hero h1{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}';
    if (r) s += B + ' .card{border-radius:' + r[0] + 'px}' + ['.btn', '.sino button', '.chips button', '.campo', '.acc a', '.acc button', '.sumar', '.info .ic', '.regI .ic', '.alias', '.aviso', '.err', '.hero .fecha', '.firma', '.pie'].map(function (x) { return B + ' ' + x; }).join(',') + '{border-radius:' + r[1] + 'px!important}';
    if (m.textura) { if (m.tex_donde !== 'encabezado') s += tex(B + '::before') + '@media(min-width:700px){' + B + ' .barra{background:none}}'; if (m.tex_donde === 'encabezado') s += tex(B + ' .hero.sinFoto::before'); }
    return s;
  }
  function aplicar(x) {
    var m = limpiar(x), st = document.getElementById('marcaCss'), lg = document.getElementById('hLogo');
    document.body.classList.toggle('marca', m.on); document.body.classList.toggle('logoSolo', m.on && !!m.logo && m.logo_solo);
    if (lg) { lg.classList.toggle('oculto', !(m.on && m.logo)); if (m.on && m.logo) lg.src = m.logo; else lg.removeAttribute('src'); }
    if (!m.on) { if (st) st.remove(); return m; }
    ['f_titulo', 'f_texto'].forEach(function (k) { if (!m[k + '_arch']) pedirFuente(m[k]); });
    if (!st) { st = document.createElement('style'); st.id = 'marcaCss'; document.head.appendChild(st); }
    st.textContent = css(m); return m;
  }
  return { FUENTES: FUENTES, BASE: BASE, limpiar: limpiar, contraste: contraste, colorEncabezado: colorEncabezado, sobre: sobre, pedirFuente: pedirFuente, aplicar: aplicar };
})();
