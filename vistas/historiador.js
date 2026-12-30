import { encargos } from '../contenido/encargos.js';
import { marcas } from './marcas.js';
import { temas, NUMEROS } from '../contenido/temas.js';
import { sesionBreve } from '../contenido/minutos.js';
import { baraja, expediente, rangos, sellar } from '../logica.js';
import { $, archivo, arteFicha, sello } from './comun.js';
import { imagen } from './arte.js';

const datos = p => expediente(p, temas, encargos, sesionBreve(p).leidas);
const num = c => NUMEROS[encargos.indexOf(c)];
const destino = c => '#historiador/' + c.id;
const insignia = '<img src="recursos/iconos/summa-192.png" alt="">';

// Partimos del rango ya guardado. Solo se celebra el cambio que acaba de
// producirse, venga de un volumen, una lectura breve o un encargo.
export function vigilaAscensos(progreso) {
  let anterior = datos(progreso).rango;
  return () => {
    const { rango } = datos(progreso);
    if (rango === anterior) return;
    anterior = rango;
    const aviso = document.createElement('aside');
    aviso.setAttribute('role','status');
    aviso.className = 'condecoracion';
    aviso.innerHTML = `${insignia}<div>Ascenso concedido<strong>${rango}</strong></div>`;
    document.body.append(aviso);
    setTimeout(() => aviso.remove(), 2600);
  };
}

export function credencial(progreso) {
  const { rango, pendiente, cerrados } = datos(progreso);
  return `<a class="atajo credencial" href="#historiador">
    ${insignia}<span>Mi expediente · ${rango}
    <small>${pendiente ? 'Encargo ' + num(pendiente) + ' · ' + pendiente.titulo : 'Los seis encargos llevan tu sello'}</small></span>
    <b>${cerrados}/${encargos.length} ›</b></a>`;
}

function perfil(progreso) {
  const { rango, siguiente, sellos, volumenes, cerrados, breves } = datos(progreso);
  return `<div class="linaje-imperial">${insignia}
    <div><p class="rubrica">Historiador imperial</p><h2 tabindex="-1">${rango}</h2>
    <p class="signatario"></p></div></div>
    <div class="registro-grado">
      <p>${sellos} ${sellos === 1 ? 'sello' : 'sellos'} ${siguiente ? '· ' + siguiente[0] + ' para ' + siguiente[1] : '· Rango máximo'}</p>
      <progress value="${sellos}" max="${siguiente?.[0] ?? sellos}" aria-label="Sellos para el siguiente rango"></progress>
    </div>
    <nav class="medallas" aria-label="Medallas por encargo">
      ${encargos.map(c => {
        const otorgada = progreso.dictamenes?.[c.id] === true;
        const etiqueta = c.titulo + (otorgada ? ' · Sellado' : ' · Pendiente');
        return `<a href="${destino(c)}" title="${etiqueta}" aria-label="${etiqueta}" class="${otorgada ? 'otorgada' : ''}">
          <span>${num(c)}</span></a>`;
      }).join('')}
    </nav>
    <details class="legajo">
      <summary>Mi expediente y rangos</summary>
      <dl>
        <div><dt>Volúmenes terminados</dt><dd>${volumenes} / ${temas.length}</dd></div>
        <div><dt>Lecturas breves</dt><dd>${breves} / 60</dd></div>
        <div><dt>Encargos resueltos</dt><dd>${cerrados} / ${encargos.length}</dd></div>
      </dl>
      <p>Ganas un sello por cada volumen terminado, cada encargo resuelto y cada cinco lecturas breves distintas.</p>
      <ol>${rangos.map(([n, r]) => `<li${r === rango ? ' aria-current="step"' : ''}>${n} · ${r}</li>`).join('')}</ol>
      <form><label for="nombre-imperial">Firma de tus informes</label>
      <input id="nombre-imperial" type="text" maxlength="32" autocomplete="off" placeholder="Nombre o alias">
      <button class="enlace">Guardar firma</button> <small role="status"></small></form>
      <p>La firma y los rangos se guardan en este dispositivo. Los grados son propios de la aplicación.</p>
    </details>`;
}

function vinculaPerfil(panel, progreso, guarda) {
  const nombre = $('#nombre-imperial', panel);
  const firma = () => {
    for (const el of panel.querySelectorAll('.signatario')) el.textContent = progreso.firma || 'Sin firma';
  };
  nombre.value = progreso.firma ?? '';
  firma();
  $('.legajo form', panel).onsubmit = ev => {
    ev.preventDefault();
    progreso.firma = nombre.value.trim();
    guarda();
    firma();
    $('.legajo small', panel).textContent = 'Firma actualizada';
  };
}

