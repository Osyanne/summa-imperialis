// Cada predicción tiene dos grabaciones. La segunda no se solicita hasta
// que se revela la respuesta, incluso al volver a una escena ya visitada.
export const CRONISTA = 'cronista';
export const soloTexto = new Set([
  '1-5', '3-5', '5-4', '6-1', '7-5', '7-5-r', '8-3-r', '8-5', '9-1', '9-2',
  '9-5', '9-5-r', '10-1', '10-3', '11-1', '11-6', '12-2', '12-3', '12-6', '12-6-r',
]);
export const fragmentos = new Set([
  '1-3-r', '1-6', '2-2-r', '2-3', '2-6', '3-1', '3-6', '3-6-r', '4-1', '4-2',
  '4-3', '4-4-r', '4-6', '5-2', '5-5-r', '5-6', '6-3', '6-4', '6-5-r', '6-6',
  '7-3', '8-1', '8-2', '9-3', '9-4', '10-2', '10-4', '11-2', '11-5', '12-1',
]);
export function pistas(clave, respondida, soloRespuesta = false) {
  const archivos = soloRespuesta ? [] : [clave];
  if (respondida) archivos.push(clave + '-r');
  return archivos.filter(id => !soloTexto.has(id)).map(id => new URL(`../recursos/sonido/cronista-${id}.mp3`, import.meta.url).href);
}

export function cronista(alCambiar, alAvanzar) {
  let pista = null, cola = [], estado = 'listo';
  const cambia = (nuevo, error = '') => { estado = nuevo; alCambiar(nuevo, error); };
  function suelta() {
    const anterior = pista;
    if (!anterior) return;
    pista = null;
    anterior.pause();
    anterior.removeAttribute('src');
    anterior.load();
  }
  function falla(audio) {
    if (audio !== pista) return;
    suelta();
    cambia('listo', 'No se pudo reproducir la grabación. Pulsa Escuchar para volver a intentarlo.');
  }
  function inicia(audio) {
    cambia('leyendo');
    audio.play().catch(e => {
      if (e.name !== 'AbortError' && estado === 'leyendo') falla(audio);
    });
  }
  function siguiente(ritmo) {
    suelta();
    if (!cola.length) return cambia('fin');
    const audio = new Audio();
    pista = audio;
    audio.onended = () => { if (audio === pista) siguiente(audio.playbackRate); };
    audio.onerror = () => falla(audio);
    audio.onloadedmetadata = audio.ontimeupdate = () => {
      if (audio === pista && Number.isFinite(audio.duration)) alAvanzar(audio.currentTime, audio.duration);
    };
    alAvanzar(0, 0);
    audio.src = cola.shift();
    audio.defaultPlaybackRate = audio.playbackRate = ritmo;
    inicia(audio);
  }

  return {
    get estado() { return estado; },
    leer(archivos, opciones) {
      cola = [...archivos];
      siguiente(opciones.ritmo);
    },
    pausa() {
      if (estado !== 'leyendo') return;
      pista.pause();
      cambia('pausa');
    },
    seguir() { if (estado === 'pausa') inicia(pista); },
    parar() { suelta(); cola = []; cambia('listo'); },
    velocidad(ritmo) { if (pista) pista.playbackRate = ritmo; },
    saltar(segundo) { if (pista && Number.isFinite(pista.duration)) pista.currentTime = Math.min(segundo, pista.duration); },
  };
}
