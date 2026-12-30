import { cronologia } from '../contenido/sucesos.js';
import { NUMEROS, temas } from '../contenido/temas.js';
import { dondeSale, lectura, resultado, temaInicial } from '../logica.js';
import { cargaAlVer, imagen, lamina } from './arte.js';
import { $, abreNotas, arteFicha, botonNotas, calma, letras, relato, sello } from './comun.js';
import { marcas } from './marcas.js';
import { botonDescarga } from './descarga.js';
import { credencial } from './historiador.js';

const credito = p => `<p class="credito"><a href="${p.articulo}" target="_blank" rel="noopener noreferrer">${p.pie} ↗</a> · © Games Workshop</p>`;
const punto = l => l.paso === 'preguntas' ? `Pregunta ${l.pregunta + 1}` : `Escena ${l.paso}`;
const continuar = l => `<a class="boton" href="#${l.id}/${l.paso}">Continuar · ${punto(l)}</a>`;

/** Las doce portadas, en el mismo orden que los arcos del mapa. */
export function indice({ panel, progreso, escena, movil }) {
  const siguiente = temaInicial(progreso, temas);
  const terminados = temas.filter(t => t.id in progreso.temas).length;
  const entrada = (t, i) => {
    const l = lectura(progreso, t), hecho = t.id in progreso.temas;
    const nota = resultado(progreso, t);
    const estado = l ? `Continuar · ${punto(l)}` : nota ? `Terminado · ${nota.aciertos} de ${t.preguntas.length} aciertos` : hecho ? 'Terminado' : `${t.escenas.length} escenas`;
    return `<li><a class="tomo${l ? ' empezado' : ''}" href="#${t.id}${l ? '/' + l.paso : ''}">
      ${imagen(t.portada, 'ilustracion', 640, true)}
      <span class="ordinal">${NUMEROS[i]}</span>${hecho ? sello() : ''}
      <b>${t.titulo}</b><span class="estado">${estado}${!l && !hecho && i === siguiente ? ' · Siguiente' : ''}</span>
    </a></li>`;
  };
  panel.innerHTML = `<header class="indice"><h2 tabindex="-1">Volúmenes</h2>
    <div><p>${terminados} de ${temas.length} terminados</p><div class="avance" aria-hidden="true">${temas.map(t => `<i${t.id in progreso.temas ? ' class="hecho"' : ''}></i>`).join('')}</div></div></header>
    ${credencial(progreso)}
    <ol class="tomos">${temas.map(entrada).join('')}</ol>
    <div class="acciones"><a href="#explorar" class="boton discreto">Mapa galáctico</a>
      <a href="#reliquias" class="enlace">Vitrina de reliquias 3D</a>
      ${!calma ? '<a class="enlace" href="?entrada">Repetir apertura</a>' : ''}
      ${movil ? '' : '<a class="enlace" href="?movil">Vista de celular</a><a class="enlace" href="#minuto">Un minuto de lore</a>'}
    </div>${botonDescarga}`;
  return { salir: cargaAlVer(panel) };
}

/** Lo que se lee al pie del mapa: el volumen que queda delante. */
export function mapa({ panel, progreso, escena, movil, gira, calidad }, { i }) {
  const { id, titulo } = temas[i], l = lectura(progreso, temas[i]);
  const retomar = movil && l ? `<a class="boton" href="#${id}/${l.paso}">Continuar</a>` : l ? continuar(l) : '';
  panel.innerHTML = `<p class="orden">Volumen ${NUMEROS[i]}${id in progreso.temas ? '<span> · Terminado</span>' : ''}</p><h2 tabindex="-1">${movil ? titulo : letras(titulo)}</h2>
    <div class="acciones">${retomar}<a class="boton${l ? ' discreto' : ''}" href="#${id}">Ver este volumen</a></div>`;
  if (!movil) return;
  panel.insertAdjacentHTML('beforeend', `<div class="giro">
    <button aria-label="Volumen anterior">‹</button>
    <label>3D <select aria-label="Calidad del mapa 3D">
      <option value="ahorro">Ahorro</option><option value="equilibrado">Equilibrado</option><option value="alto">Alto</option>
    </select></label>
    <button aria-label="Volumen siguiente">›</button>
  </div>`);
  const ajuste = $('.giro select', panel);
  ajuste.value = escena.calidad;
  ajuste.onchange = () => calidad(ajuste.value);
  panel.querySelectorAll('.giro button').forEach((boton, j) => {
    boton.onclick = () => {
      gira(j ? 1 : -1);
      panel.querySelectorAll('.giro button')[j].focus({ preventScroll: true });
    };
  });
}

