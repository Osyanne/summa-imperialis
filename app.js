import { entrada } from './vistas/entrada.js';
import { reliquias } from './vistas/reliquias.js';
import { imagen } from './vistas/arte.js';
import { NUMEROS, temas } from './contenido/temas.js';
import { minutos, sesionBreve } from './contenido/minutos.js';
import { destinos } from './contenido/atlas.js';
import { cargar, completarTema, guardar, lectura, pendientes, resultado, temaInicial } from './logica.js';
import { $, calma } from './vistas/comun.js';
import { altar, epocas, indice, mapa } from './vistas/mapa.js';
import { explorar } from './vistas/explorar.js';
import { lee, minuto, preguntas, resumen } from './vistas/tema.js';
import { historiador, vigilaAscensos } from './vistas/historiador.js';
import { inicio } from './vistas/inicio.js';
import { preparaDescarga, estadoDescarga } from './vistas/descarga.js';
import { archivo } from './vistas/archivo.js';
import { repaso } from './vistas/repaso.js';
import { iniciaSonido } from './vistas/sonido.js';
import { iniciaSello } from './vistas/sello.js';
import { iniciaMarcas } from './vistas/marcas.js';
import { iniciaBusqueda } from './vistas/busqueda.js';
import { academia } from './vistas/academia.js';
import { escalas } from './vistas/escalas.js';

const ruta = $('.ruta'), saltar = $('.saltar'), menu = $('.menu');
const opciones = new URLSearchParams(location.search);
const movil = opciones.has('movil') || matchMedia('(max-width: 48rem), (max-width: 62rem) and (pointer: coarse)').matches;
document.body.classList.toggle('movil', movil);
let almacen;
try { almacen = window.localStorage; } catch { /* El navegador puede bloquear incluso el acceso a la propiedad. */ }
const ctx = {
  movil, escena: null, panel: $('.panel'), progreso: cargar(almacen), sonido: iniciaSonido(almacen),
  gira(lado) { elige((elegido + lado + temas.length) % temas.length); },
  calidad(valor) {
    ctx.escena.calidadMovil(valor);
    try { almacen?.setItem('umbral.graficos', valor); } catch { /* Solo para esta visita. */ }
  },
  guardaEstudio() {
    $('.aviso').hidden = guardar(almacen, ctx.progreso);
  },
  guarda() {
    ctx.guardaEstudio();
    if (movil) ascenso();
    cuenta();
  },
  completa(i) {
    if (!(temas[i].id in ctx.progreso.temas)) porCelebrar = i;
    completarTema(ctx.progreso, temas[i]);
    ctx.guarda();
  },
};
const ascenso = movil && vigilaAscensos(ctx.progreso);
const actualizaSello = movil && iniciaSello(menu, ctx.sonido);
const hecho = t => t.id in ctx.progreso.temas;
let elegido = temaInicial(ctx.progreso, temas), porCelebrar = -1, visto = '', vista = null, descanso;
let regreso = null;
const secciones = { reliquias, historiador, temas: indice, epocas, archivo, repaso, explorar };
const paginas = { mapa, altar, ...secciones };
const estudio = { academia, escalas };

// La dirección manda, y así funciona el botón de atrás: `#` es el mapa, `#tema` su arco, `#tema/2` su segunda escena,
// `#tema/preguntas` el cuestionario y `#tema/resultado` su último resultado.
function lugar() {
  let hash;
  try { hash = decodeURIComponent(location.hash.slice(1)); } catch { hash = ''; }
  const [id, parte, faccion, referencia] = hash.split('/');
  if (Object.hasOwn(estudio,id)) return { modo:'archivo', seccion:id, id:parte, detalle:faccion };
  if (id === 'tactica' && parte === 'isstvan-v') return {
    modo: 'explorar', campana: true, tactica: true, fase: faccion, mando: referencia,
  };
  if (id === 'campana') return { modo: 'explorar', campana: true, legion: parte, batalla: faccion };
  if (id === 'atlas') return { modo: 'explorar', historico: true, id: parte, faccion, referencia };
  if (Object.hasOwn(secciones, id)) return { modo: id, id: parte };
  if (id === 'consulta') {
    const d = destinos.find(d => d.id === parte);
    if (d) return { modo: 'dentro', i: temas.findIndex(t => t.id === d.tema), n: d.escena, consulta: '#explorar/' + parte };
  }
  if (id === 'minuto') {
    const m = minutos.find(m => m.id === parte) ?? sesionBreve(ctx.progreso).siguiente ?? minutos[0];
    return { modo: 'dentro', i: m.i, minuto: m.id };
  }
  const i = temas.findIndex(t => t.id === id), n = +parte;
  if (i < 0) return { modo: 'mapa', i: elegido };
  if (Number.isInteger(n) && temas[i].escenas[n - 1]) return { modo: 'dentro', i, n };
  if (parte === 'preguntas') return { modo: 'dentro', i, parte };
  if (parte === 'resultado' && resultado(ctx.progreso, temas[i])) return { modo: 'dentro', i, parte };
  return { modo: 'altar', i };
}
const ir = destino => { location.hash = destino; };

