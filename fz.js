/* Fonzi · base común de las páginas nuevas (v0.38): mismo diseño en compu y celu, login, ayudas.
   Cada página define window.FZ_PAGE = { titulo, soloFonzi, arrancar(yo) } (puede ser después de cargar este archivo). */
(function () {
  var css = document.createElement('style');
  css.textContent = ':root{--bg:#F6F4F0;--line:#E5E1DA;--line2:#EFECE6;--txt:#1C1C1E;--sub:#64646A;--ok:#11663A;--okCl:#DDF3E5;--av:#6B4600;--avCl:#FFF1D6;--mal:#8C2116;--malCl:#FBE3E0;--az:#1F4A80;--azCl:#E3ECF8;--oro:#B8935A}' +
    '*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}body{margin:0;background:var(--bg);color:var(--txt);font-family:Inter,system-ui,sans-serif;font-size:15.5px;line-height:1.4}' +
    '.oculto{display:none!important}a{color:inherit}' +
    '.fzTop{background:#fff;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:15}.fzTop .w{max-width:1180px;margin:0 auto;padding:10px 16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}' +
    '.fzTop h1{font-size:20px;margin:0;flex:1;min-width:150px}main{max-width:1180px;margin:0 auto;padding:14px 16px 90px;display:flex;flex-direction:column;gap:14px}' +
    'h2{font-size:17px;margin:6px 0 0}h3{font-size:15.5px;margin:0}.sub{color:var(--sub);font-size:14px;margin:0}' +
    '.card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;min-width:0}' +
    '.g2{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));gap:12px}.g3{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px}' +
    '.g4{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,190px),1fr));gap:10px}' +
    '.fila{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.entre{justify-content:space-between}.sp{flex:1}' +
    '.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:10px 14px;border-radius:12px;border:1px solid var(--txt);background:var(--txt);color:#fff;font:inherit;font-weight:700;cursor:pointer;min-height:44px;text-decoration:none;white-space:nowrap}' +
    '.btn.sec{background:#fff;color:var(--txt);border-color:#D6D2CA}.btn.ok{background:#1F8A4C;border-color:#1F8A4C}.btn.rojo{background:var(--mal);border-color:var(--mal)}.btn.peq{min-height:34px;padding:5px 11px;font-size:14px}.btn:disabled{opacity:.55;cursor:default}' +
    'input,select,textarea{padding:10px 12px;border:1px solid #D6D2CA;border-radius:11px;font:inherit;background:#fff;width:100%;color:var(--txt)}textarea{min-height:80px;resize:vertical}' +
    'label.f{display:flex;flex-direction:column;gap:4px;font-size:13.5px;color:var(--sub);min-width:0}' +
    '.chip{display:inline-block;padding:3px 9px;border-radius:99px;font-size:12.5px;font-weight:700;background:#F0EEEA;white-space:nowrap}.chip.ok{background:var(--okCl);color:var(--ok)}.chip.av{background:var(--avCl);color:var(--av)}.chip.mal{background:var(--malCl);color:var(--mal)}.chip.az{background:var(--azCl);color:var(--az)}' +
    '.ayuda{font-size:13.5px;color:var(--sub)}.aviso{padding:10px 13px;border-radius:12px;background:var(--avCl);color:var(--av);font-size:14.5px}.aviso.mal{background:var(--malCl);color:var(--mal)}.aviso.ok{background:var(--okCl);color:var(--ok)}' +
    '.vacio{text-align:center;color:var(--sub);padding:26px}.spin{display:inline-block;width:16px;height:16px;border:2px solid #D6D2CA;border-top-color:var(--txt);border-radius:50%;animation:fzg .8s linear infinite;vertical-align:-3px}@keyframes fzg{to{transform:rotate(360deg)}}' +
    '.nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}.nums>div{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px}.nums b{display:block;font-size:24px}.nums span{font-size:13px;color:var(--sub)}' +
    '.tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}.tabs::-webkit-scrollbar{display:none}.tabs button{border:1px solid #D6D2CA;background:#fff;border-radius:99px;padding:8px 13px;font:inherit;font-size:14px;cursor:pointer;white-space:nowrap}.tabs button.on{background:var(--txt);color:#fff;border-color:var(--txt);font-weight:700}' +
    'table.t{width:100%;border-collapse:collapse;font-size:14px}table.t th{text-align:left;color:var(--sub);font-weight:600;font-size:12.5px;padding:6px 8px;border-bottom:1px solid var(--line)}table.t td{padding:7px 8px;border-bottom:1px solid var(--line2);vertical-align:top}' +
    '.tw{overflow-x:auto}.barra{height:8px;border-radius:99px;background:var(--line2);overflow:hidden}.barra i{display:block;height:100%;border-radius:99px;background:#1F8A4C}' +
    '#fzToast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:var(--txt);color:#fff;padding:12px 18px;border-radius:12px;font-weight:600;z-index:90;max-width:92vw;text-align:center}#fzToast.mal{background:var(--mal)}' +
    '.fzM{position:fixed;inset:0;background:rgba(20,20,22,.45);z-index:80;display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;padding:4vh 10px}' +
    '.fzM .in{background:#fff;border-radius:18px;padding:16px;width:100%;max-width:640px;display:flex;flex-direction:column;gap:10px;margin-bottom:6vh}.fzM .x{margin-left:auto;background:none;border:0;font-size:22px;cursor:pointer;line-height:1}' +
    '.login{max-width:380px;margin:10vh auto 0;display:flex;flex-direction:column;gap:12px;text-align:center;padding:0 20px}' +
    '@media print{.noimp,.fzTop .btn,#fzNav{display:none!important}body{background:#fff}.card{break-inside:avoid;border-color:#ddd}main{padding:0}}';
  document.head.appendChild(css);
  function P() { return window.FZ_PAGE || {}; }
  window.$ = function (id) { return document.getElementById(id); };
  window.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var tT; window.toast = function (m, mal) { var t = $('fzToast'); if (!t) { t = document.createElement('div'); t.id = 'fzToast'; document.body.appendChild(t); } t.textContent = m; t.className = mal ? 'mal' : ''; t.style.display = ''; clearTimeout(tT); tT = setTimeout(function () { t.style.display = 'none'; }, mal ? 5000 : 2400); };
  window.plata = function (n) { return '$ ' + Math.round(+n || 0).toLocaleString('es-AR'); };
  var DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  window.fDia = function (iso) { if (!iso) return 'sin fecha'; var p = String(iso).slice(0, 10).split('-'), d = new Date(+p[0], +p[1] - 1, +p[2], 12); return DIAS[d.getDay()] + ' ' + d.getDate() + ' ' + MES[d.getMonth()]; };
  window.fLarga = function (iso) { if (!iso) return 'sin fecha'; var p = String(iso).slice(0, 10).split('-'); return fDia(iso) + ' ' + p[0]; };
  window.hhmm = function (t) { if (!t) return ''; var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };
  window.cuando = function (t) { if (!t) return ''; var d = new Date(t), h = new Date(); return (d.toDateString() === h.toDateString() ? 'hoy' : d.getDate() + '/' + (d.getMonth() + 1)) + ' ' + hhmm(t); };
  window.hoyIso = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  window.dias = function (iso) { if (!iso) return null; var p = String(iso).slice(0, 10).split('-'), a = new Date(+p[0], +p[1] - 1, +p[2]), h = new Date(); h.setHours(0, 0, 0, 0); return Math.round((a - h) / 864e5); };

  window.sb = window.supabase.createClient(FZ.url, FZ.key);
  window.rpc = function (fn, a) { return sb.rpc(fn, a || {}).then(function (r) { if (r.error) throw new Error(r.error.message); if (r.data && r.data.error) throw new Error(r.data.error); return r.data; }); };
  window.cargando = function (el) { (typeof el === 'string' ? $(el) : el).innerHTML = '<div class="vacio"><span class="spin"></span></div>'; };
  window.modal = function (html, ancho) { var m = document.createElement('div'); m.className = 'fzM'; m.innerHTML = '<div class="in"' + (ancho ? ' style="max-width:' + ancho + 'px"' : '') + '>' + html + '</div>';
    m.cerrar = function () { m.remove(); document.body.style.overflow = ''; }; m.onclick = function (e) { if (e.target === m) m.cerrar(); }; document.body.appendChild(m); document.body.style.overflow = 'hidden';
    var x = m.querySelector('.x'); if (x) x.onclick = m.cerrar; return m; };
  window.wa = function (tel, txt) { var n = String(tel || '').replace(/\D/g, ''); if (n && n.length <= 10) n = '549' + n.replace(/^0/, '').replace(/^15/, ''); return 'https://wa.me/' + n + (txt ? '?text=' + encodeURIComponent(txt) : ''); };
  window.estrellas = function (n) { n = Math.round(+n || 0); return n ? '★★★★★'.slice(0, n) + '<span style="color:#D6D2CA">' + '★★★★★'.slice(0, 5 - n) + '</span>' : ''; };
  // 1 a 5 → 0 a 100
  window.pts = function (a) { var v = a.filter(function (x) { return x != null && x !== ''; }).map(Number); return v.length ? Math.round(v.reduce(function (s, x) { return s + x; }, 0) / v.length / 5 * 100) : null; };
  window.colorPts = function (p) { return p == null ? '' : p >= 80 ? 'ok' : p >= 60 ? 'av' : 'mal'; };

  function mailDe(u) { u = String(u || '').trim().toLowerCase(); return u.indexOf('@') >= 0 ? u : u + '@staff.fonzievents.com'; }
  function acceso(d) { return fetch(FZ.url.replace(/\/+$/, '') + '/functions/v1/staff-acceso', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: FZ.key, Authorization: 'Bearer ' + FZ.key }, body: JSON.stringify(d) })
    .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.error) throw new Error(j.error || 'No pude entrar.'); return j; }); }); }
  function login(msg) {
    document.body.insertAdjacentHTML('afterbegin', '<section class="login" id="fzLogin"><img src="logo-fonzi.png" alt="Fonzi" style="width:170px;margin:0 auto"><div style="font-size:13px;letter-spacing:3px;color:var(--sub);font-weight:700">' + esc((P().titulo || '').toUpperCase()) + '</div>' +
      '<input id="lgU" placeholder="Usuario o mail" autocomplete="username" autocapitalize="none" spellcheck="false"><input id="lgC" type="password" placeholder="Contraseña" autocomplete="current-password"><button class="btn" id="lgB">Entrar</button><div id="lgM">' + (msg || '') + '</div></section>');
    try { $('lgU').value = localStorage.getItem('acr_usuario') || ''; } catch (x) {}
    $('lgC').onkeydown = function (e) { if (e.key === 'Enter') $('lgB').click(); };
    $('lgB').onclick = function () { var u = $('lgU').value.trim(), c = $('lgC').value, b = this; if (!u || !c) return; b.disabled = true; try { localStorage.setItem('acr_usuario', u); } catch (x) {}
      function con() { return sb.auth.signInWithPassword({ email: mailDe(u), password: c }).then(function (r) { if (r.error) throw r.error; }); }
      con().catch(function (e) { if (u.indexOf('@') >= 0 || !/invalid/i.test(e.message)) throw e; return acceso({ usuario: u, clave: c }).then(con); })
        .then(function () { location.reload(); }).catch(function (e) { b.disabled = false; $('lgM').innerHTML = '<div class="aviso mal">' + (/invalid/i.test(e.message) ? 'Usuario o contraseña incorrectos.' : esc(e.message)) + '</div>'; }); };
  }
  sb.auth.getSession().then(function (s) {
    document.title = (P().titulo ? P().titulo + ' · ' : '') + 'Fonzi';
    if (!(s.data && s.data.session)) return login();
    rpc('yo_nav').then(function (y) {
      if (!y || !y.staff) { sb.auth.signOut(); return login('<div class="aviso mal">Tu usuario no está habilitado.</div>'); }
      if (P().soloFonzi && !y.admin) { location.replace('mi.html'); return; }
      if (P().arrancar) P().arrancar(y);
    }).catch(function (e) { login('<div class="aviso mal">' + esc(e.message) + '</div>'); });
  });
})();
