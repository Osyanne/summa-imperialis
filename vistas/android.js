import { apk, aplicada, disponible, version } from './novedades.js';
import { $, abre } from './comun.js';
import { permiteIlustraciones, registraLaminas } from './arte.js';
import { catalogoArte } from '../contenido/portadas.js';

export const enApk = location.origin === 'https://appassets.androidplatform.net';
export const accesoApk = `<button class="atajo descarga" type="button" aria-haspopup="dialog">
  <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12"/><path d="M9 16l5 5 9-10"/></svg>
  <span>Summa Imperialis sin conexión<small>Disponible en este celular · Actualizaciones</small></span>
</button>`;
let ilustraciones = true;
let comprobando = false;
let repetir = false;
let manualPendiente = false;
const guardadas = new Set();
let galeria = false, ocupada = false, proximoIntento = 0, aviso = '';
function informaArte() {
  const el = document.querySelector('.estado-arte');
  if (!el) return;
  el.textContent = !galeria ? 'Actualiza el APK para guardar las ilustraciones sin conexión.' :
    guardadas.size + ' de ' + catalogoArte.length + ' ilustraciones guardadas · ' +
    (guardadas.size === catalogoArte.length ? 'Listas para ampliar sin conexión.' :
      !ilustraciones ? 'Descarga en pausa.' : ocupada ? 'Guardando con Wi-Fi…' : aviso || 'En espera de Wi-Fi.');
}
async function actualizaArte(locales) {
  galeria = Array.isArray(locales);
  permiteIlustraciones(!galeria && ilustraciones);
  if (!galeria) return informaArte();
  for (const ruta of locales) if (catalogoArte.includes(ruta)) guardadas.add(ruta);
  registraLaminas(guardadas);
  const cola = catalogoArte.filter(r => !guardadas.has(r));
  if (ocupada || !ilustraciones || !cola.length || document.hidden || Date.now() < proximoIntento) return informaArte();
  ocupada = true;
  aviso = '';
  informaArte();
  // Dos peticiones como máximo. Android fija la conexión Wi-Fi y valida la imagen.
  async function consume() {
    while (cola.length && ilustraciones && !document.hidden) {
      const ruta = cola.shift();
      try {
        const respuesta = await fetch('/__galeria' + ruta, {method:'POST', cache:'no-store'});
        const estado = await respuesta.text();
        if (estado === 'wifi') { cola.length = 0; aviso = 'En espera de Wi-Fi.'; break; }
        if (!respuesta.ok || estado !== 'lista') throw Error();
        guardadas.add(ruta);
        registraLaminas([ruta]);
        informaArte();
      } catch { aviso = 'Se reintentará al volver a abrir la aplicación.'; }
    }
  }
  await Promise.all([consume(), consume()]);
  ocupada = false;
  proximoIntento = Date.now() + 60000;
  if (cola.length || guardadas.size < catalogoArte.length) {
    setTimeout(() => {
      if (!document.hidden && ilustraciones && !ocupada && Date.now() >= proximoIntento && guardadas.size < catalogoArte.length) estadoApk();
    },61000);
  }
  informaArte();
}

