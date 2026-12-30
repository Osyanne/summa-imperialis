import { legiones } from '../contenido/legiones.js';
import { batallas, recorridoDe, etapa } from '../contenido/campana.js';
import { TERRA } from '../contenido/atlas.js';
import { $, abre, notas, prosa } from './comun.js';
import { camara } from './camara.js';
import { informeMovil } from './informe.js';
import { marcas as aprendizaje } from './marcas.js';
import { idBatalla } from '../contenido/biblioteca.js';

// En las últimas siete escalas cambiamos de escala gráfica a una planta de
// situación. También aquí las distancias son esquemáticas.
const palacio = {
  solar: [-7.5,-3.4], saturnina: [-3.7,2.7], espaciopuerto: [5.1,3.1],
  astronomican: [-4.6,-2.1], telarana: [.3,4.65], eternidad: [.6,.75], espiritu: [4.6,-4.9],
};
const plano = `<g fill="none" stroke="#dba657" stroke-width=".048">
  <ellipse rx="10" ry="7.45" stroke-dasharray=".18 .15"/>
  <ellipse rx="9.74" ry="7.25"/>
  <circle r="6.5" fill="#171215" fill-opacity=".72"/><circle r="6.3"/>
  ${Array.from({length:36}, (_,i) => `<path transform="rotate(${10*i})" opacity=".7" d="M-.15 -5.67V-6.04H.15V-5.67M0 -6.3V-6.6"/>`).join('')}
  <path fill="#765228" fill-opacity=".37" d="M-4.5 3V1.5L-5 1V-1L-4.5 -1.3V-2.9H-2V-4H-1V-4.7H1V-4H2V-2.9H4.5V-1.3L5 -1V1L4.5 1.5V3H2.4V4H1V5H-1V4H-2.4V3Z"/>
  <path d="M-2 3V-2.5H2V3L0 4ZM-1.6 2.6V-2H1.6V2.6L0 3.45ZM-4.5 1.5H-2M2 1.5H4.5M-5 -1H-2M2 -1H5M0 -4.7V-2.5M0 4V5"/>
  <path d="M0 -1.8 1.2 0 0 2.5 -1.2 0ZM0 -1.8V2.5M-1.2 0H1.2" fill="#d88d372a"/>
  <path d="M-4.6 -2.1L-7.5 -3.4Q-2 -8 4.6 -4.9L.6 .75M5.1 3.1L.3 4.65L-3.7 2.7" stroke-dasharray=".16 .2"/>
</g>`;
const clave = p => p.join(',');
const opciones = rebelde => legiones.filter(l => !!l.rebelde === rebelde).map(l =>
  `<option value="${l.id}">${l.numero} · ${l.legion}</option>`).join('');

