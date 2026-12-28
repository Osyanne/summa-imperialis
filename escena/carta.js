import { FISURA, OJO } from '../contenido/atlas.js';
import { azar } from './azar.js';

// Una sola textura por visita. La cámara desplaza el lienzo y los rótulos sin
// volver a calcular el polvo estelar, incluso en la vista sin WebGL.
export const RADIO = 12;

const texturas = new Map();
function traza(historica) {
  return new Promise((resolve, reject) => {
    if (!('OffscreenCanvas' in window)) return reject();
    const tarea = new Worker(new URL('./trazar.js', import.meta.url), { type: 'module' });
    tarea.onmessage = e => { tarea.terminate(); resolve(e.data); };
    tarea.onerror = () => { tarea.terminate(); reject(); };
    tarea.postMessage({ historica });
  }).catch(() => {
    const copia = document.createElement('canvas');
    dibujaCarta(copia, historica);
    return copia;
  });
}

export async function proyecta(lienzo, historica = false) {
  // El atlas superpone el Ojo y la Fisura en su fecha, sobre un único fondo neutro.
  if (!texturas.has(historica)) texturas.set(historica, traza(historica));
  const imagen = await texturas.get(historica);
  if (!lienzo.isConnected) return;
  lienzo.width = imagen.width;
  lienzo.height = imagen.height;
  lienzo.getContext('2d').drawImage(imagen, 0, 0);
  lienzo.classList.add('lista');
}

export function dibujaCarta(lienzo, historica = false) {
  const rn = azar(11), lado = 1536, escala = lado / (2 * RADIO);
  lienzo.width = lienzo.height = lado;
  const c = lienzo.getContext('2d'), imagen = c.createImageData(lado, lado);
  const campo = Float32Array.from({ length: 256 * 256 }, rn);
  function ruido(x, y) {
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j;
    const l = (j & 255) << 8, m = ((j + 1) & 255) << 8, p = i & 255, q = (i + 1) & 255;
    return (1 - b) * ((1 - a) * campo[l + p] + a * campo[l + q]) + b * ((1 - a) * campo[m + p] + a * campo[m + q]);
  }

  // Dos brazos de polvo cálido y dos más tenues, como en galaxia.js.
  for (let i = 0; i < lado; i++) {
    const x = i / escala - RADIO, fisura = historica ? -Infinity : FISURA(x);
    for (let j = 0; j < lado; j++) {
      const y = j / escala - RADIO, d = x * x + y * y;
      if (d > 144) continue;
      const r = Math.sqrt(d), g = Math.atan2(y, x);
      const polvo = ruido(x, y) * .42 + ruido(3 * x, 3 * y) * .27 + ruido(10 * x, 10 * y) * .17 + ruido(30 * x, 30 * y) * .14;
      const nube = Math.max(.02, polvo - .26 + .17 * (rn() - .5));
      const brazo = Math.cos(2 * (g - r * .42 + .85 * (polvo - .5)));
      const s = Math.abs(y - fisura + .58 * (polvo - .5) + .07 * Math.sin(6 * x));
      const ojo = Math.sqrt((x - OJO[0]) ** 2 + (y - OJO[1]) ** 2);
      const grieta = Math.min(1, Math.max(0, (x + 6) * 2)) * Math.exp(-s * 2.7) + Math.exp(-((ojo - .58) ** 2) * 7);
      const sombra = 1 - .91 * Math.exp(-s * 14) * (x > -6 ? 1 : 0);
      const bruma = nube * nube * (1 + 6 * brazo ** 4 + 2 * brazo) * (y < fisura ? .65 : 1) * sombra;
      const nucleo = 295 * Math.exp(-d * .76) + 140 * Math.exp(-r * .52) * (nube + .3);
      const rojo = historica ? 0 : grieta * (90 + nube * 500) * sombra;
      const k = (i + j * lado) * 4;
      imagen.data[k] = nucleo + 124 * bruma + rojo + 9;
      imagen.data[k + 1] = nucleo * .68 + 86 * bruma + rojo * .19 + 7;
      imagen.data[k + 2] = nucleo * .32 + (brazo < 0 ? 194 : 66) * bruma + rojo * .35 + 13;
      imagen.data[k + 3] = 255 * Math.min(1, (12 - r) * .32);
    }
  }
  c.putImageData(imagen, 0, 0);
  c.translate(lado / 2, lado / 2);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 59000; i++) {
    const r = rn() ** .76 * 10.9;
    const g = i % 7 ? Math.PI * (i % 2 + (i % 5 > 2 ? .5 : 0)) + r * .42 + (rn() + rn() + rn() - 1.5) * .7 : rn() * Math.PI * 2;
    const x = r * Math.cos(g), y = r * Math.sin(g);
    const tam = .5 + rn() ** 5 * 1.7;
    c.globalAlpha = (.16 + rn() * .8) * Math.min(1, (11 - r) / 3) * (!historica && y < FISURA(x) ? .55 : 1);
    c.fillStyle = i % 5 === 0 ? '#8abcef' : i % 3 ? '#ffe7bb' : '#ed9654';
    c.fillRect(x * escala, y * escala, tam, tam);
    if (tam > 2 && i % 5 === 1) {
      c.globalAlpha *= .15;
      c.fillRect(x * escala - 2, y * escala - 2, 6, 6);
    }
  }
  c.globalAlpha = 1;
  c.scale(escala, escala);
  c.strokeStyle = '#d6ae6b4d';
  c.lineWidth = .013;
  for (const r of [2.6, 5.2, 7.8, 10.4, 10.6]) {
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
  }
  c.beginPath();
  for (let i = 0; i < 180; i++) {
    c.rotate(Math.PI / 90);
    c.moveTo(i % 15 ? 10.42 : .6, 0); c.lineTo(i % 5 ? 10.54 : 10.76, 0);
  }
  c.stroke();
}
