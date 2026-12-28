import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { portadas, ilustracionDe, urlArte } from '../contenido/portadas.js';
import { NUMEROS, temas } from '../contenido/temas.js';
import { fichas } from '../contenido/fichas.js';
import { cronologia, sucesos } from '../contenido/sucesos.js';
import { fuentes } from '../contenido/fuentes.js';
import { ASPECTOS } from '../escena/aspectos.js';
import { partes, buscar } from '../logica.js';
import { historia, fichasHistoria } from '../contenido/historia.js';
import { legiones } from '../contenido/legiones.js';
import { lecturas } from '../contenido/lecturas.js';

const escritos = temas.filter(t => t.escenas), archivo = [...fichas, ...sucesos], ids = new Set(archivo.map(f => f.id));
const preguntas = escritos.flatMap(t => t.preguntas.map(p => ({ ...p, tema: t })));
const limpio = texto => partes(texto).map(p => p.texto).join('');
const palabras = texto => limpio(texto).trim().split(/\s+/).length;
const unicos = (lista, que) => assert.equal(new Set(lista).size, lista.length, `${que} repetidos`);
const textos = [
  ...escritos.flatMap(t => t.escenas.flatMap((e, i) => [e.texto, e.canon, e.adivina?.cuenta].map(x => [`${t.id}/${i + 1}`, x]))),
  ...preguntas.map(p => [p.id, p.porque]),
  ...archivo.flatMap(f => [[f.id, f.texto], [f.id, f.canon]]),
  ...archivo.flatMap(f => (f.mas ?? []).flat().map(x => [f.id, x])),
].filter(([, x]) => x);

test('cada tema, escena y ficha tiene arte con un artículo de procedencia', () => {
  assert.equal(temas.length, 12);
  assert.equal(NUMEROS.length, temas.length);
  assert.deepEqual(escritos, temas);
  unicos(temas.map(t => t.portada.ruta), 'portadas');
  unicos(legiones.map(l => ilustracionDe(l.id).ruta), 'retratos');
  for (const t of temas) {
    assert.equal(t.escenas.length, portadas[t.id].escenas.length, t.id);
    unicos(t.escenas.map(e => e.ilustracion.ruta), t.id);
  }
  const obras = [
    ...temas.flatMap(t => [t.portada, ...t.escenas.map(e => e.ilustracion)]),
    ...archivo.map(f => ilustracionDe(f.id)),
  ];
  for (const p of new Set(obras)) {
    assert.ok(p?.pie);
    assert.match(p.foco, /^\d{1,2}% \d{1,2}%$/);
    assert.match(p.articulo, /^https:\/\/www\.warhammer-community\.com\/(es-es|en-gb)\/articles\//);
    const url = new URL(urlArte(p, 640));
    assert.equal(url.origin, 'https://assets.warhammer-community.com');
    assert.match(url.pathname, /^\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(jpg|png|webp)$/i);
    if (p.ruta.startsWith('/articles/')) assert.equal(url.href, urlArte(p, 320));
    else assert.equal(url.searchParams.get('width'), '640');
  }
  assert.ok(existsSync(new URL('../recursos/arte/galaxia.jpg', import.meta.url)));
});

for (const t of escritos) {
  test(`${t.id}: de 5 a 6 escenas cortas, y al menos una para adivinar`, () => {
    assert.ok(t.escenas.length >= 5 && t.escenas.length <= 6);
    assert.ok(t.escenas.some(e => e.adivina));
    for (const e of t.escenas) {
      assert.ok(e.titulo);
      for (const x of [e.texto, e.adivina?.cuenta]) if (x) assert.ok(palabras(x) <= 70, `«${e.titulo}» tiene ${palabras(x)} palabras`);
      if (e.adivina) assert.ok(new Set(e.adivina.opciones).size >= 3 && e.adivina.pregunta.startsWith('¿Qué crees'), e.titulo);
      const [x, y, k] = e.plano;
      assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1 && k >= 1 && k <= 2.6, `plano de «${e.titulo}»`);
    }
  });
  test(`${t.id}: cinco preguntas con opciones, explicación y la escena que las responde`, () => {
    assert.equal(t.preguntas.length, 5);
    for (const p of t.preguntas) {
      assert.ok(p.pregunta.endsWith('?') && p.porque, p.id);
      assert.ok(p.opciones.length >= 3 && new Set(p.opciones).size === p.opciones.length, p.id);
      assert.ok(t.escenas[p.escena - 1], p.id);
    }
  });
}

test('ningún identificador se repite', () => {
  unicos(archivo.map(f => f.id), 'fichas o sucesos');
  unicos(['temas', 'archivo', 'repaso', 'epocas', ...temas.map(t => t.id)], 'temas');
  unicos(preguntas.map(p => p.id), 'preguntas');
});

test('todo enlace del texto lleva a una ficha o a un suceso', () => {
  for (const [donde, x] of textos) {
    for (const { id } of partes(x)) if (id) assert.ok(ids.has(id), `${donde} enlaza a «${id}»`);
    assert.doesNotMatch(limpio(x), /\[\[|\]\]/, donde);
  }
});

