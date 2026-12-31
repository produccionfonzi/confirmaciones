/* Carga de invitados: la plantilla, cómo se entiende lo que subió el cliente, qué hay que revisar y qué cambia respecto de lo ya cargado. */
var CL = (function () {
  'use strict';
  var EDADES = ['Adulto', 'Adolescente', 'Niño'], TOPE_GRUPO = 30, TOPE_FILAS = 3000;
  var COLS = [['nombre', 'Nombre', 24], ['apellido', 'Apellido', 26], ['grupo', 'Familia o grupo', 30], ['edad', 'Edad', 16], ['tel', 'WhatsApp (opcional)', 24]];
  function norm(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9ñ]+/g, ' ').trim(); }
  function claveG(t) { return norm(t).replace(/^(flia|fam|flia familia)\b/, 'familia'); }
  function xe(t) { return String(t == null ? '' : t).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function nc(p) { return (p.nombre + ' ' + p.apellido).trim(); }

  // ───────── plantilla
  var EJ = [['Laura', 'Pérez', 'Familia Pérez', 'Adulto', '11 5555 1234'], ['Diego', 'Pérez', 'Familia Pérez', 'Adulto', ''], ['Tomi', 'Pérez', 'Familia Pérez', 'Niño', ''], ['Marta', 'Gómez', '', 'Adulto', '11 5555 9876'], ['Nico', 'Sosa', 'Nico y acompañante', 'Adulto', ''], ['Acompañante', '', 'Nico y acompañante', 'Adulto', '']];
  function hojaXml(tit, ayuda, filas, vacias, valida) {
    var L = 'ABCDE', n0 = 4, tot = Math.max(filas.length + vacias, 1), h = '';
    function c(k, n, t, s) { return t === '' || t == null ? '<c r="' + L[k] + n + '" s="' + s + '"/>' : '<c r="' + L[k] + n + '" s="' + s + '" t="inlineStr"><is><t xml:space="preserve">' + xe(t) + '</t></is></c>'; }
    h += '<row r="1" ht="30" customHeight="1">' + c(0, 1, tit, 1) + '</row><row r="2" ht="50" customHeight="1">' + c(0, 2, ayuda, 2) + '</row>';
    h += '<row r="3" ht="26" customHeight="1">' + COLS.map(function (x, k) { return c(k, 3, x[1], 3); }).join('') + '</row>';
    for (var i = 0; i < tot; i++) { var f = filas[i] || []; h += '<row r="' + (n0 + i) + '" ht="20" customHeight="1">' + COLS.map(function (_, k) { return c(k, n0 + i, f[k], 4); }).join('') + '</row>'; }
    var fin = n0 + tot - 1;
    function dv(k, t, m) { return '<dataValidation ' + (k === 3 ? 'type="list" errorStyle="warning" showErrorMessage="1" errorTitle="Edad" error="Elegí Adulto, Adolescente o Niño." ' : '') + 'allowBlank="1" showInputMessage="1" promptTitle="' + xe(t) + '" prompt="' + xe(m) + '" sqref="' + L[k] + n0 + ':' + L[k] + fin + '">' + (k === 3 ? '<formula1>"' + EDADES.join(',') + '"</formula1>' : '') + '</dataValidation>'; }
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView showGridLines="0" workbookViewId="0"' + (valida ? ' tabSelected="1"' : '') + '><pane ySplit="3" topLeftCell="A4" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A4" sqref="A4"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="20"/><cols>' +
      COLS.map(function (x, k) { return '<col min="' + (k + 1) + '" max="' + (k + 1) + '" width="' + x[2] + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' + h + '</sheetData><mergeCells count="2"><mergeCell ref="A1:E1"/><mergeCell ref="A2:E2"/></mergeCells>' +
      (valida ? '<dataValidations count="3">' + dv(2, 'Familia o grupo', 'Los que reciben la misma invitación llevan el mismo nombre acá. Si va solo, dejalo vacío.') + dv(3, 'Edad', 'Elegí de la lista. Si lo dejás vacío, es adulto.') + dv(4, 'WhatsApp', 'Es opcional. Alcanza con uno por familia.') + '</dataValidations>' : '') +
      '<pageMargins left="0.5" right="0.5" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape"/><ignoredErrors><ignoredError sqref="E' + n0 + ':E' + fin + '" numberStoredAsText="1"/></ignoredErrors></worksheet>';
  }
  function plantilla(evento, personas) {
    var ns = 'http://schemas.openxmlformats.org/', X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    var borde = '<border><left style="thin"><color rgb="FFE5E1DA"/></left><right style="thin"><color rgb="FFE5E1DA"/></right><top style="thin"><color rgb="FFE5E1DA"/></top><bottom style="thin"><color rgb="FFE5E1DA"/></bottom><diagonal/></border>';
    return XL.armar([
      { nombre: '[Content_Types].xml', xml: X + '<Types xmlns="' + ns + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
      { nombre: '_rels/.rels', xml: X + '<Relationships xmlns="' + ns + 'package/2006/relationships"><Relationship Id="rId1" Type="' + ns + 'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { nombre: 'xl/workbook.xml', xml: X + '<workbook xmlns="' + ns + 'spreadsheetml/2006/main" xmlns:r="' + ns + 'officeDocument/2006/relationships"><bookViews><workbookView activeTab="0"/></bookViews><sheets><sheet name="Invitados" sheetId="1" r:id="rId1"/><sheet name="Ejemplo" sheetId="2" r:id="rId2"/></sheets></workbook>' },
      { nombre: 'xl/_rels/workbook.xml.rels', xml: X + '<Relationships xmlns="' + ns + 'package/2006/relationships"><Relationship Id="rId1" Type="' + ns + 'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + ns + 'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="' + ns + 'officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { nombre: 'xl/styles.xml', xml: X + '<styleSheet xmlns="' + ns + 'spreadsheetml/2006/main"><fonts count="4"><font><sz val="12"/><color rgb="FF1C1C1E"/><name val="Calibri"/></font><font><b/><sz val="18"/><color rgb="FF1C1C1E"/><name val="Calibri"/></font><font><sz val="12"/><color rgb="FF6E5430"/><name val="Calibri"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1C1C1E"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF6EFE3"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' + borde + '</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
        '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="2" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="3" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' },
      { nombre: 'xl/worksheets/sheet1.xml', xml: hojaXml('Lista de invitados · ' + evento, 'Una persona por fila. Los que reciben la misma invitación llevan el mismo nombre en "Familia o grupo". Cuando termines, guardá el archivo y subilo en la misma página de donde lo bajaste.', (personas || []).map(function (p) { return [p.nombre, p.apellido, p.solo ? '' : p.grupo, p.edad, p.tel]; }), personas && personas.length ? 200 : 500, true) },
      { nombre: 'xl/worksheets/sheet2.xml', xml: hojaXml('Ejemplo', 'Así se completa. Esta hoja es solo para mirar: lo que haya acá no se carga.', EJ, 0, false) }
    ]);
  }

  // ───────── entender el archivo
  var SIN = [['junto', /^(nombre (y |e )?apellidos?|apellidos? (y |e )?nombres?|nombre completo|invitados?)$/], ['nombre', /^nombres?$/], ['apellido', /^apellidos?$/], ['grupo', /^(familia o grupo|grupo|familia|invitacion|familia grupo)$/], ['edad', /^(edad|categoria|menor|tipo)$/], ['tel', /^(whatsapp( opcional)?|telefono|celular|cel|tel|wsp)$/]];
  function encabezado(filas) {
    for (var i = 0; i < Math.min(filas.length, 20); i++) { var m = {};
      filas[i].celdas.forEach(function (c, k) { var t = norm(c); SIN.some(function (s) { if (s[1].test(t) && m[s[0]] == null) { m[s[0]] = k; if (s[0] === 'junto') m.alReves = /^apellido/.test(t); return true; } return false; }); });
      if (m.nombre != null || (m.junto != null && Object.keys(m).length > 2)) return { i: i, m: m }; }
    return null;
  }
  var PART = ['de', 'del', 'la', 'las', 'los', 'da', 'di', 'do', 'dos', 'van', 'von', 'san', 'mac', 'mc'];
  function partir(t) { var w = t.split(' ').filter(Boolean); if (w.length < 2) return [t, '']; var k = w.length - 1; while (k - 1 >= 1 && PART.indexOf(w[k - 1].toLowerCase()) >= 0) k--; return [w.slice(0, k).join(' '), w.slice(k).join(' ')]; }
  function prolijo(t) { if (t.length < 3 || t !== t.toUpperCase() || t === t.toLowerCase()) return t;
    return t.toLowerCase().split(' ').map(function (w, i) { return i && PART.indexOf(w) >= 0 && ['mac', 'mc', 'san'].indexOf(w) < 0 ? w : w.replace(/(^|['’\-])(\S)/g, function (_, a, b) { return a + b.toUpperCase(); }); }).join(' '); }
  function edadDe(t) { var n = norm(t); if (!n || /^(adult[oa]s?|mayor|no)$/.test(n)) return 'Adulto'; if (/^(adolescentes?|adol|teen)$/.test(n)) return 'Adolescente'; if (/^(ni[nñ][oa]s?|nene|nena|chic[oa]|bebe)$/.test(n)) return 'Niño'; return ''; }
  function interpretar(hojas) {
    var op = hojas.filter(function (h) { return !/^ejemplo/.test(norm(h.nombre)); }).map(function (h) { return { h: h, e: encabezado(h.filas) }; }).filter(function (x) { return x.e; });
    if (!op.length) throw Object.assign(new Error('plantilla'), { cod: 'plantilla' });
    var x = op.filter(function (o) { return /^invitados/.test(norm(o.h.nombre)); })[0] || op[0], m = x.e.m, ps = [], sep = 0;
    x.h.filas.slice(x.e.i + 1).forEach(function (f) {
      function v(k) { return m[k] == null ? '' : (f.celdas[m[k]] || ''); }
      var nom = v('nombre'), ape = v('apellido'), partido = false;
      if (m.nombre == null) { var j = v('junto'), co = j.split(','); if (co.length === 2) { ape = co[0].trim(); nom = co[1].trim(); } else if (m.alReves) { var w = j.split(' '); ape = w[0] || ''; nom = w.slice(1).join(' '); partido = !!j; } else { var q = partir(j); nom = q[0]; ape = q[1]; partido = !!ape; } }
      else if (nom && !ape && nom.indexOf(' ') > 0 && !/^acompa/.test(norm(nom))) { var q2 = partir(nom); nom = q2[0]; ape = q2[1]; partido = true; }
      var g = v('grupo'), tel = v('tel'), ed = v('edad');
      if (!nom && !ape && !g && !tel) return;                                  // fila vacía (aunque tenga la edad elegida)
      if (partido) sep++;
      ps.push({ id: 'f' + f.n, fila: f.n, nombre: prolijo(nom).slice(0, 60), apellido: prolijo(ape).slice(0, 60), grupo: prolijo(g).slice(0, 100), edad: edadDe(ed), edadTxt: ed.slice(0, 30), tel: tel.slice(0, 40), partido: partido });
    });
    if (!ps.length) throw Object.assign(new Error('sinfilas'), { cod: 'sinfilas' });
    if (ps.length > TOPE_FILAS) throw Object.assign(new Error('muchas'), { cod: 'muchas' });
    return ps;
  }
  function esAcomp(p) { return /^acompanante/.test(norm(p.nombre)) && !p.apellido; }

  // ───────── agrupar: una invitación por grupo
  function agrupar(ps) {
    var gs = [], por = {};
    ps.forEach(function (p) { var k = p.grupo ? 'g ' + claveG(p.grupo) : 'p ' + p.id, g = por[k];
      if (!g) { g = por[k] = { clave: k, nombre: p.grupo || nc(p) || 'Sin nombre', solo: !p.grupo, personas: [] }; gs.push(g); } g.personas.push(p); });
    return gs;
  }
  function telDe(g) { var t = ''; g.personas.forEach(function (p) { if (!t && p.tel) t = p.tel; }); return t; }
  function telMal(t) { var d = t.replace(/\D/g, ''); return !!t && (d.length < 8 || d.length > 15); }

  // ───────── qué hay que revisar. traba = no deja enviar. ok = lo que el cliente ya dijo que está bien
  function revisar(ps, ok) {
    var r = [], visto = {}, ant = null; ok = ok || {};
    function p(tipo, x, o) { var a = Object.assign({ tipo: tipo, id: x.id, persona: x, k: tipo + ':' + x.id }, o); if (a.traba || !ok[a.k]) r.push(a); }
    ps.forEach(function (x) {
      if (!x.nombre) p('nombre', x, { traba: true });
      if (!x.edad) p('edad', x, { traba: true });
      if (x.nombre && !x.apellido && !esAcomp(x)) p('apellido', x);
      if (esAcomp(x) && !x.grupo) p('acomp', x, { traba: true });
      if (telMal(x.tel)) p('tel', x);
      if (x.nombre && !esAcomp(x)) { var k = norm(nc(x)); if (visto[k] && x.apellido) p('repetido', x, { otra: visto[k] }); else visto[k] = x; }
      if (!x.grupo && ant && ant.grupo && x.apellido && norm(ant.apellido) === norm(x.apellido)) p('suelto', x, { grupo: ant.grupo });
      ant = x.grupo ? x : (ant && norm(ant.apellido) === norm(x.apellido) ? ant : null);
    });
    agrupar(ps).forEach(function (g) { if (g.personas.length > TOPE_GRUPO) p('grande', g.personas[0], { traba: true, grupo: g.nombre, n: g.personas.length }); });
    var pt = ps.filter(function (x) { return x.partido; }); if (pt.length && !ok['partido:todos']) r.push({ tipo: 'partido', k: 'partido:todos', id: '', lista: pt });
    return r.sort(function (a, b) { return (b.traba ? 1 : 0) - (a.traba ? 1 : 0); });
  }
  function resumen(ps) { var c = { personas: ps.length, invitaciones: agrupar(ps).length, Adulto: 0, Adolescente: 0, 'Niño': 0 }; ps.forEach(function (p) { if (p.edad) c[p.edad]++; }); return c; }

  // ───────── contra lo que ya está cargado: se suma y se corrige, nunca se borra solo
  function claves(ps) { var n = {}; return ps.map(function (p) { var b = esAcomp(p) ? 'acomp ' + claveG(p.grupo) : norm(nc(p)); n[b] = (n[b] || 0) + 1; return b + '#' + n[b]; }); }
  function comparar(cargadas, nuevas) {
    var kc = claves(cargadas), kn = claves(nuevas), m = {}, r = { nuevas: [], cambios: [], faltan: [], libres: [], fuera: [], iguales: 0 }, primero = {};
    agrupar(nuevas).forEach(function (g) { g.personas.some(function (p) { return p.tel && (primero[p.id] = 1); }); });   // un WhatsApp por invitación: cuenta el primero
    cargadas.forEach(function (p, i) { m[kc[i]] = p; });
    nuevas.forEach(function (p, i) { var a = m[kn[i]]; if (!a) return r.nuevas.push(p); if (a.fuera) return r.fuera.push(a); var c = [];
      if (!a.libre && a.edad !== p.edad) c.push({ campo: 'edad', titulo: 'Edad', antes: a.edad, despues: p.edad });
      if (primero[p.id] && !a.libre && a.tel.replace(/\D/g, '') !== p.tel.replace(/\D/g, '')) c.push({ campo: 'tel', titulo: 'WhatsApp', antes: a.tel || 'sin número', despues: p.tel });
      if (claveG(a.grupo) !== claveG(p.grupo)) c.push({ campo: 'grupo', titulo: 'Grupo', antes: a.grupo || 'va solo', despues: p.grupo || 'va solo' });
      if (c.length) r.cambios.push({ persona: a, cambios: c }); else r.iguales++; });
    cargadas.forEach(function (p, i) { if (kn.indexOf(kc[i]) >= 0 || p.fuera) return; (p.libre ? r.libres : p.puerta ? [] : r.faltan).push(p); });
    return r;
  }
  // ───────── de la plataforma a esta pantalla: una fila por persona, y una "Acompañante" por cada lugar libre
  function deGrupos(grupos, edad) {
    var r = [];
    grupos.forEach(function (g) {
      var act = g.invitados.filter(function (i) { return !i.fuera && String(i.nombre || '').trim(); }), solo = g.cupo === 1 && act.length === 1 && norm(g.nombre) === norm(nc({ nombre: act[0].nombre, apellido: act[0].apellido || '' }));
      function fila(o) { r.push(Object.assign({ gid: g.id, apellido: '', grupo: solo ? '' : g.nombre, edad: 'Adulto', tel: g.telefono || '', fuera: !!g.fuera }, o)); }
      g.invitados.forEach(function (i) { if (String(i.nombre || '').trim()) fila({ id: i.id, nombre: i.nombre, apellido: i.apellido || '', edad: edad(i), fuera: !!(g.fuera || i.fuera), puerta: !!i.puerta }); });
      for (var k = act.length; k < g.cupo && !g.fuera; k++) fila({ id: 'libre' + k + g.id, nombre: 'Acompañante', libre: true });
    });
    return r;
  }
  /** Lo que se le pide a la base (panel_carga_aplicar). Nada se borra ni se cambia de grupo solo. */
  function paraAplicar(cargadas, nuevas, d) {
    var p = { grupos: [], sumar: [], cambios: [] }, por = {}, sueltas = [];
    d.cambios.forEach(function (x) { var o = {}; x.cambios.forEach(function (c) { if (c.campo === 'edad') o.categoria = c.despues; if (c.campo === 'tel') o.telefono = c.despues; }); if (!x.persona.libre && Object.keys(o).length) p.cambios.push(Object.assign({ id: x.persona.id }, o)); });
    cargadas.forEach(function (c) { if (c.grupo && !c.fuera) por[claveG(c.grupo)] = por[claveG(c.grupo)] || c; });
    agrupar(d.nuevas).forEach(function (g) {
      var a = !g.solo && por[claveG(g.nombre)]; if (!a) { sueltas = sueltas.concat(g.personas); return; }
      var im = paraImportar(g.personas)[0], n = im.invitados.length, libres = d.libres.filter(function (f) { return f.gid === a.gid; }).length, quien = cargadas.filter(function (c) { return c.gid === a.gid && !c.libre; })[0];
      p.sumar.push({ grupo_id: a.gid, libres: g.personas.length - n - Math.min(n, libres), invitados: im.invitados });   // el que tiene nombre ocupa un lugar que estaba libre
      if (!a.tel && im.telefono && quien) p.cambios.push({ id: quien.id, telefono: im.telefono });
    });
    p.grupos = paraImportar(sueltas); return p;
  }
  /** Lo mismo que ya recibe panel_importar: [{nombre, cupo, telefono, invitados: [{nombre, apellido, categoria}]}]. Los "Acompañante" quedan como lugar libre. */
  function paraImportar(ps) { return agrupar(ps).map(function (g) { return { nombre: g.nombre, cupo: g.personas.length, telefono: telDe(g), invitados: g.personas.filter(function (p) { return !esAcomp(p); }).map(function (p) { return { nombre: p.nombre, apellido: p.apellido, categoria: p.edad }; }) }; }); }
  return { EDADES: EDADES, plantilla: plantilla, interpretar: interpretar, revisar: revisar, agrupar: agrupar, resumen: resumen, comparar: comparar, deGrupos: deGrupos, paraAplicar: paraAplicar, paraImportar: paraImportar, nc: nc, telDe: telDe, esAcomp: esAcomp, edadDe: edadDe };
})();
