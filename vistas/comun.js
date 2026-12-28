import { ilustracionDe } from '../contenido/portadas.js';
import { cargaAlVer, imagen, lamina } from './arte.js';
import { fichas } from '../contenido/fichas.js';
import { legiones } from '../contenido/legiones.js';
import { historia } from '../contenido/historia.js';
import { lecturas } from '../contenido/lecturas.js';
import { fuentes } from '../contenido/fuentes.js';
import { cronologia, sucesos } from '../contenido/sucesos.js';
import { NUMEROS, temas } from '../contenido/temas.js';
import { dondeSale, partes } from '../logica.js';

export const $ = (s, en = document) => en.querySelector(s);
export const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const archivo = [...fichas, ...sucesos];
// Vistas de consulta del buscador, independientes del avance y de las respuestas.
export const escenasArchivo = temas.flatMap((t, i) => t.escenas.map((e, n) => ({
  id: 'escena-' + t.id + '-' + (n + 1), tipo: 'escena', nombre: e.titulo, en: e.titulo,
  resumen: 'Volumen ' + NUMEROS[i] + ' · ' + t.titulo, fecha: 'Volumen ' + NUMEROS[i] + ' · ' + (n + 1) + ' de ' + t.escenas.length,
  ilustracion: e.ilustracion, texto: e.texto, mas: e.mas, fuentes: e.fuentes, canon: e.canon, ver: [lecturas[t.id][n]], origen: { tema: i, escena: n },
})));
const porId = new Map([...archivo, ...escenasArchivo].map(f => [f.id, f]));
const itinerario = historia.flatMap(([, ids]) => ids);
export const TIPOS = { faccion: 'Facciones y razas', personaje: 'Personajes', lugar: 'Lugares', concepto: 'Conceptos', suceso: 'Sucesos' };
const UNO = { faccion: 'Facción o raza', personaje: 'Personaje', lugar: 'Lugar', concepto: 'Concepto', suceso: 'Suceso', escena: 'Escena' };
const CLASE = { oficial: 'oficial', wikipedia: 'enciclopedia', enciclopedia: 'enciclopedia', prensa: 'prensa' };

/** Texto nuestro con enlaces a fichas, como HTML. */
export const prosa = texto => partes(texto).map(p => (p.id ? `<a class="termino" href="#archivo/${p.id}" data-ficha="${p.id}">${p.texto}</a>` : p.texto)).join('');

// Las fichas y las épocas comparten los mismos párrafos y enlaces.
export const relato = f => `<p class="apertura">${prosa(f.texto)}</p>` + pasajes(f);
export const pasajes = f =>
  (f.mas ?? []).map(([titulo, ...parrafos]) => `<section class="pasaje">
    <h3 tabindex="-1">${titulo}</h3>${parrafos.map(p => `<p>${prosa(p)}</p>`).join('')}
  </section>`).join('');

/** Un título cuyas letras prenden una a una. */
export function letras(texto) {
  let i = 0;
  const palabras = texto.split(' ').map(p => `<span class="palabra">${[...p].map(l => `<span style="--i:${i++}">${l}</span>`).join('')}</span>`);
  return `<span class="oculto">${texto}</span><b aria-hidden="true">${palabras.join(' ')}</b>`;
}

export const sello = (retraso = 0) => `<svg class="sello" viewBox="0 0 64 64" aria-hidden="true" style="--r:${retraso}ms"><use href="#sello"/></svg>`;

const origenes = new Map();
function origen(id) {
  if (!origenes.has(id)) origenes.set(id, dondeSale(temas, id));
  return origenes.get(id);
}
export const arteFicha = id => porId.get(id)?.ilustracion ?? ilustracionDe(id);
export const miniatura = id => `<span class="lamina">${imagen(arteFicha(id), '', 320, true)}</span>`;

export const notas = x => `${x.canon ? `<p class="canon"><b>El canon no es firme aquí.</b> ${prosa(x.canon)}</p>` : ''}
  <h3>Fuentes</h3><ul class="fuentes">${x.fuentes.map(k => `<li><a href="${fuentes[k].url}" target="_blank" rel="noopener">${fuentes[k].nombre}</a> <small>${CLASE[fuentes[k].tipo]}</small></li>`).join('')}</ul>`;
export const botonNotas = x => `<button class="enlace${x.canon ? ' duda' : ''}" type="button" data-notas>${x.canon ? 'Fuentes y dudas' : 'Fuentes'}</button>`;

// ── La ventana de fichas y fuentes: se abre encima de lo que se esté leyendo ──
const ventana = $('.ventana');
let dejaDeObservar;
ventana.addEventListener('close', () => dejaDeObservar?.());
export function abre(html) {
  ventana.onscroll = null;
  ventana.innerHTML = `<div class="hoja">${html}<form method="dialog"><button class="boton discreto">Cerrar</button></form></div>`;
  if (!ventana.open) ventana.showModal();
  dejaDeObservar?.();
  dejaDeObservar = cargaAlVer(ventana);
  ventana.scrollTop = 0;
  $('h2', ventana).focus({ preventScroll: true });
}
const enlaceFicha = (id, texto = porId.get(id).nombre) => `<a href="#archivo/${id}" data-ficha="${id}">${texto}</a>`;
export function listaLegiones(conGuia = false) {
  return `<p class="nota-legiones">${conGuia ? prosa('[[primarcas|¿Qué pasó con la II y la XI?]] ') : ''}El bando indica a quién siguió la mayoría de cada Legión en la Herejía.</p>
    <ol class="legiones">${legiones.map(l => `<li>${enlaceFicha(l.id, `${miniatura(l.id)}<span>${l.numero}</span><strong>${l.legion}</strong><small>${l.nombre} · ${l.rebelde ? 'Rebelde' : 'Leal'}</small>`)}</li>`).join('')}</ol>`;
}

