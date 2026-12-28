import { destinos } from './atlas.js';
import { cronologia } from './sucesos.js';

// Los cortes son hitos de lectura, no intervalos de tiempo uniformes. Las campañas
// intercaladas enlazan fichas sin cambiar los índices de las 16 épocas del curso.
const hitos = {
  'guerra-en-el-cielo': ['Frente ancestral', -4,-2],
  'gran-sueno': 'mundos-necropolis',
  'era-oscura': 'votann',
  'era-conflictos': 'terra',
  'unificacion': 'terra',
  'caida-aeldari': 'ojo-del-terror',
  'gran-cruzada': ['Ultramar', 5,5.3],
  'ullanor': ['Ullanor', -.8,-4.6],
  'herejia': 'isstvan',
  'asedio-terra': 'terra',
  'purga': 'ojo-del-terror',
  'segunda-fundacion': ['Ultramar',5,5.3],
  'guerra-bestia': ['Ullanor',-.8,-4.6],
  'apostasia': 'terra',
  'damocles': ['Dal’yth',6.35,3.75],
  'macragge': ['Macragge',5,5.3],
  'kraken': ['Iyanden',7.45,-3.2],
  'leviatan': 'octarius',
  'cadia': 'cadia',
  'gran-fisura': ['Nachmund',-2.75,-3.04],
  'asedio-cienaga-mortal': 'armageddon',
};
function era(id, fecha, nombre, cambio, extra = [], ficha) {
  const epoca = cronologia.find(s => s.id === id);
  const hito = hitos[id];
  const punto = Array.isArray(hito) ? { nombre: hito[0], punto: hito.slice(1) } : destinos.find(d => d.id === hito);
  return { id, fecha, nombre, cambio, epoca, ficha, punto, fuentes: [...new Set([...extra, ...(epoca?.fuentes ?? [])])] };
}

