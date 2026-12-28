import { FISURA } from '../contenido/atlas.js';
import { frentes, frenteEn, focos, nihilus } from '../contenido/frentes.js';
import { indiceEra } from '../contenido/eras.js';

const par = (x, y) => x.toFixed(3) + ' ' + y.toFixed(3);
const rad = Math.PI / 180;

// El relieve es determinista. Un foco que no cambia conserva los mismos
// accidentes de borde al mover la fecha o activar la comparación.
function contorno({ x, y, ancho, alto, giro }) {
  const a = giro * rad, fase = x + 2 * y;
  const puntos = [];
  for (let j = 0; j < 80; j++) {
    const t = j * Math.PI / 40;
    const r = 1 + .106 * Math.cos(3*t + fase) + .08 * Math.sin(5*t - fase) +
      .054 * Math.sin(9*t + x) + .035 * Math.cos(16*t - y) + .025 * Math.sin(29*t + fase);
    const u = ancho * r * Math.cos(t), v = alto * r * Math.sin(t);
    puntos.push(par(x + u*Math.cos(a) - v*Math.sin(a), y + u*Math.sin(a) + v*Math.cos(a)));
  }
  return 'M' + puntos.join('L') + 'Z';
}

const cache = new WeakMap();
function silueta(zonas) {
  if (!cache.has(zonas)) cache.set(zonas, zonas.map(contorno).join(''));
  return cache.get(zonas);
}

const grieta = Array.from({ length: 161 }, (_, i) => {
  const x = -6 + i / 10;
  return (i ? 'L' : 'M') + par(x, FISURA(x) + .1*Math.sin(i*3) + .064*Math.cos(i*4.7));
}).join('');

const banderas = Object.entries(frentes).map(([id, f]) =>
  `<marker id="flecha-${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth=".57" markerHeight=".57"
    orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 8 4 0 8 2 4Z" fill="${f.color}"/></marker>`).join('');

export const plantilla = `<defs>${banderas}
  <pattern id="rayado" patternUnits="userSpaceOnUse" width=".35" height=".35" patternTransform="rotate(32)">
    <path d="M0 0V.35" stroke="#ffdb94" stroke-width=".07" opacity=".5"/>
  </pattern>
  <radialGradient id="abismo">
    <stop stop-color="#070313"/><stop offset=".35" stop-color="#130716"/>
    <stop offset=".55" stop-color="#fc4773"/><stop offset=".66" stop-color="#ab2058" stop-opacity=".68"/>
    <stop offset="1" stop-color="#a3023b" stop-opacity="0"/>
  </radialGradient>
</defs>`;

// Los trazos de referencia se pintan al final para distinguirlos de las fronteras actuales.
function capa(id, f, referencia, tenue) {
  const color = referencia ? '#fff8da' : frentes[id].color;
  const clase = referencia ? 'huella' : f.estilo;
  const signo = referencia ? '' : ` data-capa="${id}"`;
  const rutas = f.avances.map(d => `<path class="avance" d="${d}" ${referencia ? '' : `marker-end="url(#flecha-${id})"`}/>`).join('');
  const contornos = `<path class="zona" d="${silueta(f.zonas)}"/>
    ${f.estilo === 'partido' ? `<path class="zona norte" d="${silueta(nihilus)}"/>` : ''}`;
  return `<g${signo} class="frente ${clase}${tenue ? ' tenue' : ''}" style="color:${color}">${contornos}${rutas}</g>`;
}

export function fronteras(indice, faccion, referencia) {
  const activos = focos(indice);
  const capas = activos.filter(k => k !== faccion).map(k => capa(k, frenteEn(k, indice), false, !!faccion));
  const sel = frenteEn(faccion, indice);
  if (sel) capas.push(capa(faccion, sel, false, false));
  if (indice >= indiceEra('caida-aeldari')) {
    capas.push('<circle class="tormenta" cx="-6" cy="-3.4" r="1.6" fill="url(#abismo)"/>');
  }
  if (indice >= indiceEra('gran-fisura')) {
    capas.push(`<g class="tormenta cicatriz" stroke="#ff2157" fill="none">
      <path d="${grieta}" stroke-width=".8" opacity=".2"/>
      <path d="${grieta}" stroke-width=".33" opacity=".62"/>
      <path d="${grieta}" stroke-width=".16" stroke="#2e091a"/>
      <path d="${grieta}" stroke-width=".055" stroke="#ffad9e"/></g>`);
  }
  if (referencia !== null) {
    for (const id of faccion ? [faccion] : focos(referencia)) {
      const anterior = frenteEn(id, referencia);
      if (anterior && anterior !== frenteEn(id, indice)) capas.push(capa(id, anterior, true, false));
    }
  }
  return capas.join('');
}
