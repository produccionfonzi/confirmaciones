/* PDF con los QR de una familia: una hoja por persona, tamaño celular. Sin librerías (usa qrcode() de qr.js). Los QR van dibujados, no como foto: se ven nítidos con cualquier zoom.
   No lleva ninguna marca, así sirve también en coproducciones. */
function qrPdf(evento, sub, pases) {
  var W = 298, H = 420, objs = [], pags = [];
  // Helvetica con acentos (WinAnsi): anchos reales de los caracteres 32 a 126 en Helvetica-Bold, para centrar
  var AN = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
  function ancho(t, s) { return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').split('').reduce(function (a, c) { return a + (AN[c.charCodeAt(0) - 32] || 556); }, 0) * s / 1000; }
  function lat(t) { return String(t).normalize('NFC').split('').map(function (c) { var n = c.charCodeAt(0); return n < 32 || n > 255 ? '?' : c === '(' || c === ')' || c === '\\' ? '\\' + c : c; }).join(''); }
  function texto(t, y, max, gris) { var s = max; while (s > 8 && ancho(t, s) > W - 36) s -= .5; return 'BT ' + (gris ? '0.39 0.39 0.42 rg' : '0.11 0.11 0.12 rg') + ' /F' + (gris ? 2 : 1) + ' ' + s + ' Tf ' + ((W - ancho(t, s)) / 2).toFixed(1) + ' ' + y + ' Td (' + lat(t) + ') Tj ET\n'; }
  pases.forEach(function (p, k) {
    var q = qrcode(0, 'M'); q.addData(p.codigo); q.make();
    var n = q.getModuleCount(), L = 210, m = L / n, x0 = (W - L) / 2, y0 = 78, c = '0 g\n';
    for (var f = 0; f < n; f++) for (var i = 0; i < n; i++) if (q.isDark(f, i)) { var j = i; while (j + 1 < n && q.isDark(f, j + 1)) j++; c += (x0 + i * m).toFixed(2) + ' ' + (y0 + (n - 1 - f) * m).toFixed(2) + ' ' + ((j - i + 1) * m).toFixed(2) + ' ' + (m + .02).toFixed(2) + ' re\n'; i = j; }
    c += 'f\n' + texto(evento, 378, 14) + (sub ? texto(sub, 361, 11, true) : '') + texto(p.nombre, 318, 25) + texto('Entra 1 persona' + (pases.length > 1 ? '. QR ' + (k + 1) + ' de ' + pases.length : ''), 299, 12, true) + texto(p.codigo, 54, 12, true) + texto('Cada uno muestra el suyo en la entrada. Guardalo: adentro también se usa.', 30, 9.5, true);
    pags.push(c);
  });
  objs.push('<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Count ' + pags.length + '/Kids[' + pags.map(function (_, k) { return (5 + k * 2) + ' 0 R'; }).join(' ') + ']>>',
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>');
  pags.forEach(function (c, k) { objs.push('<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + W + ' ' + H + ']/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ' + (6 + k * 2) + ' 0 R>>', '<</Length ' + c.length + '>>stream\n' + c + 'endstream'); });
  var s = '%PDF-1.4\n', pos = []; objs.forEach(function (o, k) { pos.push(s.length); s += (k + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
  var x = s.length; s += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + pos.map(function (n) { return ('000000000' + n).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer<</Size ' + (objs.length + 1) + '/Root 1 0 R>>\nstartxref\n' + x + '\n%%EOF';
  var u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u;
}
