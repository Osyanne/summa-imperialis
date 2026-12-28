import test from 'node:test';
import assert from 'node:assert/strict';
import { temas } from '../contenido/temas.js';
import { encargos } from '../contenido/encargos.js';
import { fichas } from '../contenido/fichas.js';
import { sucesos } from '../contenido/sucesos.js';
import { cargar, guardar, expediente, sellar } from '../logica.js';

test('cada encargo tiene dos registros distintos y tres dictámenes inequívocos', () => {
  const ids = new Set([...fichas, ...sucesos].map(f => f.id));
  assert.equal(new Set(encargos.map(c => c.id)).size, encargos.length);
  for (const c of encargos) {
    assert.equal(new Set(c.fuentes).size, 2);
    for (const id of c.fuentes) assert.ok(ids.has(id), id);
    assert.equal(new Set(c.opciones).size, 3);
    assert.ok(c.pista && c.fallo && c.pregunta && c.informe);
  }
});

test('la edición anterior conserva sus lecturas y solo se sella una vez cada informe', () => {
  const previo = { temas: { [temas[0].id]: 123 }, tarjetas: {}, lecturas: ['cadia'] };
  const datos = new Map([['umbral', JSON.stringify(previo)]]);
  const almacen = { getItem: k => datos.get(k), setItem: (k, v) => datos.set(k, v) };
  const p = cargar(almacen);
  assert.deepEqual(p, previo);
  const ficha = n => expediente(p, temas, encargos, n);
  assert.equal(ficha(4).sellos, 1);
  assert.equal(ficha(5).sellos, 2);
  const [uno, dos] = encargos;
  assert.equal(sellar(p, uno, uno.opciones[1]), false);
  assert.equal(ficha(5).pendiente, uno);
  assert.ok(sellar(p, uno, uno.opciones[0]));
  assert.equal(sellar(p, uno, uno.opciones[0]), false);
  assert.equal(ficha(5).sellos, 3);
  assert.equal(ficha(5).pendiente, dos);
  assert.ok(sellar(p, dos, dos.opciones[0]));
  assert.equal(ficha(5).rango, 'Archivero');
  p.firma = 'Selene';
  assert.ok(guardar(almacen, p));
  assert.deepEqual(cargar(almacen), p);
});

test('el último encargo no crea otro pendiente y se puede completar el escalafón', () => {
  const p = { temas: {} };
  const ficha = () => expediente(p, temas, encargos, 60);
  for (const c of encargos) sellar(p, c, c.opciones[0]);
  assert.equal(ficha().pendiente, undefined);
  assert.equal(ficha().rango, 'Maestro del archivo');
  assert.equal(ficha().siguiente, undefined);
});