export function campana({ panel, progreso, guarda }, lugar) {
  const inicio = lugar.legion ? lugar : progreso.campana ?? {};
  let legion = legiones.find(l => l.id === inicio.legion), ruta = recorridoDe(legion?.id);
  let n = Math.max(0, ruta.findIndex(b => b.id === inicio.batalla)), soloGalaxia = false;
  panel.classList.add('atlas', 'campana');
  panel.innerHTML = `
    <div class="mandos-atlas">
      <select aria-label="Seguir una Legión"><option value="">Las 18 Legiones</option>
        <optgroup label="Leales al Emperador">${opciones(false)}</optgroup>
        <optgroup label="Con Horus">${opciones(true)}</optgroup>
      </select>
      <a class="volver-atlas" href="#atlas/herejia">Atlas ↗</a>
    </div>
    <div class="carta historica marcha" role="group" aria-label="Frentes de la Herejía de Horus">
      <div class="disco" aria-hidden="true">
        <canvas></canvas><svg viewBox="-12 -12 24 24" preserveAspectRatio="none"><g class="plano"></g>
          <g class="lineas"></g></svg>
      </div>
      <span class="escala">Secuencia ilustrativa · Sin escala</span>
    </div>
    <a class="a-tactica" hidden><span aria-hidden="true">▶</span> Mapa táctico</a>
    <button class="localizar" type="button"></button>
    <div class="aumentos">
      <button type="button" aria-label="Alejar">−</button>
      <button type="button" aria-label="Restablecer vista"></button>
      <button type="button" aria-label="Acercar">+</button>
    </div>
    <div class="reloj-atlas">
      <div class="paso-atlas">
        <button type="button" aria-label="Frente anterior">‹</button>
        <select aria-label="Batalla o episodio"></select>
        <button type="button" aria-label="Frente siguiente">›</button>
      </div>
      <input type="range" min="0" step="1" aria-label="Avance de la campaña">
      <div class="fechas-atlas"><span>M31</span><strong></strong><span class="contador"></span></div>
    </div>
    <section class="bitacora">
      <div class="cab-atlas"><h2 tabindex="-1">Herejía de Horus<small>Campaña histórica</small></h2>
        <button class="enlace todos" type="button"></button></div>
      <article aria-live="polite"></article>
      <button class="enlace" data-notas type="button">Fuentes y orden de campaña</button>
    </section>`;
  const ver = s => $(s, panel);
  const mapa = ver('.marcha'), selector = ver('.paso-atlas select'), filtro = ver('.mandos-atlas select');
  const barra = ver('input'), informe = ver('article'), marcas = [];
  const [antes, despues] = panel.querySelectorAll('.paso-atlas button');
  const vista = camara(mapa, marcas);
  let anteriorPlano = false;
  function dibuja(b) {
    const cerca = b.punto === TERRA && !soloGalaxia;
    mapa.classList.toggle('palacio', cerca);
    ver('.plano').innerHTML = cerca ? plano : '';
    const puntos = new Map();
    ruta.forEach((batalla, i) => {
      const p = cerca ? palacio[batalla.id] : batalla.punto;
      if (!p) return;
      if (!puntos.has(clave(p))) puntos.set(clave(p), { punto: p, indices: [] });
      puntos.get(clave(p)).indices.push(i);
    });
    const d = i => (cerca ? palacio[ruta[i].id] : ruta[i].punto)?.join(' ');
    const tramo = (indices, clase) => {
      const posiciones = indices.map(d).filter(Boolean);
      return posiciones.length > 1 ? `<path class="${clase}" ${clase === 'recorrida' ? 'pathLength="1"' : ''} d="M${posiciones.join('L')}"/>` : '';
    };
    const indices = ruta.map((_,i) => i);
    // En el conjunto solo se unen dos escalas consecutivas. Las rutas de
    // destacamentos de una misma Legión tampoco son trayectorias de una nave.
    ver('.lineas').innerHTML = (legion ? tramo(indices.slice(n), 'pendiente') : '') +
      tramo(indices.slice(legion ? 0 : Math.max(0,n-1), n+1), 'recorrida');
    const teniaFoco = mapa.contains(document.activeElement);
    for (const { nodo } of marcas) nodo.remove();
    marcas.length = 0;
    for (const { punto, indices } of puntos.values()) {
      const nodo = document.createElement('button');
      const actual = indices.includes(n);
      const proximo = indices.find(i => i > n) ?? indices[0];
      const destino = actual && indices.length === 1 ? n : proximo;
      const texto = actual ? b.lugar.split(' · ')[0] : ruta[destino].nombre;
      nodo.className = 'astro frente-hh' + (indices[0] < n ? ' visto' : '');
      nodo.type = 'button';
      nodo.title = indices.map(i => ruta[i].nombre).join(' · ');
      nodo.setAttribute('aria-label', nodo.title);
      if (actual) nodo.setAttribute('aria-current','location');
      nodo.innerHTML = `<i></i><span>${texto}</span>`;
      if (legion && !actual && indices.some(i => Math.abs(i-n) === 1)) {
        nodo.classList.add('proximo-hh');
        nodo.querySelector('span').textContent = (destino+1) + ' · ' + ruta[destino].lugar.split(' · ')[0];
      }
      nodo.onclick = () => destino === n ? vista.localiza(punto) : salta(destino);
      nodo.onfocus = () => { if (nodo.matches(':focus-visible')) vista.enfoca(punto); };
      mapa.append(nodo);
      marcas.push({ nodo, punto });
    }
    if (anteriorPlano !== cerca) vista.tecla('0');
    anteriorPlano = cerca;
    vista.enfoca(cerca ? palacio[b.id] : b.punto);
    if (teniaFoco) ver('.astro[aria-current]').focus({preventScroll:true});
    ver('.localizar').textContent = b.punto === TERRA ? (cerca ? 'Ver galaxia' : 'Ver Terra') : 'Centrar frente';
  }
  function parte({legion: l, accion, mando, estado}) {
    return `<section class="parte-hh ${l.rebelde ? 'rebelde' : 'leal'}" id="parte-${l.id}">
      <small>${l.rebelde ? 'Con Horus' : 'Leales al Emperador'} · Legión ${l.numero}</small>
      <h4><a data-ficha="legion-${l.id}" href="#archivo/legion-${l.id}">${l.legion}</a></h4><p>${prosa(accion)}</p>
      <h5><a href="#archivo/${l.id}" data-ficha="${l.id}">${l.nombre}</a>${estado ? `<small>${estado}</small>` : ''}</h5>
      <p>${prosa(mando)}</p>${aprendizaje('parte-'+ruta[n].id+'-'+l.id,!legion)}
      ${legion ? '' : `<button class="enlace" type="button" data-seguir="${l.id}">Seguir a la ${l.numero} · ${recorridoDe(l.id).length} episodios →</button>`}
    </section>`;
  }
  function pinta() {
    const b = ruta[n];
    dibuja(b);
    const tactica = ver('.a-tactica');
    tactica.hidden = b.id !== 'isstvan-v';
    tactica.href = '#tactica/isstvan-v' + (legion ? '/plan/' + legion.id : '');
    filtro.value = legion?.id ?? '';
    selector.value = b.id;
    barra.max = ruta.length - 1;
    barra.value = n;
    barra.setAttribute('aria-valuetext', b.nombre);
    barra.style.setProperty('--tramos', ruta.length - 1);
    barra.style.setProperty('--avance', n*100/(ruta.length-1) + '%');
    ver('.fechas-atlas strong').textContent = etapa(b);
    ver('.contador').textContent = (n+1) + ' / ' + ruta.length;
    if (hoja) {
      ver('.cab-atlas h2').textContent = b.lugar;
      ver('.bitacora').setAttribute('aria-label', b.nombre);
    }
    antes.disabled = n === 0;
    despues.disabled = n === ruta.length-1;
    ver('.todos').textContent = legion ? 'Ver todos' : 'Partes de batalla ↓';
    const lista = b.fuerzas.filter(f => !legion || f.legion === legion);
    informe.innerHTML = `<h3>${b.nombre}</h3><small class="teatro">${b.lugar}</small>
      ${legion ? `<button type="button" class="enlace ir-mando">Ir a ${legion.nombre} ↓</button>` : ''}
      <details class="glosario"><summary>¿Cómo se sigue una campaña?</summary>
        <p>Una campaña enlaza batallas de una misma guerra. Sigue la rebelión de Horus en 35 episodios. Las flechas cambian de episodio y la línea une los frentes. Varias operaciones ocurren a la vez.</p>
        <p>Elige una de las 18 Legiones arriba para seguir solo sus movimientos. Cada parte distingue la acción de las tropas y la de su primarca. En Isstvan V, abre «Mapa táctico» para ver siete fases y consultar a los once mandos.</p>
        <a class="enlace" href="#archivo/herejia" data-ficha="herejia">Origen de la Herejía →</a>${aprendizaje('campana-herejia',true)}
      </details>
      <p>${prosa(b.contexto)}</p>${aprendizaje(idBatalla(b.id),!!legion)}
      ${!legion && lista.length > 1 ? `<div class="bandos" aria-label="Saltar a la intervención de una Legión">
        ${lista.map(({legion:l}) => `<button class="${l.rebelde ? 'rebelde' : 'leal'}" data-parte="${l.id}" type="button" aria-label="${l.legion}">${l.numero}</button>`).join('')}
      </div>` : ''}
      ${lista.map(parte).join('')}
      ${legion ? `<button type="button" class="enlace" data-seguir="">Ver a todos los participantes</button>` : ''}
      <p class="nota-atlas">${legion ? 'El trazo une intervenciones de la Legión, incluidos sus destacamentos. El punteado anticipa las siguientes.' : 'El orden enlaza frentes simultáneos y episodios sucesivos. Selecciona una Legión para seguir sus intervenciones.'}</p>`;
    ver('.bitacora').scrollTop = 0;
    progreso.campana = { legion: legion?.id ?? 'todas', batalla: b.id };
    history.replaceState(null, '', '#campana/' + progreso.campana.legion + '/' + b.id);
    guarda();
  }
  function prepara() {
    selector.innerHTML = ruta.map((b, i) => `<option value="${b.id}">${i+1}. ${b.nombre}</option>`).join('');
    panel.classList.toggle('horus', !!legion?.rebelde);
    panel.classList.toggle('emperador', !!legion && !legion.rebelde);
    pinta();
  }
  function sigue(id) {
    const b = ruta[n];
    legion = legiones.find(l => l.id === id);
    ruta = recorridoDe(id);
    n = Math.max(0,ruta.indexOf(b));
    prepara();
  }
  function salta(i) { if (ruta[i] && i !== n) { n = i; pinta(); } }
  const hoja = informeMovil(panel);
  ver('.todos').onclick = () => {
    if (legion) return sigue('');
    hoja?.leer();
    (ver('.bandos') ?? ver('.parte-hh')).scrollIntoView({ block: 'start' });
  };
  selector.onchange = () => salta(selector.selectedIndex);
  filtro.onchange = () => sigue(filtro.value);
  barra.oninput = () => salta(+barra.value);
  antes.onclick = () => salta(n-1);
  despues.onclick = () => salta(n+1);
  ver('.localizar').onclick = () => {
    if (ruta[n].punto !== TERRA) return vista.localiza(ruta[n].punto);
    soloGalaxia = !soloGalaxia;
    dibuja(ruta[n]);
  };
  informe.onclick = e => {
    if (e.target.closest('.ir-mando')) {
      hoja?.leer();
      const enlace = ver('.parte-hh h5 a');
      enlace.focus({ preventScroll: true });
      enlace.scrollIntoView({ block: 'start' });
      return;
    }
    const seguir = e.target.closest('[data-seguir]'), parte = e.target.closest('[data-parte]');
    if (seguir) sigue(seguir.dataset.seguir);
    if (parte) {
      hoja?.leer();
      ver('#parte-' + parte.dataset.parte).scrollIntoView({block:'start'});
    }
  };
  ver('[data-notas]').onclick = () => {
    const b = ruta[n], fuentes = [...new Set([...b.fuentes,'hh-leales','imp-garro'])];
    abre(`<p class="orden">Herejía de Horus</p><h2 tabindex="-1" id="titulo-ventana">${b.nombre}</h2>
      <p>Los episodios siguen un orden de lectura. Varias campañas transcurren a la vez y las crónicas discrepan en sus fechas. Los puntos y las líneas son ilustrativos, sin escala ni rutas de navegación precisas.</p>
      <p>La selección reúne intervenciones relevantes y distingue al primarca de los mandos locales. El bando indica la lealtad mayoritaria de la Legión. Hubo excepciones en ambos ejércitos.</p>${notas({fuentes})}`);
  };
  prepara();
  if (legion && lugar.batalla) {
    hoja?.leer();
    ver('.parte-hh')?.scrollIntoView({block:'start'});
  }
  return { tecla: paso => salta(n+paso), zoom: vista.tecla, salir() { hoja?.salir(); vista.salir(); } };
}
