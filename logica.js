// Progreso, repaso y búsqueda. No toca la pantalla: se prueba con `node --test`.
const CLAVE = 'umbral';
// Los rangos son parte de la experiencia de lectura. El historial previo
// sigue contando aunque se abra por primera vez el expediente.
export const rangos = [
  [0, 'Copista'], [1, 'Escriba'], [4, 'Archivero'], [9, 'Historitor'], [18, 'Maestro del archivo'],
];

export function expediente(progreso, temas, encargos, breves) {
  const volumenes = temas.filter(t => Object.hasOwn(progreso.temas, t.id)).length;
  const abiertos = encargos.filter(c => progreso.dictamenes?.[c.id] !== true);
  const cerrados = encargos.length - abiertos.length;
  const sellos = volumenes + cerrados + Math.floor(breves / 5);
  const i = rangos.filter(([meta]) => sellos >= meta).length - 1;
  return { volumenes, cerrados, sellos, breves, pendiente: abiertos[0], rango: rangos[i][1], siguiente: rangos[i + 1] };
}

export function sellar(progreso, encargo, opcion) {
  if (opcion !== encargo.opciones[0] || progreso.dictamenes?.[encargo.id] === true) return false;
  progreso.dictamenes = { ...progreso.dictamenes, [encargo.id]: true };
  return true;
}
const SALTOS = [1, 3, 7, 16, 35]; // días hasta el siguiente repaso, según los aciertos seguidos

const esObjeto = x => x !== null && typeof x === 'object' && !Array.isArray(x);
// Día de calendario local: "mañana" empieza a medianoche, no 24 horas después.
const dia = fecha => Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) / 864e5;

export function cargar(almacen) {
  const vacio = { temas: {}, tarjetas: {} };
  let crudo;
  try { crudo = almacen.getItem(CLAVE); } catch { return vacio; }
  if (crudo === null) return vacio;
  try {
    const p = JSON.parse(crudo);
    if (esObjeto(p.temas) && esObjeto(p.tarjetas)) {
      const rotas = Object.keys(p.tarjetas).filter(id => {
        const t = p.tarjetas[id];
        return !esObjeto(t) || !Number.isSafeInteger(t.toca) || !Number.isInteger(t.nivel) || !SALTOS[t.nivel];
      });
      if (rotas.length) {
        try { almacen.setItem(`${CLAVE}-copia`, crudo); } catch { /* conservar las tarjetas válidas */ }
        for (const id of rotas) delete p.tarjetas[id];
      }
      if (!Array.isArray(p.lecturas)) delete p.lecturas;
      if (!esObjeto(p.resultados)) delete p.resultados;
      if (!esObjeto(p.dictamenes)) delete p.dictamenes;
      if (typeof p.firma !== 'string' || p.firma.length > 32) delete p.firma;
      return p;
    }
  } catch { /* corrupto: se trata igual que una forma desconocida */ }
  try { almacen.setItem(`${CLAVE}-copia`, crudo); } catch { /* sin espacio para la copia */ }
  return vacio;
}

export function guardar(almacen, progreso) {
  try {
    almacen.setItem(CLAVE, JSON.stringify(progreso));
    return true;
  } catch {
    return false;
  }
}

// Un marcador por tema, del más reciente al más antiguo. Se guarda la respuesta,
// nunca su posición en pantalla, porque las opciones se barajan en cada visita.
export function lectura(progreso, tema) {
  const l = progreso.lecturas?.find(m => m?.id === tema.id);
  if (!l || !(l.paso === 'preguntas' || (Number.isInteger(l.paso) && tema.escenas[l.paso - 1]))) return;
  const intentos = {}, respuestas = [];
  tema.escenas.forEach((e, i) => {
    const opcion = l.intentos?.[i + 1];
    if (e.adivina?.opciones.includes(opcion)) intentos[i + 1] = opcion;
  });
  for (const p of tema.preguntas) {
    const opcion = l.respuestas?.[respuestas.length];
    if (!p.opciones.includes(opcion)) break;
    respuestas.push(opcion);
  }
  const n = respuestas.length;
  const pregunta = Math.min(tema.preguntas.length - 1, n && l.pregunta === n - 1 ? n - 1 : n);
  return { id: tema.id, paso: l.paso, intentos, respuestas, pregunta };
}

export function marcarLectura(progreso, tema, paso) {
  const l = lectura(progreso, tema) ?? { id: tema.id, intentos: {}, respuestas: [], pregunta: 0 };
  l.paso = paso;
  progreso.lecturas = [l, ...(progreso.lecturas ?? []).filter(m => m && m.id !== tema.id)];
  return l;
}

