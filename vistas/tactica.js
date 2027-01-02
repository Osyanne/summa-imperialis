import { batallas } from '../contenido/campana.js';
import { fases, fuentes, refuerzos } from '../contenido/isstvan.js';
import { actualizaMarca, marcas } from './marcas.js';
import { $, abre, calma, notas } from './comun.js';
import { informeMovil } from './informe.js';
import { formaciones, terreno } from './urgall.js';

const ruta = '#tactica/isstvan-v';
const mandos = batallas.find(b => b.id === 'isstvan-v').fuerzas.map(f => f.legion);
const porId = id => mandos.find(l => l.id === id);
const grupos = [
  ['Primera oleada', mandos.filter(l => !l.rebelde)],
  ['Defensas de Horus', mandos.filter(l => l.rebelde && !refuerzos.includes(l.id))],
  ['Segunda oleada', refuerzos.map(porId)],
];
const botones = {
  iniciar: ['Reproducir batalla', 'M8 5L20 12 8 19Z'],
  pausar: ['Pausar batalla', 'M7 5V19H10V5ZM14 5V19H17V5Z'],
  repetir: ['Repetir batalla', 'M3 4V12H11L8 9A6 6 0 1 1 7 15H4A9 9 0 1 0 6 7Z'],
};

// Los rótulos y los partes solo contienen texto. Conservar sus nodos evita
// invalidar reglas estructurales y reconstruir los párrafos en cada maniobra.
function escribe(el, valor) {
  if (el.firstChild) el.firstChild.data = valor;
  else el.append(valor);
}

