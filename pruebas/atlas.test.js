import test from 'node:test';
import assert from 'node:assert/strict';
import { eras, indiceEra } from '../contenido/eras.js';
import { frentes, frenteEn, focos } from '../contenido/frentes.js';
import { cronologia } from '../contenido/sucesos.js';
import { fichas } from '../contenido/fichas.js';
import { fuentes } from '../contenido/fuentes.js';
import { fronteras } from '../escena/fronteras.js';

const ficha = id => fichas.some(f => f.id === id);
const documentado = corte => corte.fuentes.length >= 2 && corte.fuentes.every(k => fuentes[k]);
const valido = punto => punto.length === 2 && punto.every(v => Number.isFinite(v) && Math.abs(v) < 11);

test('la carta histórica cubre la cronología sin cambiar el orden del curso', () => {
  assert.deepEqual(eras.flatMap(e => e.epoca ?? []), cronologia);
  assert.equal(new Set(eras.map(e => e.id)).size, 21);
  eras.forEach((e, i) => {
    assert.ok(documentado(e) && e.cambio.length >= 120 && e.punto.nombre && valido(e.punto.punto), e.id);
    assert.ok(e.epoca || ficha(e.ficha), e.id);
    assert.ok(focos(i).length >= 2);
  });
});

test('los cambios de cada facción están ordenados, documentados y enlazados al archivo', () => {
  for (const [id, grupo] of Object.entries(frentes)) {
    assert.ok(ficha(id) && documentado(grupo), id);
    let ultimo = -1;
    for (const f of grupo.fases) {
      const indice = indiceEra(f.desde);
      assert.ok(indice > ultimo, f.desde);
      ultimo = indice;
      if (!f.zonas) { assert.equal(frenteEn(id, indice), null); continue; }
      assert.equal(frenteEn(id, indice), f);
      assert.ok(f.rotulo && valido(f.punto) && f.texto.length > 60 && f.zonas.length, id);
      for (const z of f.zonas) assert.ok(valido([z.x,z.y]) && z.ancho > 0 && z.alto > 0);
    }
  }
});

test('el Ojo y la Fisura aparecen a su tiempo y las criptas siguen latentes', () => {
  for (const [i, era] of eras.entries()) {
    const svg = fronteras(i, '', null);
    assert.equal(svg.includes('url(#abismo)'), i >= indiceEra('caida-aeldari'), era.nombre);
    assert.equal(svg.includes('cicatriz'), i >= indiceEra('gran-fisura'));
    assert.equal(svg.includes('latente'), i >= indiceEra('gran-sueno') && i < indiceEra('damocles'));
    assert.equal(svg.includes('data-capa="tiranidos"'), i >= indiceEra('macragge'));
    assert.doesNotMatch(svg, /undefined|NaN|Infinity/);
  }
});

test('comparar dos fechas conserva la referencia y señala solo los frentes que cambian', () => {
  const i = indiceEra('gran-fisura'), previo = indiceEra('cadia');
  assert.match(fronteras(i, 'imperium', previo), /frente huella/);
  assert.match(fronteras(i, 'imperium', previo), /zona norte/);
  assert.doesNotMatch(fronteras(i, 'kroot', previo), /frente huella/);
  assert.doesNotMatch(fronteras(i, '', i), /frente huella/);
  assert.match(fronteras(0, 'tiranidos', i), /frente huella/);
});
