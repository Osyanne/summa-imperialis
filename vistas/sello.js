import { $ } from './comun.js';

const destinos = [
  ['explorar', 'Mapa', 'Carta de navegación', 14, 75, '<ellipse rx="10" ry="5" cx="12" cy="12" transform="rotate(-34 12 12)"/><circle cx="12" cy="12" r="3"/><path d="M3 4h4M5 2v4M17 19h4M19 17v4"/>'],
  ['atlas', 'Atlas', 'Atlas histórico', 35, 43, '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.7" ry="10"/><path d="M2 12h20M4 6q8 4 16 0M4 18q8-4 16 0"/>'],
  ['campana', 'Campañas', 'Campañas históricas', 65, 43, '<path d="M3 2l4 2 12 14-2 1L4 6zM14 20l6-6M18 18l4 4M21 2l-4 2-4 5M9 13l-4 5 2 1 4-4M4 14l6 6M6 18l-4 4"/>'],
  ['epocas', 'Épocas', 'Cronología imperial', 86, 75, '<path d="M5 3h14M5 21h14M7 3v4q0 3 5 5 5-2 5-5V3M7 21v-4q0-3 5-5 5 2 5 5v4M8 7h8M9 18l3-2 3 2"/>'],
];
const rosa = `<svg viewBox="-28 -28 56 56" aria-hidden="true">
  <circle r="24"/><circle r="20" stroke-dasharray="1 3.19"/>
  <path d="M0-23 4-8 15-15 8-4 23 0 8 4 15 15 4 8 0 23-4 8-15 15-8 4-23 0-8-4-15-15-4-8Z" fill="#ffe2a135"/>
  <path d="M0-22 4-4 22 0 4 4 0 22-4 4-22 0-4-4Z" fill="currentColor"/>
  <circle r="4" fill="#642714"/></svg>`;
const esfera = `<svg class="astrolabio" viewBox="-180 -243 360 244" aria-hidden="true">
  <g><circle r="154"/><circle r="149" stroke-dasharray="1 5.5" stroke-width="6"/>
    <circle r="111"/><circle r="102" stroke-dasharray="25 4"/><circle r="81"/></g>
  <g><circle r="190"/><circle r="185" stroke-dasharray="2 8"/><circle r="125" stroke-dasharray="1 8"/>
    ${Array.from({length: 32}, (_, i) => `<path d="M0 -195v10m-3 26 3-5 3 5-3 5zM0 -142v27" transform="rotate(${i*11.25})"/>`).join('')}</g>
  <path class="aguja" d="M0 0V-135"/></svg>`;

export function iniciaSello(menu, sonido) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'abrir-sello';
  boton.setAttribute('aria-haspopup', 'dialog');
  boton.setAttribute('aria-label', 'Explorar con el sello imperial');
  boton.setAttribute('aria-expanded', 'false');
  boton.innerHTML = rosa + '<span>Explorar</span>';
  $('a[href="#epocas"]', menu).replaceWith(boton);

  const rueda = document.createElement('dialog');
  rueda.className = 'abanico';
  rueda.setAttribute('aria-label','Sello imperial');
  rueda.innerHTML = `<nav aria-label="Explorar">
    ${esfera}
    <div class="rumbo"><small>Summa Imperialis</small><strong></strong></div>
    <img src="recursos/iconos/aquila.png" alt="">
    ${destinos.map(([id,nombre,titulo,x,y,icono]) =>
      `<a href="#${id}" aria-label="${titulo}" style="left:${x}%;top:${y}%">
        <svg viewBox="0 0 24 24" aria-hidden="true">${icono}</svg><span>${nombre}</span></a>`).join('')}
    <button type="button" aria-label="Cerrar sello imperial" autofocus>${rosa}<span>Cerrar</span></button>
  </nav>`;
  document.body.append(rueda);
  const enlaces = [...rueda.querySelectorAll('a')], cerrar = $('button', rueda);
  const leyenda = $('.rumbo strong', rueda), aguja = $('.aguja', rueda);
  let gesto, activa;
  function ilumina(a) {
    if (a === activa) return;
    activa?.classList.remove('elegida');
    activa = a;
    a?.classList.add('elegida');
    leyenda.textContent = a?.ariaLabel ?? 'Elige un destino';
    aguja.style.opacity = a ? 1 : 0;
    if (a) aguja.style.transform = 'rotate(' + [-61,-19,19,61][enlaces.indexOf(a)] + 'deg)';
  }
  function abre() {
    ilumina(null);
    boton.setAttribute('aria-expanded', 'true');
    rueda.showModal();
  }
  function confirma(a) {
    sonido.confirmar();
    rueda.close();
    location.hash = a.hash;
  }
  rueda.onclose = () => {
    gesto = null;
    boton.setAttribute('aria-expanded','false');
  };
  rueda.onclick = e => {
    const a = e.target.closest('a');
    e.preventDefault();
    if (a) confirma(a);
    else rueda.close();
  };
  for (const a of enlaces) {
    a.onfocus = a.onpointerenter = () => ilumina(a);
    a.onblur = a.onpointerleave = () => { if (!gesto) ilumina(null); };
  }

  // Un toque abre el diálogo. Durante un arrastre, el diálogo pasa a primer
  // plano y el dedo puede continuar aunque el botón original quede inerte.
  function comienza(e) {
    if (e.button || !e.isPrimary) return;
    gesto = { id: e.pointerId, x: e.clientX, y: e.clientY, arrastre: false };
  }
  boton.onpointerdown = cerrar.onpointerdown = comienza;
  boton.onclick = abre;
  window.addEventListener('pointermove', e => {
    if (gesto?.id !== e.pointerId) return;
    if (!gesto.arrastre) {
      if (Math.hypot(e.clientX - gesto.x, e.clientY - gesto.y) < 9) return;
      gesto.arrastre = true;
      if (!rueda.open) abre();
    }
    const punto = document.elementFromPoint(e.clientX,e.clientY);
    ilumina(punto?.closest('.abanico a') ?? null);
  });
  function termina(e) {
    if (gesto?.id !== e.pointerId) return;
    const arrastre = gesto.arrastre;
    gesto = null;
    if (!arrastre) return;
    // El click sintetizado después del pointerup no debe elegir otra vez.
    const bloquea = ev => { ev.stopImmediatePropagation(); ev.preventDefault(); };
    window.addEventListener('click', bloquea, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', bloquea, true), 0);
    if (e.type === 'pointerup' && activa) confirma(activa);
    else rueda.close();
  }
  window.addEventListener('pointerup', termina);
  window.addEventListener('pointercancel', termina);
  return lugar => {
    if (rueda.open) rueda.close();
    const modo = lugar.campana ? 'campana' : lugar.historico ? 'atlas' : lugar.modo;
    const i = destinos.findIndex(([id]) => id === modo);
    for (const [k,a] of enlaces.entries()) {
      if (k === i) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
    }
    const seccion = ['mapa','temas',null,'archivo','repaso'].indexOf(modo);
    const activo = i >= 0 ? 2 : seccion < 0 && ['altar','dentro'].includes(modo) ? 1 : seccion;
    if (i >= 0) boton.setAttribute('aria-current','page');
    menu.style.setProperty('--indice', Math.max(0, activo));
    menu.classList.toggle('sin-marca',activo < 0);
  };
}
