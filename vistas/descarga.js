import { aplicada, disponible as ofreceEdicion, version } from './novedades.js';
import { $, abre } from './comun.js';
import { enApk, accesoApk, iniciaApk, estadoApk } from './android.js';

export const botonDescarga = enApk ? accesoApk : `<button class="atajo descarga" type="button" aria-haspopup="dialog">
  <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4v17m-7-7 7 7 7-7M5 20v7h22v-7"/></svg>
  <span>Summa Imperialis sin conexión<small>Instalar o guardar en el celular</small></span>
</button>`;
const disponible = !!navigator.serviceWorker && window.isSecureContext && !!window.caches;
let instalador, guardado = false, progreso = '', error = '';

export function estadoDescarga() {
  if (enApk) return estadoApk();
  const etiqueta = $('.descarga small');
  if (etiqueta) etiqueta.textContent = progreso || (guardado ? 'Disponible en este dispositivo' : 'Instalar o guardar en el celular');
  if (!$('.descargar')) return;
  $('.descargar').hidden = guardado || !disponible;
  $('.descargar').disabled = !!progreso;
  $('.descargar').textContent = progreso ? 'Guardando…' : 'Guardar sin conexión';
  $('.borrar-descarga').hidden = !guardado || !!progreso;
  $('.estado-descarga').textContent = error || progreso || (guardado ? 'Listo para usar sin conexión.' :
    disponible ? 'Mantén Summa Imperialis abierta hasta que se complete la descarga.' : 'Abre el enlace seguro en Chrome para guardar una copia.');
  const instalada = matchMedia('(display-mode: standalone)').matches;
  $('.instalar').hidden = !instalador || instalada;
  $('.como-instalar').hidden = instalada || !!instalador;
}

let sustituir = false;
async function recuerdaCopia() {
  const copia = await caches.match('./__inventario__');
  if (copia) aplicada('pwa-' + (copia.headers.get('X-Edicion-Summa') ?? version));
  return !!copia;
}

function sigue(trabajador, actualizacion = false) {
  const cambio = () => {
    if (trabajador.state === 'installed' && actualizacion) {
      progreso = '';
      estadoDescarga();
      ofreceEdicion(() => {
        sustituir = true;
        trabajador.postMessage({ tipo: 'abrir-edicion' });
        if (trabajador.state === 'activated' || trabajador.state === 'redundant') location.reload();
      });
      return;
    }
    if (trabajador.state === 'activated') {
      guardado = true;
      progreso = error = '';
      if (!actualizacion) recuerdaCopia().catch(() => {});
    } else if (trabajador.state === 'redundant') {
      progreso = '';
      error = 'No se completó la descarga. Comprueba la conexión y el espacio disponible.';
    } else return;
    trabajador.removeEventListener('statechange', cambio);
    estadoDescarga();
  };
  trabajador.addEventListener('statechange', cambio);
  cambio();
}

async function descargar() {
  if (progreso) return;
  progreso = 'Preparando la descarga…';
  error = '';
  estadoDescarga();
  try {
    const registro = await navigator.serviceWorker.register('./sw.js');
    const trabajador = registro.installing ?? registro.waiting ?? registro.active;
    if (!trabajador) throw new Error();
    sigue(trabajador, !!registro.active && registro.active !== trabajador);
  } catch {
    progreso = '';
    error = 'No se pudo iniciar la descarga. Abre Summa Imperialis en Chrome con conexión y vuelve a intentarlo.';
    estadoDescarga();
  }
}

async function borrar() {
  try {
    const registro = await navigator.serviceWorker.getRegistration('./');
    if (registro?.active?.scriptURL === new URL('sw.js', document.baseURI).href) await registro.unregister();
    for (const nombre of await caches.keys()) if (nombre.startsWith('umbral-lecturas-')) await caches.delete(nombre);
    guardado = false;
    error = '';
  } catch { error = 'No se pudo quitar la descarga.'; }
  estadoDescarga();
}

function panel() {
  abre(`<div class="sin-red">
    <h2 id="titulo-ventana" tabindex="-1">Summa Imperialis en tu celular</h2>
    <p class="como-instalar">En el menú de Chrome para Android, toca «Instalar y crear acceso directo» y luego «Instalar».</p>
    <button type="button" class="boton instalar" hidden>Instalar Summa Imperialis</button>
    <h3>Estudiar sin internet</h3>
    <p>Guarda las 70 escenas, el archivo de lore, el mapa y el audio de El Escriba en este dispositivo (unos 25 MB). Las ilustraciones de Warhammer Community y las fuentes externas requieren internet.</p>
    <p class="estado-descarga" role="status"></p>
    <button type="button" class="boton descargar">Guardar sin conexión</button>
    <button type="button" class="enlace borrar-descarga" hidden>Quitar descarga y conservar mi progreso</button>
    <p class="privado">Tu avance se guarda en este navegador. Cualquier persona con acceso a este perfil podrá leer la copia sin conexión.</p>
  </div>`);
  $('.descargar').onclick = descargar;
  $('.borrar-descarga').onclick = borrar;
  $('.instalar').onclick = async () => {
    const evento = instalador;
    instalador = null;
    try { await evento?.prompt(); } finally { estadoDescarga(); }
  };
  estadoDescarga();
}

export function preparaDescarga() {
  if (enApk) return iniciaApk();
  document.addEventListener('click', e => { if (e.target.closest('.descarga')) panel(); });
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalador = e; estadoDescarga(); });
  addEventListener('appinstalled', () => { instalador = null; estadoDescarga(); });
  if (!disponible) return aplicada('web-' + version);
  const controlAnterior = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('message', ({ data }) => {
    if (data?.tipo !== 'avance-umbral') return;
    progreso = 'Guardando · ' + Math.floor(100 * data.completados / data.total) + ' %';
    estadoDescarga();
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (sustituir) location.reload();
    else if (controlAnterior && guardado) ofreceEdicion(() => location.reload());
  });
  navigator.serviceWorker.getRegistration('./').then(async registro => {
    if (!registro) { aplicada('web-' + version); return; }
    const activa = registro.active?.scriptURL === new URL('sw.js', document.baseURI).href;
    guardado = activa && await recuerdaCopia();
    if (registro.waiting) sigue(registro.waiting, true);
    if (registro.installing) sigue(registro.installing, activa);
    if (activa && !guardado && !registro.installing) await registro.unregister();
    registro.onupdatefound = () => { if (registro.installing) sigue(registro.installing, activa); };
    if (guardado && !registro.waiting && !registro.installing && navigator.onLine) {
      registro.update().catch(() => {}); // La copia local sigue disponible sin red.
    }
    estadoDescarga();
  }).catch(() => {});
}
