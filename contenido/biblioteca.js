import { temas, NUMEROS } from './temas.js';
import { lecturas } from './lecturas.js';
import { fichas } from './fichas.js';
import { cronologia, sucesos } from './sucesos.js';
import { ilustracionDe } from './portadas.js';
import { legiones } from './legiones.js';
import { doctrinas } from './doctrinas.js';
import { contexto } from './guias.js';
import { batallas } from './campana.js';
import { fases } from './isstvan.js';
import { eras } from './eras.js';
import { destinos } from './atlas.js';
import { reliquias } from './reliquias.js';
import { encargos } from './encargos.js';
import { frentes, frenteEn } from './frentes.js';
import { partes } from '../logica.js';

export const normaliza = t => t.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const titulos = new Map(legiones.flatMap(l => [l.legion, l.en].map(n => [normaliza(n), 'legion-' + l.id])));
export function referencia(id, titulo) {
  const s = normaliza(titulo).replace(/^(los |las |la |el )/, '');
  return titulos.get(s) ?? (s === 'necrontyr' ? 'necrontyr' : id);
}
export const archivo = [...fichas, ...sucesos];
export const idEscena = (i, n) => 'escena-' + temas[i].id + '-' + n;
const presentacion = {
  'antes-del-imperio': ['guerra-en-el-cielo', 'gran-sueno'],
  'emperador-gran-cruzada': ['', 'unificacion', '', 'gran-cruzada'],
  'herejia-de-horus': ['herejia'],
  necrones: ['gran-sueno'],
  'gran-fisura-armageddon': ['cadia', 'gran-fisura'],
};
export const escenasArchivo = temas.flatMap((t, i) => t.escenas.map((e, n) => ({
  id: idEscena(i, n + 1), tipo: 'escena', nombre: e.titulo, en: e.titulo,
  resumen: 'Volumen ' + NUMEROS[i] + ' · ' + t.titulo, fecha: 'Volumen ' + NUMEROS[i] + ' · ' + (n + 1) + ' de ' + t.escenas.length,
  ilustracion: e.ilustracion, texto: e.texto, mas: e.mas, fuentes: e.fuentes, canon: e.canon,
  ver: [lecturas[t.id][n]], origen: { tema: i, escena: n }, entrada: contexto[presentacion[t.id]?.[n]],
})));
export const cuerpos = legiones.map(l => {
  const base = fichas.find(f => f.id === l.id);
  return {
    id: 'legion-' + l.id, tipo: 'faccion', nombre: l.legion, en: l.en, legion: l, cuerpo: true,
    ilustracion: ilustracionDe(l.id), resumen: 'Legión ' + l.numero + ' · ' + l.mundo + ' · ' + l.nombre,
    texto: doctrinas[l.id][0],
    mas: [['Organización y tradición', ...l.mas[0].slice(1),
      'Consulta la [[legiones-astartes|estructura de una Legión]] para situar a sus compañías y a sus oficiales en la cadena de mando.'],
      ...l.mas.slice(1)],
    fuentes: [...base.fuentes, 'wc-legiones'], canon: l.canon, ver: [l.id, 'legiones-astartes', 'codex-astartes', 'herejia'],
  };
});
export const porId = new Map([...archivo, ...escenasArchivo, ...cuerpos].map(f => [f.id, f]));
export const introduccion = f => f.entrada ?? contexto[f.id];
// Respeta los enlaces del autor. En texto corrido enlaza la primera mención
// del nombre más largo, para distinguir, por ejemplo, Horus de Hijos de Horus.
const nombres = new Map();
for (const f of [...archivo, ...cuerpos]) nombres.set(f.nombre.toLowerCase(),f.id);
for (const l of legiones) nombres.set(l.nombre.toLowerCase(),l.id);
for (const [nombre,id] of Object.entries({
  'kor phaeron':'kor-phaeron', orikan:'orikan', dante:'dante', cawl:'cawl', trazyn:'trazyn', calth:'calth',
  'necrontyr':'necrontyr', "c'tan":'ctan', 'tormenta de la ruina':'ruina', 'ruina':'ruina',
  'legiones astartes':'legiones-astartes', 'legiones de marines':'legiones-astartes',
  'rey silente':'rey-silente', 'gran fisura':'gran-fisura', 'gran cruzada':'gran-cruzada',
  'emperador':'emperador', imperium:'imperium', guilliman:'guilliman', fulgrim:'fulgrim',
  lorgar:'lorgar', magnus:'magnus', 'caos':'caos', 'monarchia':'monarchia', 'imperium nihilus':'nihilus',
  'abaddon':'abaddon', 'aeldari':'aeldari', 'ojo del terror':'ojo-del-terror', 'primarca':'primarcas',
})) nombres.set(nombre,id);
const patron = new RegExp('(?<![\\p{L}\\d])(' + [...nombres.keys()].sort((a,b) => b.length-a.length)
  .map(t => t.replace(/[.*+?^$()|[\]\\]/g,'\\$&')).join('|') + ')(?![\\p{L}\\d])','giu');
