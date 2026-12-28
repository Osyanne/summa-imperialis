import { $, abre } from './comun.js';
import { permiteIlustraciones } from './arte.js';

export const enApk = location.origin === 'https://appassets.androidplatform.net';
export const accesoApk = `<button class="atajo descarga" type="button" aria-haspopup="dialog">
  <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12"/><path d="M9 16l5 5 9-10"/></svg>
  <span>Summa Imperialis sin conexión<small>Disponible en este celular · Actualizaciones</small></span>
</button>`;
let ilustraciones = true;
let comprobando = false;
let enUso = false;

export async function estadoApk(buscar = false) {
  if (comprobando) return;
  comprobando = true;
  try {
    const r = await fetch(buscar ? '/__buscar' : '/__estado', { cache: 'no-store' });
    const { actual, nueva, estado } = await r.json();
    // Al arrancar se puede estrenar la edición en Inicio. Una lectura en curso
    // se mantiene intacta hasta que el lector decida abrir la actualización.
    if (nueva && !enUso && !location.hash && !document.hidden && !$('dialog[open]')) {
      location.reload();
      return;
    }
    const etiqueta = $('.descarga small');
    if (etiqueta) etiqueta.textContent = nueva ? 'Documentos recuperados · Abrir'
      : actual ? 'Edición ' + actual + ' en el celular · Actualizaciones' : 'Disponible en este celular · Actualizaciones';
    const panel = $('.ediciones');
    if (!panel) return;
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
  }
}

export function iniciaApk() {
  try { ilustraciones = localStorage.getItem('umbral.ilustraciones') !== 'no'; } catch { /* Sesión privada. */ }
  permiteIlustraciones(ilustraciones);
  for (const tipo of ['pointerdown', 'keydown', 'scroll']) {
    addEventListener(tipo, () => { enUso = true; }, { once: true, capture: true, passive: true });
  }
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
      <h3>Ilustraciones</h3>
      <label class="interruptor"><input type="checkbox" id="arte-en-linea"> Cargar imágenes de internet</label>
      <p class="privado">Sin conexión o con esta opción desactivada verás la carta galáctica. Los enlaces externos necesitan internet.</p>
      <p class="privado">Tu avance se guarda en esta aplicación, por separado del navegador. Actualizar conserva tus lecturas. Desinstalar la app borra el avance local.</p>
    </div>`);
    const opcion = $('#arte-en-linea');
    opcion.checked = ilustraciones;
    opcion.onchange = () => {
      ilustraciones = opcion.checked;
      permiteIlustraciones(ilustraciones);
      try { localStorage.setItem('umbral.ilustraciones', ilustraciones ? 'si' : 'no'); } catch { /* Solo durante esta sesión. */ }
    };
    estadoApk();
  });
}
