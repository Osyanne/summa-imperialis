import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { fragmentos, pistas, soloTexto } from '../vistas/cronista.js';
import { destinos, rutas, FISURA } from '../contenido/atlas.js';
import { temas } from '../contenido/temas.js';
import { fichas } from '../contenido/fichas.js';
import { sucesos } from '../contenido/sucesos.js';
import { guion, vocesEnEspanol } from '../vistas/locucion.js';

test('los destinos de la carta tienen rutas completas, fichas y escenas válidas', () => {
  assert.equal(new Set(destinos.map(d => d.id)).size, 12);
  assert.equal(destinos.length, 12);
  assert.equal(new Set(destinos.map(d => d.punto.join(','))).size, destinos.length);
  for (const d of destinos) {
    assert.ok(d.ruta > 0 && rutas[d.ruta]);
    assert.ok(Math.hypot(...d.punto) < 10);
    assert.ok(temas.find(t => t.id === d.tema)?.escenas[d.escena - 1], d.id);
    assert.equal([...fichas, ...sucesos].filter(f => f.id === d.ficha).length, 1, d.id);
    if (d.epoca) assert.ok(sucesos.some(s => s.id === d.epoca), d.id);
  }
  for (let i = 1; i < rutas.length; i++) assert.ok(destinos.filter(d => d.ruta === i).length >= 2);
  const [x, y] = destinos.find(d => d.id === 'gran-fisura').punto;
  assert.equal(y, FISURA(x));
  for (const id of ['cadia', 'gran-fisura', 'nihilus']) assert.equal(destinos.find(d => d.id === id).ficha, id);
});

test('la narración cubre las 70 escenas y mantiene ocultas las respuestas', () => {
  const escenas = temas.flatMap(t => t.escenas);
  assert.equal(escenas.length, 70);
  for (const e of escenas) {
    const inicial = guion(e), completo = guion(e, true);
    for (const linea of completo) {
      assert.ok(linea.trim().length > 0 && linea.length <= 165, linea);
      assert.doesNotMatch(linea, /\[\[|\]\]|\|/);
    }
    if (!e.adivina) assert.deepEqual(inicial, completo);
    else {
      assert.equal(inicial.at(-1), e.adivina.pregunta);
      const revelacion = guion(e, true, true);
      assert.ok(revelacion.length);
      assert.deepEqual([...inicial, ...revelacion], completo);
      assert.deepEqual(guion(e, false, true), []);
    }
  }
  assert.match(guion(escenas[0])[0], /cuarenta mil/);
  assert.match(guion(escenas[1]).join(' '), /Imperium de la Humanidad/);
});

test('el lector prioriza las voces locales en español y admite catálogos vacíos', () => {
  const voces = [{ name: 'Remota', lang: 'es-EC', localService: false }, { name: 'Inglés', lang: 'en-US', localService: true },
    { name: 'Español', lang: 'es_ES', localService: true }];
  assert.deepEqual(vocesEnEspanol({ getVoices: () => voces }), [voces[2], voces[0]]);
  assert.deepEqual(vocesEnEspanol(undefined), []);
});

test('cada pista de El Cronista coincide con su escena y la explicación espera a la respuesta', () => {
  const archivos = [], claves = new Set();
  temas.forEach((t, i) => t.escenas.forEach((e, j) => {
    const clave = `${i + 1}-${j + 1}`;
    claves.add(clave);
    if (e.adivina) claves.add(clave + '-r');
    const escena = pistas(clave, false), respuesta = pistas(clave, !!e.adivina, true);
    assert.equal(escena.length, soloTexto.has(clave) ? 0 : 1);
    assert.equal(respuesta.length, e.adivina && !soloTexto.has(clave + '-r') ? 1 : 0);
    assert.deepEqual(pistas(clave, false, true), []);
    assert.deepEqual(pistas(clave, !!e.adivina), [...escena, ...respuesta]);
    for (const ruta of [...escena, ...respuesta]) {
      assert.ok(statSync(new URL(ruta)).size > 20000, clave);
      archivos.push(ruta.split('/').at(-1));
    }
  }));
  for (const id of [...fragmentos, ...soloTexto]) assert.ok(claves.has(id), id);
  for (const id of fragmentos) assert.ok(!soloTexto.has(id), id);
  const mp3 = readdirSync(new URL('../recursos/sonido/', import.meta.url)).filter(f => f.startsWith('cronista-'));
  assert.deepEqual(archivos.sort(), mp3.sort());
});
