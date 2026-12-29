import { $, calma } from './comun.js';

const posiciones = ['Vista previa', 'Mapa reducido', 'Lectura completa'];

// La cámara mide su propio espacio. El panel viaja por encima de ella y
// mantiene el mismo nodo de lectura y el desplazamiento del informe.
export function informeMovil(panel, alLeer = () => {}) {
  if (!document.body.classList.contains('movil')) return;
  const texto = $('.bitacora, .travesia', panel);
  const campana = panel.classList.contains('campana');
  const tactica = panel.classList.contains('tactica');
  const atlas = panel.classList.contains('atlas');
  if (!atlas && !tactica) {
    panel.prepend($('.itinerario', texto));
    panel.append($('.cambio', texto));
    texto.append($('.al-atlas', texto));
  } else if (atlas && !campana) $('article', texto).after($('.campana-enlace', texto));
  panel.classList.add('holomesa');
  const fondo = [...panel.children].filter(el => el !== texto);
  const hoja = document.createElement('div');
  hoja.className = 'informe-movil';
  hoja.innerHTML = `
    <div class="barra-informe">
      <button type="button" class="bajar" aria-label="Bajar informe"><svg viewBox="0 0 24 24"><path d="m5 9 7 7 7-7"/></svg></button>
      <button type="button" class="tirador" aria-controls="texto-informe"><i></i><span></span></button>
      <button type="button" class="subir" aria-label="Subir informe"><svg viewBox="0 0 24 24"><path d="m5 15 7-7 7 7"/></svg></button>
    </div>`;
  panel.append(hoja);
  texto.id = 'texto-informe';
  hoja.append(texto);
  const tirador = $('.tirador', hoja), bajar = $('.bajar', hoja), subir = $('.subir', hoja);
  const nombre = tactica ? 'Parte' : campana ? 'Campaña' : atlas ? 'Atlas' : 'Carta';
  let nivel = 0, gesto, animacion, cuadro;
  const traslada = y => 'translate3d(0,' + Math.round(y) + 'px,0)';
  const limita = (v, min, max) => Math.max(min, Math.min(v, max));
  function coloca(destino, animar = true) {
    cancelAnimationFrame(cuadro);
    cuadro = null;
    const desde = animar && !calma ? hoja.getBoundingClientRect().top : null;
    animacion?.cancel();
    panel.classList.remove('deslizando');
    hoja.style.removeProperty('transform');
    nivel = limita(destino, 0, 2);
    panel.dataset.altura = nivel;
    if (nivel) alLeer();
    for (const el of fondo) {
      // En horizontal el campo de batalla sigue visible junto al informe.
      el.inert = nivel === 2 && !(tactica && el.classList.contains('campo') && hoja.offsetWidth < panel.offsetWidth * .75);
    }
    if ((nivel === 2 && document.activeElement === subir) ||
        (!nivel && document.activeElement === bajar)) tirador.focus({ preventScroll: true });
    bajar.disabled = !nivel;
    subir.disabled = nivel === 2;
    $('span', tirador).textContent = nombre + ' · ' + posiciones[nivel];
    tirador.setAttribute('aria-label', posiciones[nivel] + '. ' +
      (nivel === 2 ? 'Volver al mapa' : 'Ampliar informe'));
    if (desde != null) {
      const inicio = panel.getBoundingClientRect().bottom - hoja.offsetHeight;
      const hasta = hoja.getBoundingClientRect().top;
      if (Math.abs(desde - hasta) > 1) {
        animacion = hoja.animate([{ transform: traslada(desde - inicio) }, { transform: traslada(hasta - inicio) }],
          { duration: 210, easing: 'cubic-bezier(.2,.75,.26,1)' });
      }
    }
  }
  bajar.onclick = () => coloca(nivel - 1);
  subir.onclick = () => coloca(nivel + 1);
  tirador.onclick = e => {
    if (!e.detail || !gesto?.movido) coloca((nivel + 1) % 3);
  };
  // También es posible empezar a leer desplazando la vista previa.
  texto.addEventListener('touchmove', alLeer, { passive: true });
  texto.addEventListener('wheel', alLeer, { passive: true });
  // Tras un arrastre rápido, Chrome puede consumir el toque siguiente para
  // frenar la inercia. Solo el tirador lleva el gesto, el texto sigue libre.
  tirador.addEventListener('touchmove', e => {
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  tirador.onkeydown = e => {
    if (['ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      coloca(nivel + (e.key === 'ArrowUp' ? 1 : -1));
    }
  };
  tirador.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    const y = hoja.getBoundingClientRect().top;
    animacion?.cancel();
    const recorrido = hoja.offsetHeight - parseFloat(getComputedStyle(panel).paddingBottom);
    const limite = panel.getBoundingClientRect().bottom - hoja.offsetHeight;
    gesto = { id: e.pointerId, y: e.clientY, inicio: y - limite, recorrido, movido: false };
    tirador.setPointerCapture(e.pointerId);
  };
  tirador.onpointermove = e => {
    if (gesto?.id !== e.pointerId) return;
    const dy = e.clientY - gesto.y;
    if (!gesto.movido && Math.abs(dy) < 5) return;
    if (!gesto.movido) {
      alLeer();
      panel.classList.add('deslizando');
    }
    gesto.movido = true;
    gesto.distancia = dy;
    // Android puede enviar varios eventos antes del siguiente fotograma.
    if (!cuadro) cuadro = requestAnimationFrame(() => {
      cuadro = null;
      hoja.style.transform = traslada(limita(gesto.inicio + gesto.distancia, 0, gesto.recorrido));
    });
  };
  tirador.onpointerup = tirador.onpointercancel = tirador.onlostpointercapture = e => {
    if (gesto?.id !== e.pointerId) return;
    gesto.id = null;
    if (!gesto.movido) return;
    const distancia = gesto.distancia;
    const pasos = Math.abs(distancia) > gesto.recorrido * .73 ? 2 : Math.abs(distancia) >= 24 ? 1 : 0;
    coloca(e.type === 'pointerup' ? nivel - Math.sign(distancia) * pasos : nivel);
  };
  coloca(0, false);
  return {
    plegar() { if (nivel) coloca(0); },
    leer() { if (nivel !== 2) coloca(2); },
    salir() {
      cancelAnimationFrame(cuadro);
      animacion?.cancel();
      delete panel.dataset.altura;
    },
  };
}
