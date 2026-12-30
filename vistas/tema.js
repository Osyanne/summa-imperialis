import { NUMEROS, temas } from '../contenido/temas.js';
import { minutos, anotaMinuto, elegida, sesionBreve } from '../contenido/minutos.js';
import { baraja, marcarLectura, lectura, temaInicial, resultado } from '../logica.js';
import { lecturas } from '../contenido/lecturas.js';
import { lamina } from './arte.js';
import { $, abreNotas, archivo, botonNotas, marco, pasajes, prosa, sello } from './comun.js';
import { idEscena } from '../contenido/biblioteca.js';
import { marcas } from './marcas.js';

function profundizar(i, n) {
  const id = lecturas[temas[i].id][n - 1], f = archivo.find(f => f.id === id);
  const titulo = id === 'primarcas' ? 'Primarcas y Legiones' : f.nombre;
  return `<a class="profundizar" href="#archivo/${id}" data-ficha="${id}" aria-haspopup="dialog">
    <span>Profundizar</span><b>${titulo}</b><i aria-hidden="true">›</i></a>`;
}

const pasos = (n, total) => `<span class="pasos" aria-hidden="true">${Array.from({ length: total }, (_, k) => `<i${k < n ? ' class="hecho"' : ''}></i>`).join('')}</span>`;
const escuchar = `<button type="button" class="narrar"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
  <path d="M3 1v14l11-7z"/><path d="M3 1h4v14H3zm6 0h4v14H9z"/></svg><span>Escuchar</span></button>`;
const cabecera = (i, que, n, total) => `<p class="orden">Volumen <b class="romano">${NUMEROS[i]}</b><span> · ${que} ${n} de ${total}</span>${que === 'Escena' ? escuchar : ''}</p>${pasos(n, total)}`;
const opciones = lista => `<div class="opciones">${baraja(lista).map(o => `<button class="opcion" type="button">${o}</button>`).join('')}</div>`;

/** Marca las opciones: sello en la buena, tachada la elegida si no lo era. */
function resuelve(caja, buena, elegida) {
  for (const b of caja.children) {
    const texto = b.textContent;
    b.disabled = true;
    if (texto === buena) { b.classList.add('bien'); b.insertAdjacentHTML('beforeend', `${sello()}<span class="oculto"> (correcta)</span>`); }
    else if (texto === elegida) { b.classList.add('mal'); b.insertAdjacentHTML('beforeend', '<span class="oculto"> (tu respuesta)</span>'); }
  }
  caja.classList.add(buena === elegida ? 'acierto' : 'error');
}

/** Lleva el cuadro al sitio de la escena, en la parte de la pantalla que deja libre el texto. */
function enfoca({ escena, panel }, i, plano) {
  const { top, right } = panel.getBoundingClientRect();
  escena?.dentro(i, plano, innerWidth / innerHeight >= 1.25 ? [(2 * right) / innerWidth - 1.12, -1, 1, 1] : [-1, 1 - (2 * (top + 48)) / innerHeight, 1, 1]);
}

/** Una lectura independiente. No cambia el marcador ni el cuestionario del tema. */
export function minuto(ctx, { i, minuto: id }) {
  const { panel, progreso } = ctx, m = minutos.find(m => m.id === id);
  if (location.hash !== '#minuto/' + id) history.replaceState(null, '', '#minuto/' + id);
  const { escena: e, n, opciones: lista } = m;
  const clave = `${i + 1}-${n}`;
  const indice = minutos.indexOf(m);
  panel.innerHTML = `${lamina(e.ilustracion)}
    <p class="orden">Un minuto de lore <span>· ${indice + 1}/${minutos.length}</span>${escuchar}</p>
    <span class="pasos" aria-hidden="true"></span>
    <h2 tabindex="-1">${e.titulo}</h2>
    <div class="cuerpo"><p class="aviso-voz" role="status"></p>${marco(idEscena(i,n))}<p class="capitular">${prosa(e.texto)}</p>${marcas(idEscena(i,n))}
    <h3 class="adivina">${m.pregunta}</h3>${opciones(lista)}<div class="cuenta" role="status"></div></div>
    <div class="acciones">${botonNotas(e)}</div>`;
  const caja = $('.opciones', panel);
  const responde = (opcion, ahora) => {
    const bien = opcion === lista[0];
    resuelve(caja, lista[0], opcion);
    $('.cuenta', panel).innerHTML = `<p class="veredicto" tabindex="-1">${bien ? '¡Correcto!' : 'La respuesta es «' + lista[0] + '».'}</p><p>${prosa(m.porque)}</p>${profundizar(i, n)}`;
    const siguiente = sesionBreve(progreso).siguiente ?? minutos[indice + 1];
    $('.acciones', panel).insertAdjacentHTML('beforeend', `<a href="#" class="boton discreto">Terminar</a>
      ${siguiente ? `<a class="boton" data-cambia href="#minuto/${siguiente.id}">Otra lectura</a>` : '<a class="boton" href="#temas">Volúmenes</a>'}`);
    if (ahora) {
      if (e.adivina) ctx.sonido.escena({ ...e, mas: [] }, true, clave);
      const aviso = $('.veredicto', panel);
      aviso.focus({ preventScroll: true });
      aviso.scrollIntoView({ block: 'center' });
    }
  };
  const respuesta = elegida(progreso, m);
  ctx.sonido.escena({ ...e, mas: [] }, !!(e.adivina && respuesta), clave);
  if (respuesta) responde(respuesta, false);
  else caja.onclick = ev => {
    const b = ev.target.closest('button');
    if (!b || b.disabled) return;
    anotaMinuto(progreso, m, b.textContent);
    ctx.guarda();
    responde(b.textContent, true);
  };
  $('[data-notas]', panel).onclick = () => abreNotas(e, e.titulo);
  enfoca(ctx, i, e.plano);
  return { ajusta: () => enfoca(ctx, i, e.plano) };
}

