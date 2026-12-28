import { cargaAlVer } from './arte.js';
import { buscar } from '../logica.js';
import { historia } from '../contenido/historia.js';
import { $, TIPOS, abreFicha, archivo as fichas, escenasArchivo, miniatura, listaLegiones } from './comun.js';

const tarjeta = f => `<li><a href="#archivo/${f.id}" data-ficha="${f.id}">${miniatura(f.id)}<b>${f.nombre}</b>${f.en === f.nombre ? '' : `<i lang="en">${f.en}</i>`}<span>${f.resumen}</span></a></li>`;

/** Todas las fichas, con buscador. Con `id` abre además esa ficha. */
export function archivo({ panel }, { id }) {
  const coleccion = ['legiones', 'historia'].includes(id) ? id : 'todo';
  panel.innerHTML = `<p class="orden">Adeptus Administratum</p><h2 tabindex="-1">Archivo imperial</h2>
    <label class="busca"><span class="oculto">Buscar en el archivo</span><input type="search" placeholder="Busca en todo el archivo" autocomplete="off" enterkeyhint="search"></label>
    <nav class="colecciones" aria-label="Colecciones">
      ${[['todo', 'Todo'], ['legiones', 'Legiones'], ['historia', 'Historia imperial']].map(([k, nombre]) =>
        `<a href="#archivo${k === 'todo' ? '' : '/' + k}"${k === coleccion ? ' aria-current="page"' : ''}>${nombre}</a>`).join('')}
    </nav>
    <p class="cuantas" role="status"></p><div class="fichas"></div>`;
  const campo = $('input', panel);
  const lista = () => {
    const q = campo.value.trim(), resultado = $('.fichas', panel);
    if (!q && coleccion === 'legiones') {
      $('.cuantas', panel).textContent = '18 Legiones · 9 por bando';
      resultado.innerHTML = listaLegiones(true);
      return;
    }
    if (!q && coleccion === 'historia') {
      $('.cuantas', panel).textContent = 'De la unificación de Terra a la Cruzada Indomitus';
      resultado.innerHTML = historia.map(([grupo, ids]) => `<h3>${grupo}</h3><ul>${ids.map(id => tarjeta(fichas.find(f => f.id === id))).join('')}</ul>`).join('');
      return;
    }
    const grupo = (nombre, lista) => lista.length ? `<h3>${nombre}</h3><ul>${lista.map(tarjeta).join('')}</ul>` : '';
    if (!q) {
      $('.cuantas', panel).textContent = `${fichas.length} registros y ${escenasArchivo.length} escenas para buscar`;
      resultado.innerHTML = Object.entries(TIPOS).map(([tipo, nombre]) => grupo(nombre, fichas.filter(f => f.tipo === tipo))).join('');
      return;
    }
    const hay = buscar(fichas, q), escenas = buscar(escenasArchivo, q);
    $('.cuantas', panel).textContent = `${hay.length} ficha${hay.length === 1 ? '' : 's'} · ${escenas.length} escena${escenas.length === 1 ? '' : 's'} en todo el archivo`;
    resultado.innerHTML = grupo('Registros', hay) + grupo('Escenas del curso', escenas) || '<p>Prueba con otro nombre o con una sola palabra.</p>';
  };
  let dejaDeObservar;
  const muestra = () => {
    dejaDeObservar?.();
    lista();
    dejaDeObservar = cargaAlVer(panel);
  };
  campo.addEventListener('input', muestra);
  muestra();
  if (id && coleccion === 'todo') abreFicha(id);
  return { salir: () => dejaDeObservar?.() };
}
