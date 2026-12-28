import { indiceEra } from './eras.js';

// Reconstrucción temática en las coordenadas [este, sur] de contenido/atlas.js.
// Los ejes de cada foco indican extensión visual. No equivalen a años luz.
// Las flechas sintetizan una campaña, nunca la posesión del espacio intermedio.
const zona = (x, y, ancho, alto, giro = 0) => ({ x, y, ancho, alto, giro });
const fase = (desde, rotulo, punto, zonas, texto, avances = [], estilo = 'dominio') =>
  ({ desde, rotulo, punto, zonas, texto, avances, estilo });
const fin = desde => ({ desde });
const grupo = (nombre, color, fuentes, fases) => ({ nombre, color, fuentes, fases });
const terra = [-3.3, 1.5], ojo = [-6, -3.4];
const sol = zona(...terra, 1.05, .93);
const colonias = [sol, zona(-6,-.5,1.1,.67), zona(3,-4,1.7,.9), zona(5,5,1,.65), zona(-1,5,.75,.56)];
const ultramar = zona(5,5.3,2.25,1.82,-22);
const pacifico = zona(-6.7,1.9,2.9,3.35,12);
const sur = zona(-1.1,4.4,4.25,3.26,12);
const norte = zona(.3,-4.94,5.5,2.66,-10);
const oriente = zona(5,.4,3.28,3.82,-16);
const solar = zona(-3.5,1,3.65,3,-24);
const imperio = [pacifico, solar, sur, norte, oriente, ultramar];
const sanctus = [pacifico, zona(-3.35,1.1,3.54,2.7,-5), sur, zona(3,2.7,2.5,1.6,11), ultramar];
const criptas = [zona(-5,5.5,1.4,.98), zona(3.15,-5.2,1.48,.98), zona(7.75,1.3,1,.8)];
const clanes = [zona(-7.9,.86,1.42,1), zona(2.7,-6.87,1.5,.77), zona(1.4,6.7,1.59,1.12)];
const ullanor = zona(-.8,-4.6,2.45,1.63,-18);
const vortice = zona(...ojo,1.6,1.23,-18);
const imperioTau = zona(6.35,3.75,1.67,1.28,-15);