export const eras = [
  era('guerra-en-el-cielo', 'Pasado remoto', 'Guerra en el Cielo',
    'Los Ancestrales pueden trasladar ejércitos por la Telaraña. Las dinastías necronas, aliadas con los C’tan, llevan la guerra hasta sus dominios. Los enclaves del mapa representan a los rivales de aquella guerra. La situación de sus capitales se ha perdido.'),
  era('gran-sueno', 'Hace unos 60 millones de años', 'El Gran Sueño',
    'Los Ancestrales desaparecen. Tras quebrar a los C’tan, las dinastías necronas se entierran con sus ejércitos. Sobre las criptas, los Aeldari tienen millones de años para extenderse. El mismo mundo puede pertenecer a dos civilizaciones separadas por una capa de roca.'),
  era('era-oscura', 'M15 – M25', 'Era de la Tecnología',
    'La navegación por la disformidad conecta las colonias humanas. Lejos de Terra nacen sociedades con sus propias leyes. En el núcleo, los antepasados de la Familia se adaptan a las condiciones extremas. El dominio aeldari todavía ocupa sus mundos de origen.', ['wc-kin']),
  era('era-conflictos', 'M25 – M30', 'Era de los Conflictos',
    'Las tormentas cortan las rutas entre colonias. Los planetas que dependían del comercio se hunden o sobreviven por su cuenta. Compara los focos humanos con la época anterior. Lo que se pierde primero es la capacidad de viajar entre ellos.'),
  era('unificacion', 'Finales de la Vieja Noche', 'Unificación de Terra',
    'Mientras las colonias siguen aisladas, el Emperador derrota a los señores de la guerra de Terra. El primer territorio del futuro Imperium apenas ocupa un punto en la carta. Alrededor de Marte sigue existiendo otra potencia humana, el Mechanicum.'),
  era('caida-aeldari', 'M30', 'La Caída aeldari',
    'El nacimiento de Slaanesh transforma el corazón del antiguo dominio aeldari en el Ojo del Terror. Sobreviven mundos astronave, comunidades exoditas y enclaves en la Telaraña. Al disiparse muchas de las antiguas tormentas, las flotas de Terra encuentran paso hacia las estrellas.'),
  era('gran-cruzada', 'M30 – M31', 'Gran Cruzada',
    'Las flotas expedicionarias parten del sistema Solar y someten o incorporan miles de mundos humanos. Algunas se encuentran con reinos organizados, como Ultramar. Otras chocan con potencias orkas que controlan rutas enteras. Las flechas resumen varios siglos de campañas.', ['at-ultramar']),
  era('ullanor', 'Final de la Gran Cruzada', 'Triunfo de Ullanor',
    'Al caer la capital del imperio orko de Ullanor, los ejércitos imperiales pueden desplegarse en otros frentes. El Emperador regresa a Terra y deja el mando a Horus. Los clanes supervivientes conservan muchos otros bastiones.'),
  era('herejia', 'M31', 'Herejía de Horus',
    'La rebelión parte la red de suministros imperial desde dentro. Tras Isstvan, Horus avanza hacia el sistema Solar. La Tormenta de la Ruina aísla Ultramar, donde los leales llegan a temer que Terra haya caído. La franja roja señala el avance rebelde.', ['at-ruina']),
  era('asedio-terra', 'Final de la Herejía', 'Asedio de Terra',
    'La guerra se concentra en el Palacio Imperial. Mientras Horus estrecha el cerco, el tiempo que tardarán las fuerzas de Guilliman en llegar se convierte en una cuestión de supervivencia. Sostener Terra puede decidir el resultado de la guerra en toda la galaxia.'),
  era('purga', 'M31', 'Gran Purga',
    'Tras la muerte de Horus se invierte el sentido de la ofensiva. Los leales persiguen a las Legiones rebeldes y recuperan sistemas. Para muchos de los fugitivos, el Ojo del Terror se convierte en un santuario desde el que podrán regresar.'),
  era('segunda-fundacion', 'M31', 'Segunda Fundación',
    'Las Legiones leales se dividen en Capítulos. Los nuevos mandos protegen mundos y rutas dispersos por el Imperium. Ultramar entrega gran parte de sus antiguos dominios a administraciones independientes del mando de los Ultramarines.', ['at-ultramar']),
  era('guerra-bestia', 'M32', 'Guerra de la Bestia',
    'Ullanor vuelve a ser el centro de un gran poder orko. Las lunas de ataque llevan la guerra hasta la órbita de Terra. Una flota puede amenazar la capital saltándose los sistemas intermedios, de ahí el largo alcance de las flechas verdes.', ['at-bestia', 'wc-ull'], 'orkos'),
  era('apostasia', 'M36', 'Era de la Apostasía',
    'La disputa por el poder en Terra rompe la obediencia de sectores enteros. La flota enviada contra la rebelión de Sebastian Thor se pierde en una tormenta. Una frontera exterior estable puede ocultar una guerra civil entre los mundos del interior.', ['at-tormenta']),
  era('damocles', '742 – 745.M41', 'Golfo de Damocles',
    'En el este, la segunda expansión T’au atrae a colonias humanas mediante comercio y diplomacia. La respuesta imperial cruza el Golfo de Damocles y se atasca en Dal’yth. El choque revela a ambos bandos que al otro lado de la frontera hay un rival organizado.', ['at-damocles', 'es-tau', 'at-pech'], 'tau'),
  era('macragge', 'Hacia 745.M41', 'Llegada de Behemoth',
    'Los invasores consumen Tyran y penetran en el territorio de Ultramar. En Macragge, la flota y las fortalezas polares de los Ultramarines pagan un precio terrible por detener a Behemoth. La trayectoria violeta señala mundos atacados o consumidos.', ['fr-guerras', 'es-tir', 'at-ultramar', 'at-macragge'], 'behemoth'),
  era('kraken', '992.M41', 'Los frentes de Kraken',
    'Kraken se divide antes del choque. Una ofensiva pone en peligro el mundo industrial de Ichar IV. Otra alcanza el mundo astronave Iyanden y acaba con buena parte de su población. Incluso después de las grandes batallas quedan flotas esquirla que buscan nuevas presas.', ['fr-guerras', 'am-iyanden', 'at-m41'], 'tiranidos'),
  era('leviatan', 'Finales de M41', 'Leviathan y Octarius',
    'Leviathan ataca desde debajo del plano galáctico. Para ganar tiempo, el inquisidor Kryptman desvía un tentáculo hacia el imperio orko de Octarius. Los dos enemigos disponen ahora de una guerra inmensa en la que alimentarse y hacerse más fuertes.', ['fr-guerras', 'fr-kryptman', 'fr-cordon'], 'octarius'),
  era('cadia', 'Finales de M41', 'Caída de Cadia',
    'La Decimotercera Cruzada Negra golpea la puerta que vigilaba la salida del Ojo. Los pilones de Cadia fallan al quebrarse el planeta. Esta carta recoge el instante de la ruptura. Avanza una época para ver hasta dónde llega la catástrofe.'),
  era('gran-fisura', 'Era Indomitus', 'Gran Fisura',
    'La Cicatrix Maledictum corta las rutas entre ambos lados del Imperium. Al norte, los mundos de Nihilus siguen luchando por Terra sin ver con claridad su faro. Los pocos pasos estables, como el de Nachmund, valen ahora más que sectores enteros.', ['at-vigilus', 'fr-indomitus']),
  era('asedio-cienaga-mortal', 'Tras la Gran Fisura', 'Ciénaga Mortal',
    'En Armageddon, una ciudad industrial y sus accesos concentran fuerzas que harían falta en muchos otros sistemas. Al oeste se abre otro frente tiránido. Este corte reúne campañas de la era posterior a la Fisura cuya simultaneidad exacta es incierta.', ['fr-guerras', 'fr-armageddon']),
];

export const indiceEra = id => eras.findIndex(e => e.id === id);