export function temaInicial(progreso, temas) {
  for (const m of progreso.lecturas ?? []) {
    const i = temas.findIndex(t => t.id === m?.id && !(t.id in progreso.temas));
    if (i >= 0 && lectura(progreso, temas[i])) return i;
  }
  return Math.max(0, temas.findIndex(t => t.escenas && !(t.id in progreso.temas)));
}

export function completarTema(progreso, tema, hoy = new Date()) {
  const l = lectura(progreso, tema);
  if (l?.respuestas.length === tema.preguntas.length) {
    progreso.resultados ??= {};
    progreso.resultados[tema.id] = Object.fromEntries(tema.preguntas.map((p, i) => [p.id, l.respuestas[i] === p.opciones[0]]));
  }
  if (progreso.lecturas) progreso.lecturas = progreso.lecturas.filter(m => m && m.id !== tema.id);
  progreso.temas[tema.id] = dia(hoy);
  for (const { id } of tema.preguntas) progreso.tarjetas[id] ??= { nivel: 0, toca: dia(hoy) + SALTOS[0] };
}

/** La última ronda completa es independiente de los aciertos del repaso diario. */
export function resultado(progreso, tema) {
  const notas = progreso.resultados?.[tema.id];
  if (!(tema.id in progreso.temas) || !tema.preguntas.every(p => typeof notas?.[p.id] === 'boolean')) return;
  const fallos = tema.preguntas.filter(p => !notas[p.id]);
  return { aciertos: tema.preguntas.length - fallos.length, fallos };
}

export function responder(progreso, id, acierto, hoy = new Date()) {
  const nivel = acierto ? Math.min(progreso.tarjetas[id].nivel + 1, SALTOS.length - 1) : 0;
  progreso.tarjetas[id] = { nivel, toca: dia(hoy) + SALTOS[nivel] };
}

export function pendientes(progreso, hoy = new Date()) {
  return Object.entries(progreso.tarjetas)
    .filter(([, t]) => t.toca <= dia(hoy))
    .sort(([, a], [, b]) => a.toca - b.toca)
    .map(([id]) => id);
}

const llano = texto => texto.normalize('NFD').replace(/[\p{M}’']/gu, '').toLowerCase().replaceAll('-', ' ');

export function buscar(fichas, consulta) {
  const q = llano(consulta).trim();
  const afinidad = f => Math.max(...[f.nombre, f.en, f.legion?.nombre, f.legion?.legion, f.legion?.en, f.legion?.mundo]
    .filter(Boolean).map(s => {
      const nombre = llano(s);
      return nombre === q ? 3 : nombre.startsWith(q) ? 2 : nombre.includes(q) ? 1 : 0;
    }));
  const palabras = q.split(/\s+/);
  return fichas
    .filter(f => {
      const l = f.legion;
      const contenido = [f.nombre, f.en, f.resumen, f.texto, f.fecha, l?.en, l?.nombre, l?.mundo, ...(f.mas ?? []).flat()].join(' ');
      const texto = llano(partes(contenido).map(p => p.texto).join(''));
      return palabras.every(p => texto.includes(p));
    })
    .sort((a, b) => afinidad(b) - afinidad(a));
}

/** Días que faltan para la próxima tarjeta: 0 si ya toca alguna, null si no hay ninguna. */
export function faltan(progreso, hoy = new Date()) {
  const tocan = Object.values(progreso.tarjetas).map(t => t.toca);
  return tocan.length ? Math.max(0, Math.min(...tocan) - dia(hoy)) : null;
}

/** Parte un texto por sus enlaces `[[ficha|lo que se lee]]`. */
export function partes(texto) {
  return texto.split(/(\[\[[^|\]]+\|[^\]]+\]\])/).filter(Boolean).map(trozo => {
    const enlace = trozo.match(/^\[\[([^|]+)\|(.+)\]\]$/);
    return enlace ? { texto: enlace[2], id: enlace[1] } : { texto: trozo };
  });
}

export function baraja(lista, azar = Math.random) {
  const otra = [...lista];
  for (let i = otra.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [otra[i], otra[j]] = [otra[j], otra[i]];
  }
  return otra;
}

/** Tema y escena que más se centran en una ficha: la escena que la enlaza junto a menos fichas distintas. */
export function dondeSale(temas, id) {
  let mejor, menos = Infinity;
  temas.forEach(({ escenas = [] }, tema) => escenas.forEach((e, escena) => {
    const ids = new Set(partes(`${e.texto}${e.adivina?.cuenta ?? ''}`).map(p => p.id).filter(Boolean));
    if (ids.has(id) && ids.size < menos) { menos = ids.size; mejor = { tema, escena }; }
  }));
  return mejor;
}