const saltosLegion = `<nav class="etapas" aria-label="Etapas del primarca">
  ${['Origen', 'Legión', 'Herejía', 'Después'].map(t => `<button type="button">${t}</button>`).join('')}
</nav>`;

function vinculaEtapas() {
  const nav = $('.etapas', ventana);
  const botones = [...nav.querySelectorAll('button')];
  const metas = [...ventana.querySelectorAll('.apertura, .pasaje h3')];
  botones.forEach((b, i) => {
    b.onclick = () => {
      const destino = metas[i];
      destino.tabIndex = -1;
      destino.focus({ preventScroll: true });
      destino.scrollIntoView({ block: 'start' });
    };
  });
  ventana.onscroll = () => {
    const borde = nav.getBoundingClientRect().bottom + 24;
    const actual = metas.filter(m => m.getBoundingClientRect().top <= borde).length - 1;
    botones.forEach((b, i) => {
      if (i === Math.max(0, actual)) b.setAttribute('aria-current', 'location');
      else b.removeAttribute('aria-current');
    });
  };
  ventana.onscroll();
}

// Abrir un término dentro de una ficha permite volver al mismo párrafo.
const anteriores = [];
export function abreFicha(id, vuelta = false) {
  const f = porId.get(id), sale = origen(id);
  if (!f) return;
  const hoja = $('.hoja', ventana);
  if (!ventana.open || !hoja?.dataset.id) anteriores.length = 0;
  else if (!vuelta) anteriores.push({ id: hoja.dataset.id, y: ventana.scrollTop });
  const l = f.legion, siguiente = l && legiones[legiones.indexOf(l) + 1];
  const epoca = cronologia.find(s => s.id === id);
  const paso = itinerario.indexOf(id), despues = paso >= 0 && itinerario[paso + 1];
  abre(`${lamina(arteFicha(id), 'ficha-arte')}
    <p class="orden">${l ? 'Legión ' + l.numero + ' · ' + l.legion : 'Registro · ' + UNO[f.tipo]}${f.fecha ? `<span> · ${f.fecha}</span>` : ''}</p>
    <h2 id="titulo-ventana" tabindex="-1">${l?.nombre ?? f.nombre}</h2>${f.en === f.nombre ? '' : `<p class="en" lang="en">${f.en}</p>`}
    ${l ? `<p class="linaje">${l.en} · ${l.mundo}<br>En la Herejía · ${l.rebelde ? 'Con Horus' : 'Con el Emperador'}</p>` : ''}
    ${l ? `<p class="sale"><a href="#campana/${l.id}">Seguir a la ${l.numero} en la Herejía →</a></p>` + saltosLegion : ''}
    ${relato(f)}
    ${siguiente ? `<p class="sigue-historia">${enlaceFicha(siguiente.id, 'Legión ' + siguiente.numero + ' · ' + siguiente.legion + ' →')}</p>` : ''}
    ${epoca && document.body.dataset.modo !== 'epocas' ? `<p class="sale"><a href="#epocas/${id}">Ver en Épocas · ${epoca.nombre} →</a></p>` : ''}
    ${id === 'primarcas' ? '<h3>Las 18 Legiones conocidas</h3>' + listaLegiones() : ''}
    ${despues ? `<p class="sigue-historia">${enlaceFicha(despues, 'Historia imperial · ' + porId.get(despues).nombre + ' →')}</p>` : ''}
    <h3>Ver también</h3><ul class="vecinas">${f.ver.map(v => `<li>${enlaceFicha(v)}</li>`).join('')}</ul>
    ${notas(f)}
    ${sale ? `<p class="sale">Sale en <a href="#${temas[sale.tema].id}/${sale.escena + 1}">el volumen ${NUMEROS[sale.tema]}, «${temas[sale.tema].escenas[sale.escena].titulo}»</a>.</p>` : ''}`);
  $('.hoja', ventana).dataset.id = id;
  if (l) vinculaEtapas();
  if (anteriores.length) {
    const volver = document.createElement('button');
    volver.type = 'button'; volver.className = 'enlace volver-ficha';
    volver.textContent = '‹ Anterior';
    volver.onclick = () => {
      const ultima = anteriores.pop();
      abreFicha(ultima.id, true);
      ventana.scrollTop = ultima.y;
    };
    $('form', ventana).prepend(volver);
  }
}
export const abreNotas = (x, titulo) => abre(`<p class="orden">De dónde sale</p><h2 id="titulo-ventana" tabindex="-1">${titulo}</h2>${notas(x)}`);

ventana.addEventListener('click', e => { if (e.target === ventana || e.target.closest('.sale a')) ventana.close(); });
document.addEventListener('click', e => {
  const enlace = e.target.closest('[data-ficha]');
  if (!enlace || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault(); abreFicha(enlace.dataset.ficha);
});
