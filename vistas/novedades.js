// La edición de lectura puede cambiar sin sustituir el contenedor Android.
export const version = '1.5';
export const apk = 'https://github.com/Osyanne/summa-imperialis/releases/latest/download/Summa-Imperialis.apk';
const clave = 'umbral.ultimaEdicion';
let aviso, pendiente, pospuesta = false;

function cierra() {
  aviso?.remove();
  aviso = null;
}

function muestra(titulo, texto, accion, hacer, aplazar) {
  cierra();
  aviso = document.createElement('aside');
  aviso.className = 'novedad';
  aviso.setAttribute('aria-label', 'Actualizaciones');
  aviso.innerHTML = `<div role="status"><strong></strong><p></p></div>
    <div class="acciones"><${typeof hacer === 'string' ? 'a' : 'button type="button"'} class="boton"></${typeof hacer === 'string' ? 'a' : 'button'}>
    <button type="button" class="enlace"></button></div>`;
  aviso.querySelector('strong').textContent = titulo;
  aviso.querySelector('p').textContent = texto;
  const abrir = aviso.querySelector('.boton');
  abrir.textContent = accion;
  if (typeof hacer === 'string') abrir.href = hacer;
  abrir.onclick = () => {
    if (typeof hacer === 'string') setTimeout(cierra, 0);
    else {
      abrir.disabled = true;
      abrir.textContent = 'Actualizando…';
      hacer();
    }
  };
  const salir = aviso.querySelector('.enlace');
  salir.textContent = aplazar ? 'Más tarde' : 'Entendido';
  salir.onclick = () => { if (aplazar) pospuesta = true; cierra(); };
  document.body.append(aviso);
}

export function disponible(activar, numero) {
  if (pospuesta || pendiente) return;
  pendiente = true;
  muestra('Nueva edición disponible', (numero ? 'La edición ' + numero : 'La nueva edición') +
    ' ya se descargó. Puedes abrirla ahora o seguir leyendo. Tu progreso se conserva.',
    'Actualizar ahora', activar, true);
}

export function aplicada(id, { anterior = false, renovarApk = false, numero } = {}) {
  if (!id || pendiente) return;
  let previa;
  try {
    const plataforma = clave + '.' + id.split('-')[0];
    previa = localStorage.getItem(plataforma);
    if (previa === id) return;
    localStorage.setItem(plataforma, id);
  } catch { return; }
  if (!previa && !anterior) return; // Una instalación nueva no es una actualización.
  muestra(numero ? 'Edición ' + numero + ' instalada' : 'Summa Imperialis se actualizó',
    renovarApk ? 'El contenido ya está al día. También puedes actualizar la aplicación de Android a la versión ' + version + ' desde GitHub.'
      : 'El mapa de Isstvan V cambia de fase con menos tirones en Android. Toca una insignia para seguir a su primarca durante las siete fases.',
    renovarApk ? 'Actualizar APK' : 'Ver la emboscada', renovarApk ? apk : '#tactica/isstvan-v', false);
}
