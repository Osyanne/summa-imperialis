import test from 'node:test';
import assert from 'node:assert/strict';
import { cargar, guardar, completarTema, responder, pendientes, buscar, faltan, partes, baraja, dondeSale, marcarLectura, lectura, temaInicial, resultado } from '../logica.js';

const almacen = (inicial = {}) => {
  const datos = new Map(Object.entries(inicial));
  return { getItem: k => datos.get(k) ?? null, setItem: (k, v) => void datos.set(k, String(v)) };
};
const bloqueado = {
  getItem() { throw new Error('bloqueado'); },
  setItem() { throw new Error('bloqueado'); },
};
const enDia = (n, hora = 12, minuto = 0) => new Date(2026, 11, 1 + n, hora, minuto);
const tema = { id: 'herejia', preguntas: [{ id: 'herejia-1' }, { id: 'herejia-2' }] };
const vacio = { temas: {}, tarjetas: {} };
const opciones = ['Una', 'Otra', 'Dos'];
const ruta = ['uno', 'dos', 'tres'].map(id => ({
  id, escenas: [{}, { adivina: { opciones } }], preguntas: [1, 2].map(n => ({ id: id + n, opciones })),
}));

test('sin lecturas empezadas se elige el primer tema pendiente, también con datos antiguos', () => {
  const p = cargar(almacen({ umbral: JSON.stringify({ temas: { uno: 1 }, tarjetas: {} }) }));
  assert.equal(temaInicial(p, ruta), 1);
  assert.equal(lectura(p, ruta[0]), undefined);
});

test('recupera la escena y la decisión de cada tema, y vuelve al último pendiente', () => {
  const p = cargar(almacen()), a = almacen();
  marcarLectura(p, ruta[1], 2).intentos[2] = 'Otra';
  marcarLectura(p, ruta[2], 1);
  guardar(a, p);
  const recuperado = cargar(a);
  assert.equal(temaInicial(recuperado, ruta), 2);
  completarTema(recuperado, ruta[2]);
  assert.equal(temaInicial(recuperado, ruta), 1);
  assert.equal(lectura(recuperado, ruta[2]), undefined);
  assert.equal(lectura(recuperado, ruta[1]).paso, 2);
  assert.equal(lectura(recuperado, ruta[1]).intentos[2], 'Otra');
});

test('el cuestionario conserva aciertos y fallos hasta ver el resultado', () => {
  const p = cargar(almacen()), a = almacen();
  const l = marcarLectura(p, ruta[0], 'preguntas');
  l.respuestas.push('Otra', 'Una');
  l.pregunta = 1;
  guardar(a, p);
  assert.deepEqual(lectura(cargar(a), ruta[0]), l);
  assert.deepEqual(p.tarjetas, {});
  completarTema(p, ruta[0]);
  assert.equal(lectura(p, ruta[0]), undefined);
  assert.deepEqual(marcarLectura(p, ruta[0], 'preguntas').respuestas, []);
});

test('al recargar se recupera el resultado del último examen, independiente del calendario', () => {
  const p = cargar(almacen()), a = almacen(), t = ruta[0];
  marcarLectura(p, t, 'preguntas').respuestas.push('Otra', 'Una');
  completarTema(p, t, enDia(0));
  guardar(a, p);
  const leido = cargar(a);
  assert.deepEqual(resultado(leido, t), { aciertos: 1, fallos: [t.preguntas[0]] });
  responder(leido, t.preguntas[0].id, true, enDia(1));
  assert.equal(resultado(leido, t).aciertos, 1);
  const fechas = structuredClone(leido.tarjetas);
  marcarLectura(leido, t, 'preguntas').respuestas.push('Una', 'Una');
  completarTema(leido, t, enDia(2));
  assert.deepEqual(resultado(leido, t), { aciertos: 2, fallos: [] });
  assert.deepEqual(leido.tarjetas, fechas);
});

test('un tema terminado antes de guardar notas o con preguntas distintas no inventa resultados', () => {
  const p = cargar(almacen()), t = ruta[0];
  completarTema(p, t);
  assert.equal(resultado(p, t), undefined);
  p.resultados = { uno: { uno1: true, retirada: false } };
  assert.equal(resultado(p, t), undefined);
});

