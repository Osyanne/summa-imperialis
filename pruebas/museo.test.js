import test from 'node:test';
import assert from 'node:assert/strict';
import { temas } from '../contenido/temas.js';
import { ampliaciones } from '../contenido/ampliaciones.js';
import { fichas } from '../contenido/fichas.js';
import { sucesos } from '../contenido/sucesos.js';
import { pueblos } from '../contenido/pueblos.js';
import { fuentes } from '../contenido/fuentes.js';
import { destinos } from '../contenido/atlas.js';
import { territorios } from '../contenido/territorios.js';
import { reliquias } from '../contenido/reliquias.js';
import { partes } from '../logica.js';
import { guion } from '../vistas/locucion.js';

const ids = new Set([...fichas, ...sucesos].map(f => f.id));

test('cada escena desarrolla su tema en párrafos distintos sin adelantar la respuesta', () => {
  const leidos = new Set();
  for (const t of temas) {
    assert.equal(ampliaciones[t.id].length, t.escenas.length);
    for (const e of t.escenas) {
      const [[titulo, ...parrafos]] = e.mas;
      assert.ok(parrafos.length >= 2, e.titulo);
      for (const p of parrafos) {
        assert.ok(p.split(' ').length >= 20 && !leidos.has(p), e.titulo);
        leidos.add(p);
        for (const { id } of partes(p)) if (id) assert.ok(ids.has(id), id);
      }
      const anunciado = /[.?!]$/.test(titulo) ? titulo : titulo + '.';
      assert.equal(guion(e).includes(anunciado), !e.adivina, titulo);
      assert.ok(guion(e, true).includes(anunciado), titulo);
    }
  }
});

test('el índice por pueblos incluye a todas las facciones y cada enlace lleva a una ficha', () => {
  const enlaces = new Set(pueblos.flatMap(p => p.bloques.flatMap(b => b.ids)));
  for (const id of enlaces) assert.ok(ids.has(id), id);
  for (const f of fichas.filter(f => f.tipo === 'faccion')) assert.ok(enlaces.has(f.id), f.id);
});

test('cada informe del atlas propone otro destino documentado', () => {
  assert.deepEqual(new Set(Object.keys(territorios)), new Set(destinos.map(d => d.id)));
  for (const { id } of destinos) {
    const t = territorios[id];
    assert.ok(t.historia && t.huella && t.rumbo && t.enlace !== id && territorios[t.enlace], id);
    assert.ok(t.fuentes.length && t.fuentes.every(f => fuentes[f]), id);
  }
});

test('cada volumen tiene una pieza con un dato propio y una referencia', () => {
  for (const k of ['nombre', 'dato']) assert.equal(new Set(reliquias.map(p => p[k])).size, temas.length);
  assert.equal(reliquias.length, temas.length);
  for (const p of reliquias) assert.equal(new URL(p.referencia).protocol, 'https:');
});
