import { dibujaCarta } from './carta.js';

self.onmessage = ({ data }) => {
  const lienzo = new OffscreenCanvas(1, 1);
  dibujaCarta(lienzo, data.historica);
  const imagen = lienzo.transferToImageBitmap();
  self.postMessage(imagen, [imagen]);
};
