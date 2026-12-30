import { marcas as aprendizaje } from './marcas.js';
import { destinos, rutas } from '../contenido/atlas.js';
import { territorios } from '../contenido/territorios.js';
import { NUMEROS, temas } from '../contenido/temas.js';
import { lamina } from './arte.js';
import { $, archivo, arteFicha, botonNotas, abreNotas } from './comun.js';
import { camara } from './camara.js';
import { informeMovil } from './informe.js';
import { atlas } from './atlas.js';
import { campana } from './campana.js';
import { tactica } from './tactica.js';

export function explorar(ctx, lugar) {
  if (lugar.tactica) return tactica(ctx, lugar);
  if (lugar.campana) return campana(ctx, lugar);
  if (lugar.historico) return atlas(ctx, lugar);
  const { panel, progreso, guarda } = ctx, { id, vuelta } = lugar;
  panel.innerHTML = `
    <div class="carta" aria-label="Carta de navegación imperial" role="group">
      <div class="disco" aria-hidden="true">
        <canvas></canvas>
        <svg viewBox="-12 -12 24 24" preserveAspectRatio="none"><polyline/></svg>
      </div>
      <p class="escala">Carta ilustrativa · Sin escala</p>
    </div>
    <div class="aumentos">
      <button type="button" aria-label="Alejar" title="Alejar (−)">−</button>
      <button type="button" aria-label="Restablecer vista" title="Restablecer vista (0)"></button>
      <button type="button" aria-label="Acercar" title="Acercar (+)">+</button>
    </div>
    <div class="travesia">
      <div class="itinerario">
        <label for="recorrido">Carta de navegación</label>
        <select id="recorrido" aria-label="Ruta de exploración">${rutas.map((r, i) => `<option value="${i}">${r}</option>`).join('')}</select>
      </div>
      <a class="al-atlas" href="#atlas">Atlas histórico <span>Comparar épocas →</span></a>
      <div class="destino">
        <div class="cambio">
          <button type="button" aria-label="Destino anterior">‹</button>
          <select aria-label="Elegir destino"></select>
          <button type="button" aria-label="Destino siguiente">›</button>
        </div>
        <article aria-live="polite"></article>
      </div>
      <a class="enlace regreso" href="#">← Volver al inicio</a>
    </div>`;

  const carta = $('.carta', panel), ruta = $('#recorrido', panel), lista = $('.cambio select', panel);
  const [antes, despues] = panel.querySelectorAll('.cambio button');
  let actual = destinos.find(d => d.id === (id || progreso.destino)) ?? destinos[0], visibles;
  const marcas = destinos.map(d => {
    const nodo = document.createElement('button');
    nodo.type = 'button';
    nodo.className = 'astro';
    nodo.dataset.ruta = d.ruta;
    nodo.innerHTML = `<i aria-hidden="true"></i><span>${d.nombre}</span>`;
    nodo.onclick = () => elige(d);
    nodo.onfocus = () => { if (nodo.matches(':focus-visible')) vista.enfoca(d.punto); };
    carta.append(nodo);
    return { nodo, punto: d.punto };
  });
  const vista = camara(carta, marcas, vuelta?.escala);

  function elige(d) {
    actual = d;
    const informe = territorios[d.id];
    if (progreso.destino !== d.id) { progreso.destino = d.id; guarda(); }
    const i = temas.findIndex(t => t.id === d.tema);
    const ficha = archivo.find(f => f.id === d.ficha);
    lista.value = d.id;
    marcas.forEach(({ nodo }, k) => {
      if (destinos[k] === d) nodo.setAttribute('aria-current', 'location'); else nodo.removeAttribute('aria-current');
    });
    vista.enfoca(d.punto);
    $('article', panel).innerHTML = `
      ${lamina(arteFicha(ficha.id), 'grabado')}
      <p class="orden">${rutas[d.ruta]}</p><h2 tabindex="-1">${d.nombre}</h2>
      <small class="region">${informe.clase}</small>
      <p class="relato">${d.texto}</p>${aprendizaje('destino-'+d.id)}
      <section class="informe-carta"><h3>${informe.titulo}</h3>
        <p>${informe.historia}</p><p>${informe.huella}</p>
        <button type="button" class="otro-rumbo">${informe.rumbo} · ${destinos.find(x => x.id === informe.enlace).nombre} →</button>
      </section>
      <p class="referencias"><a class="termino" data-ficha="${ficha.id}" href="#archivo/${ficha.id}">Ficha · ${ficha.nombre}</a>
        ${d.epoca ? `<a class="termino" href="#epocas/${d.epoca}">Ver época</a>` : ''}${botonNotas(informe)}</p>
      <a class="boton viaje" href="#consulta/${d.id}">Leer escena ${d.escena} <small>· Volumen ${NUMEROS[i]}</small> →</a>`;
    $('[data-notas]', panel).onclick = () => abreNotas(informe, d.nombre);
    $('.otro-rumbo', panel).onclick = () => {
      actual = destinos.find(x => x.id === informe.enlace);
      if (!visibles.includes(actual)) ruta.value = '0';
      filtra();
      $('h2', panel).focus({ preventScroll: true });
    };
    $('.travesia', panel).scrollTop = 0;
    history.replaceState({ ruta: +ruta.value }, '', '#explorar/' + d.id);
  }
  function filtra() {
    visibles = destinos.filter(d => !+ruta.value || d.ruta === +ruta.value);
    marcas.forEach(({ nodo }, k) => { nodo.hidden = !visibles.includes(destinos[k]); });
    $('.disco polyline', panel).setAttribute('points', +ruta.value ? visibles.map(d => d.punto.join(',')).join(' ') : '');
    lista.innerHTML = visibles.map((d, k) => `<option value="${d.id}">${k + 1} / ${visibles.length} · ${d.nombre}</option>`).join('');
    elige(visibles.includes(actual) ? actual : visibles[0]);
  }
  const mueve = lado => elige(visibles[(visibles.indexOf(actual) + lado + visibles.length) % visibles.length]);
  antes.onclick = () => mueve(-1);
  despues.onclick = () => mueve(1);
  lista.onchange = () => elige(visibles[lista.selectedIndex]);
  ruta.onchange = filtra;
  if ((vuelta?.ruta ?? history.state?.ruta) === actual.ruta) ruta.value = actual.ruta;
  filtra();
  const hoja = informeMovil(panel);
  return { tecla: mueve, zoom: vista.tecla, salir() { hoja?.salir(); vista.salir(); },
    estado: () => ({ ruta: +ruta.value, escala: vista.escala }) };
}