/** Al día la ruta de los doce temas, el menú y las zonas encendidas del mapa. */
function cuenta() {
  const actual = lugar(), { modo } = actual, n = pendientes(ctx.progreso).length;
  [...ruta.children].forEach((b, k) => {
    b.classList.toggle('hecho', hecho(temas[k]));
    b.classList.toggle('empezado', !hecho(temas[k]) && !!lectura(ctx.progreso, temas[k]));
    if (k === elegido) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  });
  for (const a of menu.children) if (a.hash === `#${modo}` || (modo === 'mapa' && a.classList.contains('inicio'))) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  if (movil) actualizaSello(actual);
  $('.perfil').setAttribute('aria-current', modo === 'historiador' ? 'page' : 'false');
  $('.toca').innerHTML = n ? `${n}<span class="oculto"> tarjetas para hoy</span>` : '';
  ctx.escena?.progreso(temas.map((t, k) => (hecho(t) && k !== porCelebrar ? 1 : 0)));
}

function pinta() {
  const l = lugar(), clave = JSON.stringify(l), conFoco = ctx.panel.contains(document.activeElement), { escena, panel } = ctx;
  if (l.i !== undefined) elegido = l.i;
  document.body.dataset.modo = l.modo;
  const lecturaMovil = movil && ['dentro', 'epocas'].includes(l.modo);
  document.body.classList.toggle('sin-3d', !escena || lecturaMovil);
  $('.fondo-arte')?.remove();
  if (!escena && l.modo === 'altar') {
    $('main').insertAdjacentHTML('beforebegin', imagen(temas[elegido].portada, 'fondo-arte'));
  }
  if (clave !== visto) {
    vista?.salir?.();
    if (l.modo === 'explorar' && regreso?.hash === location.hash) l.vuelta = regreso.vista;
    if (!l.consulta) regreso = null;
    visto = clave;
    ctx.sonido.navegar(l.modo);
    if ($('.ventana').open) $('.ventana').close();
    panel.className = 'panel'; panel.style.removeProperty('--espera'); panel.ariaLive = l.modo === 'mapa' ? 'polite' : 'off'; // al girar el mapa se lee el tema
    const render = l.seccion ? estudio[l.seccion] : !escena && l.modo === 'mapa' ? inicio :
      paginas[l.modo] ?? (l.minuto ? minuto : l.n ? lee : l.parte === 'resultado' ? resumen : preguntas);
    vista = render(lecturaMovil ? { ...ctx, escena: null } : ctx, l);
    estadoDescarga();
    $('main').scrollTop = document.body.scrollTop = 0;
    if (conFoco && !panel.contains(document.activeElement)) $('h2', panel).focus({ preventScroll: true });
  }
  $('.salir').href = l.consulta ?? (l.minuto ? '#' : '#' + temas[elegido].id);
  $('.salir').textContent = l.consulta ? 'Volver a la galaxia' : l.minuto ? 'Volver al inicio' : 'Salir del cuadro';
  if (l.modo === 'mapa') { escena?.mapa(); if (porCelebrar >= 0) escena?.celebra(porCelebrar); }
  if (l.modo === 'altar') escena?.altar(l.i);
  cuenta();
  if (l.modo === 'mapa') porCelebrar = -1;
  // Las secciones de lectura tapan la galaxia. Pausamos el dibujo tras la transición.
  clearTimeout(descanso);
  const tapada = ['reliquias', 'temas', 'archivo', 'repaso', 'explorar', 'historiador'].includes(l.modo);
  if (movil) escena?.pausa(tapada || lecturaMovil);
  else if (tapada) { escena?.mapa(); descanso = setTimeout(() => escena?.pausa(true), 2000); }
  else escena?.pausa(false);
}

function elige(i) {
  if (lugar().modo !== 'mapa') return ir(temas[i].id);
  if (ctx.escena) ctx.escena.girarA(i);
  else { elegido = i; pinta(); }
}