export const frentes = {
  ancestrales: grupo('Ancestrales', '#67edf4', ['lex-cielo', 'lex-telar'], [
    fase('guerra-en-el-cielo', 'Ancestrales', [-4,-2], [zona(-3.7,-2.5,5,4.8,-35), zona(1,3.7,4,2.85)],
      'La Telaraña permite intervenir en lugares muy alejados. Las líneas unen ejemplos de esa capacidad. Se desconoce el trazado original de la red.', ['M-6 -3 Q-3 4 3 5','M-4 1 Q0 -5 5 -4']),
    fin('gran-sueno'),
  ]),
  imperium: grupo('Humanidad e Imperium', '#ffc45d', ['at-imperio', 'wc-hh', 'at-ultramar', 'hist-nihil'], [
    fase('era-oscura', 'Humanidad', terra, [solar, pacifico, norte, sur, ultramar],
      'Las sociedades humanas comparten tecnología y rutas. Todavía faltan milenios para que el Imperium reclame estos mundos.', ['M-3.3 1.5 Q-3 -2 3 -5','M-3.3 1.5 Q-1 6 5 5.3'], 'red'),
    fase('era-conflictos', 'Colonias', terra, colonias,
      'Las zonas doradas se fragmentan en colonias aisladas. Algunas seguirán defendiendo su independencia cuando lleguen los ejércitos de la Gran Cruzada.', [], 'red'),
    fase('unificacion', 'Terra', terra, [sol],
      'La carta pasa a seguir la autoridad del Emperador. Las otras civilizaciones humanas continúan existiendo, fuera de su mando.'),
    fase('caida-aeldari', 'Sistema Solar', terra, [zona(...terra,1.49,1.28)],
      'El acuerdo con Marte reúne las forjas del Mechanicum y los ejércitos de Terra. Las dos instituciones conservan su identidad.'),
    fase('gran-cruzada', 'Imperium', terra, [solar, pacifico, sur, zona(.9,-4.5,3.44,1.62,-12), ultramar],
      'Las expediciones avanzan en direcciones distintas. En el este, la incorporación de Ultramar aporta muchos sistemas en una sola alianza.',
      ['M-3.3 1.5 Q-5 -1 -7.8 .9','M-3.3 1.5 Q-2 -3 3 -5.2','M-3.3 1.5 Q0 6 5 5.3']),
    fase('ullanor', 'Imperium', terra, [...imperio, ullanor],
      'La destrucción del centro de poder de Ullanor libera flotas para otras conquistas. Horus recibe el mando de unas fuerzas dispersas por la galaxia.'),
    fase('herejia', 'Leales', terra, [pacifico, solar, zona(-1,5,3.17,2), ultramar],
      'La Tormenta de la Ruina separa el enclave oriental de Ultramar de Terra. Guilliman, Sanguinius y el León organizan el Imperium Secundus.', [], 'red'),
    fase('asedio-terra', 'Leales', terra, [sol, zona(-7,2,2.3,1.82), zona(-1,5.6,2.4,1.42), ultramar],
      'La línea de socorro representa la carrera de los Ultramarines hacia el sistema Solar. La amenaza de su llegada acorta el tiempo que Horus tiene para ganar.', ['M5 5.3 Q.5 6.7 -2.8 2.7']),
    fase('purga', 'Imperium', terra, [solar, pacifico, sur, ultramar, oriente],
      'La ofensiva regresa hacia el Ojo del Terror. Las guarniciones imperiales no pueden impedir que los rebeldes escapen al interior de la tormenta.', ['M-3.3 1.5 Q-3.3 -1 -5.6 -3.2']),
    fase('segunda-fundacion', 'Imperium', terra, imperio,
      'La autoridad se reparte entre Capítulos, gobernadores y mandos militares. El color común indica lealtad a Terra, incluso cuando cambia el mando local.'),
    fase('guerra-bestia', 'Imperium', terra, [solar, pacifico, sur, zona(2,-5,2.8,2), ultramar, oriente],
      'La amenaza orka atraviesa el dispositivo imperial. El sistema Solar llega a estar bajo la sombra de una luna de ataque.'),
    fase('apostasia', 'Imperium', terra, imperio,
      'El Imperium vuelve a extenderse de un extremo al otro de la carta. Entre sus núcleos quedan innumerables sistemas ajenos al control de Terra.'),
    fase('damocles', 'Imperium', terra, [pacifico, solar, norte, sur, zona(4.7,-.8,2.7,3), ultramar],
      'El borde oriental contiene enclaves humanos que negocian con los T’au. La línea de ataque representa la expedición al Golfo de Damocles.', ['M4.1 6 Q4.7 3.5 6.35 3.75']),
    fase('macragge', 'Imperium', terra, [pacifico, solar, norte, sur, zona(4.7,-.8,2.7,3), zona(5,5.3,1.79,1.4)],
      'Ultramar mantiene Macragge. Más allá, el avance tiránido deja sin población ni recursos mundos de los que dependían las defensas.'),
    fase('leviatan', 'Imperium', terra, [pacifico, solar, norte, zona(-1.65,4.7,2.95,2.48), oriente, ultramar],
      'El cordón de Kryptman sacrifica mundos para privar a Leviathan de alimento. Los focos imperiales del sur pierden continuidad.'),
    fase('cadia', 'Imperium', terra, [pacifico, zona(-3.3,1.6,3.47,2.4), norte, sur, oriente, ultramar],
      'Cadia se pierde como bastión. Los supervivientes cadianos llevan su tradición militar a otros frentes.'),
    fase('gran-fisura', 'Imperium', terra, sanctus,
      'Al sur queda el Imperium Sanctus. Los contornos discontinuos del norte señalan dominios aislados de Nihilus. El paso de Nachmund permite enviar refuerzos a través de la Fisura.',
      ['M-3.3 1.5 Q-1.1 -.7 -2.75 -4.9'], 'partido'),
    fase('asedio-cienaga-mortal', 'Imperium', terra, [...sanctus, zona(5.7,5.85,2.28,1.48,-23)],
      'A la vez que intenta reforzar Armageddon, el Imperium emprende campañas para volver a reunir los quinientos mundos de Ultramar. Las flechas indican objetivos militares.', ['M-3.3 1.5 Q-5.4 3 -7.8 .9','M5 5.3 Q6 6 7.7 5.65'], 'partido'),
  ]),
  aeldari: grupo('Aeldari', '#a5adff', ['lex-cielo', 'lex-caida', 'ej-asuryani', 'am-iyanden'], [
    fase('guerra-en-el-cielo', 'Aeldari', [-5,4.5], [zona(-5,4.5,2.15,1.67)], 'Los Aeldari participan en la guerra de los Ancestrales contra los necrones. Aquí aparecen como uno de sus pueblos aliados.', [], 'red'),
    fase('gran-sueno', 'Aeldari', ojo, [zona(-4.5,-2.15,5.24,4.37,28), zona(1,2.1,4.1,3.42), zona(4,-4,3,2)],
      'El declive de sus rivales deja a los Aeldari espacio para prosperar. El centro de su futura civilización se encuentra donde algún día se abrirá el Ojo del Terror.'),
    fase('era-oscura', 'Aeldari', ojo, [zona(-5.3,-3.3,4.74,3.34,-16), zona(-.9,-2.4,2.65,2.3), zona(4,-2,1.23,.85)],
      'La Telaraña comunica mundos distantes. Esta vista destaca los mundos centrales del imperio y algunos enclaves dispersos que conviven con la expansión humana.'),
    fase('caida-aeldari', 'Aeldari', [7.45,-3.2], [zona(7.45,-3.2,.88,.6), zona(-8.05,3.7,.65,.48), zona(1,-6.4,.65,.55)],
      'Los mundos astronave son ciudades móviles. Cada señal representa una comunidad superviviente. Sus posiciones en esta carta son simbólicas.', ['M-6 -3.4 Q-8 -1 -8.05 3.7','M-6 -3.4 Q-2 -7 1 -6.4'], 'red'),
    fase('gran-cruzada', 'Aeldari', [7.45,-3.2], [zona(7.45,-3.2,.88,.6), zona(-8.05,3.7,.65,.48), zona(1,-6.4,.65,.55)],
      'Una comunidad puede abandonar un sistema amenazado llevándose consigo ciudades enteras. Las señales indican presencias móviles y no permiten deducir la ruta exacta de un mundo astronave.', [], 'red'),
    fase('kraken', 'Aeldari', [7.45,-3.2], [zona(7.45,-3.2,.63,.45), zona(-8.05,3.7,.65,.48), zona(1,-6.4,.65,.55)],
      'El ataque de Kraken a Iyanden muestra el peligro de concentrar una civilización en una sola nave. Entre los supervivientes aumenta la necesidad de recurrir a los guerreros espectrales.', [], 'red'),
  ]),
  necrones: grupo('Dinastías necronas', '#50f0b3', ['lex-necrones', 'ej-dinastias', 'ej-nexo'], [
    fase('guerra-en-el-cielo', 'Necrones', [4,-2], [zona(4,-2,4.82,5,-36), zona(-3,5,3.56,2.4,-20)],
      'Los reyes de las distintas dinastías combaten bajo el mando del Rey Silente. Al final de la guerra se volverán contra los dioses que les dieron sus cuerpos de metal.', ['M5 -1 Q0 -6 -4 -2','M-2 5 Q-5 3 -4 0']),
    fase('gran-sueno', 'Criptas', [-5,5.5], criptas,
      'Las dinastías quedan ocultas bajo la superficie de mundos necrópolis. El punteado marca criptas latentes. Durante el largo sueño algunas se pierden para siempre.', [], 'latente'),
    fase('damocles', 'Necrones', [-5,5.5], [...criptas, zona(4.1,-4.9,1.53,1.24)],
      'Los despertares son escalonados. Esta carta reúne ejemplos del milenio 41. El despertar de una tumba puede poner en cuestión la posesión de un planeta colonizado hace siglos.', [], 'red'),
    fase('gran-fisura', 'Necrones', [-5,5.5], [zona(-5,5.5,2.15,1.78,-15), zona(3.6,-5.2,2.4,1.73,14), zona(7.75,1.3,1.59,1.28)],
      'Las dinastías restauran dominios dispersos. En el sector Nephilim, los dispositivos del Nexo Paria amortiguan la conexión con la disformidad. Es un campo de influencia, distinto de una línea de conquista.', [], 'red'),
  ]),
  orkos: grupo('Orkos y sus antepasados', '#b8e865', ['lex-cielo', 'wc-ull', 'at-bestia', 'fr-kryptman', 'fr-armageddon'], [
    fase('guerra-en-el-cielo', 'Krork', [3,4.7], [zona(3,4.7,2,1.26)], 'Los krork son los antiguos antepasados de los orkos. Las crónicas apenas permiten reconstruir su organización territorial.', [], 'red'),
    fase('gran-sueno', 'Orkos', [1.5,6.45], [zona(-7,1,1.21,.98), zona(1.5,6.45,1.53,1.11)],
      'A lo largo de estos millones de años se multiplican los enclaves orkos. Los focos representan la dispersión de su pueblo durante este intervalo inmenso.', [], 'red'),
    fase('era-conflictos', 'Orkos', [-.8,-4.6], [ullanor, zona(2,6,1.68,1.32)],
      'Los imperios orkos aprovechan la debilidad de sus vecinos. Ullanor se convierte en una amenaza para las flotas imperiales que acabarán llegando hasta allí.'),
    fase('ullanor', 'Orkos', [1.4,6.7], [zona(1.4,6.7,1.59,1.12), zona(2.7,-6.87,1.5,.77)],
      'La derrota de Ullanor dispersa a sus ejércitos, aunque los orkos siguen presentes en otras regiones.', [], 'red'),
    fase('guerra-bestia', 'Orkos', [-.8,-4.6], [ullanor, ...clanes],
      'La Bestia concentra fuerzas en Ullanor y despliega sus lunas de ataque. La vieja capital conquistada por el Emperador vuelve a amenazar Terra.', ['M-.8 -4.6 Q-4 -4 -3.3 1.5','M-.8 -4.6 Q3 -2 5 2']),
    fase('apostasia', 'Orkos', [1.4,6.7], [zona(2.7,-6.87,1.5,.77), zona(1.4,6.7,1.59,1.12)],
      'Los caudillos compiten por sistemas y seguidores. Los enclaves verdes representan potencias independientes capaces de reunirse en un Waaagh!', [], 'red'),
    fase('kraken', 'Orkos', [1.4,6.7], clanes,
      'En el sur crece el imperio de Octarius. En otro frente, los supervivientes de la invasión de Armageddon hacen que la guerra continúe incluso después de la retirada de Ghazghkull.'),
    fase('leviatan', 'Orkos', [1.4,6.7], [zona(1.4,6.7,2.43,1.6), ...clanes.slice(0,2)],
      'El imperio de Octarius atrae refuerzos orkos deseosos de combatir a los tiránidos. La zona de guerra se desborda hacia sistemas vecinos.'),
    fase('asedio-cienaga-mortal', 'Orkos', [-7.65,.88], [zona(-7.65,.88,1.98,1.51), zona(2.7,-6.87,1.5,.77), zona(1.4,6.7,.82,.65)],
      'En Armageddon los orkos disputan a los defensores las vías de acceso a las ciudades colmena. El punto occidental corresponde al frente de Ciénaga Mortal.', ['M-9.3 -1.7 Q-8 -1 -7.65 .88']),
  ]),
  votann: grupo('Ligas de los Votann', '#ff965b', ['wc-kin', 'fr-ligas'], [
    fase('era-oscura', 'Kin', [0,0], [zona(0,0,1.78,1.55)],
      'La tradición de la Familia sitúa a sus ancestros entre los primeros prospectores humanos que llegaron al núcleo. Se desconoce la fecha exacta de sus asentamientos.'),
    fase('gran-fisura', 'Kin', [0,0], [zona(-.5,.42,1.57,1.13), zona(1.3,-.38,.86,.67), zona(1.98,2.61,.65,.58)],
      'La Fisura atraviesa regiones del núcleo y obliga a muchas comunidades a buscar recursos y nuevos hogares más allá de sus antiguos territorios.', ['M0 0 Q1.8 1 1.98 2.61','M0 0 Q-1 2 -2.4 3.7']),
  ]),
  caos: grupo('Caos y fuerzas traidoras', '#ff646e', ['lex-caida', 'wc-hh', 'at-ruina', 'hist-cadia', 'lex-cicatrix'], [
    fase('caida-aeldari', 'Ojo', ojo, [vortice],
      'La carta empieza a representar el Caos con la formación del Ojo del Terror. La disformidad y sus peligros son mucho más antiguos que este fenómeno.', [], 'red'),
    fase('herejia', 'Traidores', [-1.3,-6.9], [vortice, zona(-1.3,-5.3,2.7,2.12), zona(.35,-2.5,3.48,1.52,22)],
      'La rebelión comienza en el seno del Imperium. Los ejércitos de Horus convierten mundos industriales y corredores de suministros en bases para su ofensiva.', ['M-1.3 -6.9 Q1 -3 -2 .1','M.2 -3 Q4 -1 5 3.5']),
    fase('asedio-terra', 'Traidores', [-1.4,-3.55], [vortice, zona(-1.4,-3.55,3.25,2.68), zona(-2.72,.4,2.1,1.32,-28)],
      'Los traidores rompen las defensas del sistema Solar. La flecha termina en Terra, donde la lucha se concentra en las murallas del Palacio.', ['M-1.3 -6.9 Q1.2 -2 -3.3 1.5']),
    fase('purga', 'Caos', ojo, [vortice, zona(-3.95,-2.59,.9,.67)],
      'Los restos de las Legiones se refugian en el Ojo. Desde sus mundos demoníacos saldrán expediciones y Cruzadas Negras contra el Imperium.', ['M-2 1 Q-2 -1.5 -6 -3.4']),
    fase('segunda-fundacion', 'Caos', ojo, [vortice], 'El Ojo constituye una base de operaciones de los traidores. A su alrededor, los defensores imperiales concentran fortalezas y flotas de vigilancia.'),
    fase('cadia', 'Caos', ojo, [vortice, zona(-3.65,-2.1,1.1,.86)], 'Abaddon concentra su ataque en Cadia. La pérdida de los pilones permite que el Ojo se expanda.', ['M-6 -3.4 Q-4.3 -3.6 -3.65 -2.1']),
    fase('gran-fisura', 'Caos', ojo, [vortice, zona(-3.65,-2.1,1.28,.86), zona(2.5,-.67,1.21,.74,15), zona(6.3,.6,1.3,.84,17)],
      'La franja roja es una tormenta que impide la navegación ordinaria. Los dominios de los señores del Caos se extienden a lo largo de sus bordes sin formar un gobierno único.', ['M-6 -3.4 Q-4.1 -5 -2.75 -4.9']),
  ]),
  drukhari: grupo('Drukhari', '#ea8dd8', ['ej-drukhari', 'ej-commorragh', 'lex-telar'], [
    fase('caida-aeldari', 'Drukhari', [-7.7,-.8], [zona(-7.7,-.8,.69,.48), zona(1.75,-3.86,.55,.43)],
      'Commorragh se oculta en la Telaraña, fuera del espacio real. Las señales rosas sitúan ejemplos de portales de incursión. Sus objetivos pueden cambiar sin que la ciudad se desplace.', ['M-7.7 -.8 Q-6.4 1 -5.5 -.14','M1.75 -3.86 Q3 -2 4.8 -3.1'], 'red'),
  ]),
  tau: grupo('Imperio T’au', '#5cceff', ['at-damocles', 'es-tau', 'at-nexo', 'at-vedik'], [
    fase('damocles', 'T’au', [6.35,3.75], [zona(6.35,3.75,1.13,.93)],
      'Los T’au defienden sus septos del borde oriental frente a una cruzada imperial. La posición de Dal’yth resulta decisiva para frenar la ofensiva.'),
    fase('leviatan', 'T’au', [6.35,3.75], [imperioTau],
      'Las siguientes expansiones incorporan nuevos sistemas. Algunos comandantes se separan de la autoridad de los Etéreos y establecen dominios propios.', ['M6.35 3.75 Q5.4 2.6 4.23 3']),
    fase('gran-fisura', 'T’au', [6.35,3.75], [imperioTau, zona(4.75,-2.58,1.07,.85)],
      'El Nexo de Marea Estelar enlaza el imperio oriental con el Atolón Nem’yar. Los dos focos azules están conectados por un paso extraordinario. La región intermedia queda fuera de su control.', ['M6.35 3.75 Q3.6 1 4.75 -2.58']),
  ]),
  kroot: grupo('Kroot', '#dde3a3', ['at-pech', 'fr-kroot'], [
    fase('damocles', 'Kroot', [8.03,2.27], [zona(7.71,2.67,.72,.64)],
      'Pech se encuentra dentro del Imperio T’au. La señal se separa ligeramente para que se pueda seleccionar. Muchas partidas de caza prestan servicio lejos del hogar como mercenarios.', [], 'red'),
  ]),
  tiranidos: grupo('Flotas tiránidas', '#c48bff', ['fr-guerras', 'fr-kryptman', 'es-tir'], [
    fase('macragge', 'Behemoth', [7.63,5.64], [zona(7.18,5.53,1.96,.97,-9)],
      'La primera gran invasión reconocida por el Imperium irrumpe por el este. La resistencia de Macragge rompe la fuerza principal de Behemoth.', ['M9.45 4.72 Q7.5 6.38 5 5.3'], 'red'),
    fase('kraken', 'Kraken', [8.39,-.7], [zona(8.17,-1,1.16,2.26,8), zona(5.2,1.4,.89,.68)],
      'Los tentáculos se separan y obligan a dividir las defensas. Las victorias en Ichar IV e Iyanden dejan flotas menores activas en otras regiones.', ['M9.6 -.1 Q8.2 -1 7.45 -3.2','M9.6 -.1 Q6.2 -.87 5.2 1.4'], 'red'),
    fase('leviatan', 'Leviathan', [4.78,7.2], [zona(3.81,7.27,2.98,1.39,7), zona(-2.35,6.45,1,.91)],
      'Las flechas proyectan en dos dimensiones una invasión que llega desde debajo del disco. El solapamiento con los orkos señala la guerra de Octarius.', ['M4.78 8.18 Q3 7 1.4 6.7','M-2.4 8.32 Q-2.4 5 -3 3.65'], 'red'),
    fase('asedio-cienaga-mortal', 'Leviathan', [-7.47,4.31], [zona(-7.47,4.31,1.8,2.13,35), zona(-8.62,-2.48,1.52,1.33), zona(1.4,6.7,2,1.45)],
      'La Cuarta Guerra Tiránida revela otra mandíbula de Leviathan en el oeste. Una línea de defensa orientada al este deja de proteger a Terra frente a este nuevo ataque.', ['M-9.1 4.1 Q-6 3.9 -4.32 2.2','M-9 -3.6 Q-7.55 -1 -5.6 -.45'], 'red'),
  ]),
};

// Un estado persiste hasta el siguiente cambio registrado de esa facción.
export function frenteEn(id, indice) {
  let actual = null;
  for (const fase of frentes[id]?.fases ?? []) {
    if (indiceEra(fase.desde) > indice) break;
    actual = fase;
  }
  return actual?.zonas ? actual : null;
}

export function focos(indice) {
  return Object.keys(frentes).filter(id => frenteEn(id, indice));
}

export const nihilus = [zona(-1.45,-5.6,2.96,1.8,-20), zona(3.28,-4.55,3,2.26), zona(7.34,-2,1.65,1.45,-12)];
