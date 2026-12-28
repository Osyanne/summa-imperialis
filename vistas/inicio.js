import { imagen } from './arte.js';
import { NUMEROS, temas } from '../contenido/temas.js';
import { minutos, sesionBreve } from '../contenido/minutos.js';
import { lectura, pendientes, temaInicial } from '../logica.js';
import { botonDescarga } from './descarga.js';
import { credencial } from './historiador.js';

/** La portada de bolsillo siempre propone la próxima lectura, incluso al
 * volver desde otro tema, un minuto de lore o el mapa galáctico. */
export function inicio({ panel, progreso }) {
  const i = temaInicial(progreso, temas), t = temas[i], l = lectura(progreso, t);
  const completo = temas.every(t => t.id in progreso.temas);
  const paso = l?.paso ?? 1, preguntas = paso === 'preguntas';
  const { leidas, siguiente } = sesionBreve(progreso);
  const repasar = pendientes(progreso).length;
  const continuar = l ? 'Continuar' : completo ? 'Volver a leer' : 'Empezar a leer';
  const posicion = preguntas ? 'Pregunta ' + (l.pregunta + 1) + ' de ' + t.preguntas.length
    : 'Escena ' + paso + ' de ' + t.escenas.length;
  const portada = preguntas ? t.portada : t.escenas[paso - 1].ilustracion;
  panel.innerHTML = `<section class="siguiente">
      ${imagen(portada, 'portada')}
      <p class="orden">Volumen ${NUMEROS[i]} <span>· ${posicion}</span></p>
      <h2 tabindex="-1">${t.titulo}</h2>
      <p class="subtitulo">${preguntas ? 'Pon a prueba lo que has aprendido' : t.escenas[paso - 1].titulo}</p>
      <div class="acciones"><a class="boton" href="#${t.id}/${paso}">${continuar}</a>
        <a href="#${t.id}" class="boton discreto">Ver volumen</a></div>
    </section>
    <section class="atajos" aria-label="Sesiones breves">
      ${credencial(progreso)}
      ${repasar ? `<a class="atajo" href="#repaso/breve">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path d="m5 6 14-3 5 20-14 3zM20 5l9 2-5 22-15-3M10 12l7-1.5M11 16l5-1"/></svg>
        <span>Repaso breve<small>${repasar === 1 ? 'Queda una tarjeta para hoy' : repasar > 3 ? '3 tarjetas de las ' + repasar + ' pendientes' : repasar + ' tarjetas para hoy'}</small></span>
      </a>` : ''}
      <a class="atajo minutos" href="#minuto/${(siguiente ?? minutos[0]).id}">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 4h20M6 28h20M9 4v4q0 5 7 8 7-3 7-8V4M9 28v-4q0-5 7-8 7 3 7 8v4M10 9h12M11 25l5-4 5 4"/></svg>
        <span>Un minuto de lore<small>${siguiente ? siguiente.escena.titulo : 'Volver a las lecturas'}</small></span>
        <b>${leidas} / ${minutos.length}</b>
      </a>
      <a class="atajo" href="?3d">
        <svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="16" rx="15" ry="6" transform="rotate(-28 16 16)"/><circle cx="16" cy="16" r="10"/><circle cx="27" cy="7" r="2"/></svg>
        <span>Anillo 3D<small>Recorre los doce volúmenes</small></span>
      </a>
      ${botonDescarga}
    </section>`;
}