ruta.innerHTML = temas.map((t, i) => `<button type="button">${NUMEROS[i]}<span class="nombre">${t.titulo}</span></button>`).join('');
[...ruta.children].forEach((b, i) => b.addEventListener('click', () => elige(i)));
// Pasar de escena no llena el historial: «atrás» sale del tema.
ctx.panel.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if (e.target.closest('.viaje')) regreso = { hash: location.hash, vista: vista.estado() };
  if (e.target.closest('[data-reinicia]')) {
    ctx.progreso.lecturas = ctx.progreso.lecturas.filter(m => m && m.id !== temas[elegido].id);
  }
  const a = e.target.closest('[data-cambia]');
  if (a && lugar().modo === 'dentro' && a.hash.includes('/')) { e.preventDefault(); location.replace(a.hash); }
});

addEventListener('resize', () => vista?.ajusta?.());
addEventListener('keydown', e => {
  if (document.body.dataset.modo === 'entrada') { if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); ctx.escena.salta(); } return; }
  if ($('dialog[open]') || e.target.matches('input, select') || e.ctrlKey || e.metaKey || e.altKey) return;
  const { modo, i, minuto, consulta } = lugar(), lado = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (modo === 'explorar' && vista.zoom && ['+', '=', '-', '0'].includes(e.key)) { e.preventDefault(); vista.zoom(e.key); return; }
  if (e.key === 'Escape' && vista?.volver) { e.preventDefault(); ir(vista.volver); return; }
  if (e.key === 'Escape' && modo !== 'mapa') ir(modo === 'dentro' && !minuto ? consulta ?? temas[i].id : '');
  if (!lado) return;
  if (modo === 'mapa' && !ctx.escena) return;
  if (modo === 'mapa' || modo === 'altar') elige((elegido + lado + temas.length) % temas.length); else vista?.tecla?.(lado);
});

async function preparaMapa() {
  if (!opciones.has('anillo') || opciones.has('ligero')) return null;
  let calidad;
  try { calidad = almacen?.getItem('umbral.graficos'); } catch { /* Usar el ajuste inicial. */ }
  const { crearEscena } = await import('./escena/escena.js');
  return crearEscena($('#escena'), {
    temas, inicial: elegido, calma, movil,
    calidad: ['ahorro', 'alto'].includes(calidad) ? calidad : 'equilibrado',
    alExplorar() { if (lugar().modo === 'mapa') ir('explorar'); },
    alGirar(k) { elegido = k; if (lugar().modo === 'mapa' && document.body.dataset.modo === 'mapa') pinta(); },
    alTocar() {
      const l = lugar();
      if (l.modo === 'mapa') ir(temas[elegido].id);
      else if (l.modo === 'altar') ir(`${temas[l.i].id}/${lectura(ctx.progreso, temas[l.i])?.paso ?? 1}`);
    },
  });
}

async function abre() {
  // Los accesos guardados a la antigua portada 3D llevan al nuevo expositor.
  if (opciones.has('3d') && !location.hash) {
    const url = new URL(location.href);
    url.searchParams.delete('3d');
    url.hash = 'reliquias';
    history.replaceState(null, '', url);
  }
  const bienvenida = ctx.sonido.inicio;
  if (!location.hash && !calma && !opciones.has('anillo') && !opciones.has('ligero')) {
    let estrenada = false;
    try { estrenada = sessionStorage.getItem('summa.entrada') === '1'; } catch { /* Sesión privada. */ }
    if (opciones.has('entrada') || (bienvenida.entrada && !estrenada)) {
      try { sessionStorage.setItem('summa.entrada', '1'); } catch { /* Almacenamiento desactivado. */ }
      await entrada(bienvenida);
    }
  }
  const { modo, i } = lugar();
  if (i !== undefined) elegido = i;
  try { ctx.escena = await preparaMapa(); }
  catch (error) { console.warn('No se pudo iniciar el mapa 3D. Sigo con los cuadros.', error); }
  document.body.classList.toggle('sin-3d', !ctx.escena);
  if (movil && ctx.escena) {
    $('.menu .inicio').href = $('.marca').href = '?movil';
    $('.marca').ariaLabel = 'Summa Imperialis, volver al inicio';
  }
  const verEntrada = opciones.has('entrada');
  if (ctx.escena && verEntrada && modo === 'mapa' && lugar().modo === 'mapa' && !calma) {
    document.body.dataset.modo = 'entrada';
    saltar.hidden = false;
    const salta = () => ctx.escena.salta();
    saltar.addEventListener('click', salta); $('#escena').addEventListener('click', salta, { once: true });
    addEventListener('hashchange', salta, { once: true });
    await ctx.escena.entrada();
    removeEventListener('hashchange', salta);
    $('#escena').removeEventListener('click', salta);
    saltar.hidden = true;
  }
  addEventListener('hashchange', pinta);
  pinta();
}
iniciaMarcas(ctx);
iniciaBusqueda();
preparaDescarga();
abre();
