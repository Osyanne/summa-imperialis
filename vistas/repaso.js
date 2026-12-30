import { NUMEROS, temas } from '../contenido/temas.js';
import { baraja, faltan, pendientes, responder, resultado } from '../logica.js';
import { lamina } from './arte.js';
import { marcas } from './marcas.js';
const manual = '<a class="enlace manual" href="#academia/guardados">Mis marcas de lectura →</a>';
import { $, calma, prosa, sello } from './comun.js';

const todas = new Map(temas.flatMap((t, i) => (t.preguntas ?? []).map(p => [p.id, { ...p, tema: i }])));
const cuando = dias => (dias === 1 ? 'mañana' : `dentro de ${dias} días`);

/** El repaso diario programa las tarjetas. La práctica usa una cola independiente. */
export function repaso({ panel, progreso, guarda }, { id }) {
  const tema = temas.find(t => t.id === id);
  const practica = !!tema || id === 'fallos';
  const errores = (tema ? [tema] : temas).flatMap(t => resultado(progreso, t)?.fallos ?? []);
  const breve = id === 'breve';
  const disponibles = practica ? baraja(errores.map(p => p.id)) : pendientes(progreso).filter(k => todas.has(k));
  const cola = breve ? disponibles.slice(0, 3) : disponibles;
  const total = cola.length;
  const vuelta = tema ? `#${tema.id}/resultado` : '#repaso';
  const volver = `<a class="enlace" href="${vuelta}">${tema ? 'Volver al resultado' : 'Volver a Repaso'}</a>`;
  let sabidas = 0;
  const vacio = () => {
    const dias = faltan(progreso);
    const faltanHoy = breve ? disponibles.length - total : 0;
    const titulo = practica ? 'Práctica de fallos' : faltanHoy ? 'Tanda terminada' : total ? 'Repaso hecho' : 'Repaso';
    let mensaje;
    if (practica) mensaje = total ? `Recordaste ${sabidas} de ${total}. Tus fechas de repaso siguen igual.` : 'No hay fallos para practicar.';
    else if (total) mensaje = sabidas === total ? 'Las sabías todas.' : `Sabías ${sabidas} de ${total}. Las que fallaste vuelven mañana.`;
    else mensaje = dias === null ? 'Termina un volumen para recibir tus primeras tarjetas al día siguiente.' : `Hoy no te toca nada. La próxima tanda llega ${cuando(dias)}.`;
    const practicaLibre = faltanHoy ? `<a class="boton" href="#repaso">Seguir repasando (${faltanHoy})</a>`
      : errores.length ? `<a class="boton" href="#repaso/fallos">Practicar fallos (${errores.length})</a>` : '';
    panel.innerHTML = `${lamina((tema ?? temas[0]).portada)}
      <h2 tabindex="-1">${titulo}</h2><p>${mensaje}</p>${manual}
      <div class="acciones">${practica ? volver : practicaLibre}<a class="boton${practica || practicaLibre ? ' discreto' : ''}" href="#">${breve ? 'Volver al inicio' : 'Volver al mapa'}</a></div>`;
  };
  const carta = () => {
    if (!cola.length) return vacio();
    const p = todas.get(cola[0]);
    panel.innerHTML = `<h2 tabindex="-1">${practica ? 'Práctica de fallos' : 'Repaso'}</h2>
      <p class="cuantas" role="status">${total - cola.length + 1} de ${total}${practica ? ' · Sin cambiar las fechas de repaso' : ''}</p>
      <div class="mazo" style="--quedan:${Math.min(2, cola.length - 1)}"><div class="carta">
        <button class="cara frente" type="button"><span class="orden">Volumen ${NUMEROS[p.tema]}</span><span class="pregunta">${p.pregunta}</span><span class="pista">Piensa la respuesta y toca para darle la vuelta</span></button>
        <div class="cara dorso" inert><p class="respuesta" tabindex="-1">${p.opciones[0]}</p><p>${prosa(p.porque)}</p><p class="sale"><a href="#${temas[p.tema].id}/${p.escena}">Volver a leer la escena</a></p>${sello()}</div>
      </div></div>
      <div class="acciones" inert><button class="boton discreto" type="button">No la sabía</button><button class="boton" type="button">La sabía</button></div>
      ${marcas('pregunta-'+p.id)}${manual}${practica ? volver : ''}`;
    const c = $('.carta', panel), [frente, dorso] = c.children, botones = $('.acciones', panel);
    frente.addEventListener('click', () => {
      c.classList.add('vuelta'); frente.inert = true; dorso.inert = botones.inert = false;
      $('.respuesta', panel).focus({ preventScroll: true });
    });
    botones.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || botones.inert) return;
      const bien = !b.classList.contains('discreto');
      botones.inert = true; sabidas += bien;
      const actual = cola.shift();
      if (!practica) { responder(progreso, actual, bien); guarda(); }
      c.classList.add(bien ? 'sabida' : 'fallada');
      setTimeout(() => { if (c.isConnected) { carta(); ($('.frente', panel) ?? $('h2', panel)).focus({ preventScroll: true }); } }, calma ? 0 : bien ? 950 : 620);
    });
  };
  carta();
}
