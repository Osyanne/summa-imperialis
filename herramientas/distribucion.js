import { readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const raiz = new URL('../', import.meta.url);
const inicio = new Set(['index.html', 'estilos.css', 'app.js', 'logica.js', 'umbral.webmanifest']);
const recurso = /^(?:(?:contenido|escena|vistas)\/[a-z0-9-]+\.js|recursos\/(?:arte\/galaxia|texturas\/[a-z0-9-]+)\.jpg|recursos\/sonido\/[a-z0-9-]+\.mp3|recursos\/three\/three\.(?:core|module.min)\.js|recursos\/tipografia\/grenze-gotisch\.woff2|recursos\/iconos\/(?:summa-(?:192|512)|aquila)\.png)$/;
export const publico = ruta => inicio.has(ruta) || recurso.test(ruta);

// El servidor local y la aplicación instalada usan el mismo inventario.
// Cada cambio de contenido o código produce una versión nueva del trabajador.
export async function distribucion() {
  const rutas = [...inicio];
  for (const carpeta of ['contenido', 'escena', 'vistas', 'recursos']) {
    const archivos = await readdir(new URL(carpeta, raiz), { recursive: true });
    rutas.push(...archivos.map(a => carpeta + '/' + a.replaceAll('\\', '/')).filter(publico));
  }
  const plantilla = await readFile(new URL('offline.js', import.meta.url), 'utf8');
  const hash = createHash('sha256').update(plantilla);
  const archivos = [];
  for (const ruta of rutas.sort()) {
    const datos = await readFile(new URL(ruta, raiz));
    const firma = createHash('sha256').update(datos).digest('hex').slice(0, 20);
    hash.update(ruta).update(firma);
    archivos.push({ ruta, firma });
  }
  const version = hash.digest('hex').slice(0, 20);
  const sw = `const version = '${version}';\nconst archivos = ${JSON.stringify(archivos)};\n${plantilla}`;
  return { rutas, sw };
}
