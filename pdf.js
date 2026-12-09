/* Fonzi · documentos para imprimir (listados, remitos, sobrantes, timing).
   Se arma el documento acá; si hay permiso, el Apps Script de Gastos lo pasa a PDF, lo guarda en la carpeta del evento
   en el Drive de Fonzi y vuelve para descargarse solo. Si no se puede (sin señal, sin permiso, cliente), se abre para imprimir / guardar como PDF.
   La marca Fonzi (logo y pie) va solo si el evento la tiene activada: en coproducciones no aparece nada de Fonzi. */
window.FzPdf = (function () {
  var LOGO = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function logo() {
    if (LOGO !== null) return Promise.resolve(LOGO);
    return fetch('logo-fonzi.png').then(function (r) { return r.blob(); }).then(function (b) {
      return new Promise(function (ok) { var fr = new FileReader(); fr.onload = function () { ok(LOGO = fr.result); }; fr.onerror = function () { ok(LOGO = ''); }; fr.readAsDataURL(b); });
    }).catch(function () { return (LOGO = ''); });
  }
  var CSS = '@page{size:A4;margin:12mm}body{font-family:Arial,Helvetica,sans-serif;color:#1C1C1E;font-size:11px;margin:0}' +
    '.cab{width:100%;border-collapse:collapse;border-bottom:2px solid #B8935A;margin-bottom:12px}.cab td{vertical-align:bottom;padding:0 0 8px}' +
    'h1{font-size:19px;margin:0}h2{font-size:13px;margin:14px 0 5px;padding:4px 7px;background:#F2EEE6;border-radius:4px}.sub{color:#64646A;font-size:11px;margin-top:3px}.gen{color:#8A8680;font-size:9px;text-align:right}' +
    'table.t{width:100%;border-collapse:collapse;margin-bottom:6px}.t th{background:#F2EEE6;text-align:left;font-size:9px;text-transform:uppercase;letter-spacing:.3px;padding:5px;color:#4A453E}' +
    '.t td{border-bottom:1px solid #E5E1DA;padding:5px;vertical-align:top}.t tr.alt td{background:#FAF8F4}.num{text-align:right;white-space:nowrap}.ck{width:13px;height:13px;border:1.5px solid #4A453E;display:inline-block}' +
    '.s{color:#64646A;font-size:9.5px}.tag{display:inline-block;border:1px solid #D6D2CA;border-radius:8px;padding:0 5px;font-size:9px;margin-left:3px;color:#4A453E}.tag.r{border-color:#E8B48A;color:#8A4A00}' +
    '.bloque{page-break-inside:avoid}.tot td{font-weight:bold;border-top:2px solid #1C1C1E;border-bottom:0}.resumen{margin:6px 0 10px;color:#4A453E}' +
    '.firmas{width:100%;margin-top:46px;border-collapse:collapse}.firmas td{border-top:1px solid #1C1C1E;padding-top:5px;font-size:10px;color:#64646A;width:30%}.firmas td.sp{border:0;width:5%}' +
    '.pie{margin-top:16px;color:#8A8680;font-size:8.5px;text-align:center}.par{margin-top:3px;padding:3px 6px;border-left:3px solid #B8935A;background:#FBF8F2}' +
    /* formato de los listados de siempre (planilla): barra negra, grilla, encabezado negro por bloque y fila Total gris */
    'table.barra{width:100%;border-collapse:collapse;background:#000;color:#fff;margin-bottom:3px}.barra td{padding:6px 9px;font-size:14px;font-weight:bold}.barra td.bs{text-align:right;font-size:10.5px;font-weight:normal;color:#E6E6E6}' +
    '.gen2{color:#6B6B70;font-size:9px;margin:0 0 9px}.gen2 b{color:#1C1C1E}' +
    'table.pl{width:100%;border-collapse:collapse;margin:0 0 12px;font-size:10.5px}.pl th,.pl td{border:1px solid #8E8E8E;padding:3px 5px;vertical-align:middle}' +
    '.pl th{background:#000;color:#fff;font-weight:normal;text-align:left;white-space:nowrap}.pl th.e{font-weight:bold;text-align:center}.pl .c{text-align:center}' +
    '.pl td.n{text-align:center;color:#4A4A4A;width:20px}.pl td.ap{font-weight:bold}.pl td.ok{width:22px}.pl td.r{color:#8A4A00;font-weight:bold}' +
    '.pl tr.tot td{background:#BFBFBF;font-weight:bold}.pl tr.le td{background:#E7E7E7;font-weight:bold;font-size:11px;padding:2px 6px}.pl tr.sep td{border:0;height:8px;padding:0}' +
    '.pl .con{color:#6B6B70;font-size:9px;font-weight:normal}.pl .ac{font-style:italic}.pl .sc{color:#8A4A00;font-size:8.5px;font-weight:bold}.pl .mo{color:#2D4A7A;font-size:9px}';
  /* o = { titulo, sub, marca, cuerpo, fecha (texto opcional), modelo (formato planilla de los listados), resumen (html corto debajo de la barra) } */
  /* v0.37: o.color = color del evento (acentos del documento); o.css = estilos extra */
  function extra(o) { var c = /^#[0-9a-f]{6}$/i.test(o.color || '') ? o.color : ''; return (c ? '.cab{border-bottom-color:' + c + '}h2{background:' + c + '1F;border-left:4px solid ' + c + '}.par{border-left-color:' + c + '}' : '') + (o.css || ''); }
  function documento(o, logoUri) {
    var d = new Date(), gen = 'Generado ' + d.toLocaleDateString('es-AR') + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    if (o.modelo) return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + esc(o.titulo) + '</title><style>' + CSS + extra(o) + '</style></head><body>' +
      (o.marca && logoUri ? '<div style="margin-bottom:6px"><img src="' + logoUri + '" style="height:30px" alt=""></div>' : '') +
      '<table class="barra"><tr><td>' + esc(o.titulo) + '</td><td class="bs">' + esc(o.sub || '') + '</td></tr></table>' +
      '<div class="gen2">' + (o.resumen ? o.resumen + ' · ' : '') + gen + '</div>' +
      o.cuerpo + (o.marca ? '<div class="pie">Fonzi Event Planners · fonzievents.com</div>' : '') + '</body></html>';
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + esc(o.titulo) + '</title><style>' + CSS + extra(o) + '</style></head><body>' +
      '<table class="cab"><tr>' + (o.marca && logoUri ? '<td style="width:120px"><img src="' + logoUri + '" style="height:34px" alt=""></td>' : '') +
      '<td><h1>' + esc(o.titulo) + '</h1>' + (o.sub ? '<div class="sub">' + esc(o.sub) + '</div>' : '') + '</td><td class="gen">' + gen + '</td></tr></table>' +
      o.cuerpo + (o.marca ? '<div class="pie">Fonzi Event Planners · fonzievents.com</div>' : '') + '</body></html>';
  }
  function bajar(b64, nombre) {
    var bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u], { type: 'application/pdf' })); a.download = nombre; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  function imprimir(html) {
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
    f.onload = function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (x) { } setTimeout(function () { f.remove(); }, 60000); };
    f.srcdoc = html;
  }
  /* o = { titulo, sub, marca, cuerpo, nombre, pedir: función que devuelve la promesa del permiso {token, url} (o null) }
     Devuelve una promesa: { drive: link } si se guardó en el Drive, { local: true } si se abrió para imprimir. */
  function generar(o) {
    return (o.marca ? logo() : Promise.resolve('')).then(function (lg) {
      var html = documento(o, lg), nombre = (o.nombre || o.titulo).replace(/[\\\/:*?"<>|]/g, '').slice(0, 110);
      var p = o.pedir ? o.pedir() : null;
      if (!p) { imprimir(html); return { local: true }; }
      return p.then(function (t) {
        if (!t || !t.url) throw new Error('sin url');
        return fetch(t.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ plat: 1, token: t.token, html: html, nombre: nombre }) }).then(function (r) { return r.json(); });
      }).then(function (j) { if (!j.ok) throw new Error(j.error || 'No se pudo generar el PDF.'); bajar(j.r.b64, j.r.nombre || nombre + '.pdf'); return { drive: j.r.link }; })
        .catch(function (e) { imprimir(html); return { local: true, error: e.message }; });
    });
  }
  /* el mismo documento, para la vista previa en pantalla */
  function armar(o) { return (o.marca ? logo() : Promise.resolve('')).then(function (lg) { return documento(o, lg); }); }
  return { generar: generar, esc: esc, documento: documento, armar: armar };
})();
