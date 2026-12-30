import { cargaAlVer } from './arte.js';
import { resultados, filtros } from './busqueda.js';
import { historia } from '../contenido/historia.js';
import { pueblos } from '../contenido/pueblos.js';
import { $, TIPOS, abreFicha, archivo as fichas, escenasArchivo, miniatura, listaLegiones } from './comun.js';

const tarjeta = f => `<li><a href="#archivo/${f.id}" data-ficha="${f.id}">${miniatura(f.id)}<b>${f.nombre}</b>${f.en === f.nombre ? '' : `<i lang="en">${f.en}</i>`}<span>${f.resumen}</span></a></li>`;

const colecciones = [
  ['pueblos', 'Pueblos y facciones'], ['personaje', 'Personajes'], ['legiones', 'Legiones'],
  ['lugar', 'Lugares'], ['historia', 'Historia imperial'], ['concepto', 'Conceptos'], ['todo', 'Todo'],
];
const catalogo = new Map(fichas.map(f => [f.id, f]));
function porPueblo() {
  return pueblos.map(p => `<details class="pueblo" name="pueblo">
    <summary>${miniatura(p.id)}<span><strong>${p.nombre}</strong><small>${p.resumen}</small></span></summary>
    ${p.bloques.map(b => `<h3>${b.titulo}</h3><ul>${b.ids.map(id => tarjeta(catalogo.get(id))).join('')}</ul>`).join('')}
    ${p.id === 'imperium' ? '<a class="enlace ruta-legiones" href="#archivo/legiones">Consultar las 18 Legiones originales →</a>' : ''}
  </details>`).join('');
}

export function archivo({ panel }, { id }) {
  const coleccion = colecciones.some(([k]) => k === id) ? id : 'pueblos';
  panel.innerHTML = `<p class="orden">Adeptus Administratum</p><h2 tabindex="-1">Archivo imperial</h2>
    <label class="busca"><span class="oculto">Buscar en el archivo</span><input type="search" placeholder="Busca en todo el archivo" autocomplete="off" enterkeyhint="search"></label>
    ${filtros}
    <div class="rutas-estudio"><a href="#academia">Academia imperial</a><a href="#escalas">Escalas de poder</a><a href="#academia/guardados">Mis marcas</a></div>
    <nav class="colecciones" aria-label="Colecciones">
      ${colecciones.map(([k, nombre]) =>
        `<a href="#archivo${k === 'pueblos' ? '' : '/' + k}"${k === coleccion ? ' aria-current="page"' : ''}>${nombre}</a>`).join('')}
    </nav>
    <p class="cuantas" role="status"></p><div class="fichas"></div>`;
  const campo = $('input', panel);
  const lista = () => {
    const q = campo.value.trim(), resultado = $('.fichas', panel);
    $('.filtra', panel).hidden = !q;
    if (!q && coleccion === 'pueblos') {
      $('.cuantas', panel).textContent = 'Elige un pueblo para ver sus facciones, aliados y figuras clave.';
      resultado.innerHTML = porPueblo();
      for (const nodo of resultado.querySelectorAll('details')) nodo.ontoggle = () => {
        if (nodo.open) nodo.scrollIntoView({ block: 'start' });
      };
      return;
    }
    if (!q && coleccion === 'legiones') {
      $('.cuantas', panel).textContent = '18 Legiones · 9 por bando';
      resultado.innerHTML = '<nav class="rutas-estudio"><a href="#archivo/legiones-astartes" data-ficha="legiones-astartes">Organización de las Legiones</a><a href="#archivo/codex-astartes" data-ficha="codex-astartes">Codex Astartes</a></nav>' + listaLegiones(true);
      return;
    }
    if (!q && coleccion === 'historia') {
      $('.cuantas', panel).textContent = 'De la unificación de Terra a la Cruzada Indomitus';
      resultado.innerHTML = historia.map(([grupo, ids]) => `<h3>${grupo}</h3><ul>${ids.map(id => tarjeta(fichas.find(f => f.id === id))).join('')}</ul>`).join('');
      return;
    }
    const grupo = (nombre, lista) => lista.length ? `<h3>${nombre}</h3><ul>${lista.map(tarjeta).join('')}</ul>` : '';
    if (!q) {
      const seleccion = fichas.filter(f => coleccion === 'todo' || f.tipo === coleccion);
      $('.cuantas', panel).textContent = coleccion === 'todo'
        ? `${fichas.length} registros y ${escenasArchivo.length} escenas para buscar` : `${seleccion.length} registros`;
      resultado.innerHTML = Object.entries(TIPOS).map(([tipo, nombre]) => grupo(nombre, seleccion.filter(f => f.tipo === tipo))).join('');
      return;
    }
    resultados(panel, q);
  };
  let dejaDeObservar;
  const muestra = () => {
    dejaDeObservar?.();
    lista();
    dejaDeObservar = cargaAlVer(panel);
  };
  campo.addEventListener('input', muestra);
  $('.filtra select',panel).onchange = muestra;
  muestra();
  if (id && !colecciones.some(([k]) => k === id)) abreFicha(id);
  return { salir: () => dejaDeObservar?.() };
}