/** Una escena del volumen `i`; `n` empieza en 1. */
export function lee(ctx, { i, n, consulta }) {
  const { panel } = ctx, { id, escenas } = temas[i], e = escenas[n - 1];
  const intentos = consulta ? {} : marcarLectura(ctx.progreso, temas[i], n).intentos;
  if (!consulta) ctx.guarda();
  const pinta = () => {
    const intento = intentos[n], falta = e.adivina && !intento, ultima = n === escenas.length;
    panel.innerHTML = `${lamina(e.ilustracion)}${cabecera(i, 'Escena', n, escenas.length)}<h2 tabindex="-1">${e.titulo}</h2>
      <div class="cuerpo"><p class="aviso-voz" role="status"></p>${marco(idEscena(i,n))}<p class="capitular">${prosa(e.texto)}</p>${marcas(idEscena(i,n))}
      ${e.adivina ? `<h3 class="adivina">${e.adivina.pregunta}</h3>${falta ? opciones(e.adivina.opciones) : `<div class="cuenta ${intento === e.adivina.opciones[0] ? 'acierto' : 'error'}"><p class="veredicto">${intento === e.adivina.opciones[0] ? `${sello()}Lo has adivinado.` : `La respuesta es «${e.adivina.opciones[0]}».`}</p><p>${prosa(e.adivina.cuenta)}</p></div>`}` : ''}</div>
      <div class="acciones"><a class="boton discreto" href="#${id}${n > 1 ? `/${n - 1}` : ''}" data-cambia>Atrás</a>${falta ? '' : `${botonNotas(e)}<a class="boton" href="#${id}/${ultima ? 'preguntas' : n + 1}" data-cambia>${ultima ? 'Preguntas' : 'Seguir'}</a>`}</div>`;
    if (!falta) $('.cuerpo', panel).insertAdjacentHTML('beforeend', pasajes(e) + profundizar(i, n));
    if (!falta && id === 'herejia-de-horus') {
      const batalla = ['davin','prospero','isstvan-iii','isstvan-v','solar','espiritu'][n-1];
      $('.cuerpo', panel).insertAdjacentHTML('beforeend',
        `<p><a class="enlace" href="#campana/todas/${batalla}">Ver en la campaña de la Herejía →</a></p>`);
    }
    if (consulta) {
      const pendiente = temas[temaInicial(ctx.progreso, temas)], l = lectura(ctx.progreso, pendiente);
      const seguir = l ? `<a class="boton" href="#${pendiente.id}/${l.paso}">Retomar curso</a>` : `<a class="boton" href="#${id}">Ver volumen</a>`;
      $('.acciones', panel).innerHTML = `<a class="boton discreto" href="${consulta}">Mapa</a>${botonNotas(e)}${seguir}`;
    }
    ctx.sonido.escena(e, !!intento, `${i + 1}-${n}`);
    $('[data-notas]', panel)?.addEventListener('click', () => abreNotas(e, e.titulo));
    $('.opciones', panel)?.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      intentos[n] = b.textContent;
      if (!consulta) ctx.guarda();
      if (b.textContent === e.adivina.opciones[0]) ctx.escena?.chispea();
      pinta(); panel.classList.add('sin-entrada'); $('.adivina', panel).scrollIntoView({ block: 'start' }); $('.boton:not(.discreto)', panel).focus({ preventScroll: true });
    });
    enfoca(ctx, i, e.plano);
  };
  pinta();
  return { ajusta: () => enfoca(ctx, i, e.plano), tecla: lado => { const b = panel.querySelectorAll('[data-cambia]'); b[lado < 0 ? 0 : 1]?.click(); } };
}

