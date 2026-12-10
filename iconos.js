/* Fonzi · íconos de línea propios (sin emojis) y tonos finos por sector. Lo usan todas las páginas. */
(function () {
  /* Íconos de línea propios (sin emojis) y tonos finos por sector */
  var IC = {
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    gente: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.9-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M15.5 14.2c2.4-.3 4.4 1.2 5 4.3"/>',
    persona: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6"/>',
    puerta: '<path d="M6 20.5V4.5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v16M3.5 20.5h17"/><circle cx="14.5" cy="12.5" r=".9" fill="currentColor"/>',
    reloj: '<circle cx="12" cy="12.5" r="8"/><path d="M12 8.5v4.2l2.8 1.8M9.5 2.8h5"/>',
    check: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8 12.3l2.7 2.7L16.2 9.5"/>',
    caja: '<path d="M3.5 7.5L12 3.5l8.5 4v9L12 20.5l-8.5-4z"/><path d="M3.5 7.5L12 11.5l8.5-4M12 11.5v9"/>',
    radio: '<rect x="6.5" y="7.5" width="11" height="13" rx="2"/><path d="M9.5 7.5L8 2.8M9.5 12h5M9.5 15h5"/>',
    mano: '<path d="M3 11.5l4-4 3.5 1.2 3-1.7 4.5 1.5 3 3"/><path d="M7 7.5l5.5 5.5a1.6 1.6 0 0 0 2.3-2.3"/><path d="M5 13.5l4.5 4.5a1.5 1.5 0 0 0 2.2-2l1 1a1.5 1.5 0 0 0 2.2-2.1l.6.6a1.5 1.5 0 0 0 2.1-2.1l-.8-.8"/>',
    alerta: '<path d="M12 4l9 15.5H3z"/><path d="M12 10v4.2"/><circle cx="12" cy="17" r=".9" fill="currentColor"/>',
    estrella: '<path d="M12 3.8l2.5 5.2 5.6.7-4.1 3.9 1 5.6L12 16.5l-5 2.7 1-5.6-4.1-3.9 5.6-.7z"/>',
    grafico: '<path d="M4 20.5h16.5"/><rect x="5.5" y="12" width="3" height="6" rx=".8"/><rect x="10.5" y="7" width="3" height="11" rx=".8"/><rect x="15.5" y="10" width="3" height="8" rx=".8"/>',
    buscar: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',
    mapa: '<path d="M3.5 6.5l5.5-2.5 6 2.5 5.5-2.5v13.5l-5.5 2.5-6-2.5-5.5 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    pin: '<path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    tel: '<path d="M5 4.5h3.5l1.5 4-2 1.3a10 10 0 0 0 6.2 6.2l1.3-2 4 1.5V19a1.5 1.5 0 0 1-1.6 1.5A15.5 15.5 0 0 1 3.5 6.1 1.5 1.5 0 0 1 5 4.5z"/>',
    sobre: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 6.5l8 6 8-6"/>',
    ig: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.6" cy="7.4" r=".8" fill="currentColor"/>',
    web: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5S9.5 6.1 12 3.5z"/>',
    doc: '<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6"/>',
    bandeja: '<path d="M3.5 13.5l2.5-8h12l2.5 8v6h-17z"/><path d="M3.5 13.5h5l1 2.5h5l1-2.5h5"/>',
    megafono: '<path d="M4 10v4h3l8 4.5v-13L7 10z"/><path d="M18 9.5a3.5 3.5 0 0 1 0 5M8 14l1 5h2.5l-.8-4"/>',
    chat: '<path d="M4.5 5.5h15v10h-8l-4.5 3.5v-3.5H4.5z"/>',
    flecha: '<path d="M9 5.5l6.5 6.5L9 18.5"/>',
    volver: '<path d="M15 5.5L8.5 12l6.5 6.5"/>',
    imprimir: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="7.5" rx="2"/><path d="M7 14h10v6.5H7z"/>',
    rayo: '<path d="M13 3L5.5 13.5H11L10 21l7.5-10.5H12z"/>',
    camara: '<path d="M4 7.5h3.5L9 5h6l1.5 2.5H20v11.5H4z"/><circle cx="12" cy="13" r="3.4"/>',
    copa: '<path d="M7 3.5h10l-1 6a4 4 0 0 1-8 0zM12 13.5v7M8.5 20.5h7"/>',
    salon: '<path d="M3.5 10L12 4l8.5 6M5.5 9v11.5h13V9"/><path d="M10 20.5v-5h4v5"/>',
    lista: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.8" cy="6.5" r="1" fill="currentColor"/><circle cx="4.8" cy="12" r="1" fill="currentColor"/><circle cx="4.8" cy="17.5" r="1" fill="currentColor"/>',
    plata: '<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5M17.5 9.5v5"/>',
    inicio: '<path d="M4 11l8-6.5 8 6.5v9.5h-5.5v-6h-5v6H4z"/>',
    ojo: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.8"/>'
  };
  window.ico = function (n, sz) { return '<svg class="ico" width="' + (sz || 18) + '" height="' + (sz || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>'; };
  // Tonos: oro (Fonzi) · salvia · pizarra · terracota · ciruela · arena. Siempre suaves.
  window.TONOS = { oro: '#B8935A', salvia: '#5F8571', pizarra: '#4F6585', terracota: '#A8644A', ciruela: '#7A5A72', arena: '#9C8A6E', tinta: '#1C1C1E' };
  // Cabecera de tarjeta: ícono en una pastilla del tono + título
  window.cab = function (icono, titulo, tono, extra) { return '<div class="cab"><span class="ic" style="--t:' + (TONOS[tono] || TONOS.oro) + '">' + ico(icono, 17) + '</span><h3>' + titulo + '</h3>' + (extra || '') + '</div>'; };
  var st = document.createElement('style'); st.textContent = '.ico{flex:0 0 auto;vertical-align:-3.5px}.btn .ico{margin:-2px 0}.cab{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.cab h3{flex:1;min-width:120px}.ic{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:10px;color:var(--t,#B8935A);background:color-mix(in srgb,var(--t,#B8935A) 12%,#fff);flex:0 0 auto}.tono{border-top:3px solid var(--t,#B8935A)}';
  document.head.appendChild(st);
})();
