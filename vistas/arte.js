import { urlArte } from '../contenido/portadas.js';

// La carta estelar local se puede ver también si el servidor de arte falla.
const carta = 'recursos/arte/galaxia.jpg';
let enLinea = true;
const locales = new Set();
const rutaDe = url => new URL(url).pathname;
function origen(url) {
  const ruta = rutaDe(url);
  if (locales.has(ruta)) return '/__galeria' + ruta;
  return enLinea && navigator.onLine ? url : carta;
}
export function registraLaminas(rutas) {
  let cambio = false;
  for (const ruta of rutas) {
    if (!locales.has(ruta)) { locales.add(ruta); cambio = true; }
  }
  if (cambio) permiteIlustraciones(enLinea);
}
export function permiteIlustraciones(permite) {
  enLinea = permite;
  for (const img of document.querySelectorAll('img[data-remota][src]')) {
    const ruta = origen(img.dataset.remota);
    if (img.getAttribute('src') !== ruta) img.src = ruta;
  }
}
export function imagen(obra, clase = '', ancho = 960, diferida = false) {
  const url = urlArte(obra, ancho);
  return `<img class="arte ${clase}" alt="" style="object-position:${obra.foco}" decoding="async"
    loading="${diferida ? 'lazy' : 'eager'}" referrerpolicy="no-referrer" data-remota="${url}"
    ${diferida ? '' : `src="${origen(url)}"`}>`;
}

// En móvil, loading="lazy" llega a pedir los 18 retratos de una sola vez.
// Cada lista solo anticipa las filas que están a punto de aparecer.
export function cargaAlVer(raiz) {
  const carga = img => { img.src = origen(img.dataset.remota); };
  const pendientes = raiz.querySelectorAll('img[data-remota]:not([src])');
  if (!pendientes.length || !('IntersectionObserver' in window)) {
    pendientes.forEach(carga);
    return;
  }
  const observador = new IntersectionObserver(entradas => {
    for (const { target, isIntersecting } of entradas) {
      if (!isIntersecting) continue;
      observador.unobserve(target);
      carga(target);
    }
  }, { root: raiz.closest('main, dialog'), rootMargin: '140px' });
  pendientes.forEach(img => observador.observe(img));
  return () => observador.disconnect();
}

export function lamina(obra, clase = 'grande') {
  return `<button type="button" class="lamina ${clase}" data-articulo="${obra.articulo}" data-pie="${obra.pie}"
    aria-label="Ampliar ilustración · ${obra.pie}">
    ${imagen(obra)}
    <span class="ampliar" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg></span>
  </button>`;
}

function respaldo(img) {
  img.src = carta;
  img.alt = '';
  const mensaje = img.closest('.visor')?.querySelector('.sin-arte');
  if (mensaje) mensaje.hidden = false;
}

document.addEventListener('error', ({ target }) => {
  if (target.matches?.('img[data-remota]') && target.getAttribute('src') !== carta) respaldo(target);
}, true);
window.addEventListener('online', () => {
  if (!enLinea) return;
  for (const img of document.querySelectorAll(`img[data-remota][src="${carta}"]`)) {
    img.src = origen(img.dataset.remota);
  }
});

// Otro diálogo permite volver a la misma ficha y a su posición de lectura.
document.addEventListener('click', e => {
  const boton = e.target.closest('button[data-articulo]');
  if (!boton) return;
  const { pie, articulo } = boton.dataset;
  const visor = document.createElement('dialog');
  visor.className = 'visor';
  visor.setAttribute('aria-label', 'Ilustración de Warhammer Community');
  visor.innerHTML = `<figure>
    <div class="detalle"><button type="button" aria-label="Acercar ilustración" aria-pressed="false">
      <img referrerpolicy="no-referrer" alt="${pie}">
    </button></div>
    <figcaption><div><strong>${pie}</strong>
      <span class="sin-arte" hidden>Ilustración no disponible. Estás viendo la carta galáctica.</span>
      <a href="${articulo}" target="_blank" rel="noopener noreferrer">Warhammer Community ↗</a> <span>© Games Workshop</span>
    </div><form method="dialog"><button class="boton discreto" autofocus>Cerrar</button></form></figcaption></figure>`;
  const img = visor.querySelector('img');
  const detalle = visor.querySelector('.detalle'), lupa = detalle.firstElementChild;
  lupa.onclick = ev => {
    const acerca = lupa.getAttribute('aria-pressed') === 'false';
    const { width, height, left, top } = detalle.getBoundingClientRect();
    lupa.setAttribute('aria-pressed', String(acerca));
    if (!acerca) {
      lupa.style.width = lupa.style.height = '';
      return;
    }
    // Escalamos solo la zona pintada de object-fit: contain. Así no se puede
    // desplazar la foto fuera del visor al explorarla con el dedo.
    const aspecto = img.naturalWidth / img.naturalHeight || width / height;
    const w = Math.min(width, height * aspecto), h = w / aspecto;
    const x = ev.detail ? ev.clientX - left - width / 2 : 0;
    const y = ev.detail ? ev.clientY - top - height / 2 : 0;
    const aumento = 2.5;
    lupa.style.width = Math.max(width, w * aumento) + 'px';
    lupa.style.height = Math.max(height, h * aumento) + 'px';
    detalle.scrollTo((lupa.offsetWidth - width) / 2 + x * aumento, (lupa.offsetHeight - height) / 2 + y * aumento);
  };
  const url = new URL(boton.querySelector('img').dataset.remota);
  if (url.searchParams.has('width')) url.searchParams.set('width', 1600);
  img.dataset.remota = url.href;
  img.onload = () => {
    if (img.getAttribute('src') === carta) return;
    visor.querySelector('.sin-arte').hidden = true;
    img.alt = pie;
  };
  if (origen(url.href) !== carta) img.src = origen(url.href);
  else respaldo(img);
  const restablece = () => {
    if (lupa.getAttribute('aria-pressed') === 'true') lupa.click();
  };
  const salir = () => visor.close();
  window.addEventListener('resize', restablece);
  visor.onclick = ev => { if (ev.target === visor) salir(); };
  window.addEventListener('hashchange', salir);
  visor.onclose = () => {
    window.removeEventListener('hashchange', salir);
    window.removeEventListener('resize', restablece);
    visor.remove();
    boton.focus({ preventScroll: true });
  };
  document.body.append(visor);
  visor.showModal();
});