/** Las cinco preguntas del final y el recuento. */
export function preguntas(ctx, { i }) {
  const { panel } = ctx, { preguntas: lista, escenas } = temas[i];
  const marcador = marcarLectura(ctx.progreso, temas[i], 'preguntas');
  const { respuestas } = marcador;
  let plano;
  const pregunta = () => {
    const n = marcador.pregunta;
    ctx.guarda();
    const p = lista[n], buena = p.opciones[0];
    plano = escenas[p.escena - 1].plano;
    panel.innerHTML = `${lamina(escenas[p.escena - 1].ilustracion)}${cabecera(i, 'Pregunta', n + 1, lista.length)}<h2 class="larga" tabindex="-1">${p.pregunta}</h2>${marcas('pregunta-'+p.id)}
      <div class="cuerpo">${opciones(p.opciones)}<div class="porque" role="status"></div></div><div class="acciones"></div>`;
    const caja = $('.opciones', panel);
    const explica = elegida => {
      const bien = elegida === buena;
      resuelve(caja, buena, elegida);
      $('.porque', panel).innerHTML = `<p><b>${bien ? 'Correcto.' : 'No.'}</b> ${prosa(p.porque)}</p>`;
      $('.acciones', panel).innerHTML = `<button class="boton" type="button">${n + 1 < lista.length ? 'Seguir' : 'Ver el resultado'}</button>`;
      const sigue = $('.acciones button', panel);
      sigue.addEventListener('click', () => {
        if (n + 1 === lista.length) {
          ctx.completa(i);
          location.replace('#' + temas[i].id + '/resultado');
          return;
        }
        marcador.pregunta++;
        pregunta();
      });
      sigue.focus({ preventScroll: true }); $('.porque', panel).scrollIntoView({ block: 'nearest' });
      enfoca(ctx, i, plano);
    };
    if (respuestas[n]) return explica(respuestas[n]);
    caja.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b || b.disabled) return;
      respuestas.push(b.textContent);
      ctx.guarda();
      if (b.textContent === buena) ctx.escena?.chispea();
      explica(b.textContent);
    });
    enfoca(ctx, i, plano);
    if (n) $('h2', panel).focus({ preventScroll: true });
  };
  pregunta();
  return { ajusta: () => enfoca(ctx, i, plano) };
}

/** Volver al resumen no recalifica las preguntas ni cambia la fecha del repaso. */
export function resumen(ctx, { i }) {
  const { panel, progreso } = ctx, tema = temas[i], { id, preguntas, escenas } = tema;
  const { aciertos, fallos } = resultado(progreso, tema);
  const repasar = [...new Set(fallos.map(p => p.escena))];
  const sigue = temas.findIndex((t, k) => k > i && !(t.id in progreso.temas));
  const completo = temas.every(t => t.id in progreso.temas);
  const destino = completo ? 'repaso' : 'temas';
  const plano = [0.5, 0.5, 1];
  const proximo = sigue >= 0
    ? `<a class="boton discreto" href="#${temas[sigue].id}">Ir al volumen ${NUMEROS[sigue]}</a>`
    : `<a class="boton discreto" href="#${destino}">${completo ? 'Ver repaso' : 'Ver los volúmenes'}</a>`;
  const correccion = fallos.length ? `
    <a class="enlace practica" href="#repaso/${id}">Practicar ${fallos.length === 1 ? 'el fallo' : `los ${fallos.length} fallos`}</a>
    <h3 class="adivina">Escenas para repasar</h3>
    <ul class="repasar">${repasar.map(n => `<li><a href="#${id}/${n}" class="termino">${escenas[n - 1].titulo}</a></li>`).join('')}</ul>` : '';
  panel.innerHTML = `${lamina(tema.portada)}<p class="orden">Volumen ${NUMEROS[i]} terminado</p>
    <h2 tabindex="-1">${aciertos} de ${preguntas.length}</h2>
    <p class="sellos" aria-hidden="true">${preguntas.map((p, k) => `<span>${fallos.includes(p) ? '' : sello(250 + k * 260)}</span>`).join('')}</p>
    <div class="cuerpo"><p>${completo ? 'Has completado los doce volúmenes de Summa Imperialis. ' : ''}Estas preguntas ya forman parte del registro de repaso. Con cada acierto tardarán más en volver.</p>${correccion}</div>
    <div class="acciones"><a class="boton" href="#">Volver al mapa</a>${proximo}</div>`;
  enfoca(ctx, i, plano);
  return { ajusta: () => enfoca(ctx, i, plano) };
}
