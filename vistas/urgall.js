// Relieve estático y trazos vectoriales. Los símbolos de unidad son botones
// HTML, de modo que conservan su área táctil aunque cambie la escala del plano.
import { fases, refuerzos } from '../contenido/isstvan.js';

const tinta = { azul: '#7ee5ff', rojo: '#ff765f', oro: '#ffdb87' };
const salidas = {
  plan: [
    ['vulkan', 19, 37], ['ferrus', 50, 33], ['corax', 81, 37],
  ],
  descenso: [
    ['vulkan', 21, 37], ['ferrus', 47, 29], ['corax', 82, 37],
  ],
  brecha: [
    ['vulkan', 31, 39], ['ferrus', 47, 19], ['angron', 69, 45], ['mortarion', 12, 46],
  ],
  relevo: [
    ['ferrus', 42, 17], ['vulkan', 34, 74], ['corax', 66, 74],
    ['mortarion', 30, 10], ['angron', 72, 10],
  ],
  bengala: [
    ['mortarion', 23, 49], ['angron', 76, 50], ['alpharius', 22, 63],
    ['curze', 78, 63], ['lorgar', 67, 68], ['perturabo', 32, 67], ['horus', 55, 31],
  ],
  duelos: [
    ['perturabo', 28, 62], ['mortarion', 21, 45], ['angron', 77, 49], ['curze', 76, 63],
  ],
  dispersion: [
    ['corax', 95, 24], ['angron', 82, 46], ['horus', 71, 8], ['curze', 93, 90],
  ],
};

function bando(fase, l) {
  if (refuerzos.includes(l.id) && !fase.traicion) return 'oro';
  return l.rebelde ? 'rojo' : 'azul';
}

const muralla = 'M80 255L125 200H214L257 154H338L360 120H411L446 155H554L589 120H640L662 154H743L786 200H875L920 255';
const bastion = `<g stroke="#e9bb79" fill="#291b17" stroke-width="3">
  <path d="${muralla}" stroke="#1a0f0a" stroke-width="23" fill="none"/>
  <path d="${muralla}" fill="none" stroke-width="14" stroke-dasharray="6 4" opacity=".6"/>
  <path d="${muralla}" fill="none"/>
  ${[125,257,360,640,743,875].map((x,i) => `<path transform="translate(${x} ${[200,154,120,120,154,200][i]})" d="M-14-17H14L19 2 0 20-19 2Z"/>`).join('')}
  <path d="M438 130V90H459V107H483V81H517V107H541V90H562V130L500 177Z"/>
  <path fill="#ae5832" d="M476 126H491L500 109 509 126H524L500 151Z"/>
</g>`;

export function terreno(legiones) {
  return `<svg class="relieve" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <pattern width="100" height="100" id="cuadricula" patternUnits="userSpaceOnUse">
        <path d="M0 100V0H100" stroke="#fae0ac" stroke-width="1.5" opacity=".28" fill="none"/>
        <path d="M0 7V0H7M93 0H100V7M0 93V100H7M93 100H100V93" stroke="#f7cf88" stroke-width="2" opacity=".6" fill="none"/>
      </pattern>
      ${Object.entries(tinta).map(([id,c]) => `<marker id="flecha-${id}" markerWidth="5" markerHeight="5" refX="4.5" refY="2.5" orient="auto"><path fill="${c}" d="M0 0L5 2.5 0 5 1.4 2.5Z"/></marker>`).join('')}
    </defs>
    <path d="M0 0H1000V1000H0Z" fill="url(#cuadricula)"/>
    <path d="M13 82V13H82M918 13H987V82M987 918V987H918M82 987H13V918" stroke="#ebb96d" stroke-width="4" fill="none"/>
    <g fill="none" stroke="#ffce86" opacity=".42">
      <path d="M325 229V710M675 229V710" stroke-width="2" stroke-dasharray="11 12"/>
      <path d="M40 357Q500 248 960 357" stroke-width="7" stroke-dasharray="3 13"/>
      <path d="M40 371Q500 262 960 371" stroke-width="2"/>
      <circle cx="500" cy="500" r="395" stroke-width="2" stroke-dasharray="2 14"/>
      <circle cx="500" cy="500" r="385"/>
    </g>
    ${bastion}
  </svg>
  ${fases.map(fase => trazado(fase, legiones)).join('')}
  <span class="fuerte">Bastión de Horus</span>
  <div class="sectores" aria-hidden="true"><span>Ignis</span><span>Malleus</span><span>Umbral</span></div>
  <div class="formaciones">${legiones.map(l => `<button type="button" class="unidad" data-unidad="${l.id}" title="${l.legion} · ${l.nombre}" aria-label="${l.numero} · ${l.nombre} · ${l.legion}">
    <b>${l.numero}</b><span>${l.id === 'alpharius' ? 'Alfa' : l.id === 'curze' ? 'Curze' : l.id === 'corax' ? 'Corax' : l.nombre.split(' ')[0]}</span>
  </button>`).join('')}</div>`;
}

