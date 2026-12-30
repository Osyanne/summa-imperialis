import { $, abre } from './comun.js';
import { ambiente } from './ambiente.js';
import { guion, lector, vocesEnEspanol } from './locucion.js';
import { CRONISTA, cronista, fragmentos, pistas, soloTexto } from './cronista.js';

const CLAVE = 'umbral.sonido';

// Un golpe corto de trinquete. No depende de la pista de apertura ni de la red.
let mecanismo;
function clic(volumen) {
  if (!window.AudioContext) return;
  mecanismo ??= new AudioContext();
  const ctx = mecanismo;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const golpe = ctx.createBuffer(1, Math.ceil(.115 * ctx.sampleRate), ctx.sampleRate);
  const muestras = golpe.getChannelData(0);
  for (let i = 0; i < muestras.length; i++) {
    const t = i / ctx.sampleRate;
    const ruido = (Math.random() - .5) * Math.exp(-t * 210);
    const metal = (.25 * Math.sin(6094*t) + .17 * Math.sin(14872*t)) * Math.exp(-t * 65);
    const cierre = t < .034 ? 0 : .38 * Math.sin((t - .034)*1420) * Math.exp(-80 * (t - .034));
    muestras[i] = (ruido + metal + cierre) * volumen / 100;
  }
  const fuente = ctx.createBufferSource();
  fuente.buffer = golpe;
  fuente.connect(ctx.destination);
  fuente.start();
}

function preferencias(almacen) {
  let p;
  try { p = JSON.parse(almacen?.getItem(CLAVE) ?? '{}'); } catch { /* Se usan los valores iniciales. */ }
  return {
    entrada: p?.entrada !== false, mecanismo: p?.mecanismo !== false,
    clic: p?.clic !== false, vibracion: p?.vibracion !== false,
    activo: p?.activo === true, automatica: p?.automatica === true,
    volumen: Number.isInteger(p?.volumen) && p.volumen >= 0 && p.volumen <= 100 ? p.volumen : 45,
    ritmo: [.8, .9, 1, 1.1, 1.25, 1.5].includes(p?.ritmo) ? p.ritmo : 1,
    voz: typeof p?.voz === 'string' && p.voz ? p.voz : CRONISTA,
  };
}