export function historiador({ panel, progreso, guarda, sonido }, { id }) {
  const inicial = datos(progreso);
  const caso = encargos.find(c => c.id === id) ?? inicial.pendiente ?? encargos[0];
  const cerrado = c => progreso.dictamenes?.[c.id] === true;
  const referencia = k => `<a href="#archivo/${k}" data-ficha="${k}">${archivo.find(f => f.id === k).nombre} ↗</a>`;
  panel.innerHTML = `<div class="expediente">
    <aside>
      <div class="escalafon"></div>
      <nav class="despachos" aria-label="Encargos del escriba"></nav>
    </aside>
    <article class="encargo">
      <header>${imagen(arteFicha(caso.id), 'cubierta')}
        <p class="rubrica">Encargo ${num(caso)} · ${encargos.length} informes</p>
        <h3>${caso.titulo}</h3></header>
      <div class="pliego">
        ${caso.audio ? `<button class="escuchar-parte" type="button">▶ Escuchar al escriba · 0:26</button>
          <audio preload="none" src="${caso.audio}"></audio><p class="error-parte" role="status"></p>` : ''}
        <p class="informe">${caso.informe}</p>${marcas('encargo-'+caso.id)}
        <p class="rubrica">Registros del Administratum</p>
        <div class="pruebas">${caso.fuentes.map(referencia).join('')}</div>
        <section class="dictamen" aria-live="polite"></section>
      </div>
    </article>
    </div>`;
  const voz = $('audio', panel);
  if (voz) {
    sonido.mensaje(voz);
    const control = $('.escuchar-parte', panel);
    const error = () => { $('.error-parte', panel).textContent = 'No se pudo abrir la grabación. Puedes leer el informe aquí.'; };
    control.onclick = () => {
      if (!voz.paused) return voz.pause();
      $('.error-parte', panel).textContent = '';
      voz.play().catch(error);
    };
    const actualiza = () => {
      control.textContent = voz.ended ? '▶ Repetir el encargo' : voz.paused ? '▶ Reanudar el encargo' : 'Ⅱ Pausar al escriba';
    };
    for (const evento of ['play', 'pause', 'ended']) voz.addEventListener(evento, actualiza);
  }
  const veredicto = $('.dictamen', panel);
  const actualiza = () => {
    const estado = datos(progreso);
    $('.escalafon', panel).innerHTML = perfil(progreso);
    $('.despachos', panel).innerHTML = `<label>Encargos del escriba
      <select aria-label="Elegir encargo">${encargos.map(c => `<option value="${c.id}"${c === caso ? ' selected' : ''}>${num(c)} · ${c.titulo}${cerrado(c) ? ' ✓' : ''}</option>`).join('')}</select></label>
      <ol>${encargos.map(c => `<li><a href="${destino(c)}"${c === caso ? ' aria-current="page"' : ''}>
        <b>${num(c)}</b>${c.titulo}${cerrado(c) ? '<span aria-label="Sellado">✓</span>' : ''}</a></li>`).join('')}</ol>`;
    $('.despachos select', panel).onchange = e => { location.hash = '#historiador/' + e.target.value; };
    if (cerrado(caso)) {
      const ascenso = inicial.rango !== estado.rango;
      veredicto.innerHTML = `<div class="refrendo">${sello()}<div><h4 tabindex="-1">Informe sellado</h4>
        <p class="signatario"></p></div></div>
        ${ascenso ? `<p class="ascenso">Ascenso concedido · ${estado.rango}</p>` : ''}
        <p>${caso.fallo}</p>
        <a class="boton" href="${estado.pendiente ? destino(estado.pendiente) : '#temas'}">${estado.pendiente ? 'Siguiente encargo' : 'Volver a los volúmenes'} →</a>`;
    } else {
      const opciones = baraja(caso.opciones);
      veredicto.innerHTML = `<h4>${caso.pregunta}</h4>${opciones.map(o => `<button type="button">${o}</button>`).join('')}<p class="pista-caso" role="status"></p>`;
      veredicto.querySelectorAll('button').forEach((b, i) => {
        b.onclick = () => {
          voz?.pause();
          if (!sellar(progreso, caso, opciones[i])) {
            b.disabled = true;
            $('.pista-caso', veredicto).textContent = caso.pista;
            return;
          }
          guarda();
          actualiza();
          $('.medallas .otorgada[href="' + destino(caso) + '"]', panel).classList.add('reciente');
          $('h4', veredicto).focus({ preventScroll: true });
          veredicto.scrollIntoView({ block: 'nearest' });
        };
      });
    }
    vinculaPerfil(panel, progreso, guarda);
  };
  actualiza();
  return { salir: () => voz?.pause() };
}