const choque = (x,y,tipo) => `<i class="${tipo}" style="left:${x}%;top:${y}%"></i>`;
const efectos = {
  descenso: choque(32,40,'impacto') + choque(60,36,'impacto') + choque(72,45,'impacto'),
  brecha: choque(13,42,'impacto') + choque(69,45,'impacto'),
  bengala: choque(50,12,'bengala') + choque(26,67,'impacto') + choque(74,67,'impacto'),
  duelos: choque(40.5,29,'duelo') + choque(65,66,'duelo') + choque(25,55,'descarga-iv'),
  dispersion: choque(25,55,'perdida') + choque(48,37,'perdida'),
};

// La geometría de cada fase es fija. Se analiza una vez al abrir el mapa.
// Solo la capa activa dibuja sus efectos o mantiene animaciones en marcha.
function trazado(fase, legiones) {
  const { id, partes } = fase;
  const relevo = fase.desembarco ? `<path d="M80 862L207 800H283L314 775H686L717 800H793L920 862" fill="none" stroke="${tinta[fase.traicion ? 'rojo' : 'oro']}" stroke-width="11" opacity=".8" stroke-dasharray="23 7"/>` : '';
  const luces = [];
  const flechas = salidas[id].map(([origen,x,y]) => {
    const [a,b] = partes[origen], c = bando(fase,legiones.find(l => l.id === origen));
    const cx = (a+x)/2 + (y-b)*.17, cy = (b+y)/2 - (x-a)*.17;
    const d = `M${a*10} ${b*10}Q${cx*10} ${cy*10} ${x*10} ${y*10}`;
    // El pulso pasa por el centro de la curva cuadrática sin repintar el SVG.
    luces.push(`<i style="--inicio:${a}cqw,${b}cqh;--medio:${(a+2*cx+x)/4}cqw,${(b+2*cy+y)/4}cqh;--fin:${x}cqw,${y}cqh"></i>`);
    return `<g fill="none" stroke="${tinta[c]}" stroke-width="8"><path d="${d}" stroke-width="16" opacity=".17"/>
      <path d="${d}" marker-end="url(#flecha-${c})"/></g>`;
  }).join('');
  return `<div class="trazado" data-trazado="${id}" aria-hidden="true">
    <svg class="maniobras${fase.traicion ? ' cerco' : ''}" viewBox="0 0 1000 1000" preserveAspectRatio="none">${relevo}${flechas}</svg>
    <div class="alertas">${efectos[id] ?? ''}</div>
    <div class="trazadores">${luces.join('')}</div>
  </div>`;
}

export function formaciones(plano, legiones) {
  const unidades = [...plano.querySelectorAll('.unidad')];
  const capas = new Map([...plano.querySelectorAll('.trazado')].map(c => [c.dataset.trazado,c]));
  const posiciones = new Map(fases.map(fase => [fase, legiones.map(l => {
    const [x,y] = fase.partes[l.id];
    return {
      sitio: `translate(${x}cqw,${y}cqh) translate(-50%, -50%)`,
      color: bando(fase,l),
      baja: fase.id === 'dispersion' && (l.id === 'vulkan' || l.id === 'ferrus'),
    };
  })]));
  const movimientos = new Map();
  let anterior;
  function despliega(fase, duracion) {
    const antes = posiciones.get(anterior);
    const ahora = posiciones.get(fase);
    // Si se salta de fase a mitad de una maniobra, partir de la posición
    // visible. Agrupar las lecturas antes de escribir estilos. En reproducción
    // normal las fichas ya han llegado y no hay que consultar el diseño.
    const interrumpidas = new Map();
    for (const [b, movimiento] of movimientos) {
      if (movimiento.playState === 'running') interrumpidas.set(b, getComputedStyle(b).transform);
    }
    plano.dataset.fase = fase.id;
    if (anterior) capas.get(anterior.id).classList.remove('activa');
    capas.get(fase.id).classList.add('activa');
    unidades.forEach((b,i) => {
      const {sitio,color,baja} = ahora[i], desde = antes?.[i];
      if (color !== desde?.color) b.dataset.color = color;
      if (baja !== desde?.baja) b.classList.toggle('baja', baja);
      if (sitio === desde?.sitio) return;
      movimientos.get(b)?.cancel();
      b.style.transform = sitio;
      if (desde && duracion) {
        const origen = interrumpidas.get(b) ?? desde.sitio;
        const movimiento = b.animate([{transform:origen},{transform:sitio}],
          {duration:duracion, easing:'cubic-bezier(.32,.05,.18,1)'});
        movimientos.set(b, movimiento);
        movimiento.onfinish = () => {
          if (movimientos.get(b) === movimiento) movimientos.delete(b);
        };
      }
    });
    anterior = fase;
  }
  return { unidades, despliega };
}
