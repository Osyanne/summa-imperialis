import { imagen } from './arte.js';
import { NUMEROS, temas } from '../contenido/temas.js';
import { minutos, sesionBreve } from '../contenido/minutos.js';
import { lectura, pendientes, temaInicial } from '../logica.js';
import { botonDescarga } from './descarga.js';
import { credencial } from './historiador.js';
import { destinos } from '../contenido/atlas.js';
import { proyecta } from '../escena/carta.js';
import { portadaPersonal } from './academia.js';

/** La portada de bolsillo siempre propone la próxima lectura, incluso al
 * volver desde otro tema, un minuto de lore o el mapa galáctico. */
export function inicio({ panel, progreso, movil }) {
  const i = temaInicial(progreso, temas), t = temas[i], l = lectura(progreso, t);
  const completo = temas.every(t => t.id in progreso.temas);
  const paso = l?.paso ?? 1, preguntas = paso === 'preguntas';
  const { leidas, siguiente } = sesionBreve(progreso);
  const repasar = pendientes(progreso).length;
  const continuar = l ? 'Continuar' : completo ? 'Volver a leer' : 'Empezar a leer';
  const posicion = preguntas ? 'Pregunta ' + (l.pregunta + 1) + ' de ' + t.preguntas.length
    : 'Escena ' + paso + ' de ' + t.escenas.length;
  const portada = preguntas ? t.portada : t.escenas[paso - 1].ilustracion;
  const parada = destinos.find(d => d.id === progreso.destino);
  const retomar = l ? `<a class="reanudar-estudio" href="#${t.id}/${paso}">Continuar · ${preguntas ? posicion : t.escenas[paso-1].titulo}</a>` : '';
  panel.innerHTML = `${portadaPersonal(progreso,retomar)}<div class="portal-carta">
      ${movil ? `<div class="mecanismo-carta" aria-hidden="true">
        <svg viewBox="-100 -100 200 200"><circle r="97"/><circle r="94" stroke-width="4" stroke-dasharray="1 4.9"/>
          <circle r="87" stroke-dasharray="26 3 5 3"/><circle r="75"/>
          ${Array.from({length: 12}, (_, k) => `<path d="M0 -97v13m0 3 3 4-3 4-3-4z" transform="rotate(${k*30})"/>`).join('')}
        </svg>
        ${Array.from({length: 14}, (_, k) => `<i style="left:${(k*37)%99}%;animation-delay:-${k*1.37}s"></i>`).join('')}
      </div>` : ''}
      <div class="mini-carta" aria-hidden="true"><canvas></canvas>
        ${destinos.map(d => `<i style="left:${50 + d.punto[0]*100/24}%;top:${50 + d.punto[1]*100/24}%" class="${d === (parada ?? destinos[0]) ? 'aqui' : ''}"></i>`).join('')}
      </div>
      <a class="leyenda-carta" href="#explorar${parada ? '/' + parada.id : ''}"><small>Atlas imperial · 12 destinos</small>
        <strong>Explorar la galaxia</strong><span>${parada ? 'Retomar en ' + parada.nombre : 'Tres rutas entre Terra y la Gran Fisura'} <b>→</b></span>
      </a>
      <a href="#atlas" class="acceso-atlas">
        <svg viewBox="0 0 28 28" aria-hidden="true"><path d="M5 4h18M5 24h18M8 4v3q0 4 6 7-6 3-6 7v3M20 4v3q0 4-6 7 6 3 6 7v3M10 9h8M10 21l4-3 4 3"/></svg>
        Atlas histórico <span>Comparar épocas →</span>
      </a>
    </div><section class="siguiente">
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
        <span>Repaso breve<small>${repasar === 1 ? 'Queda una tarjeta para hoy' : repasar > 3 ? 'Repasar 3 de ' + repasar : repasar + ' tarjetas para hoy'}</small></span>
      </a>` : ''}
      <a class="atajo minutos" href="#minuto/${(siguiente ?? minutos[0]).id}">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 4h20M6 28h20M9 4v4q0 5 7 8 7-3 7-8V4M9 28v-4q0-5 7-8 7 3 7 8v4M10 9h12M11 25l5-4 5 4"/></svg>
        <span>Un minuto de lore<small>${siguiente ? siguiente.escena.titulo : 'Volver a las lecturas'}</small></span>
        <b>${leidas} / ${minutos.length}</b>
      </a>
      <a class="atajo" href="#campana">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 3l6 3 14 17-2 2L6 10zM19 27l8-8M25 25l4 4M27 3l-6 3-5 6M12 16l-6 7 3 2 7-6M5 19l8 8M7 25l-4 4"/></svg>
        <span>La Herejía de Horus<small>Campaña histórica · Sigue a las 18 Legiones</small></span>
      </a>
      <a class="atajo" href="#tactica/isstvan-v">
        <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="11"/><path d="M16 1v7M16 24v7M1 16h7M24 16h7M11 12l10 4-10 5z"/></svg>
        <span>La emboscada de Isstvan V<small>Mapa táctico animado · 7 fases</small></span>
      </a>
      <a class="atajo" href="#reliquias">
        <svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="16" rx="15" ry="6" transform="rotate(-28 16 16)"/><circle cx="16" cy="16" r="10"/><circle cx="27" cy="7" r="2"/></svg>
        <span>Vitrina de reliquias<small>12 piezas en 3D · Historia de cada objeto</small></span>
      </a>
      ${botonDescarga}
    </section>`;
  proyecta(panel.querySelector('.mini-carta canvas'));
  if (movil && 'IntersectionObserver' in window) {
    const portal = panel.querySelector('.portal-carta');
    const visible = new IntersectionObserver(([entrada]) => portal.classList.toggle('en-reposo', !entrada.isIntersecting));
    visible.observe(portal);
    return { salir: () => visible.disconnect() };
  }
}
