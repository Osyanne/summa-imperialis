// Servidor local para los módulos ES y recursos de Summa Imperialis. Se inicia con npm start.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { distribucion, publico } from './distribucion.js';

const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
};

const servidor = createServer(async (peticion, respuesta) => {
  if (!['GET', 'HEAD'].includes(peticion.method)) {
    respuesta.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const ruta = peticion.url.split('?')[0];
  const archivo = ruta === '/' ? '/index.html' : ruta;
  if (archivo !== '/sw.js' && (!archivo.startsWith('/') || !publico(archivo.slice(1)))) {
    respuesta.writeHead(404).end();
    return;
  }
  try {
    const datos = archivo === '/sw.js' ? Buffer.from((await distribucion()).sw)
      : await readFile(new URL('..' + archivo, import.meta.url));
    const tipo = tipos[extname(archivo)];
    const cabeceras = { 'Content-Type': tipo, 'Content-Length': datos.length, 'Cache-Control': 'no-cache' };
    // El lector usa solicitudes parciales al mover el control de reproducción.
    if (tipo === 'audio/mpeg') {
      cabeceras['Accept-Ranges'] = 'bytes';
      const rango = /^bytes=(\d*)-(\d*)$/.exec(peticion.headers.range);
      if (rango && (rango[1] || rango[2]) && peticion.method === 'GET') {
        const desde = rango[1] ? +rango[1] : Math.max(0, datos.length - Number(rango[2]));
        const hasta = rango[1] && rango[2] ? Math.min(+rango[2], datos.length - 1) : datos.length - 1;
        if (desde > hasta) {
          respuesta.writeHead(416, { 'Content-Range': `bytes */${datos.length}` }).end();
          return;
        }
        cabeceras['Content-Length'] = hasta - desde + 1;
        cabeceras['Content-Range'] = `bytes ${desde}-${hasta}/${datos.length}`;
        respuesta.writeHead(206, cabeceras).end(datos.subarray(desde, hasta + 1));
        return;
      }
    }
    respuesta.writeHead(200, cabeceras);
    respuesta.end(datos);
  } catch (error) {
    respuesta.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
});
// Las pruebas piden el puerto 0 para que el sistema les asigne uno libre.
servidor.listen(Number(process.argv[2] ?? 8000), '127.0.0.1', () => {
  console.log(`Summa Imperialis en http://127.0.0.1:${servidor.address().port}`);
});
