import { ilustracionDe } from '../contenido/portadas.js';
import { cargaAlVer, imagen, lamina } from './arte.js';
import { archivo, escenasArchivo, porId, introduccion, conReferencias, vecinos } from '../contenido/biblioteca.js';
import { marcas } from './marcas.js';
export { archivo, escenasArchivo };
import { legiones } from '../contenido/legiones.js';
import { historia } from '../contenido/historia.js';
import { fuentes } from '../contenido/fuentes.js';
import { cronologia } from '../contenido/sucesos.js';
import { NUMEROS, temas } from '../contenido/temas.js';
import { dondeSale } from '../logica.js';

export const $ = (s, en = document) => en.querySelector(s);
export const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const itinerario = historia.flatMap(([, ids]) => ids);
export const TIPOS = { faccion: 'Facciones y razas', personaje: 'Personajes', lugar: 'Lugares', concepto: 'Conceptos', suceso: 'Sucesos' };
const UNO = { faccion: 'Facción o raza', personaje: 'Personaje', lugar: 'Lugar', concepto: 'Concepto', suceso: 'Suceso', escena: 'Escena' };
const CLASE = { oficial: 'oficial', wikipedia: 'enciclopedia', enciclopedia: 'enciclopedia', prensa: 'prensa' };

/** Texto nuestro con enlaces a fichas, como HTML. */
export const prosa = texto => conReferencias(texto).map(p => {
  if (!p.id) return p.texto;
  const id = p.id;
  return `<a class="termino" href="#archivo/${id}" data-ficha="${id}">${p.texto}</a>`;
}).join('');

export function marco(id) {
  const f = porId.get(id);
  if (!f) return '';
  const intro = introduccion(f);
  const definiciones = vecinos(f).map(k => porId.get(k));
  const foco = f.origen && !intro ? porId.get(f.ver[0]) : null;
  return (intro ? `<p class="marco">${prosa(intro)}</p>` : foco ? `<p class="marco">${enlaceFicha(foco.id)} · ${foco.resumen}</p>` : '')
    + (definiciones.length ? `<details class="glosario" data-glosario="${id}"><summary>Nombres y conceptos · ${definiciones.length}</summary></details>` : '');
}

function despliegaGlosario(nodo) {
  if (nodo.childElementCount > 1) return;
  const ids = vecinos(porId.get(nodo.dataset.glosario));
  nodo.insertAdjacentHTML('beforeend', ids.map(k => `<p>${enlaceFicha(k)} · ${porId.get(k).resumen}</p>`).join(''));
}
document.addEventListener('toggle',e => {
  if (e.target.matches('details[data-glosario][open]')) despliegaGlosario(e.target);
},true);

// Las fichas y las épocas comparten los mismos párrafos y enlaces.
export const relato = f => marco(f.id) + `<p class="apertura">${prosa(f.texto)}</p>` + pasajes(f);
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
    <ol class="legiones">${legiones.map(l => `<li>${enlaceFicha('legion-' + l.id, `${miniatura(l.id)}<span>${l.numero}</span><strong>${l.legion}</strong><small>${l.nombre} · ${l.rebelde ? 'Rebelde' : 'Leal'}</small>`)}</li>`).join('')}</ol>`;
}

const saltosLegion = cuerpo => `<nav class="etapas" aria-label="Etapas del primarca">
  ${[cuerpo ? 'Doctrina' : 'Origen', cuerpo ? 'Estructura' : 'Legión', 'Herejía', 'Después'].map(t => `<button type="button">${t}</button>`).join('')}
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
  else if (!vuelta) anteriores.push({ id: hoja.dataset.id, y: ventana.scrollTop, glosario:!!$('[data-glosario][open]',hoja) });
  const l = f.legion, siguiente = l && legiones[legiones.indexOf(l) + 1];
  const epoca = cronologia.find(s => s.id === id);
  const paso = itinerario.indexOf(id), despues = paso >= 0 && itinerario[paso + 1];
  abre(`${lamina(arteFicha(id), 'ficha-arte')}
    <p class="orden">${l ? 'Legión ' + l.numero + ' · ' + l.legion : 'Registro · ' + UNO[f.tipo]}${f.fecha ? `<span> · ${f.fecha}</span>` : ''}</p>
    <h2 id="titulo-ventana" tabindex="-1">${f.cuerpo ? f.nombre : l?.nombre ?? f.nombre}</h2>${f.en === f.nombre ? '' : `<p class="en" lang="en">${f.en}</p>`}
    ${l ? `<nav class="expediente-tabs" aria-label="Expediente de la ${l.numero}">
      <a href="#archivo/legion-${l.id}" data-ficha="legion-${l.id}" aria-current="${!!f.cuerpo}">Legión</a>
      <a href="#archivo/${l.id}" data-ficha="${l.id}" aria-current="${!f.cuerpo}">Primarca</a></nav>
      <p class="linaje">${f.cuerpo ? l.nombre : l.legion} · ${l.mundo}<br>En la Herejía · ${l.rebelde ? 'Con Horus' : 'Con el Emperador'}</p>` : f.origen || f.fecha && epoca ? '' : `<p class="sumario">${f.resumen}</p>`}
    ${marcas(id)}
    ${id === 'calth' ? '<p class="sale"><a href="#campana/lorgar/calth">El ataque desde la XVII Legión →</a></p>' : ''}
    ${l ? `<p class="sale"><a href="#campana/${l.id}">Seguir a la ${l.numero} en la Herejía →</a></p>` + saltosLegion(f.cuerpo) : ''}
    ${relato(f)}
    ${siguiente ? `<p class="sigue-historia">${enlaceFicha((f.cuerpo ? 'legion-' : '') + siguiente.id, 'Legión ' + siguiente.numero + ' · ' + (f.cuerpo ? siguiente.legion : siguiente.nombre) + ' →')}</p>` : ''}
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
      if (ultima.glosario) {
        const glosario = $('[data-glosario]',ventana);
        despliegaGlosario(glosario);
        glosario.open = true;
      }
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
  e.preventDefault();
  if (enlace.getAttribute('aria-current') === 'true') return;
  abreFicha(enlace.dataset.ficha);
  if (enlace.dataset.pasaje) {
    const p = [...ventana.querySelectorAll('p,h3')].find(x => x.textContent.trim() === enlace.dataset.pasaje);
    if (p) { p.classList.add('encontrado'); p.scrollIntoView({block:'center'}); }
  }
});
