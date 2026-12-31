/* Leer y armar archivos de Excel (.xlsx) sin librerías. Un .xlsx es un zip con textos XML adentro.
   XL.armar([{nombre, xml}]) → Blob · XL.leer(File) → Promise [{nombre, filas: [{n, celdas: ['A','B'…]}]}] */
var XL = (function () {
  'use strict';
  var TOPE = 40 * 1024 * 1024, enc = new TextEncoder(), dec = new TextDecoder('utf-8');
  function falla(cod) { var e = new Error(cod); e.cod = cod; return e; }
  var T = null;
  function crc(b) { if (!T) { T = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; } }
    var r = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) r = T[(r ^ b[i]) & 255] ^ (r >>> 8); return (r ^ 0xFFFFFFFF) >>> 0; }

  // ───────── armar
  function zip(arch) {
    var partes = [], central = [], pos = 0;
    arch.forEach(function (a) {
      var nom = enc.encode(a.nombre), d = enc.encode(a.xml), c = crc(d);
      function cab(firma, extra) { var v = new DataView(new ArrayBuffer(firma === 0x04034b50 ? 30 : 46)), o = firma === 0x04034b50 ? 4 : 6; v.setUint32(0, firma, true); if (o === 6) v.setUint16(4, 20, true);
        v.setUint16(o, 20, true); v.setUint16(o + 2, 0x0800, true); v.setUint16(o + 4, 0, true); v.setUint16(o + 6, 0, true); v.setUint16(o + 8, 0x5C21, true);
        v.setUint32(o + 10, c, true); v.setUint32(o + 14, d.length, true); v.setUint32(o + 18, d.length, true); v.setUint16(o + 22, nom.length, true); if (extra != null) v.setUint32(42, extra, true); return new Uint8Array(v.buffer); }
      partes.push(cab(0x04034b50), nom, d); central.push(cab(0x02014b50, pos), nom); pos += 30 + nom.length + d.length;
    });
    var tam = central.reduce(function (s, x) { return s + x.length; }, 0), f = new DataView(new ArrayBuffer(22));
    f.setUint32(0, 0x06054b50, true); f.setUint16(8, arch.length, true); f.setUint16(10, arch.length, true); f.setUint32(12, tam, true); f.setUint32(16, pos, true);
    return new Blob(partes.concat(central, [new Uint8Array(f.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  // ───────── leer
  function inflar(b) {
    if (typeof DecompressionStream === 'undefined') return Promise.reject(falla('navegador'));
    var r = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), t = [], n = 0;
    return (function sigue() { return r.read().then(function (x) { if (x.done) { var o = new Uint8Array(n), p = 0; t.forEach(function (y) { o.set(y, p); p += y.length; }); return o; }
      n += x.value.length; if (n > TOPE) { r.cancel(); throw falla('grande'); } t.push(x.value); return sigue(); }); })();
  }
  function abrirZip(buf) {
    var v = new DataView(buf), u = new Uint8Array(buf), i = u.length - 22, fin = Math.max(0, u.length - 66000);
    while (i >= fin && v.getUint32(i, true) !== 0x06054b50) i--;
    if (i < fin || i < 0) throw falla('roto');
    var n = v.getUint16(i + 10, true), p = v.getUint32(i + 16, true), m = {};
    for (var k = 0; k < n; k++) {
      if (v.getUint32(p, true) !== 0x02014b50) throw falla('roto');
      var ln = v.getUint16(p + 28, true); m[dec.decode(u.subarray(p + 46, p + 46 + ln)).replace(/^\//, '')] = { met: v.getUint16(p + 10, true), tam: v.getUint32(p + 20, true), pos: v.getUint32(p + 42, true) };
      p += 46 + ln + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return { hay: function (x) { return !!m[x]; }, xml: function (x) {
      var e = m[x]; if (!e) return Promise.resolve(null);
      var o = e.pos + 30 + v.getUint16(e.pos + 26, true) + v.getUint16(e.pos + 28, true), d = u.subarray(o, o + e.tam);
      return (e.met === 0 ? Promise.resolve(d) : inflar(d)).then(function (b) { var doc = new DOMParser().parseFromString(dec.decode(b), 'application/xml'); if (doc.getElementsByTagName('parsererror').length) throw falla('roto'); return doc; });
    } };
  }
  function tags(n, t) { return Array.prototype.slice.call(n.getElementsByTagNameNS('*', t)); }
  function texto(n) { return tags(n, 't').filter(function (t) { return t.parentNode.localName !== 'rPh'; }).map(function (t) { return t.textContent; }).join(''); }
  function col(ref) { var c = 0; for (var i = 0; i < ref.length; i++) { var k = ref.charCodeAt(i); if (k < 65 || k > 90) break; c = c * 26 + k - 64; } return c - 1; }
  function hoja(doc, sst) {
    var filas = [], porN = {}, ult = 0;
    tags(doc, 'row').forEach(function (r) {
      var n = +r.getAttribute('r') || ult + 1, cel = [], uc = -1; ult = n;
      tags(r, 'c').forEach(function (c) {
        var ref = c.getAttribute('r') || '', k = ref ? col(ref) : uc + 1, t = c.getAttribute('t'), v = tags(c, 'v')[0], s = ''; uc = k; if (k > 60) return;
        if (t === 's') s = v ? sst[+v.textContent] || '' : ''; else if (t === 'inlineStr') s = texto(c); else if (t === 'e') s = '';
        else if (t === 'str' || t === 'b') s = v ? v.textContent : ''; else if (v) { s = v.textContent; if (/^-?[\d.]+e[+]?\d+$/i.test(s)) s = Number(s).toLocaleString('en-US', { useGrouping: false, maximumFractionDigits: 0 }); }
        cel[k] = s.replace(/[\u00A0\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, ' ').replace(/\s+/g, ' ').trim();
      });
      for (var i = 0; i < cel.length; i++) if (cel[i] == null) cel[i] = '';
      var f = { n: n, celdas: cel }; filas.push(f); porN[n] = f;
    });
    // celdas combinadas: el valor vale para todas las filas que abarca (la gente combina la columna de la familia)
    tags(doc, 'mergeCell').forEach(function (m) { var x = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/.exec(m.getAttribute('ref') || ''); if (!x || +x[4] - +x[2] > 200 || x[1] !== x[3]) return;
      var k = col(x[1]), a = porN[x[2]], v = a && a.celdas[k]; if (v) for (var n = +x[2] + 1; n <= +x[4]; n++) if (porN[n] && !porN[n].celdas[k]) { while (porN[n].celdas.length < k) porN[n].celdas.push(''); porN[n].celdas[k] = v; } });
    return filas;
  }
  function leer(file) {
    if (file.size > 8 * 1024 * 1024) return Promise.reject(falla('grande'));
    return file.arrayBuffer().then(function (buf) {
      var u = new Uint8Array(buf.slice(0, 8));
      if (!u.length) throw falla('vacio');
      if (u[0] === 0xD0 && u[1] === 0xCF) throw falla('viejo');          // .xls viejo o Excel con contraseña
      if (u[0] !== 0x50 || u[1] !== 0x4B) throw falla('formato');
      var z = abrirZip(buf); if (!z.hay('xl/workbook.xml')) throw falla('formato');
      return Promise.all([z.xml('xl/workbook.xml'), z.xml('xl/_rels/workbook.xml.rels'), z.xml('xl/sharedStrings.xml')]).then(function (d) {
        var rel = {}, sst = d[2] ? tags(d[2], 'si').map(texto) : [];
        tags(d[1], 'Relationship').forEach(function (r) { var t = r.getAttribute('Target'); rel[r.getAttribute('Id')] = t.charAt(0) === '/' ? t.slice(1) : 'xl/' + t; });
        return tags(d[0], 'sheet').slice(0, 20).reduce(function (p, s) { return p.then(function (l) {
          var id = s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || s.getAttribute('r:id');
          return z.xml(rel[id]).then(function (x) { if (x) l.push({ nombre: s.getAttribute('name'), filas: hoja(x, sst) }); return l; }); }); }, Promise.resolve([]));
      });
    }).catch(function (e) { throw e.cod ? e : falla('roto'); });
  }
  return { armar: zip, leer: leer };
})();
