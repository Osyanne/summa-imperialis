import { temas } from './temas.js';

// La pregunta y el audio pertenecen a la misma escena. Si la narración ya
// plantea un acertijo, usamos ese acertijo y reservamos la explicación.
export const minutos = temas.flatMap((tema, i) => tema.preguntas.map(p => {
  const escena = tema.escenas[p.escena - 1];
  return {
    id: p.id, i, n: p.escena, escena,
    pregunta: escena.adivina?.pregunta ?? p.pregunta,
    opciones: escena.adivina?.opciones ?? p.opciones,
    porque: escena.adivina?.cuenta ?? p.porque,
  };
}));

export const elegida = (progreso, m) => {
  const opcion = progreso.minutos?.[m.id];
  return m.opciones.includes(opcion) ? opcion : null;
};

export function sesionBreve(progreso) {
  const faltan = minutos.filter(m => !elegida(progreso, m));
  return { leidas: minutos.length - faltan.length, siguiente: faltan[0] };
}

export function anotaMinuto(progreso, m, opcion) {
  if (!m.opciones.includes(opcion) || elegida(progreso, m)) return;
  progreso.minutos = { ...progreso.minutos, [m.id]: opcion };
}