export function conReferencias(texto) {
  const vistos = new Set();
  return partes(texto).flatMap(p => {
    if (p.id) {
      const id = referencia(p.id,p.texto);
      vistos.add(id);
      return [{ ...p,id }];
    }
    return p.texto.split(patron).filter(Boolean).map(t => {
      const id = nombres.get(t.toLowerCase());
      if (!id || vistos.has(id)) return {texto:t};
      vistos.add(id);
      return {texto:t,id};
    });
  });
}
const enlaces = texto => conReferencias(texto).filter(p => p.id).map(p => p.id);
export function vecinos(f) {
  const ids = [introduccion(f), f.texto, ...f.mas?.flat() ?? []].filter(Boolean).flatMap(enlaces);
  return [...new Set([...ids, ...f.ver ?? []])].filter(id => id !== f.id && porId.has(id));
}
const epocas = new Set(cronologia.map(s => s.id));
export const tipoDe = f => epocas.has(f.id) ? 'epoca' : f.tipo;
export const tipos = { personaje:'Personajes', faccion:'Facciones', batalla:'Batallas', concepto:'Conceptos', epoca:'Épocas', lugar:'Lugares', escena:'Escenas', suceso:'Sucesos', volumen:'Volúmenes', reliquia:'Reliquias', mapa:'Mapas', pregunta:'Preguntas', escala:'Escalas' };
export const idBatalla = id => id === 'calth' ? id : 'batalla-' + id;
const extra = [
  ...encargos.map(c => ({id:'encargo-'+c.id,tipo:'escena',nombre:c.titulo,texto:c.informe,ruta:'#historiador/'+c.id,ver:[c.id]})),
  ...eras.flatMap((e,n) => Object.keys(frentes).filter(id => frenteEn(id,n)).map(id => ({
    id:'frente-'+e.id+'-'+id,tipo:'mapa',nombre:frentes[id].nombre+' · '+e.nombre,texto:frenteEn(id,n).texto,ruta:'#atlas/'+e.id+'/'+id,ver:[id],
  }))),
  ...temas.flatMap((t, i) => [
    { id: 'volumen-' + t.id, nombre: t.titulo, texto: t.escenas.map(e => e.titulo).join(' · '), tipo: 'volumen', ruta: '#' + t.id, ver: lecturas[t.id] },
    { id: 'reliquia-' + t.id, nombre: reliquias[i].nombre, texto: reliquias[i].dato, tipo: 'reliquia', ruta: '#reliquias/' + t.id, ver: lecturas[t.id] },
    ...t.preguntas.map(p => ({ id:'pregunta-' + p.id, tipo:'pregunta', nombre:p.pregunta, texto:p.porque, ver:[idEscena(i,p.escena)], ruta:'#academia/pregunta/' + p.id })),
  ]),
  { id:'campana-herejia', tipo:'batalla', nombre:'Campañas · Herejía de Horus', ruta:'#campana', texto:'Avance de las 18 Legiones en 35 episodios.', ver:['herejia','primarcas'] },
  ...batallas.flatMap(b => [
    { id: idBatalla(b.id), tipo:'batalla', nombre:b.nombre, en:b.lugar, texto:b.contexto, resumen:b.lugar, ruta:'#campana/todas/' + b.id, ver:b.fuerzas.map(f => f.legion.id) },
    ...b.fuerzas.map(({legion:l,accion,mando}) => ({
      id:'parte-' + b.id + '-' + l.id, tipo:'batalla', nombre:b.nombre + ' · ' + l.legion, resumen:l.nombre,
      texto:accion, mas:[[l.nombre,mando]], ruta:'#campana/' + l.id + '/' + b.id, ver:[l.id,'legion-'+l.id], parte:true,
    })),
  ]),
  ...fases.flatMap(f => [
    { id:'fase-' + f.id, tipo:'batalla', nombre:'Isstvan V · ' + f.titulo, texto:f.resumen, mas:[[f.tiempo,f.detalle]], ruta:'#tactica/isstvan-v/' + f.id, ver:['isstvan'] },
    ...Object.entries(f.partes).map(([id,[,,texto]]) => ({
      id:'fase-' + f.id + '-' + id, tipo:'batalla', nombre:'Isstvan V · ' + f.titulo + ' · ' + porId.get(id).legion.nombre, texto,
      ruta:'#tactica/isstvan-v/' + f.id + '/' + id, ver:['isstvan',id],
    })),
  ]),
  ...eras.map(e => ({ id:'atlas-'+e.id, tipo:'mapa', nombre:'Atlas · ' + e.nombre, texto:e.cambio, ruta:'#atlas/'+e.id, ver:[e.ficha] })),
  ...destinos.map(d => ({ id:'destino-'+d.id, tipo:'mapa', nombre:'Galaxia · ' + d.nombre, texto:d.texto, ruta:'#explorar/'+d.id, ver:[d.ficha] })),
  ...['Seres','Ejércitos','Facciones','Comparador'].map((nombre,i) => ({ id:'escala-'+i, nombre:'Escalas de poder · '+nombre, tipo:'escala', ruta:'#escalas/'+i, texto:'Capacidades, límites y condiciones de combate.' })),
];
export const documentos = [...porId.values(), ...extra];
export const registros = new Map([...extra, ...porId.values()].map(f => [f.id, f]));
export const limpio = t => partes(t).map(p => p.texto).join('');
const filtra = new Set('que quien quienes el la las los lo un una unos unos como a de del contra en es son fue hicieron hizo paso por para y donde se al significa eran era cual con paso durante'.split(' '));
const corrige = { robute:'roboute', itssvan:'isstvan', istvan:'isstvan', isstvanv:'isstvan v', guiliman:'guilliman', roboutte:'roboute', horuz:'horus', ultramarinos:'ultramarines' };
export const palabras = consulta => normaliza(consulta).split(' ').filter(t => t && !filtra.has(t)).map(t => Object.hasOwn(corrige,t) ? corrige[t] : t);
let indice;
function indexa(f) {
  const titulos = [f.nombre, f.en, f.cuerpo ? '' : f.legion?.nombre, f.id === 'batalla-isstvan-v' && 'Isstvan V'].filter(Boolean).map(normaliza);
  const lineas = [introduccion(f), f.texto, ...f.mas?.flat() ?? [], f.resumen].filter(Boolean).map(limpio);
  const frases = lineas.map(normaliza);
  const nombres = titulos.map(t => palabras(t).join(' '));
  return { f, titulos, nombres, lineas, frases, todo:[...titulos,...frases].join(' ') };
}
export function busca(consulta, tipo = '') {
  const claves = [...new Set(palabras(consulta))], clave = claves.join(' ');
  if (!clave) return [];
  indice ??= documentos.map(indexa);
  const resultados = [];
  for (const {f, titulos, nombres, lineas, frases, todo} of indice) {
    if (tipo && tipoDe(f) !== tipo && f.tipo !== tipo) continue;
    const coincide = (s, c) => c.length <= 3 ? (' '+s+' ').includes(' '+c+' ') : s.includes(c);
    const encontrados = claves.filter(c => coincide(todo,c));
    if (!encontrados.length) continue;
    const exacta = titulos.includes(clave) || nombres.includes(clave);
    const completa = encontrados.length === claves.length;
    const juntos = frases.findIndex(s => claves.every(c => coincide(s,c)));
    const k = juntos < 0 ? frases.findIndex(s => encontrados.some(c => coincide(s,c))) : juntos;
    const puntos = (exacta ? 150 : 0) + (completa ? 60 : 0) + (titulos.some(s => s.startsWith(clave)) ? 25 : 0)
      + (juntos >= 0 ? 18 : 0) + (f.parte && juntos >= 0 && claves.length > 1 ? 28 : 0)
      + (f.ruta ? 0 : 6) + encontrados.length * 3 + encontrados.filter(c => titulos.some(s => coincide(s,c))).length * 4;
    resultados.push({f, puntos, completa, extracto:lineas[Math.max(k,0)], juntos:juntos >= 0, claves});
  }
  return resultados.sort((a,b) => b.puntos - a.puntos);
}