test('un marcador roto o una respuesta antigua no impiden continuar', () => {
  const p = { temas: {}, tarjetas: {}, lecturas: [null, { id: 'uno', paso: -1 }, { id: 'dos', paso: 24 }] };
  assert.equal(temaInicial(p, ruta), 0);
  const l = marcarLectura(p, ruta[2], 'preguntas');
  l.respuestas.push('Una', 'Opción retirada');
  l.pregunta = 8;
  assert.deepEqual(lectura(p, ruta[2]).respuestas, ['Una']);
  assert.equal(lectura(p, ruta[2]).pregunta, 1);
});

test('se salvan las tarjetas válidas si otra está dañada', () => {
  const crudo = JSON.stringify({ temas: { uno: 10 }, tarjetas: { rota: null, otra: { nivel: -1, toca: 1 }, bien: { nivel: 1, toca: 9 } } });
  const a = almacen({ umbral: crudo }), p = cargar(a);
  assert.equal(a.getItem('umbral-copia'), crudo);
  assert.deepEqual(p.temas, { uno: 10 });
  assert.deepEqual(pendientes(p, enDia(0)), ['bien']);
});

test('sin nada guardado empieza con el progreso vacío', () => {
  assert.deepEqual(cargar(almacen()), vacio);
});

test('lo guardado se recupera igual', () => {
  const a = almacen(), p = cargar(a);
  completarTema(p, tema, enDia(0));
  assert.equal(guardar(a, p), true);
  assert.deepEqual(cargar(a), p);
});

for (const [caso, crudo] of [['JSON roto', '{roto'], ['otra forma', '[1,2]'], ['campos nulos', '{"temas":null,"tarjetas":{}}']]) {
  test(`progreso corrupto (${caso}): guarda una copia y arranca de cero`, () => {
    const a = almacen({ umbral: crudo });
    assert.deepEqual(cargar(a), vacio);
    assert.equal(a.getItem('umbral-copia'), crudo);
  });
}

test('si el navegador bloquea el almacenamiento, arranca igual y avisa al guardar', () => {
  assert.deepEqual(cargar(bloqueado), vacio);
  assert.deepEqual(cargar(null), vacio);
  assert.equal(guardar(bloqueado, vacio), false);
});

test('las preguntas de un tema terminado tocan al día siguiente', () => {
  const p = cargar(almacen());
  completarTema(p, tema, enDia(0));
  assert.deepEqual(pendientes(p, enDia(0)), []);
  assert.deepEqual(pendientes(p, enDia(1)), ['herejia-1', 'herejia-2']);
});

test('el día cambia a medianoche, no a las 24 horas', () => {
  const p = cargar(almacen());
  completarTema(p, tema, enDia(0, 23, 50));
  assert.equal(pendientes(p, enDia(1, 0, 10)).length, 2);
});

test('repetir un tema no reinicia sus tarjetas', () => {
  const p = cargar(almacen());
  completarTema(p, tema, enDia(0));
  responder(p, 'herejia-1', true, enDia(1));
  completarTema(p, tema, enDia(2));
  assert.deepEqual(pendientes(p, enDia(3)), ['herejia-2']);
});

test('cada acierto aleja la tarjeta 3, 7, 16 y 35 días, y ahí se queda', () => {
  const p = cargar(almacen());
  completarTema(p, { id: 'x', preguntas: [{ id: 'x-1' }] }, enDia(0));
  let hoy = 1;
  for (const salto of [3, 7, 16, 35, 35]) {
    responder(p, 'x-1', true, enDia(hoy));
    assert.deepEqual(pendientes(p, enDia(hoy + salto - 1)), [], `aún no toca antes de ${salto} días`);
    hoy += salto;
    assert.deepEqual(pendientes(p, enDia(hoy)), ['x-1'], `toca a los ${salto} días`);
  }
});

test('un fallo devuelve la tarjeta al principio', () => {
  const p = cargar(almacen());
  completarTema(p, { id: 'x', preguntas: [{ id: 'x-1' }] }, enDia(0));
  responder(p, 'x-1', true, enDia(1));
  responder(p, 'x-1', false, enDia(4));
  assert.deepEqual(pendientes(p, enDia(5)), ['x-1']);
  responder(p, 'x-1', true, enDia(5));
  assert.deepEqual(pendientes(p, enDia(7)), []);
  assert.deepEqual(pendientes(p, enDia(8)), ['x-1']);
});