export async function estadoApk(buscar = false) {
  if (comprobando) { repetir = true; manualPendiente ||= buscar; return; }
  comprobando = true;
  try {
    const r = await fetch(buscar ? '/__buscar' : '/__estado', { cache: 'no-store' });
    const { actual, nueva, estado, base, proxima, aplicacion, actualizado, laminas } = await r.json();
    actualizaArte(laminas);
    // Un APK anterior a 1.4 ya entiende las ediciones, pero no comunica su versión.
    const renovarApk = !aplicacion || aplicacion.localeCompare(version, 'es', { numeric: true }) < 0;
    if (nueva) disponible(() => location.reload(), proxima);
    else if (actual && estado !== 'descargando') aplicada('android-' + actual, {
      anterior: actualizado || base == null || actual > base, renovarApk, numero: actual,
    });
    const etiqueta = $('.descarga small');
    if (etiqueta) etiqueta.textContent = nueva ? 'Documentos recuperados · Abrir'
      : actual ? 'Edición ' + actual + ' en el celular · Actualizaciones' : 'Disponible en este celular · Actualizaciones';
    const panel = $('.ediciones');
    if (!panel) return;
    $('.version-apk', panel).hidden = !renovarApk;
    const mensajes = {
      buscando: 'Buscando actualizaciones…',
      descargando: 'Recuperando documentos en este celular…',
      actual: 'Ya tienes la última edición.',
      error: 'No se pudo completar la actualización. Puedes seguir leyendo sin conexión.',
      incompatible: 'Hay una versión que requiere un APK más reciente. Tu edición sigue disponible.',
      inicio: 'Con Wi-Fi, Summa Imperialis busca novedades al abrir la aplicación.',
    };
    $('.estado-descarga', panel).textContent = nueva ? 'El Administratum ha recuperado nuevos documentos. La edición está lista. Se abrirá al reiniciar Summa Imperialis.' : mensajes[estado];
    $('.edicion', panel).textContent = actual ? 'Edición ' + actual : 'Edición incluida en el APK';
    const b = $('.comprobar', panel);
    b.disabled = estado === 'buscando' || estado === 'descargando';
    if (b.disabled) setTimeout(() => { if (panel.isConnected) estadoApk(); }, 1300);
    b.textContent = nueva ? 'Abrir nueva edición' : 'Buscar actualizaciones';
    b.onclick = () => nueva ? location.reload() : estadoApk(true);
  } catch {
    const mensaje = $('.ediciones .estado-descarga');
    if (mensaje) mensaje.textContent = 'No se pudo consultar el estado. El contenido de este celular sigue disponible.';
  } finally {
    comprobando = false;
    if (repetir) {
      const manual = manualPendiente;
      repetir = manualPendiente = false;
      estadoApk(manual);
    }
  }
}

export function iniciaApk() {
  try { ilustraciones = localStorage.getItem('umbral.ilustraciones') !== 'no'; } catch { /* Sesión privada. */ }
  permiteIlustraciones(false);
  const reanuda = () => { proximoIntento = 0; estadoApk(); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) reanuda(); });
  addEventListener('online', reanuda);
  navigator.connection?.addEventListener('change', reanuda);
  addEventListener('umbral-edicion', () => estadoApk());
  document.addEventListener('click', e => {
    if (!e.target.closest('.descarga')) return;
    abre(`<div class="sin-red ediciones">
      <h2 id="titulo-ventana" tabindex="-1">Summa Imperialis en tu celular</h2>
      <p>Las lecturas, el mapa, las preguntas y el audio de El Escriba ya están guardados. Puedes usar Summa Imperialis en modo avión.</p>
      <h3>Actualizaciones</h3>
      <p class="edicion"></p>
      <p class="estado-descarga" role="status">Consultando la edición…</p>
      <button class="boton comprobar" type="button" disabled>Buscar actualizaciones</button>
      <p class="privado">Al abrir con Wi-Fi se guardan solo los cambios. La búsqueda manual también puede usar datos móviles.</p>
      <p class="version-apk" hidden><a class="enlace" href="${apk}">Actualizar APK a ${version} ↗</a></p>
      <h3>Ilustraciones</h3>
      <label class="interruptor"><input type="checkbox" id="arte-en-linea"> ${galeria ? 'Guardar en alta calidad por Wi-Fi' : 'Cargar imágenes de internet'}</label>
      <p class="privado estado-arte"></p>
      <p class="privado">Tu avance se guarda en esta aplicación, por separado del navegador. Actualizar conserva tus lecturas. Desinstalar la app borra el avance local.</p>
    </div>`);
    const opcion = $('#arte-en-linea');
    opcion.checked = ilustraciones;
    opcion.onchange = () => {
      ilustraciones = opcion.checked;
      permiteIlustraciones(!galeria && ilustraciones);
      reanuda();
      try { localStorage.setItem('umbral.ilustraciones', ilustraciones ? 'si' : 'no'); } catch { /* Solo durante esta sesión. */ }
    };
    estadoApk();
  });
}
