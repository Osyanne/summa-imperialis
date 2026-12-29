import test from 'node:test';
import assert from 'node:assert/strict';
import { batallas } from '../contenido/campana.js';
import { fases, fuentes, refuerzos } from '../contenido/isstvan.js';
import { fuentes as catalogo } from '../contenido/fuentes.js';
import { distribucion } from '../herramientas/distribucion.js';

const legiones = batallas.find(b => b.id === 'isstvan-v').fuerzas.map(f => f.legion);

test('cada fase de Urgall permite seguir exactamente a los once mandos de la campaña', () => {
  assert.equal(legiones.length,11);
  assert.equal(fases.length,7);
  assert.equal(new Set(fases.map(f => f.id)).size, fases.length);
  const relatos = new Set();
  for (const f of fases) {
    assert.ok(f.titulo && f.tiempo && f.resumen && f.detalle);
    assert.deepEqual(Object.keys(f.partes).sort(),legiones.map(l => l.id).sort());
    for (const [id,[x,y,texto]] of Object.entries(f.partes)) {
      assert.ok(x >= 10 && x <= 90 && y >= 10 && y <= 90, f.id + '/' + id);
      assert.ok(texto.length > 70 && !relatos.has(texto), f.id + '/' + id);
      relatos.add(texto);
      for (const [otro,[a,b]] of Object.entries(f.partes)) {
        if (id !== otro) assert.ok(Math.hypot((x-a)*3.2, (y-b)*2) >= 40, [f.id,id,otro].join('/'));
      }
    }
  }
  assert.equal(relatos.size,77);
  assert.ok(fuentes.every(k => catalogo[k]?.url.startsWith('https://')));
});

test('las lealtades se revelan con la bengala y el relato distingue a los mandos de la XX', () => {
  assert.equal(new Set(refuerzos).size,4);
  assert.ok(refuerzos.every(id => legiones.find(l => l.id === id)?.rebelde));
  const relevo = fases.findIndex(f => f.id === 'relevo'), traicion = fases.findIndex(f => f.id === 'bengala');
  assert.equal(traicion,relevo+1);
  fases.forEach((f,i) => {
    assert.equal(!!f.desembarco,i>=relevo);
    assert.equal(!!f.traicion,i>=traicion);
  });
  const final = fases.at(-1).partes;
  assert.match(final.ferrus[2],/muerto/);
  assert.match(final.corax[2],/98/);
  assert.match(final.vulkan[2],/prisionero/);
  assert.match(final.alpharius[2],/No se sabe/);
});

test('la reconstrucción viaja completa en el inventario sin conexión', async () => {
  const { rutas } = await distribucion();
  for (const archivo of ['contenido/isstvan.js','vistas/tactica.js','vistas/urgall.js','recursos/texturas/urgall.jpg']) {
    assert.ok(rutas.includes(archivo), archivo);
  }
});
