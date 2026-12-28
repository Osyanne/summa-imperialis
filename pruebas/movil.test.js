import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { temas } from '../contenido/temas.js';
import { minutos, anotaMinuto, elegida, sesionBreve } from '../contenido/minutos.js';
import { marcarLectura } from '../logica.js';
import { distribucion, publico } from '../herramientas/distribucion.js';
import { generateKeyPairSync, verify } from 'node:crypto';
import { firmaEdicion, inventario } from '../herramientas/ediciones.js';
import { version } from '../vistas/novedades.js';

test('el aviso de actualización ofrece la misma versión que el APK', async () => {
  const manifiesto = await readFile(new URL('../android/AndroidManifest.xml', import.meta.url), 'utf8');
  assert.ok(manifiesto.includes('android:versionName="' + version + '"'));
});

test('el índice firmado de Android incluye solo recursos de lectura y la portada original', async () => {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const raiz = new URL('../', import.meta.url);
  const { rutas } = await distribucion();
  const archivos = await inventario(raiz, rutas);
  assert.ok(Object.keys(archivos).every(publico));
  for (const huella of Object.values(archivos)) assert.match(huella, /^[a-f0-9]{64}$/);
  const portada = await readFile(new URL('index.html', raiz), 'utf8');
  const { contenido, firma } = firmaEdicion(archivos, 1, privateKey, portada);
  assert.ok(verify('sha256', Buffer.from(contenido), publicKey, Buffer.from(firma, 'base64')));
  const datos = JSON.parse(contenido);
  assert.equal(datos.portada, portada);
  assert.equal(datos.edicion, 1);
  assert.deepEqual(datos.archivos, archivos);
});

test('las 60 lecturas breves retoman la primera que falta sin alterar la lectura principal ni las notas', () => {
  const avance = { temas: {}, tarjetas: { 'antes-1': { nivel: 2, toca: 1 } } };
  marcarLectura(avance, temas[0], 4);
  const antes = structuredClone(avance);
  assert.equal(minutos.length, 60);
  for (const [i, m] of minutos.entries()) {
    assert.deepEqual(sesionBreve(avance), { leidas: i, siguiente: m });
    assert.equal(m.escena, temas[m.i].escenas[m.n - 1]);
    assert.ok(m.pregunta && m.porque);
    if (m.escena.adivina) assert.equal(m.pregunta, m.escena.adivina.pregunta);
    anotaMinuto(avance, m, 'una respuesta que no existe');
    assert.equal(elegida(avance, m), null);
    anotaMinuto(avance, m, m.opciones[1]);
    anotaMinuto(avance, m, m.opciones[0]);
    assert.equal(elegida(avance, m), m.opciones[1]);
  }
  assert.deepEqual(sesionBreve(avance), { leidas: 60, siguiente: undefined });
  const { minutos: respuestas, ...tras } = avance;
  assert.equal(Object.keys(respuestas).length, 60);
  assert.deepEqual(tras, antes);
});

test('el instalador incluye los iconos, las escenas, el atlas y todo el audio, sin ficheros de trabajo', async () => {
  const { rutas, sw } = await distribucion();
  const manifiesto = JSON.parse(await readFile(new URL('../umbral.webmanifest', import.meta.url)));
  assert.equal(manifiesto.display, 'standalone');
  for (const icono of manifiesto.icons) {
    assert.ok(rutas.includes(icono.src));
    const png = await readFile(new URL('../' + icono.src, import.meta.url));
    assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20), icono.sizes);
  }
  for (const ruta of ['index.html', 'vistas/inicio.js', 'contenido/minutos.js', 'contenido/legiones.js',
    'contenido/campana.js', 'vistas/campana.js', 'vistas/novedades.js',
    'contenido/historia.js', 'contenido/lecturas.js', 'escena/carta.js', 'contenido/frentes.js',
    'contenido/eras.js', 'escena/fronteras.js', 'vistas/atlas.js', 'recursos/three/three.core.js']) {
    assert.ok(rutas.includes(ruta));
    assert.ok(sw.includes(ruta));
  }
  assert.equal(rutas.filter(r => r.endsWith('.mp3')).length, 66);
  assert.deepEqual(rutas.filter(r => r.startsWith('recursos/arte/')), ['recursos/arte/galaxia.jpg']);
  assert.ok(rutas.includes('vistas/arte.js') && rutas.includes('vistas/android.js'));
  assert.equal(sw.includes('assets.warhammer-community.com'), false);
  assert.equal(publico('recursos/arte/01-flammarion.jpg'), false);
  for (const ruta of ['../app.js', 'herramientas/offline.js', 'pruebas/recorrido.py', '.openai/hosting.json', 'vistas/../app.js', 'recursos/privado/dato.jpg']) {
    assert.equal(publico(ruta), false);
  }
});
