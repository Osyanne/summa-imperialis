import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { distribucion } from './distribucion.js';
import { publicaEdicion } from './ediciones.js';

const raiz = new URL('../', import.meta.url);
const carpeta = new URL('sites/umbral/dist/', raiz);
const { rutas, sw } = await distribucion();
for (const ruta of [...rutas, 'recursos/three/LICENSE', 'recursos/tipografia/OFL.txt']) {
  const destino = new URL(ruta, carpeta);
  await mkdir(new URL('.', destino), { recursive: true });
  await copyFile(new URL(ruta, raiz), destino);
}
await writeFile(new URL('sw.js', carpeta), sw);
await publicaEdicion(carpeta, rutas);
console.log(`Summa Imperialis · ${rutas.length} archivos para usar sin conexión.`);