test('las más atrasadas salen primero', () => {
  const p = cargar(almacen());
  completarTema(p, { id: 'b', preguntas: [{ id: 'b-1' }] }, enDia(3));
  completarTema(p, { id: 'a', preguntas: [{ id: 'a-1' }] }, enDia(0));
  assert.deepEqual(pendientes(p, enDia(9)), ['a-1', 'b-1']);
});

const fichas = [
  { nombre: 'Gran Cruzada', en: 'Great Crusade', resumen: 'Campaña del Emperador antes de la Herejía.' },
  { nombre: 'Herejía de Horus', en: 'Horus Heresy', resumen: 'Guerra civil del Imperio.' },
  { nombre: 'Necrones', en: 'Necrons', resumen: 'Raza de metal.' },
];
const nombres = q => buscar(fichas, q).map(f => f.nombre);

test('la búsqueda ignora tildes y mayúsculas, y pone delante lo que empieza igual', () => {
  assert.deepEqual(nombres('HEREJIA'), ['Herejía de Horus', 'Gran Cruzada']);
});

test('la búsqueda encuentra por el nombre en inglés', () => {
  assert.deepEqual(nombres('necrons'), ['Necrones']);
});

test('se puede escribir tau o c\'tan sin buscar el apóstrofo tipográfico', () => {
  for (const [nombre, q] of [['T’au', 'tau'], ['C’tan', "c'tan"]]) {
    assert.equal(buscar([{ nombre, en: nombre, resumen: '' }], q).length, 1);
  }
});

test('la búsqueda pide todas las palabras escritas', () => {
  assert.deepEqual(nombres('guerra imperio'), ['Herejía de Horus']);
  assert.deepEqual(nombres('necrones imperio'), []);
});

test('sin nada escrito salen todas', () => {
  assert.equal(buscar(fichas, '  ').length, 3);
});

test('dice cuántos días faltan para la próxima tarjeta, y nada si no hay tarjetas', () => {
  const p = cargar(almacen());
  assert.equal(faltan(p, enDia(0)), null);
  completarTema(p, tema, enDia(0));
  assert.equal(faltan(p, enDia(0)), 1);
  responder(p, 'herejia-1', true, enDia(1));
  responder(p, 'herejia-2', true, enDia(1));
  assert.equal(faltan(p, enDia(2)), 2);
  assert.equal(faltan(p, enDia(9)), 0);
});

test('separa los enlaces a fichas del resto del texto', () => {
  assert.deepEqual(partes('El [[emperador|Emperador]] vive en [[terra|Terra]].'), [
    { texto: 'El ' }, { texto: 'Emperador', id: 'emperador' }, { texto: ' vive en ' }, { texto: 'Terra', id: 'terra' }, { texto: '.' },
  ]);
  assert.deepEqual(partes('Sin enlaces'), [{ texto: 'Sin enlaces' }]);
});

test('barajar conserva todas las opciones y no toca la lista original', () => {
  const lista = ['a', 'b', 'c', 'd'], azar = [0.1, 0.9, 0.4];
  const otra = baraja(lista, () => azar.pop());
  assert.deepEqual([...otra].sort(), lista);
  assert.notDeepEqual(otra, lista);
  assert.deepEqual(lista, ['a', 'b', 'c', 'd']);
});

test('encuentra la primera escena donde sale una ficha, también en lo que se cuenta tras adivinar', () => {
  const temas = [
    { id: 'vacio' },
    { id: 'uno', escenas: [{ texto: 'Nada' }, { texto: 'Algo', adivina: { cuenta: 'El [[horus|Horus]]' } }] },
    { id: 'dos', escenas: [{ texto: '[[horus|Horus]] otra vez' }] },
  ];
  assert.deepEqual(dondeSale(temas, 'horus'), { tema: 1, escena: 1 });
  assert.equal(dondeSale(temas, 'nadie'), undefined);
});

test('de una ficha se da la escena que más se centra en ella; si empatan, la primera', () => {
  const temas = [
    { id: 'uno', escenas: [{ texto: '[[horus|Horus]], [[orkos|orkos]] y [[tau|T’au]]' }, { texto: '[[tau|T’au]] y [[orkos|orkos]]' }] },
    { id: 'dos', escenas: [{ texto: '[[horus|Horus]] y otra vez [[horus|él]]' }, { texto: '[[horus|Horus]]' }] },
  ];
  assert.deepEqual(dondeSale(temas, 'horus'), { tema: 1, escena: 0 });
  assert.deepEqual(dondeSale(temas, 'orkos'), { tema: 0, escena: 1 });
});
