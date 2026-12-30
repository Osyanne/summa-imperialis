import { eras, indiceEra } from '../contenido/eras.js';
import { marcas as aprendizaje } from './marcas.js';
import { frentes, frenteEn, focos } from '../contenido/frentes.js';
import { plantilla, fronteras } from '../escena/fronteras.js';
import { $, abre, notas } from './comun.js';
import { camara } from './camara.js';
import { informeMovil } from './informe.js';

const bandos = Object.keys(frentes);
const opciones = eras.map((e, i) => `<option value="${e.id}">${i+1}. ${e.nombre}</option>`).join('');
const anterior = n => n > 0 ? n - 1 : 1;
const flechas = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">
  <path d="M2 7h20l-5-5M22 17H2l5 5"/></svg>`;

export function atlas({ panel, progreso, guarda }, lugar) {
  const guardado = lugar.id ? lugar : progreso.atlas ?? {};
  let n = indiceEra(guardado.id);
  if (n < 0) n = indiceEra('gran-fisura');
  let grupo = bandos.includes(guardado.faccion) ? guardado.faccion : '';
  let base = indiceEra(guardado.referencia);
  if (base < 0) base = null;
  let reloj;
  panel.classList.add('atlas');
  panel.innerHTML = `
    <div class="mandos-atlas">
      <select aria-label="Seguir una facción">
        <option value="">Todas las facciones</option>
        ${bandos.map(id => `<option value="${id}">${frentes[id].nombre}</option>`).join('')}
      </select>
      <button type="button" class="contrastar">${flechas}Comparar</button>
    </div>
    <div class="base-atlas" hidden>
      <label for="fecha-base">Referencia</label><select id="fecha-base">${opciones}</select>
    </div>
    <div class="carta historica" aria-label="Influencia de las facciones en la galaxia" role="group">
      <div class="disco" aria-hidden="true">
        <canvas></canvas>
        <svg viewBox="-12 -12 24 24" preserveAspectRatio="none">${plantilla}<g class="capas"></g></svg>
      </div>
      <i class="punto-hito" aria-hidden="true"></i>
      <span class="escala">Áreas aproximadas · Sin escala</span>
    </div>
    <button type="button" class="localizar" title="Centrar el mapa aquí"></button>
    <div class="aumentos">
      <button type="button" aria-label="Alejar">−</button>
      <button type="button" aria-label="Restablecer vista"></button>
      <button type="button" aria-label="Acercar">+</button>
    </div>
    <div class="reloj-atlas">
      <div class="paso-atlas">
        <button type="button" aria-label="Época anterior">‹</button>
        <select aria-label="Época del atlas">${opciones}</select>
        <button type="button" aria-label="Época siguiente">›</button>
        <button type="button" class="reproducir"></button>
      </div>
      <input type="range" min="0" max="${eras.length-1}" step="1" aria-label="Recorrer la historia" style="--tramos:${eras.length-1}">
      <div class="fechas-atlas"><span>Orígenes</span><strong></strong><span>Indomitus</span></div>
    </div>
    <section class="bitacora">
      <div class="cab-atlas"><h2 tabindex="-1">Atlas histórico<small>Fronteras aproximadas</small></h2><a href="#explorar">Destinos →</a></div>
      <a class="campana-enlace" href="#campana">Herejía de Horus <span>Seguir las 18 Legiones →</span></a>
      <article aria-live="polite"></article>
      <div class="claves-atlas"><span>Influencia</span><span>Incursión o ruta</span><span>Red dispersa</span></div>
      <p class="nota-atlas">Toca una zona para seguir a su facción. Las regiones pueden solaparse. El punteado fino señala criptas y las rayas, mundos aislados de Nihilus.</p>
      <button type="button" class="enlace" data-notas>Fuentes y criterios del mapa</button>
    </section>`;
  const ver = selector => $(selector, panel);
  const mapa = ver('.historica'), capas = ver('.capas'), filtro = ver('.mandos-atlas select');
  const barra = ver('input'), selector = ver('.paso-atlas select'), comparar = ver('.contrastar');
  const informe = ver('.bitacora article'), referencia = ver('#fecha-base');
  const [retrocede, avanza, reproduce] = panel.querySelectorAll('.paso-atlas button');

  const marcas = bandos.map(id => {
    const nodo = document.createElement('button');
    nodo.type = 'button';
    nodo.className = 'astro insignia';
    nodo.style.setProperty('--tinta', frentes[id].color);
    nodo.setAttribute('aria-label', frentes[id].nombre);
    nodo.onclick = () => elige(id);
    mapa.append(nodo);
    const marca = { nodo, punto: [0,0], id };
    nodo.onfocus = () => { if (nodo.matches(':focus-visible')) vista.enfoca(marca.punto); };
    return marca;
  });
  const hito = { nodo: ver('.punto-hito'), punto: eras[n].punto.punto };
  let unidadPrevia;
  // Al desplazar el mapa las distancias entre etiquetas permanecen constantes.
  // Solo recalculamos el espacio al variar el zoom, la fecha o el tamaño.
  function rotula(u) {
    if (u === unidadPrevia) return;
    unidadPrevia = u;
    const visibles = marcas.filter(m => !m.nodo.hidden);
    for (const { nodo } of visibles) nodo.classList.remove('abreviada', 'bajo-hito', 'sobre-hito');
    const medidas = visibles.map(({ nodo, punto }) => {
      const bajo = Math.hypot((punto[0]-hito.punto[0])*u, (punto[1]-hito.punto[1])*u*.84) < 13;
      return { nodo, bajo, x: punto[0]*u, y: punto[1]*u*.84,
        ancho: nodo.offsetWidth, alto: nodo.offsetHeight };
    });
    const ocupados = [];
    for (const m of medidas) {
      if (m.bajo) {
        const arriba = m.y > 4 * u;
        m.nodo.classList.add(arriba ? 'sobre-hito' : 'bajo-hito');
        m.y += (arriba ? -1 : 1) * (m.alto / 2 + 5);
      }
      const cruza = ocupados.some(r => Math.abs(r.x-m.x) < (r.ancho+m.ancho)/2 + 2 &&
        Math.abs(r.y-m.y) < (r.alto+m.alto)/2 - 3);
      if (cruza) {
        m.nodo.classList.add('abreviada');
        m.ancho = m.alto = 12;
      }
      ocupados.push(m);
    }
  }
  const vista = camara(mapa, [...marcas, hito], 1, rotula);
  document.fonts.ready.then(() => {
    if (mapa.isConnected) { unidadPrevia = null; vista.pinta(); }
  });
  ver('.localizar').onclick = () => { pausa(); vista.localiza(hito.punto); };
  function cuenta() {
    const era = eras[n], fase = frenteEn(grupo, n);
    let resumen = '';
    if (base !== null) {
      const distintos = (grupo ? [grupo] : bandos).filter(id => frenteEn(id, n) !== frenteEn(id, base));
      const hayTrazo = distintos.some(id => frenteEn(id, base));
      const cambio = hayTrazo ? 'Trazo marfil · ' + eras[base].nombre : distintos.length
        ? 'Nuevas presencias respecto a la referencia' : 'Mismo estado representado en ambas fechas';
      resumen = `<p class="diferencia">${cambio}</p>`;
      if (!grupo && distintos.length) {
        resumen += `<p class="cambios-atlas">Cambios en ${distintos.map(id => (frenteEn(id, n) ?? frenteEn(id, base)).rotulo).join(' · ')}</p>`;
      }
      if (grupo && distintos.length) {
        const entonces = frenteEn(grupo, base);
        resumen += `<p class="antes-atlas">${entonces?.texto ?? 'Sin presencia representada en la fecha de referencia.'}</p>`;
      }
    }
    const ficha = grupo || era.ficha;
    const enlace = ficha ? `<a data-ficha="${ficha}" href="#archivo/${ficha}">Consultar ficha</a>` : '';
    const relato = era.epoca ? `<a href="#epocas/${era.id}">Leer la época →</a>` : '';
    const ausente = grupo && !fase;
    const primera = grupo && indiceEra(frentes[grupo].fases[0].desde);
    informe.innerHTML = `
      <div class="bandos">${focos(n).map(id => `<button type="button" style="--tinta:${frentes[id].color}"
        data-bando="${id}" aria-pressed="${grupo === id}">${frenteEn(id,n).rotulo}</button>`).join('')}</div>
      ${resumen}
      ${grupo ? `<h3 style="color:${frentes[grupo].color}">${frentes[grupo].nombre}</h3>
        <p>${fase?.texto ?? 'La carta no recoge actividad de este grupo en la época elegida.'}</p>
        ${ausente ? `<button type="button" class="enlace ir-fase">Ver en ${eras[primera].nombre} →</button>` : ''}
        <button type="button" class="enlace soltar">Ver todas</button>` : ''}
      ${fase ? aprendizaje('frente-'+era.id+'-'+grupo) : ''}
      <h3>${era.nombre}</h3><p>${era.cambio}</p>${aprendizaje('atlas-'+era.id,!!fase)}
      <div class="enlaces-atlas">${enlace}${relato}</div>`;
    if (ausente) ver('.ir-fase').onclick = () => salta(primera);
    if (grupo) ver('.soltar').onclick = () => elige('');
    ver('.bitacora').scrollTop = 0;
  }
  function pinta() {
    const era = eras[n];
    capas.innerHTML = fronteras(n, grupo, base);
    for (const m of marcas) {
      const f = frenteEn(m.id, n);
      m.nodo.hidden = !f || !!grupo && m.id !== grupo;
      if (!f) continue;
      m.punto = f.punto;
      m.nodo.textContent = f.rotulo;
      m.nodo.setAttribute('aria-pressed', String(m.id === grupo));
    }
    hito.punto = era.punto.punto;
    ver('.localizar').textContent = era.punto.nombre;
    ver('.localizar').setAttribute('aria-label', 'Localizar ' + era.punto.nombre);
    unidadPrevia = null;
    vista.pinta();
    filtro.value = grupo;
    comparar.setAttribute('aria-pressed', String(base !== null));
    ver('.base-atlas').hidden = base === null;
    panel.classList.toggle('comparando', base !== null);
    if (base !== null) referencia.value = eras[base].id;
    retrocede.disabled = !n;
    avanza.disabled = n === eras.length - 1;
    barra.value = n;
    barra.setAttribute('aria-valuetext', era.nombre + ' · ' + era.fecha);
    barra.style.setProperty('--avance', n * 100 / (eras.length-1) + '%');
    selector.value = era.id;
    ver('.fechas-atlas strong').textContent = era.fecha;
    cuenta();
    const ref = eras[base]?.id;
    const sufijo = grupo || ref ? '/' + (grupo || 'todas') + (ref ? '/' + ref : '') : '';
    history.replaceState(null, '', '#atlas/' + era.id + sufijo);
  }
  function recuerda() {
    progreso.atlas = { id: eras[n].id, faccion: grupo, referencia: eras[base]?.id };
    guarda();
  }
  function pausa() {
    clearInterval(reloj);
    reloj = null;
    reproduce.textContent = '▶';
    reproduce.setAttribute('aria-label', 'Reproducir épocas');
  }
  function salta(indice, automatico = false) {
    if (!automatico || indice >= eras.length - 1) pausa();
    if (!eras[indice] || n === indice) return;
    n = indice;
    pinta();
    recuerda();
  }
  function elige(id) {
    pausa();
    grupo = grupo === id ? '' : id;
    pinta();
    const f = frenteEn(grupo, n);
    if (f && vista.escala > 1) vista.enfoca(f.punto);
    recuerda();
  }
  filtro.onchange = () => elige(filtro.value);
  capas.onclick = evento => {
    const capa = evento.target.closest('[data-capa]');
    if (capa) elige(capa.dataset.capa);
  };
  informe.onclick = evento => {
    const boton = evento.target.closest('[data-bando]');
    if (boton) elige(boton.dataset.bando);
    if (evento.target.closest('a')) pausa();
  };
  comparar.onclick = () => {
    pausa();
    base = base === null ? anterior(n) : null;
    pinta();
    recuerda();
  };
  referencia.onchange = () => { pausa(); base = indiceEra(referencia.value); pinta(); recuerda(); };
  ver('[data-notas]').onclick = () => {
    pausa();
    const grupos = grupo ? [grupo] : [...focos(n), ...(base !== null ? focos(base) : [])];
    const fuentes = [...new Set([...eras[n].fuentes, ...(eras[base]?.fuentes ?? []), ...grupos.flatMap(id => frentes[id].fuentes)])];
    abre(`<p class="orden">Cartografía imperial</p><h2 id="titulo-ventana" tabindex="-1">${eras[n].nombre}</h2>
      <p>Los contornos son reconstrucciones ilustrativas de Summa Imperialis. Las fuentes documentan campañas, poblaciones y relaciones entre lugares. La posición de las señales, las distancias y la extensión de los colores son aproximadas.</p>
      <p>Cada corte conserva el último estado representado hasta que la crónica registra otro cambio. Las fechas no están espaciadas por igual. Que un pueblo no aparezca no implica que se haya extinguido.</p>
      <p>Las áreas pueden contener sistemas de otros pueblos. Las flechas indican recorridos y las líneas discontinuas, redes dispersas. Al comparar, el marfil muestra la posición de referencia de los grupos que cambiaron.</p>${notas({ fuentes })}`);
  };
  retrocede.onclick = () => salta(n - 1);
  avanza.onclick = () => salta(n + 1);
  selector.onchange = () => salta(indiceEra(selector.value));
  barra.oninput = () => salta(+barra.value);
  const hoja = informeMovil(panel, pausa);
  reproduce.onclick = () => {
    if (reloj) return pausa();
    hoja?.plegar();
    if (n === eras.length - 1) salta(0);
    reproduce.textContent = 'Ⅱ';
    reproduce.setAttribute('aria-label', 'Pausar épocas');
    reloj = setInterval(() => salta(n + 1, true), 5500);
  };
  document.addEventListener('visibilitychange', pausa);
  pausa();
  pinta();
  if (lugar.id) recuerda();
  return { tecla: paso => salta(n + paso), zoom: vista.tecla, salir() {
    pausa();
    document.removeEventListener('visibilitychange', pausa);
    hoja?.salir();
    vista.salir();
  } };
}
