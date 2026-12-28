// Coordenadas del esquema en [este, sur]. Las señales de pueblos son representativas.
export const TERRA = [-3.3, 1.5], OJO = [-6, -3.4];
export const FISURA = x => -1.6 + 0.3 * x + 0.45 * Math.sin(x * 1.1);
export const NIHILUS = [3.2, -4.6];

export const rutas = ['Toda la galaxia', 'Mundos del Imperium', 'La huella de la Fisura', 'Otros pueblos'];

// Cada destino enlaza una escena concreta y una entrada del archivo.
// El orden de cada ruta sigue el relato, sin pretender reproducir un trayecto espacial.
export const destinos = [
  {
    id: 'terra', nombre: 'Terra', punto: TERRA, ruta: 1,
    texto: 'Bajo el palacio de la antigua Tierra, el Emperador dirige la luz que guía a las naves humanas. ¿Qué ocurre cuando esa luz deja de verse?',
    tema: 'galaxia-en-guerra', escena: 2, ficha: 'terra', epoca: 'unificacion',
  },
  {
    id: 'isstvan', nombre: 'Isstvan', punto: [-1.3, -6.9], ruta: 1,
    texto: 'En dos planetas de este sistema, Horus se volvió contra sus propios soldados. A las Legiones que llegaban en su ayuda les esperaba una segunda traición.',
    tema: 'herejia-de-horus', escena: 3, ficha: 'isstvan', epoca: 'herejia',
  },
  {
    id: 'armageddon', nombre: 'Armageddon', punto: [-7.8, 0.9], ruta: 1,
    texto: 'Las fábricas de las ciudades colmena alimentan la guerra del Imperium. En los desiertos de ceniza que las separan, los orkos respiran mejor que sus defensores.',
    tema: 'gran-fisura-armageddon', escena: 4, ficha: 'armageddon', epoca: 'asedio-cienaga-mortal',
  },
  {
    id: 'ojo-del-terror', nombre: 'Ojo del Terror', punto: OJO, ruta: 2,
    texto: 'Aquí se mezclan el espacio real y la disformidad. Donde antes había mundos aeldari, ahora se refugian los ejércitos del Caos.',
    tema: 'antes-del-imperio', escena: 6, ficha: 'ojo-del-terror', epoca: 'caida-aeldari',
  },
  {
    id: 'cadia', nombre: 'Cadia', punto: [-3.65, -2.1], ruta: 2,
    texto: 'Durante milenios este mundo fortaleza vigiló la salida del Ojo. Sus soldados seguían luchando cuando el planeta se partió bajo sus pies.',
    tema: 'gran-fisura-armageddon', escena: 1, ficha: 'cadia', epoca: 'gran-fisura',
  },
  {
    id: 'gran-fisura', nombre: 'Gran Fisura', punto: [4.35, FISURA(4.35)], ruta: 2,
    texto: 'Sigue la cicatriz roja desde el Ojo. Tras la caída de Cadia, una tormenta de disformidad atravesó la galaxia y dejó medio Imperium a oscuras.',
    tema: 'galaxia-en-guerra', escena: 5, ficha: 'gran-fisura', epoca: 'gran-fisura',
  },
  {
    id: 'nihilus', nombre: 'Imperium Nihilus', punto: NIHILUS, ruta: 2,
    texto: 'En este lado de la Fisura, el faro de Terra ha desaparecido de la vista de los navegantes. Una flota de rescate tiene que viajar a ciegas.',
    tema: 'gran-fisura-armageddon', escena: 2, ficha: 'nihilus', epoca: 'gran-fisura',
  },
  {
    id: 'mundos-astronave', nombre: 'Mundos astronave', punto: [7.8, -3.35], ruta: 3,
    texto: 'Esta señal se mueve. A bordo de estas naves, los supervivientes de la Caída llevan consigo a un pueblo entero y las almas de sus muertos.',
    tema: 'aeldari', escena: 1, ficha: 'mundos-astronave', epoca: 'caida-aeldari',
  },
  {
    id: 'mundos-necropolis', nombre: 'Mundos necrópolis', punto: [-5, 5.5], ruta: 3,
    texto: 'Imagina una ciudad que ignora qué hay bajo sus calles. En mundos como este, las criptas necronas vuelven a recibir energía tras millones de años.',
    tema: 'necrones', escena: 1, ficha: 'mundos-necropolis', epoca: 'gran-sueno',
  },
  {
    id: 'octarius', nombre: 'Octarius', punto: [1.4, 6.7], ruta: 3,
    texto: 'Un inquisidor atrajo a una flota tiránida a territorio orko. Quería que ambos enemigos se destruyeran. La guerra terminó por desbordar sus cálculos.',
    tema: 'orkos-tiranidos', escena: 5, ficha: 'octarius',
  },
  {
    id: 'tau', nombre: 'Imperio T’au', punto: [6.35, 3.75], ruta: 3,
    texto: 'Antes de mirar a las estrellas, los T’au estuvieron a punto de aniquilarse entre sí. Su relato comienza con una tregua y una idea, el Bien Supremo.',
    tema: 'tau-votann', escena: 1, ficha: 'tau',
  },
  {
    id: 'votann', nombre: 'Núcleo galáctico', punto: [0, 0], ruta: 3,
    texto: 'Entre las estrellas del centro viven los mineros de las Ligas de los Votann. Sus grandes ordenadores conservan milenios de recuerdos de la Familia.',
    tema: 'tau-votann', escena: 4, ficha: 'votann',
  },
];
