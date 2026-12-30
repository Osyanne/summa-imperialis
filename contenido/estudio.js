import { archivosDeLectura } from './itinerarios.js';
import { idEscena, porId, registros, vecinos, limpio } from './biblioteca.js';
import { minutos } from './minutos.js';
import { pendientes } from '../logica.js';

export function cambiaMarca(p, id, valor) {
  if (!registros.has(id) || !['conozco','repasar'].includes(valor)) return;
  p.marcas ??= {};
  if (p.marcas[id] === valor) delete p.marcas[id];
  else p.marcas[id] = valor;
}
export const guardados = (p, valor = 'repasar') => Object.keys(p.marcas ?? {}).filter(id => p.marcas[id] === valor && registros.has(id)).reverse();

export function interes(p, id, segundos, visita = false, ahora = Date.now()) {
  if (!registros.has(id)) return;
  p.consultas ??= {};
  const dato = p.consultas[id] ??= { visitas:0, tiempo:0 };
  if (visita) dato.visitas++;
  dato.tiempo += Math.max(0, Math.round(segundos));
  dato.fecha = ahora;
}

export function recomendaciones(p, turno = 0, ahora = Date.now()) {
  const puntos = ([,d]) => (Math.min(12,d.visitas) + Math.min(30,d.tiempo/25)) / (1 + Math.max(0, ahora - d.fecha)/604800000);
  const historial = Object.entries(p.consultas ?? {}).filter(([id]) => registros.has(id)).sort((a,b) => puntos(b) - puntos(a));
  const origen = historial[turno % Math.min(3, historial.length)]?.[0];
  const ruta = archivosDeLectura(origen);
  const propios = (registros.get(origen)?.ver ?? []).filter(id => porId.has(id));
  const conectados = [...new Set([...(ruta?.ids ?? []),...propios,...(origen ? vecinos(registros.get(origen)) : [])])];
  const otras = ['trazyn','calth','caida-aeldari','ghazghkull','codex-astartes','nihilus','yarrick','farsight','ahriman','guerra-en-el-cielo'];
  const propuestas = origen ? conectados : otras;
  const opciones = propuestas.filter(id => id !== origen && porId.has(id));
  const nuevas = opciones.filter(id => p.marcas?.[id] !== 'conozco' && !p.consultas?.[id]);
  const lista = nuevas.length ? nuevas : opciones;
  const principal = lista[turno % lista.length] ?? otras[turno % otras.length];
  const resto = [...new Set([...vecinos(porId.get(principal)), ...archivosDeLectura(principal)?.ids ?? [], ...(origen ? opciones : [])])].filter(id => id !== principal && id !== origen);
  const relacionadas = ['personaje','concepto','suceso','faccion'].map(tipo => resto.find(id => porId.get(id).tipo === tipo)).filter(Boolean).slice(0,3);
  const diferentes = otras.filter(id => id !== principal && !conectados.includes(id) && !relacionadas.includes(id));
  return { origen, principal, relacionadas, descubrir:diferentes[(turno+1) % diferentes.length] ?? 'slaanesh' };
}

export const duraciones = [1,3,5,10,15];
export const minutoDe = id => minutos.find(m => idEscena(m.i,m.n) === id);
export function preparaSesion(p, duracion, elegido, velocidad = 1) {
  const tiempo = duraciones.includes(+duracion) ? +duracion : 3;
  const pendientesHoy = pendientes(p);
  const seleccion = registros.has(elegido) ? elegido : guardados(p)[0] ?? (pendientesHoy.length ? 'pregunta-'+pendientesHoy[0] : recomendaciones(p).principal);
  const ruta = archivosDeLectura(seleccion);
  const tema = registros.get(seleccion);
  const vecinosRuta = [...tema.ver ?? [], ...vecinos(tema)];
  const relacionados = minutos.filter(m => vecinosRuta.includes(idEscena(m.i,m.n)) || vecinos(porId.get(idEscena(m.i,m.n))).includes(seleccion)).map(m => idEscena(m.i,m.n));
  const base = [seleccion,...relacionados,...vecinosRuta];
  const ids = [...new Set([
    ...(!elegido && ruta && tiempo >= 3 ? ruta.inicio : []), seleccion,
    ...(ruta?.ids ?? []), ...base, ...pendientesHoy.map(id => 'pregunta-'+id), ...guardados(p),
    ...base.flatMap(id => porId.has(id) ? vecinos(porId.get(id)) : []),
    ...minutos.map(m => idEscena(m.i,m.n)),
  ])];
  const pasos = [];
  let segundos = 0;
  for (const id of ids) {
    if (!registros.has(id) || (id !== seleccion && p.marcas?.[id] === 'conozco')) continue;
    const f = registros.get(id), m = minutoDe(id);
    const texto = f.tipo === 'pregunta' ? f.nombre : f.texto;
    const palabras = limpio(texto).split(/\s+/).length;
    const lectura = 9 + Math.ceil(palabras / 2.65);
    const voz = m?.id === 'antes-2' ? 38 : m ? palabras/2.25 : 0;
    const coste = Math.max(lectura, Math.ceil(voz/velocidad)) + (m || f.tipo === 'pregunta' ? 17 : 0);
    if (segundos && segundos + coste > tiempo * 60 + 8 && pasos.some(s => s.id === seleccion)) continue;
    pasos.push({id, segundos:coste});
    segundos += coste;
    if (segundos >= tiempo*60 - 12 && pasos.some(s => s.id === seleccion)) break;
  }
  return { tiempo, pasos, segundos };
}
