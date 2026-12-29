import { proyecta, RADIO } from '../escena/carta.js';
import { $ } from './comun.js';

// Desplazamiento del centro en píxeles y ampliación respecto a la vista completa.
export function camara(mapa, marcas, aumento = 1, rotula) {
  const fondo = $('.disco', mapa), dedos = new Map();
  const [menos, centro, mas] = mapa.parentNode.querySelectorAll('.aumentos button');
  let x = 0, y = 0, escala = aumento, ancho, alto, unidad, arrastre = false;
  const limita = (v, max) => Math.max(-max, Math.min(max, v));
  proyecta($('canvas', fondo), mapa.classList.contains('historica'));

  function pinta() {
    const u = unidad * escala;
    x = limita(x, Math.max(0, u * 11 - ancho * .36));
    y = limita(y, Math.max(0, u * 9 - alto * .36));
    fondo.style.transform = `translate(${x}px,${y}px) scale(${escala})`;
    for (const { nodo, punto } of marcas) {
      const a = x + u * punto[0], b = y + u * punto[1] * .84;
      nodo.style.transform = `translate(${a}px,${b}px)`;
      nodo.style.setProperty('--izquierda', (ancho / 2 + a) + 'px');
      nodo.style.setProperty('--derecha', (ancho / 2 - a) + 'px');
      nodo.classList.toggle('fuera', Math.abs(a) > ancho / 2 || Math.abs(b) > alto / 2);
      nodo.classList.toggle('arriba', b > alto / 2 - 52);
    }
    mapa.classList.toggle('compacto', u < 24);
    mapa.classList.toggle('minimo', u < 15);
    mapa.classList.toggle('mediano', u >= 24 && u < 34);
    rotula?.(u);
    menos.disabled = escala <= 1;
    mas.disabled = escala >= 4;
    centro.textContent = Math.round(escala * 100) + ' %';
  }

  function ajusta() {
    const previo = unidad;
    ancho = mapa.clientWidth; alto = mapa.clientHeight;
    unidad = Math.min(ancho / 21, alto / 16);
    if (previo) { x *= unidad / previo; y *= unidad / previo; }
    fondo.style.width = 2 * RADIO * unidad + 'px';
    fondo.style.height = 2 * RADIO * unidad * .84 + 'px';
    pinta();
  }
  function acerca(valor, a = 0, b = 0, dx = 0, dy = 0) {
    const nueva = Math.max(1, Math.min(4, valor));
    x = a + (x - a) * nueva / escala + dx; y = b + (y - b) * nueva / escala + dy;
    escala = nueva;
    if (escala === 1) x = y = 0;
    pinta();
  }
  function enfoca([a, b]) {
    x = escala === 1 ? 0 : -a * escala * unidad;
    y = escala === 1 ? 0 : -b * escala * unidad * .84;
    pinta();
  }
  function amplia(factor) {
    const seleccion = marcas.find(m => m.nodo.hasAttribute('aria-current'));
    acerca(escala * factor);
    if (seleccion) enfoca(seleccion.punto);
  }
  menos.onclick = () => amplia(1 / 1.4);
  mas.onclick = () => amplia(1.4);
  centro.onclick = () => acerca(1);
  mapa.addEventListener('wheel', e => {
    e.preventDefault();
    const r = mapa.getBoundingClientRect();
    acerca(escala * Math.exp(-limita(e.deltaY, 150) * .0025), e.clientX - r.left - ancho / 2, e.clientY - r.top - alto / 2);
  }, { passive: false });

  const distancia = ([a, b]) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  mapa.onpointerdown = e => {
    if (e.button !== 0 || dedos.size >= 2) return;
    arrastre = dedos.size > 0;
    dedos.set(e.pointerId, e);
    e.target.setPointerCapture(e.pointerId);
  };
  mapa.onpointermove = e => {
    const previo = dedos.get(e.pointerId);
    if (!previo) return;
    const dx = e.clientX - previo.clientX, dy = e.clientY - previo.clientY;
    if (!arrastre && Math.hypot(dx, dy) < 5) return;
    arrastre = true;
    const par = [...dedos.values()];
    dedos.set(e.pointerId, e);
    if (par.length === 1) { x += dx; y += dy; pinta(); }
    else {
      const r = mapa.getBoundingClientRect();
      const a = (par[0].clientX + par[1].clientX - ancho) / 2 - r.left;
      const b = (par[0].clientY + par[1].clientY - alto) / 2 - r.top;
      // El pellizco mueve también el centro. Repintamos los rótulos una sola vez.
      acerca(escala * distancia([...dedos.values()]) / Math.max(1, distancia(par)), a, b, dx / 2, dy / 2);
    }
  };
  mapa.onlostpointercapture = mapa.onpointercancel = mapa.onpointerup = e => dedos.delete(e.pointerId);
  mapa.addEventListener('click', e => {
    if (arrastre && e.detail && e.target.closest('.astro, [data-capa]')) e.stopPropagation();
  }, true);
  ajusta();
  const observador = new ResizeObserver(ajusta);
  observador.observe(mapa);
  return { pinta, localiza(punto) { acerca(Math.max(1.8, escala)); enfoca(punto); }, salir: () => observador.disconnect(), get escala() { return escala; }, enfoca,
    tecla: k => ({ '+': mas, '=': mas, '-': menos, '0': centro })[k]?.click() };
}