export function tactica({ panel, progreso }, lugar) {
  let n = Math.max(0, fases.findIndex(f => f.id === lugar.fase));
  let elegido = porId(lugar.mando), reproduciendo = false, reloj;
  const maniobra = 1800;
  const origen = progreso.campana;
  const filtro = origen?.batalla === 'isstvan-v' && porId(origen.legion) ? origen.legion : 'todas';
  const volver = '#campana/' + filtro + '/isstvan-v';
  panel.classList.add('tactica');
  panel.innerHTML = `
    <div class="cab-urgall">
      <a href="${volver}">‹ Campaña</a>
      <h2 tabindex="-1">Isstvan V<small>Depresión de Urgall</small></h2>
      <select class="ritmo-mapa" aria-label="Velocidad de la batalla">
        <option value="3000">Rápido</option>
        <option value="4000">Medio</option>
        <option value="7000">Lento</option>
      </select>
      <button type="button" aria-haspopup="dialog">Fuentes</button>
      <button type="button" class="lupa" aria-label="Buscar en Summa Imperialis" data-buscar></button>
    </div>
    <section class="campo" aria-label="Mapa táctico de Isstvan V">
      <div class="urgall">${terreno(mandos)}</div>
      <div class="claves"><span>3 leales</span><span>4 con Horus</span><span>4 de relevo</span><strong hidden>Cerco cerrado</strong></div>
    </section>
    <div class="control-batalla" role="group" aria-label="Reproducción de la batalla">
      <div class="secuencia">${fases.map((f,i) =>
        `<button type="button" aria-label="Fase ${i+1}. ${f.titulo}" title="${f.titulo}"><i></i></button>`).join('')}</div>
      <div class="transporte">
        <button class="reproduce" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg></button>
        <button class="previa" type="button" aria-label="Fase anterior">‹</button>
        <div aria-live="polite" aria-atomic="true"><small></small><h3></h3></div>
        <button class="proxima" type="button" aria-label="Fase siguiente">›</button>
      </div>
    </div>
    <section class="bitacora" aria-label="Informes de la batalla">
      <div class="perspectiva">
        <select aria-label="Seguir a un primarca">
          <option value="">Vista general</option>
          ${grupos.map(([nombre,grupo]) => `<optgroup label="${nombre}">${grupo.map(l =>
            `<option value="${l.id}">${l.numero} · ${l.nombre}</option>`).join('')}</optgroup>`).join('')}
        </select>
        <button class="once" type="button">11 partes ↓</button>
      </div>
      <div class="version-parte" aria-live="polite"></div>
      <div class="partes-tacticos"></div>
    </section>`;
  const ver = s => $(s,panel);
  const plano = ver('.urgall'), texto = ver('.bitacora'), lista = ver('.partes-tacticos');
  const informe = ver('.version-parte'), claves = ver('.claves').children;
  const { unidades, despliega } = formaciones(plano, mandos);
  const tiempo = ver('.transporte small'), titulo = ver('.transporte h3');
  const select = ver('.perspectiva select'), play = ver('.reproduce');
  const ritmo = ver('.ritmo-mapa');
  const duracion = () => n === 0 ? 1000 : Number(ritmo.value);
  ritmo.onchange = () => {
    if (!reloj || n === 0) return;
    const anterior = reloj.effect.getTiming().duration;
    const instante = reloj.currentTime ?? 0;
    reloj.effect.updateTiming({duration: duracion()});
    // Mantener la maniobra en curso. Ajustar solo la espera que falta.
    reloj.currentTime = instante <= maniobra ? instante :
      maniobra + (instante - maniobra) * (duracion() - maniobra) / (anterior - maniobra);
    if (reproduciendo) preparaMovimiento();
  };
  const pasos = [...panel.querySelectorAll('.secuencia button')];
  // El orden de batalla no cambia. Conservar las fichas evita reconstruir
  // los once botones, sus nombres y sus enlaces al cambiar de fase.
  lista.innerHTML = grupos.map(([titulo, grupo]) =>
    `<h4 tabindex="-1">${titulo}</h4>${grupo.map(l =>
      `<section class="accion-mando">
        <button type="button" data-seleccion="${l.id}">${l.numero} · ${l.nombre}<span>Seguir ↑</span></button>
        <small>${l.legion}</small><p></p>
      </section>`).join('')}`).join('');
  const partes = [...lista.querySelectorAll('[data-seleccion]')].map(b => [b.dataset.seleccion, $('p',b.parentElement)]);
  const hoja = informeMovil(panel, pausa);
  const ultima = () => n === fases.length - 1;

  // En WebView, repartir la preparación de las fichas antes de la maniobra
  // evita crear once capas a la vez. En reposo vuelven a compartir una.
  let preparacion, reposo;
  function preparaMovimiento() {
    clearTimeout(preparacion);
    clearTimeout(reposo);
    if (!hoja || calma || ultima()) return;
    const ahora = fases[n].partes, despues = fases[n+1].partes;
    const pendientes = unidades.filter(b => {
      const id = b.dataset.unidad;
      return ahora[id][0] !== despues[id][0] || ahora[id][1] !== despues[id][1];
    });
    const restante = duracion() - (reloj.currentTime ?? 0);
    const intervalo = Math.min(90, Math.max(0, restante - 120) / Math.max(1, pendientes.length));
    function prepara() {
      pendientes.pop().style.willChange = 'transform';
      if (pendientes.length) preparacion = setTimeout(prepara, intervalo);
    }
    if (pendientes.length) preparacion = setTimeout(prepara, Math.max(0, restante - pendientes.length*intervalo - 120));
    if (restante > 4600) reposo = setTimeout(() => {
      for (const b of unidades) b.style.removeProperty('will-change');
    }, maniobra + 100);
  }
  function liberaMovimiento() {
    clearTimeout(preparacion);
    clearTimeout(reposo);
    if (!reproduciendo) for (const b of unidades) b.style.removeProperty('will-change');
  }

  function identifica() {
    const [nombre,icono] = botones[reproduciendo ? 'pausar' : ultima() ? 'repetir' : 'iniciar'];
    if (play.title === nombre) return;
    plano.classList.toggle('en-curso', reproduciendo);
    play.title = nombre;
    play.setAttribute('aria-label',nombre);
    $('path',play).setAttribute('d',icono);
  }

  function pausa() {
    if (!reproduciendo) return;
    reproduciendo = false;
    reloj.pause();
    liberaMovimiento();
    identifica();
  }

  function cuenta() {
    // La barra comparte reloj con el salto de fase. Al pausar se conserva
    // exactamente el tiempo restante, sin temporizadores en segundo plano.
    if (!reloj) {
      reloj = $('i',pasos[n]).animate(calma ? [{opacity:1},{opacity:1}] :
        [{transform:'scaleX(0)'},{transform:'scaleX(1)'}], {duration: duracion(), fill:'forwards'});
      reloj.onfinish = () => { if (reproduciendo) cambia(n + 1); };
    } else reloj.play();
    preparaMovimiento();
    identifica();
  }
  play.onclick = () => {
    if (reproduciendo) return pausa();
    hoja?.plegar();
    texto.scrollTop = 0;
    reproduciendo = true;
    if (ultima()) cambia(0);
    else cuenta();
  };

  function perspectiva(cambiaMando) {
    const fase = fases[n], id = 'fase-' + fase.id;
    if (cambiaMando) {
      select.value = elegido?.id ?? '';
      for (const b of unidades) {
        b.setAttribute('aria-pressed', b.dataset.unidad === elegido?.id);
      }
      informe.innerHTML = (elegido ?
        `<p></p>
         <a href="#archivo/legion-${elegido.id}" data-ficha="legion-${elegido.id}">${elegido.legion} · Abrir ficha ↗</a>
         ${marcas(id+'-'+elegido.id)}
         ${elegido.id === 'alpharius' ? '<small>El signo XX representa a la Legión. La identidad de cada gemelo es incierta.</small>' : ''}
         <h4></h4><p></p>` : '<p></p><p></p>') + marcas(id,!!elegido);
    } else {
      if (elegido) actualizaMarca($('.marcas',informe), id+'-'+elegido.id);
      actualizaMarca(informe.lastElementChild, id);
    }
    const [primero,segundo] = informe.querySelectorAll('p');
    escribe(primero, elegido ? fase.partes[elegido.id][2] : fase.resumen);
    escribe(segundo, elegido ? fase.resumen : fase.detalle);
    if (elegido) escribe($('h4',informe), fase.titulo);
    history.replaceState(null,'', ruta + '/' + fase.id + (elegido ? '/' + elegido.id : ''));
  }

  function sigue(id) {
    pausa();
    elegido = porId(id);
    texto.scrollTop = 0;
    hoja?.plegar();
    perspectiva(true);
  }
  plano.onclick = e => {
    const marca = e.target.closest('[data-unidad]');
    if (marca) sigue(marca.dataset.unidad === elegido?.id ? '' : marca.dataset.unidad);
  };
  select.onpointerdown = pausa;
  select.onchange = () => sigue(select.value);
  ver('.once').onclick = () => {
    pausa();
    hoja?.leer();
    $('h4',lista).focus({preventScroll:true});
    texto.scrollTop += lista.getBoundingClientRect().top - texto.getBoundingClientRect().top - ver('.perspectiva').offsetHeight;
  };
  lista.onclick = e => {
    const b = e.target.closest('[data-seleccion]');
    if (b) {
      sigue(b.dataset.seleccion);
      select.focus({preventScroll:true});
    }
  };

  function cambia(i) {
    if (!fases[i]) return;
    const inicial = !plano.dataset.fase;
    if (!inicial && !reproduciendo) texto.scrollTop = 0;
    if (reloj) { reloj.onfinish = null; reloj.cancel(); reloj = null; }
    const previa = fases[n];
    n = i;
    const f = fases[n];
    const automatica = reproduciendo;
    if (ultima()) reproduciendo = false;
    liberaMovimiento();
    despliega(f, calma ? 0 : automatica && i ? maniobra : 740);
    if (inicial || previa.traicion !== f.traicion) {
      escribe(claves[1], (f.traicion ? 8 : 4) + ' con Horus');
      claves[2].hidden = !!f.traicion;
      claves[3].hidden = !f.traicion;
    }
    if (f.traicion) escribe(claves[3], ultima() ? 'Tras la batalla' : 'Cerco cerrado');
    escribe(tiempo, (n+1) + ' / ' + fases.length + ' · ' + f.tiempo);
    escribe(titulo, f.titulo);
    pasos.forEach((b,j) => {
      b.classList.toggle('pasada', j < n);
      if (j === n) b.setAttribute('aria-current','step'); else b.removeAttribute('aria-current');
    });
    ver('.previa').disabled = !n;
    ver('.proxima').disabled = ultima();
    for (const [id,p] of partes) escribe(p,f.partes[id][2]);
    perspectiva(inicial);
    if (reproduciendo) cuenta(); else identifica();
  }

  function salta(i) {
    pausa();
    if (fases[i] && n !== i) cambia(i);
  }
  pasos.forEach((b,i) => b.onclick = () => salta(i));
  ver('.previa').onclick = () => salta(n-1);
  ver('.proxima').onclick = () => salta(n+1);
  ver('.cab-urgall button').onclick = () => {
    pausa();
    abre(`<p class="orden">Isstvan V · Herejía de Horus</p><h2 id="titulo-ventana" tabindex="-1">Cómo leer el mapa</h2>
      <p>Los círculos azules indican las Legiones leales. Los rombos rojos señalan las que combaten abiertamente por Horus. El dorado representa a los refuerzos según los ve la primera oleada, hasta la señal de la fortaleza.</p>
      <p>El primer despliegue empieza al segundo de pulsar ▶. Después, cada fase dura 3 segundos en Rápido, 4 en Medio y 7 en Lento. Puedes cambiar el ritmo en marcha. Abrir un informe pausa el avance hasta que pulses ▶.</p>
      <p>Las flechas muestran ataques, fuego o retiradas. Cada numeral identifica una Legión en su sector. Tócalo para seguir al mando y vuelve a tocarlo para recuperar la vista general. Las dos marcas tachadas indican dónde se perdió contacto con Vulkan y dónde cayó Ferrus.</p>
      <p>El relieve, las distancias y las trayectorias son ilustrativos. Los sectores se ven desde el desembarco. Los partes distinguen las acciones personales de las de subordinados y destacamentos. El signo XX no identifica a un gemelo concreto.</p>
      <p>Las crónicas discrepan sobre la duración. Seguimos la referencia de Warhammer Community para situar la señal hacia la cuarta hora. Los duelos y el bombardeo se agrupan sin fijar su orden exacto. El último cuadro resume también las semanas posteriores.</p>${notas({fuentes})}`);
  };
  // Leer, abrir el sello o cambiar de aplicación requiere reanudación manual.
  const eventos = new AbortController();
  const escucha = (el, evento, fn = pausa) => el.addEventListener(evento, fn, {signal:eventos.signal,passive:true});
  escucha(document,'visibilitychange');
  escucha(window,'pagehide');
  escucha(texto,'focusin');
  if (!hoja) { escucha(texto,'wheel'); escucha(texto,'touchmove'); }
  escucha(document,'focusin', e => { if (e.target.closest('dialog')) pausa(); });
  cambia(n);
  return {
    volver, tecla: paso => salta(n+paso),
    salir() {
      eventos.abort();
      clearTimeout(preparacion);
      clearTimeout(reposo);
      if (reloj) { reloj.onfinish = null; reloj.cancel(); }
      hoja?.salir();
    },
  };
}