test('cada ficha y suceso tiene sus nombres, resumen, texto y vecinos que existen', () => {
  for (const f of archivo) {
    for (const campo of ['nombre', 'en', 'tipo', 'resumen', 'texto']) assert.ok(f[campo], `${f.id}: falta ${campo}`);
    assert.ok(f.ver.length, `${f.id} no lleva a ninguna parte`);
    for (const id of f.ver) assert.ok(ids.has(id) && id !== f.id, `${f.id} ve a «${id}»`);
  }
});

test('cada escena, ficha y suceso tiene dos fuentes conocidas, o avisa de que solo hay una', () => {
  const con = [...escritos.flatMap(t => t.escenas.map(e => [`${t.id}: ${e.titulo}`, e])), ...archivo.map(f => [f.id, f])];
  for (const [donde, x] of con) {
    unicos(x.fuentes, `${donde}: fuentes`);
    for (const k of x.fuentes) assert.ok(fuentes[k], `${donde}: fuente desconocida «${k}»`);
    assert.ok(x.fuentes.length >= 2 || (x.fuentes.length === 1 && /una (sola )?fuente/.test(x.canon ?? '')), `${donde}: le faltan fuentes`);
  }
});

test('las fuentes son enlaces seguros y con nombre', () => {
  unicos(Object.values(fuentes).map(f => f.url), 'enlaces de las fuentes');
  for (const [k, { nombre, url, tipo }] of Object.entries(fuentes)) {
    assert.ok(nombre && url.startsWith('https://') && ['oficial', 'wikipedia', 'prensa', 'enciclopedia'].includes(tipo), k);
  }
});

test('los sucesos llevan fecha y un aspecto propio para la galaxia', () => {
  assert.equal(cronologia.length, 16);
  for (const s of cronologia) assert.ok(ids.has(s.id) && s.fecha && ASPECTOS[s.aspecto], s.id);
  unicos(cronologia.map(s => s.id), 'épocas');
  unicos(cronologia.map(s => s.aspecto), 'aspectos');
  assert.deepEqual(cronologia.slice(8, 15).map(s => s.id),
    ['herejia', 'asedio-terra', 'purga', 'segunda-fundacion', 'apostasia', 'cadia', 'gran-fisura']);
});

const parrafos = f => [f.texto, ...f.mas.flatMap(([, ...ps]) => ps)];
test('las épocas y las Legiones tienen relatos completos en párrafos breves', () => {
  for (const f of [...cronologia, ...archivo.filter(f => f.legion)]) {
    const relato = parrafos(f);
    assert.ok(palabras(relato.join(' ')) >= (f.legion ? 260 : 210), f.id);
    for (const p of relato) assert.ok(palabras(p) <= 70, f.id);
    if (f.legion) {
      assert.equal(f.mas.length, 3, f.id);
      assert.match(f.mas[1][0], /Durante la Herejía/, f.id);
      assert.match(f.mas[2][0], /Después de la Herejía/, f.id);
      assert.equal(f.texto, f.legion.historia, f.id);
    }
  }
  assert.equal(buscar(archivo, 'Trisolian')[0]?.id, 'russ');
  const jaula = buscar(archivo, 'Jaula de Hierro').map(f => f.id);
  assert.ok(jaula.includes('dorn') && jaula.includes('perturabo'));
});

test('Profundizar cubre cada escena con una entrada real y los bloques de lectura son breves', () => {
  for (const t of temas) {
    assert.equal(lecturas[t.id].length, t.escenas.length, t.id);
    for (const id of lecturas[t.id]) assert.ok(ids.has(id), id);
  }
  for (const f of fichasHistoria) {
    for (const p of parrafos(f)) assert.ok(palabras(p) <= 70, f.id + ' ' + palabras(p));
  }
  const ruta = historia.flatMap(([, entradas]) => entradas);
  unicos(ruta, 'paradas');
  for (const id of ruta) assert.ok(ids.has(id), id);
  assert.deepEqual(ruta.slice(-4), ['cadia', 'gran-fisura', 'nihilus', 'indomitus']);
});

test('las 18 Legiones conocidas se reparten en dos bandos y cada perfil se puede buscar', () => {
  assert.equal(legiones.length, 18);
  assert.equal(legiones.filter(l => l.rebelde).length, 9);
  unicos(legiones.map(l => l.numero), 'números de Legión');
  for (const l of legiones) {
    assert.ok(!['II', 'XI'].includes(l.numero) && l.mundo && palabras(l.historia) <= 70, l.nombre);
    assert.equal(archivo.find(f => f.id === l.id).legion, l);
    for (const q of [l.legion, l.en, l.nombre]) assert.equal(buscar(archivo, q)[0]?.id, l.id, q);
  }
  for (const [q, id] of [['Ahriman', 'ahriman'], ['Cadia', 'cadia'], ['Erebus', 'erebus'], ['Cruzada Indomitus', 'indomitus'],
    ['Calth', 'calth'], ['Abaddon', 'abaddon'], ['Nuceria', 'angron'], ['Omegon', 'alpharius']]) {
    assert.equal(buscar(archivo, q)[0].id, id, q);
  }
});
