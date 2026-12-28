import test from 'node:test';
import assert from 'node:assert/strict';
import { batallas, etapa, recorridoDe } from '../contenido/campana.js';
import { legiones } from '../contenido/legiones.js';
import { fuentes } from '../contenido/fuentes.js';
import { TERRA } from '../contenido/atlas.js';

test('las 18 Legiones tienen un itinerario propio, en el orden de la campaña', () => {
  assert.equal(legiones.length, 18);
  assert.deepEqual(recorridoDe(), batallas);
  assert.equal(new Set(batallas.map(b => b.id)).size, batallas.length);
  for (const l of legiones) {
    const ruta = recorridoDe(l.id);
    assert.ok(ruta.length >= 2, l.legion);
    assert.deepEqual(ruta, batallas.filter(b => b.fuerzas.some(f => f.legion === l)));
  }
});

test('cada frente sitúa y documenta por separado las acciones de la Legión y del primarca', () => {
  const partes = new Set();
  for (const b of batallas) {
    assert.ok(b.lugar && b.nombre && b.contexto && b.fuerzas.length && etapa(b), b.id);
    assert.equal(b.punto.length, 2);
    assert.ok(b.punto.every(x => Number.isFinite(x) && Math.abs(x) <= 12), b.id);
    assert.ok(b.fuentes.length && b.fuentes.every(f => fuentes[f]?.url.startsWith('https://')), b.id);
    assert.equal(new Set(b.fuerzas.map(f => f.legion.id)).size, b.fuerzas.length);
    for (const f of b.fuerzas) {
      assert.ok(legiones.includes(f.legion));
      for (const texto of [f.accion, f.mando]) {
        assert.ok(texto && !partes.has(texto), b.id);
        partes.add(texto);
      }
    }
  }
});

test('se distinguen los mandos tras Isstvan V y los siete frentes del asedio', () => {
  const hierro = recorridoDe('ferrus');
  const caida = hierro.findIndex(b => b.id === 'isstvan-v');
  assert.ok(caida >= 0 && caida < hierro.length - 1);
  for (const b of hierro.slice(caida + 1)) {
    assert.ok(b.fuerzas.find(f => f.legion.id === 'ferrus').estado, b.id);
  }
  const asedio = batallas.filter(b => etapa(b) === 'El asedio de Terra');
  assert.deepEqual(asedio, batallas.filter(b => b.punto === TERRA));
  assert.deepEqual(asedio.map(b => b.id), ['solar', 'saturnina', 'espaciopuerto', 'astronomican',
    'telarana', 'eternidad', 'espiritu']);
});
