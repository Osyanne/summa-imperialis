import { partes } from '../logica.js';

/** El guion parte del mismo texto que se muestra, sin leer identificadores de fichas.
 * La explicación de una predicción solo se añade después de elegir una respuesta. */
export function guion(escena, respondida = false, soloRespuesta = false) {
  const { titulo, texto, adivina } = escena;
  const encabezado = t => /[.?!]$/.test(t) ? t : t + '.';
  const bloques = soloRespuesta ? [] : [encabezado(titulo), texto];
  if (adivina) {
    if (!soloRespuesta) bloques.push(adivina.pregunta);
    if (respondida) bloques.push(adivina.cuenta);
  }
  if (!adivina || respondida) for (const [nombre, ...parrafos] of escena.mas ?? []) bloques.push(encabezado(nombre), ...parrafos);
  return bloques.flatMap(b => {
    const frase = partes(b).map(p => p.texto).join('')
      .replaceAll('40.000', 'cuarenta mil').replaceAll('Isstvan III', 'Isstvan tres')
      .replaceAll('Isstvan V', 'Isstvan cinco').replaceAll('AN06.01', 'a ene cero seis punto cero uno');
    return frase.split(/(?<=[.!?])\s+/).flatMap(linea => {
      const trozos = [];
      let resto = linea;
      while (resto.length > 165) {
        const coma = resto.lastIndexOf(', ', 160);
        const corte = coma > 65 ? coma + 1 : resto.lastIndexOf(' ', 160);
        if (corte < 1) break;
        trozos.push(resto.slice(0, corte));
        resto = resto.slice(corte).trimStart();
      }
      return [...trozos, resto];
    });
  });
}

export function vocesEnEspanol(motor) {
  return (motor?.getVoices() ?? []).filter(v => /^es([-_]|$)/i.test(v.lang))
    .sort((a, b) => Number(b.localService) - Number(a.localService) || a.name.localeCompare(b.name, 'es'));
}

// Una frase cada vez. Solo el turno vigente puede avanzar la cola: algunos
// navegadores envían un último evento después de cancelar la frase anterior.
export function lector(motor, alCambiar) {
  let frase, guionActual = [], indice = 0, caracter = 0, estado = 'listo';
  const cambia = (nuevo, aviso = '') => { estado = nuevo; alCambiar(estado, aviso); };
  const cancela = () => {
    if (!frase) return;
    frase = null;
    motor.cancel();
  };
  function habla(opciones) {
    if (!motor || !window.SpeechSynthesisUtterance) return cambia('listo', 'Este navegador no admite la lectura en voz alta.');
    const voces = vocesEnEspanol(motor);
    const voz = voces.find(v => v.voiceURI === opciones.voz) ?? voces[0];
    if (!voz && motor.getVoices().length) {
      cambia('listo', 'Falta una voz en español. Actívala en el dispositivo o prueba un navegador con voces en español.');
      return;
    }
    const inicio = caracter;
    const actual = new SpeechSynthesisUtterance(guionActual[indice].slice(inicio));
    frase = actual;
    if (voz) actual.voice = voz;
    actual.lang = voz?.lang ?? 'es-ES';
    actual.rate = opciones.ritmo;
    actual.onboundary = e => { if (frase === actual && e.name === 'word') caracter = inicio + e.charIndex; };
    actual.onend = () => {
      if (frase !== actual) return;
      frase = null; caracter = 0;
      if (++indice < guionActual.length) habla(opciones);
      else cambia('fin');
    };
    actual.onerror = () => {
      if (frase !== actual) return;
      frase = null;
      cambia('listo', 'No se pudo leer la escena. Revisa la voz en Sonido y pulsa Escuchar.');
    };
    cambia('leyendo');
    try { motor.speak(actual); } catch { actual.onerror(); }
  }

  return {
    get estado() { return estado; },
    leer(lineas, opciones) {
      cancela();
      guionActual = lineas;
      indice = caracter = 0;
      if (guionActual.length) habla(opciones);
    },
    pausa() {
      if (estado !== 'leyendo') return;
      cancela();
      cambia('pausa');
    },
    seguir(opciones) {
      if (estado === 'pausa') habla(opciones);
    },
    parar() { cancela(); cambia('listo'); },
  };
}
