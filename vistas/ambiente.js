// Se descargan las pistas solo tras activar el ambiente. Los dos bucles tienen
// duraciones distintas para que las brasas no coincidan siempre con el órgano.
export function ambiente(avisa) {
  let audio, cargando, estado;
  const pistas = {};

  async function carga(nombre) {
    if (pistas[nombre]) return;
    const r = await fetch(new URL(`../recursos/sonido/${nombre}.mp3`, import.meta.url));
    if (!r.ok) throw new Error(nombre);
    const datos = await audio.decodeAudioData(await r.arrayBuffer());
    const fuente = audio.createBufferSource(), salida = audio.createGain();
    fuente.buffer = datos;
    fuente.loop = true;
    salida.gain.value = 0;
    fuente.connect(salida).connect(audio.destination);
    fuente.start();
    pistas[nombre] = salida.gain;
  }

  function mezcla() {
    const { activo, volumen, leyendo, voz } = estado;
    const nivel = activo && !document.hidden ? volumen / 100 * (voz ? .2 : 1) : 0;
    const niveles = { boveda: nivel * (leyendo ? .52 : 1), brasas: nivel * (leyendo ? 1.45 : 0) };
    for (const [nombre, salida] of Object.entries(pistas)) {
      salida.setTargetAtTime(niveles[nombre], audio.currentTime, voz || !activo ? .06 : .3);
    }
  }

  return ajustes => {
    estado = ajustes;
    if (!ajustes.activo || document.hidden) {
      if (audio) {
        mezcla();
        audio.suspend().catch(() => {});
      }
      return;
    }
    const fallo = () => avisa('No se pudo reproducir el ambiente. Vuelve a activarlo para reintentar.');
    try {
      audio ??= new AudioContext();
      if (audio.state !== 'running') audio.resume().catch(fallo);
      mezcla();
      if (!cargando && (!pistas.boveda || !pistas.brasas)) {
        cargando = Promise.all([carga('boveda'), carga('brasas')])
          .then(mezcla, fallo).finally(() => { cargando = null; });
      }
    } catch { fallo(); }
  };
}
