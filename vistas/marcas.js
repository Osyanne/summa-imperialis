import { registros } from '../contenido/biblioteca.js';
import { cambiaMarca, interes, guardados } from '../contenido/estudio.js';

let progreso;
const etiqueta = f => 'Mi aprendizaje · ' + f.nombre;
export function marcas(id, secundaria = false) {
  const f = registros.get(id);
  if (!f) return '';
  return `<div class="marcas" data-marca="${id}" ${secundaria ? '' : 'data-lectura'} role="group" aria-label="${etiqueta(f)}">
    ${[['conozco','Lo conozco'],['repasar','Quiero repasar']].map(([valor,texto]) =>
      `<button type="button" data-valor="${valor}" aria-pressed="${progreso?.marcas?.[id] === valor}">${texto}</button>`).join('')}
  </div>`;
}

// Durante la reproducción el lector sigue al mismo mando. Los botones se
// conservan, pero el estado de aprendizaje pertenece a la nueva fase.
export function actualizaMarca(grupo, id) {
  const f = registros.get(id);
  grupo.dataset.marca = id;
  grupo.setAttribute('aria-label', etiqueta(f));
  for (const b of grupo.children) {
    b.setAttribute('aria-pressed', progreso?.marcas?.[id] === b.dataset.valor);
  }
}

export function iniciaMarcas(ctx) {
  progreso = ctx.progreso;
  let anterior, desde, ultimo = performance.now(), sucio = false;
  function actual() {
    if (document.hidden || !document.hasFocus()) return;
    const dialogos = [...document.querySelectorAll('dialog[open]')];
    const capa = dialogos.find(d => d.matches(':focus-within')) ?? dialogos.at(-1) ?? ctx.panel;
    return capa.querySelector('[data-lectura]')?.dataset.marca;
  }
  function registra() {
    const ahora = performance.now();
    if (anterior && desde < ultimo + 90000 && ahora - desde < 30000) {
      const tiempo = Math.min(ahora, ultimo + 90000) - desde;
      if (tiempo >= 500) { interes(progreso, anterior, tiempo / 1000); sucio = true; }
    }
    desde = ahora;
  }
  function cambia() {
    const id = actual();
    if (anterior === id) return;
    registra();
    if (id) {
      interes(progreso, id, 0, true);
      sucio = true;
    }
    anterior = id;
    guarda();
  }
  function guarda() {
    // No actualizar la navegación al medir tiempo. Hacerlo cerraría el sello
    // que acaba de abrirse encima de la lectura.
    if (sucio) { sucio = false; ctx.guardaEstudio(); }
  }
  const observador = new MutationObserver(cambia);
  observador.observe(ctx.panel, { childList:true, subtree:true, attributes:true, attributeFilter:['data-marca'] });
  for (const d of document.querySelectorAll('dialog')) observador.observe(d, { childList:true, subtree:true, attributes:true, attributeFilter:['open'] });
  for (const e of ['visibilitychange','focus','blur','pageshow']) window.addEventListener(e,cambia);
  document.addEventListener('visibilitychange', cambia);
  window.addEventListener('pagehide', () => { registra(); anterior = undefined; guarda(); });
  setInterval(() => { cambia(); registra(); guarda(); }, 10000);
  for (const e of ['pointerdown','keydown','scroll']) document.addEventListener(e, () => {
    if (performance.now() > ultimo + 90000) registra();
    ultimo = performance.now();
  }, {capture:true,passive:true});
  document.addEventListener('click', e => {
    const boton = e.target.closest('.marcas button[data-valor]');
    if (!boton) return;
    const id = boton.closest('[data-marca]').dataset.marca;
    cambiaMarca(progreso,id,boton.dataset.valor);
    const acceso = document.querySelector('[data-guardados]');
    if (acceso) {
      const total = guardados(progreso).length;
      acceso.textContent = total ? 'Quiero repasar · ' + total : 'Mis marcas';
    }
    for (const b of document.querySelectorAll(`[data-marca="${id}"] button`)) {
      b.setAttribute('aria-pressed',progreso.marcas[id] === b.dataset.valor);
    }
    ctx.guardaEstudio();
    document.dispatchEvent(new CustomEvent('marcamanual'));
  });
}