/** Delante del arco: el objeto, el cuadro y la puerta de entrada al tema. */
export function altar({ panel, escena, progreso, movil }, { i }) {
  const { id, titulo, portada, escenas, preguntas } = temas[i], l = lectura(progreso, temas[i]);
  const nota = resultado(progreso, temas[i]);
  panel.style.setProperty('--espera', calma || !escena || movil ? '0ms' : '1100ms');
  panel.innerHTML = `<p class="orden">Volumen ${NUMEROS[i]}${id in progreso.temas ? '<span> · Terminado</span>' : ''}</p><h2 tabindex="-1">${movil ? titulo : letras(titulo)}</h2>
    <p class="credito">${escenas.length} escenas y ${preguntas.length} preguntas</p>${marcas('volumen-'+id)}
    <div class="acciones">${l ? continuar(l) : `<a class="boton" href="#${id}/1">${id in progreso.temas ? 'Volver a leerlo' : 'Entrar en el cuadro'}</a>`}<a class="boton discreto" href="#">Volver al inicio</a></div>
    ${l || nota ? `<div class="otras">${l ? `<a class="enlace" data-reinicia href="#${id}/1">Empezar de nuevo</a>` : ''}
      ${nota ? `<a class="enlace" href="#${id}/resultado">Ver resultado · ${nota.aciertos} de ${preguntas.length}</a>` : ''}</div>` : ''}
    <a class="enlace ver-reliquia" href="#reliquias/${id}">Ver reliquia del volumen →</a>
    ${escena ? lamina(portada, 'muestra') : ''}${credito(portada)}`;
}

/** El control sigue accesible al bajar por el relato. */
export function epocas({ panel, escena }, { id }) {
  let n = Math.max(0, cronologia.findIndex(s => s.id === id));
  panel.innerHTML = `<article class="suceso"></article>
    <div class="tiempo">
      <label class="saltar-epoca">
        <span aria-hidden="true"></span>
        <select aria-label="Elegir época">${cronologia.map((s, i) =>
          `<option value="${i}">${i + 1} · ${s.nombre}</option>`).join('')}</select>
      </label>
      <button type="button" aria-label="Época anterior">‹</button>
      <input type="range" min="0" max="${cronologia.length - 1}" value="${n}" aria-label="Época" style="--n:${cronologia.length - 1}">
      <button type="button" aria-label="Época siguiente">›</button>
    </div>`;
  const barra = $('input', panel), lista = $('select', panel);
  const [antes, despues] = panel.querySelectorAll('.tiempo button');
  const alFinal = cuerpo => cuerpo.scrollTop + cuerpo.clientHeight >= cuerpo.scrollHeight - 2;
  const ajusta = () => {
    const sigue = $('.sigue-epoca', panel);
    if (!sigue) return;
    const cuerpo = $('.cuerpo', panel);
    sigue.hidden = cuerpo.scrollHeight <= cuerpo.clientHeight + 1;
    const texto = alFinal(cuerpo) ? 'Volver arriba ↑' : 'Seguir leyendo ↓';
    if (sigue.textContent !== texto) sigue.textContent = texto;
  };
  const cuenta = () => {
    const s = cronologia[n], sale = dondeSale(temas, s.id);
    $('.suceso', panel).innerHTML = `${escena ? '' : lamina(arteFicha(s.id))}
      <header aria-live="polite"><p class="orden">${s.fecha}</p>
        <h2 tabindex="-1">${letras(s.nombre)}</h2></header>
      <div class="cuerpo" ${escena ? 'tabindex="0" role="region" aria-label="Historia de la época"' : ''}>
        ${relato(s)}${marcas(s.id)}
      </div>
      <p class="notas">
        ${escena ? '<button type="button" class="enlace sigue-epoca" hidden></button>' : ''}
        ${botonNotas(s)}${['herejia','asedio-terra'].includes(s.id) ? `<a class="enlace" href="#campana/todas/${s.id === 'herejia' ? 'isstvan-iii' : 'solar'}">Seguir la campaña</a>` : ''}<a class="enlace" href="#atlas/${s.id}">Ver en el atlas</a>${sale ? `<a class="enlace" href="#${temas[sale.tema].id}/${sale.escena + 1}">Leerlo en el volumen ${NUMEROS[sale.tema]}</a>` : ''}</p>`;
    $('[data-notas]', panel).onclick = () => abreNotas(s, s.nombre);
    if (escena) {
      const cuerpo = $('.cuerpo', panel);
      cuerpo.onscroll = ajusta;
      $('.sigue-epoca', panel).onclick = () => {
        const top = alFinal(cuerpo) ? 0 : cuerpo.scrollTop + cuerpo.clientHeight * .8;
        cuerpo.scrollTo({ top, behavior: calma ? 'instant' : 'smooth' });
      };
      ajusta();
    }
    barra.value = lista.value = n;
    $('.saltar-epoca span', panel).textContent = `${n + 1} / ${cronologia.length}`;
    barra.setAttribute('aria-valuetext', s.nombre);
    barra.style.setProperty('--v', n);
    antes.disabled = n === 0; despues.disabled = n === cronologia.length - 1;
    if (!escena) document.body.scrollTop = 0;
    escena?.epocas(s.aspecto);
    history.replaceState(null, '', `#epocas/${s.id}`);
  };
  const a = k => { if (k !== n && cronologia[k]) { n = k; cuenta(); } };
  barra.oninput = () => a(+barra.value);
  lista.onchange = () => a(+lista.value);
  antes.onclick = () => a(n - 1);
  despues.onclick = () => a(n + 1);
  cuenta();
  return { tecla: lado => a(n + lado), ajusta };
}
