import test from 'node:test';
import assert from 'node:assert/strict';
import { busca, cuerpos, documentos, escenasArchivo, introduccion, vecinos, conReferencias, porId, registros } from '../contenido/biblioteca.js';
import { duraciones, cambiaMarca, guardados, interes, preparaSesion, recomendaciones } from '../contenido/estudio.js';
import { cronologia } from '../contenido/sucesos.js';
import { catalogoArte } from '../contenido/portadas.js';
import { legiones } from '../contenido/legiones.js';
import { fuentes } from '../contenido/fuentes.js';

test('la consulta reconoce preguntas, errores de escritura, inglés, signos y filtros', () => {
  const r = busca('¿Qué hizo Erebus en Calth?')[0];
  assert.equal(r.f.ruta, '#campana/lorgar/calth');
  assert.match(r.extracto,/Kor Phaeron y Erebus coordinan/);
  assert.equal(busca('Robute Guilliman')[0].f.id,'guilliman');
  assert.equal(busca('Itssvan V')[0].f.id,'batalla-isstvan-v');
  assert.equal(busca('el emperador')[0].f.id,'emperador');
  assert.equal(busca("C'tan")[0].f.id,'ctan');
  assert.equal(busca('Orikan the Diviner')[0].f.id,'orikan');
  assert.ok(busca('Erebus Calth','personaje').every(r => r.f.tipo === 'personaje'));
  assert.equal(busca('¿Qué hizo Erebus en Hogwarts?')[0].completa,false);
  assert.deepEqual(busca('¿?'),[]);
});
test('las dieciocho parejas distinguen la Legión, sus partes y su primarca', () => {
  assert.equal(cuerpos.length,18);
  for (const l of legiones) {
    const id = 'legion-'+l.id;
    assert.equal(busca(l.legion)[0].f.id,id,l.legion);
    assert.equal(busca(l.nombre)[0].f.id,l.id,l.nombre);
    assert.equal(conReferencias(`[[${l.id}|${l.legion}]]`)[0].id,id);
    assert.equal(porId.get(id).mas.length,3);
    assert.ok(porId.get(id).fuentes.every(k => fuentes[k]));
  }
});
test('las épocas y las escenas ofrecen definiciones con destino y permiten marcarlas', () => {
  for (const f of [...cronologia,...escenasArchivo]) {
    if (!f.origen) assert.ok(introduccion(f),f.id);
    assert.ok(vecinos(f).length,f.id);
    for (const p of conReferencias(introduccion(f) ?? f.texto)) if (p.id) assert.ok(porId.has(p.id),p.id);
  }
  for (const f of documentos) {
    assert.ok(f.nombre && f.texto && (f.ruta || porId.has(f.id)),f.id);
    const p = {};
    cambiaMarca(p,f.id,'repasar');
    assert.deepEqual(guardados(p),[f.id]);
    cambiaMarca(p,f.id,'repasar');
    assert.deepEqual(guardados(p),[]);
  }
});
test('la personalización cambia con el tiempo activo y respeta las marcas manuales', () => {
  const p = {temas:{},tarjetas:{},lecturas:[{id:'antes-del-imperio',paso:2}]};
  cambiaMarca(p,'guilliman','repasar');
  cambiaMarca(p,'legion-guilliman','conozco');
  const antes = structuredClone(p);
  interes(p,'necrones',125,true);
  interes(p,'calth',6,true);
  assert.equal(recomendaciones(p).principal,'trazyn');
  interes(p,'calth',240);
  assert.equal(recomendaciones(p).principal,'monarchia');
  for (const tiempo of duraciones) {
    const s = preparaSesion(p,tiempo);
    assert.ok(s.pasos.some(x => x.id === 'guilliman'));
    assert.ok(s.pasos.every(x => registros.has(x.id) && x.id !== 'legion-guilliman'));
    assert.ok(s.segundos < tiempo*60 + 20);
  }
  delete p.consultas;
  assert.deepEqual(p,antes);
});
test('El pacto propone contexto, escena y concepto aun sin avance de curso', () => {
  const p = {tarjetas:{},marcas:{ctan:'repasar'}};
  const ruta = preparaSesion(p,3);
  assert.deepEqual(ruta.pasos.slice(0,4).map(f => f.id),['necrontyr','ctan','escena-antes-del-imperio-2','biotransferencia']);
  assert.ok(preparaSesion(p,3,null,1.5).pasos[2].segundos < ruta.pasos[2].segundos);
  assert.equal(preparaSesion(p,1,'escena-antes-del-imperio-2').pasos[0].id,'escena-antes-del-imperio-2');
});
test('el catálogo de ilustraciones utiliza rutas que acepta el almacén privado', () => {
  assert.ok(catalogoArte.length >= 100);
  for (const ruta of catalogoArte) {
    assert.match(ruta,/^\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+[.](jpg|png|webp)$/);
    assert.ok(ruta.length <= 220);
  }
});
