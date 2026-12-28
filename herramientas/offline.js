// distribucion.js antepone la versión y los archivos públicos al generar sw.js.
const prefijo = 'umbral-lecturas-';
const nombre = prefijo + version;
const base = self.registration.scope;
const direccion = ruta => new URL(ruta === 'index.html' ? './' : ruta, base).href;
const recursos = new Set(archivos.map(a => direccion(a.ruta)));
const inventario = direccion('__inventario__');

async function precarga() {
  const cache = await caches.open(nombre);
  const previa = (await caches.keys()).find(n => n.startsWith(prefijo) && n !== nombre);
  const antigua = previa && await caches.open(previa);
  const lista = await antigua?.match(inventario);
  const firmas = new Map(lista ? await lista.json() : []);
  const vistas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const cola = [...archivos];
  let completados = 0;
  async function copia() {
    while (cola.length) {
      const { ruta, firma } = cola.pop(), url = direccion(ruta);
      let r = firmas.get(ruta) === firma && await antigua.match(url);
      if (!r) r = await fetch(url, { cache: 'no-store', credentials: 'same-origin' });
      // Una pantalla de inicio de sesión o un MP3 parcial no son copias utilizables.
      const html = r.headers.get('Content-Type')?.includes('text/html');
      if (r.status !== 200 || r.redirected || (ruta === 'index.html') !== html)
        throw new Error('No se pudo guardar ' + ruta);
      await cache.put(url, r);
      completados++;
      if (completados % 4 === 0 || completados === archivos.length) {
        for (const ventana of vistas) ventana.postMessage({ tipo: 'avance-umbral', completados, total: archivos.length });
      }
    }
  }
  try {
    const tareas = await Promise.allSettled(Array.from({ length: 5 }, copia));
    if (tareas.some(t => t.status === 'rejected')) throw new Error('Descarga incompleta');
    await cache.put(inventario, Response.json(archivos.map(a => [a.ruta, a.firma]),
      { headers: { 'X-Edicion-Summa': version } }));
  } catch (error) {
    await caches.delete(nombre);
    throw error;
  }
  // La primera descarga puede entrar enseguida. Una actualización espera la
  // decisión del lector o a que cierre la última pestaña de la edición anterior.
  if (!self.registration.active) await self.skipWaiting();
}
self.addEventListener('message', e => {
  if (e.data?.tipo === 'abrir-edicion') e.waitUntil(self.skipWaiting());
});
self.addEventListener('install', e => e.waitUntil(precarga()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  await self.clients.claim();
  for (const otra of await caches.keys()) {
    if (otra.startsWith(prefijo) && otra !== nombre) await caches.delete(otra);
  }
})()));

// Chrome solicita segmentos incluso al empezar a escuchar una grabación.
async function segmento(respuesta, rango) {
  const partes = /^bytes=(\d*)-(\d*)$/.exec(rango);
  if (!partes || !(partes[1] || partes[2])) return respuesta;
  const datos = await respuesta.blob(), total = datos.size;
  const desde = partes[1] ? +partes[1] : Math.max(0, total - Number(partes[2]));
  const hasta = partes[1] && partes[2] ? Math.min(+partes[2], total - 1) : total - 1;
  if (desde > hasta) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + total } });
  return new Response(datos.slice(desde, hasta + 1), {
    status: 206, headers: {
      'Content-Type': 'audio/mpeg', 'Content-Length': String(hasta - desde + 1),
      'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${desde}-${hasta}/${total}`,
    },
  });
}

self.addEventListener('fetch', e => {
  const peticion = e.request;
  if (peticion.method !== 'GET') return;
  const url = new URL(peticion.url);
  const pagina = peticion.mode === 'navigate' && [base, direccion('./index.html')].includes(url.origin + url.pathname);
  if (!pagina && !recursos.has(url.href)) return;
  e.respondWith((async () => {
    if (pagina) {
      // Con red el sitio privado sigue validando la sesión. Nunca se guardan
      // redirecciones ni páginas de autenticación.
      try { return await fetch(peticion); } catch { /* Usar la portada descargada. */ }
    }
    const copia = await caches.match(pagina ? base : url.href, { cacheName: nombre, ignoreVary: true });
    if (!copia) return fetch(peticion);
    const rango = peticion.headers.get('Range');
    return rango && url.pathname.endsWith('.mp3') ? segmento(copia, rango) : copia;
  })());
});
