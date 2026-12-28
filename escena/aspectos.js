// Cómo se ve la galaxia en cada época. Lo lee el sombreador de galaxia.js. Es un esquema, no un mapa a escala.
//   tenue       luz general                      bandos      dos bandos, uno en cada brazo (bandoA y bandoB)
//   luzTerra    luz dorada que sale de Terra     radioTerra  hasta dónde llega
//   colonias    mundos que se encienden          tumbas      mundos necrópolis que laten despacio
//   tormenta    nubes que aíslan zonas enteras   ojo         la herida del Ojo del Terror
//   choque      onda que nace del Ojo            grieta      la Gran Fisura
export const SIEMPRE = { tenue: 1, bandos: 0, bandoA: '#f0d9a0', bandoB: '#6fb08c', luzTerra: 0, radioTerra: 2, colonias: 0, tumbas: 0, tormenta: 0, ojo: 0, choque: 0, grieta: 0, rotulos: [] };

export const ASPECTOS = {
  guerra: { tenue: 0.95, bandos: 1, rotulos: ['Necrontyr y C’tan', 'Ancestrales'] },
  sueno: { tenue: 0.32, tumbas: 1 },
  colonias: { tenue: 0.8, colonias: 1, luzTerra: 0.45, radioTerra: 12, rotulos: ['Terra'] },
  tormentas: { tenue: 0.55, tormenta: 1, colonias: 0.15, rotulos: ['Terra'] },
  unificacion: { tenue: 0.42, tormenta: 0.8, luzTerra: 2.4, radioTerra: 1.5, rotulos: ['Terra'] },
  caida: { tenue: 0.6, tormenta: 0.3, ojo: 1, choque: 1, luzTerra: 1, radioTerra: 1.1, rotulos: ['Terra', 'Ojo del Terror'] },
  cruzada: { tenue: 0.7, ojo: 0.7, luzTerra: 0.9, radioTerra: 8.5, rotulos: ['Terra', 'Ojo del Terror'] },
  triunfo: { tenue: 0.95, ojo: 0.6, colonias: 0.6, luzTerra: 1.3, radioTerra: 13, rotulos: ['Terra'] },
  herejia: { tenue: 1, bandos: 1, bandoA: '#ffcf7d', bandoB: '#e0432c', ojo: 0.9, luzTerra: 1.4, radioTerra: 1.8, rotulos: ['Terra', 'Ojo del Terror'] },
  palacio: { tenue: 0.48, luzTerra: 2.5, radioTerra: 1.1, tormenta: 0.65, ojo: 0.65, rotulos: ['Terra'] },
  purga: { tenue: 0.82, ojo: 1, luzTerra: 1.1, radioTerra: 5.5, bandos: 0.5, bandoB: '#b04436', rotulos: ['Terra', 'Ojo del Terror'] },
  capitulos: { tenue: 0.86, ojo: 0.75, colonias: 0.75, luzTerra: 1.25, radioTerra: 10, rotulos: ['Terra', 'Ojo del Terror'] },
  apostasia: { tenue: 0.58, luzTerra: 2, radioTerra: 2.6, ojo: 0.55, colonias: 0.3, rotulos: ['Terra'] },
  cadia: { tenue: 0.75, ojo: 1, choque: 1, luzTerra: 0.85, radioTerra: 6, rotulos: ['Terra', 'Ojo del Terror'] },
  fisura: { tenue: 0.8, ojo: 1, grieta: 1, luzTerra: 0.9, radioTerra: 5.5, rotulos: ['Terra', 'Ojo del Terror', 'Imperium Nihilus'] },
  asedio: { tenue: 0.72, grieta: 1, ojo: 0.7, bandos: 0.8, bandoA: '#ffcb77', bandoB: '#88cd4d', luzTerra: 1.1, radioTerra: 4, rotulos: ['Terra', 'Imperium Nihilus'] },
};