export function iniciaSonido(almacen) {
  const boton = $('.sonido'), ajustes = preferencias(almacen);
  const motor = window.SpeechSynthesisUtterance && window.speechSynthesis;
  let iniciado = false, lectura = null, errorFondo = '', modo, encargo = null;
  const fondo = ambiente(mensaje => {
    ajustes.activo = false;
    errorFondo = mensaje;
    if ($('.mezcla')) {
      $('#ambiente').checked = false;
      $('.error-fondo').textContent = mensaje;
    }
    actualiza();
  });
  const grabada = () => !motor || ajustes.voz === CRONISTA;
  function alCambiar(estado, error = '') {
    const play = $('.narrar');
    if (play && lectura) {
      const { clave, respondida } = lectura;
      const falta = grabada() && soloTexto.has(clave);
      const fragmento = grabada() && fragmentos.has(clave);
      play.hidden = falta;
      play.dataset.estado = estado;
      $('span', play).textContent = { leyendo: 'Pausar', pausa: 'Reanudar', listo: fragmento ? 'Escuchar fragmento' : 'Escuchar', fin: 'Repetir' }[estado];
      let aviso = '';
      if (falta) aviso = 'Esta escena no tiene grabación de El Escriba.';
      else if (grabada() && respondida && soloTexto.has(clave + '-r')) aviso = 'La explicación está disponible por escrito.';
      else if (grabada() && respondida && fragmentos.has(clave + '-r')) aviso = 'El Escriba narra un fragmento de la explicación.';
      $('.aviso-voz').textContent = error || aviso;
    }
    const prueba = $('.probar-voz');
    if (prueba) {
      prueba.textContent = estado === 'leyendo' ? 'Detener muestra' : 'Escuchar una muestra';
      $('.fallo-muestra').textContent = error;
    }
    const posicion = $('.posicion-voz');
    if (posicion) posicion.hidden = !grabada() || !['leyendo', 'pausa'].includes(estado);
    actualiza();
  }
  const tiempo = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function progreso(segundo, duracion) {
    const barra = $('.posicion-voz input');
    if (!barra) return;
    barra.max = duracion || 1;
    barra.value = segundo;
    barra.disabled = !duracion;
    barra.setAttribute('aria-valuetext', `${tiempo(segundo)} de ${tiempo(duracion)}`);
    $('.posicion-voz time').textContent = tiempo(segundo) + ' / ' + tiempo(duracion);
  }
  const creaLector = () => grabada() ? cronista(alCambiar, progreso) : lector(motor, alCambiar);
  let narrador = creaLector();
  function actualiza() {
    const voz = narrador.estado === 'leyendo' || (encargo && !encargo.paused);
    boton.classList.toggle('activo', voz || (iniciado && ajustes.activo && ajustes.volumen > 0));
    fondo({ ...ajustes, activo: iniciado && ajustes.activo, leyendo: modo === 'dentro' || modo === 'altar', voz });
  }
  function guarda() {
    try { almacen?.setItem(CLAVE, JSON.stringify(ajustes)); } catch { /* Se conservan durante esta visita. */ }
    actualiza();
  }
  function habilita() {
    if (iniciado) return;
    iniciado = true;
    actualiza();
  }
  // El usuario tiene que interactuar antes de recuperar el audio de otra sesión.
  document.addEventListener('click', habilita, { once: true, capture: true });
  document.addEventListener('keydown', e => { if (['Enter', ' ', 'ArrowRight', 'ArrowLeft'].includes(e.key)) habilita(); }, true);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) encargo?.pause();
    if (document.hidden) narrador.pausa();
    actualiza();
  });
  addEventListener('pagehide', () => { iniciado = false; narrador.parar(); });
  const reproducir = soloRespuesta => {
    if (!lectura) return;
    const { escena, respondida, clave } = lectura;
    const contenido = grabada() ? pistas(clave, respondida, soloRespuesta) : guion(escena, respondida, soloRespuesta);
    if (contenido.length) narrador.leer(contenido, ajustes);
  };
  const reproduceOPausa = () => {
    if (narrador.estado === 'leyendo') narrador.pausa();
    else if (narrador.estado === 'pausa') narrador.seguir(ajustes);
    else reproducir(false);
  };

  function rellenaVoces() {
    const lista = $('#locutor');
    if (!lista) return;
    const voces = vocesEnEspanol(motor);
    lista.replaceChildren(new Option('El Escriba · Summa Imperialis', CRONISTA));
    if (motor) lista.add(new Option('Automática · Navegador', 'auto'));
    for (const v of voces) lista.add(new Option(`${v.name} · ${v.lang}${v.localService ? '' : ' · En línea'}`, v.voiceURI));
    lista.value = grabada() ? CRONISTA : voces.some(v => v.voiceURI === ajustes.voz) ? ajustes.voz : 'auto';
    $('.ayuda-voz').textContent = grabada() ? 'Voz original de Summa Imperialis en español latino. Las grabaciones se reproducen sin conexión a internet. Las grabaciones cubren el relato inicial o un fragmento. El lector del navegador también lee las ampliaciones.'
      : !voces.length ? 'El navegador aún no ofrece voces en español. Comprueba las voces del dispositivo.'
      : voces.some(v => !v.localService) ? 'Las voces en línea usan el servicio de voz del navegador. Se da prioridad a las locales.'
      : 'Se usan las voces en español de tu dispositivo.';
  }
  motor?.addEventListener('voiceschanged', rellenaVoces);
  $('.ventana').addEventListener('close', () => { if (!lectura && $('.probar-voz')) narrador.parar(); });

  boton.onclick = () => {
    encargo?.pause();
    abre(`<div class="mezcla"><h2 id="titulo-ventana" tabindex="-1">Sonido y narración</h2>
      <label class="interruptor"><input id="entrada-auto" type="checkbox"> Mostrar el águila al iniciar</label>
      <label class="interruptor"><input id="mecanismo" type="checkbox"> Sonido del mecanismo al iniciar</label>
      ${document.body.classList.contains('movil') ? `
      <label class="interruptor"><input id="clic" type="checkbox"> Clic mecánico del sello</label>
      <label class="interruptor"><input id="vibracion" type="checkbox"> Vibración suave del sello</label>` : ''}
      <label class="interruptor"><input id="ambiente" type="checkbox"> Ambiente sonoro</label>
      <label class="nivel">Volumen <input type="range" id="volumen" min="0" max="100"><output for="volumen"></output></label>
      <p class="error-fondo" role="status"></p>
      <label class="interruptor"><input id="automatica" type="checkbox"> Narrar al cambiar de escena</label>
      <label>Voz <select id="locutor"></select></label>
      <label>Velocidad <select id="ritmo">${[.8, .9, 1, 1.1, 1.25, 1.5].map(v => `<option value="${v}">${String(v).replace('.', ',')} ×</option>`).join('')}</select></label>
      <p class="ayuda-voz"></p>
      ${lectura ? '<button type="button" class="enlace reiniciar">Escuchar desde el principio</button>'
        : '<button type="button" class="enlace probar-voz">Escuchar una muestra</button><p class="fallo-muestra" role="status"></p>'}
    </div>`);
    const ambiente = $('#ambiente'), nivel = $('#volumen'), salida = $('.nivel output');
    const auto = $('#automatica'), locutor = $('#locutor'), ritmo = $('#ritmo');
    for (const clave of ['entrada', 'mecanismo', 'clic', 'vibracion']) {
      const campo = $(clave === 'entrada' ? '#entrada-auto' : '#' + clave);
      if (!campo) continue;
      campo.checked = ajustes[clave];
      campo.onchange = () => { ajustes[clave] = campo.checked; guarda(); };
    }
    ambiente.checked = ajustes.activo;
    auto.checked = ajustes.automatica;
    nivel.value = ajustes.volumen;
    salida.value = ajustes.volumen + ' %';
    ritmo.value = ajustes.ritmo;
    $('.error-fondo').textContent = errorFondo;
    rellenaVoces();
    ambiente.onchange = () => {
      ajustes.activo = ambiente.checked;
      errorFondo = $('.error-fondo').textContent = '';
      guarda();
    };
    nivel.oninput = () => {
      ajustes.volumen = nivel.valueAsNumber;
      salida.value = ajustes.volumen + ' %';
      guarda();
    };
    auto.onchange = () => {
      ajustes.automatica = auto.checked;
      guarda();
      if (auto.checked && narrador.estado === 'listo') reproducir(false);
      if (!auto.checked) narrador.parar();
    };
    locutor.onchange = () => {
      const seguir = narrador.estado === 'leyendo';
      narrador.parar();
      ajustes.voz = locutor.value;
      narrador = creaLector();
      guarda();
      rellenaVoces();
      alCambiar('listo');
      if (lectura) $('.reiniciar').hidden = grabada() && soloTexto.has(lectura.clave);
      if (seguir && lectura) reproducir(false);
    };
    ritmo.onchange = () => {
      ajustes.ritmo = +ritmo.value;
      guarda();
      if (grabada()) narrador.velocidad(ajustes.ritmo);
      else if (narrador.estado === 'leyendo') { narrador.pausa(); narrador.seguir(ajustes); }
    };
    if (lectura) {
      $('.reiniciar').hidden = grabada() && soloTexto.has(lectura.clave);
      $('.reiniciar').onclick = () => { $('.ventana').close(); reproducir(false); };
    }
    else $('.probar-voz').onclick = () => {
      if (narrador.estado === 'leyendo') narrador.parar();
      else narrador.leer(grabada() ? pistas('1-1') : ['Asómate al año cuarenta mil.'], ajustes);
    };
  };

  return {
    get ritmo() { return ajustes.ritmo; },
    confirmar() {
      if (ajustes.vibracion) {
        if (location.origin === 'https://appassets.androidplatform.net') {
          fetch('/__pulso', { method: 'POST' }).catch(() => {});
        } else {
          try { navigator.vibrate?.(13); } catch { /* La luz confirma el destino. */ }
        }
      }
      if (ajustes.clic && ajustes.volumen && narrador.estado !== 'leyendo' && (!encargo || encargo.paused)) {
        try { clic(ajustes.volumen); } catch { /* El audio nunca bloquea la navegación. */ }
      }
    },
    get inicio() { return { entrada: ajustes.entrada, mecanismo: ajustes.mecanismo, volumen: ajustes.volumen }; },
    mensaje(audio) {
      encargo = audio;
      audio.playbackRate = ajustes.ritmo;
      audio.onplay = () => { narrador.parar(); actualiza(); };
      audio.onpause = actualiza;
    },
    navegar(nuevoModo) {
      encargo?.pause();
      encargo = null;
      modo = nuevoModo;
      lectura = null;
      narrador.parar();
    },
    escena(escena, respondida, clave) {
      const continua = lectura && ['leyendo', 'fin'].includes(narrador.estado);
      const primera = !lectura;
      lectura = { escena, respondida, clave };
      $('.narrar').onclick = reproduceOPausa;
      $('.posicion-voz')?.remove();
      $('.pasos').insertAdjacentHTML('afterend', `<div class="posicion-voz" hidden>
        <span>El Escriba</span><input type="range" aria-label="Posición de la narración" min="0" step=".1"><time></time>
      </div>`);
      $('.posicion-voz input').oninput = e => narrador.saltar(e.target.valueAsNumber);
      narrador.parar();
      if (continua || (primera && ajustes.automatica && iniciado)) reproducir(!primera);
    },
  };
}
