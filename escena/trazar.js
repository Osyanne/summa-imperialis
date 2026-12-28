import { dibujaCarta } from './carta.js';

const lienzo = new OffscreenCanvas(1, 1);
dibujaCarta(lienzo);
const imagen = lienzo.transferToImageBitmap();
self.postMessage(imagen, [imagen]);
