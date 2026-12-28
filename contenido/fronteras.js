// Los dos últimos encuentros con otras especies y el regreso al presente.
export const temasFronteras = [
  {
    id: 'orkos-tiranidos', titulo: 'Orkos y tiránidos',
    escenas: [
      {
        titulo: 'Cuando se acaba la pelea', plano: [0.7, 0.71, 2.2],
        texto: 'Imagina que consigues echar al último enemigo de tu planeta. Si eres un [[orkos|orko]], tienes un problema. ¿Con quién peleas ahora? Con el orko de al lado, hasta que un jefe reúna una horda y encuentre un rival a su altura. Los orkos gritan [[waaagh|¡Waaagh!]] al cargar y con ese mismo grito bautizan sus grandes campañas de conquista.',
        fuentes: ['es-ork', 'fr-armageddon'],
      },
      {
        titulo: 'Ingenieros de nacimiento', plano: [0.1, 0.73, 2.3],
        texto: 'Algunos orkos nacen sabiendo cómo montar un motor o un cañón. Les encanta experimentar. De sus talleres salen vehículos que parecen a punto de desarmarse y armas que lanzan por los aires un tanque entero. A veces lo que sale por los aires es el inventor. Y aun así, un día consiguieron teletransportar una flota entera. Volveremos a eso en [[armageddon|Armageddon]].',
        fuentes: ['es-ork', 'fr-plan'],
      },
      {
        titulo: 'El mundo sin mar', plano: [0.43, 0.2, 2.2],
        texto: 'Tirán era un mundo oceánico. Cuando llegaron los investigadores del [[imperium|Imperium]], los océanos habían desaparecido. Solo quedaban roca y unos registros que contaban lo ocurrido. Una flota de naves vivas llegada de fuera de la galaxia había devorado toda la vida del planeta. Los humanos dieron a aquellas criaturas el nombre del mundo que acababan de perder. Así conocieron a los [[tiranidos|tiránidos]].',
        fuentes: ['es-tir', 'fr-guerras'],
      },
      {
        titulo: 'Una sola voluntad', plano: [0.25, 0.38, 2.1],
        texto: 'Desde la nave más grande hasta el organismo más pequeño, una misma inteligencia dirige a los tiránidos. La llaman [[mente-colmena|Mente Colmena]]. Algunas criaturas hacen de enlace y transmiten sus órdenes al resto del enjambre. Hasta sus presas sienten la presión de esa mente. El terror que las invade al acercarse la flota tiene nombre propio, la Sombra en la [[disformidad|disformidad]].',
        fuentes: ['es-tir', 'fr-sombra'],
      },
      {
        titulo: 'El plan de Kryptman', plano: [0.5, 0.51, 1.1],
        texto: 'El inquisidor Kryptman vio cómo los orkos de un planeta y los tiránidos de la flota colmena Leviatán casi se aniquilaban mutuamente. Se le ocurrió repetir el experimento a lo grande. Desvió parte de Leviatán hacia [[octarius|Octarius]], sede de uno de los mayores imperios orkos de la galaxia.',
        adivina: {
          pregunta: '¿Qué crees que consiguió Kryptman?',
          opciones: ['Frenar a Leviatán a costa de extender la guerra', 'Acabar con las dos amenazas', 'Poner a los orkos al servicio del Imperium'],
          cuenta: 'Leviatán perdió tiempo. Los orkos encontraron la pelea de su vida y los tiránidos, comida en abundancia. La guerra amenazó con desbordar el sector y otro inquisidor tuvo que rodearlo de sistemas fortificados. Para salvar unos mundos decidió dejar otros al otro lado del cordón.',
        },
        fuentes: ['fr-kryptman', 'fr-cordon', 'fr-guerras'],
      },
    ],
    preguntas: [
      { id: 'enjambre-1', escena: 1, pregunta: '¿Qué anuncia un ¡Waaagh! orko?', opciones: ['Una gran campaña de conquista', 'El relevo del jefe de un clan', 'El despertar de un mundo necrópolis', 'La retirada de una flota'], porque: 'Es su grito de guerra y también el nombre de la campaña que reúne a las hordas de [[orkos|orkos]].' },
      { id: 'enjambre-2', escena: 2, pregunta: '¿De dónde sacan algunos orkos sus conocimientos de ingeniería?', opciones: ['Nacen con ellos', 'Los reciben de la Mente Colmena', 'Los estudian en Marte', 'Los compran a los T’au'], porque: 'Tienen un talento innato para construir máquinas. Que el invento aguante el primer ensayo ya es otra cuestión.' },
      { id: 'enjambre-3', escena: 3, pregunta: '¿De dónde viene el nombre de los tiránidos?', opciones: ['De un planeta que devoraron', 'Del jefe de su primera flota', 'Del inquisidor que los descubrió', 'De la nave que trajo el aviso'], porque: 'Tirán era un mundo oceánico. Cuando el Imperium investigó lo ocurrido, hasta los mares habían desaparecido.' },
      { id: 'enjambre-4', escena: 4, pregunta: '¿Qué une a las criaturas de una flota tiránida?', opciones: ['Una inteligencia común, la Mente Colmena', 'La luz del Astronomicón', 'Las órdenes de un caudillo', 'La obediencia a un dios del Caos'], porque: 'La [[mente-colmena|Mente Colmena]] coordina todo el enjambre a través de criaturas que transmiten su voluntad.' },
      { id: 'enjambre-5', escena: 5, pregunta: '¿Para qué desvió Kryptman parte de Leviatán hacia Octarius?', opciones: ['Para que orkos y tiránidos se destruyeran entre sí', 'Para alimentar a la flota colmena', 'Para conquistar Octarius con los orkos', 'Para aislar un planeta rebelde'], porque: 'Ya había visto algo parecido en un planeta. En [[octarius|Octarius]], la guerra acabó amenazando a los mundos vecinos.' },
    ],
  },
  {
    id: 'tau-votann', titulo: 'T’au y Votann',
    escenas: [
      {
        titulo: 'Una tregua improbable', plano: [0.27, 0.78, 2.1],
        texto: 'Las tribus [[tau|T’au]] avanzaban tan deprisa en el arte de la guerra que estuvieron a punto de destruirse. Según cuenta su pueblo, unos desconocidos llamados Etéreos sentaron a los jefes a negociar. Les hablaron del [[bien-supremo|Bien Supremo]], la idea de que cada uno debía contribuir al futuro de todos. Los jefes aceptaron la paz. Los Etéreos se quedaron al mando.',
        canon: 'El Imperium ha propuesto varias explicaciones para la autoridad que ejercen los Etéreos, desde la hipnosis hasta las feromonas. Ninguna está demostrada.',
        fuentes: ['es-tau', 'fr-etereos'],
      },
      {
        titulo: 'Primero llega el Agua', plano: [0.73, 0.74, 1.8],
        texto: 'Imagina que una nave T’au llega a tu mundo. La construyó la casta de la Tierra y la pilota la del Aire. Quien baja a ofrecerte un lugar en su imperio pertenece a la casta del Agua, la de los diplomáticos. Si rechazas la oferta, puede que la siguiente visita corra a cargo de la casta del Fuego, la de los soldados.',
        fuentes: ['es-tau', 'fr-etereos'],
      },
      {
        titulo: 'La cena de los Kroot', plano: [0.45, 0.88, 2.2],
        texto: 'Entre los aliados de los T’au hay cazadores con pico y púas que vienen del planeta Pech. Son los [[kroot|Kroot]]. Algunos viajan de un extremo a otro de la galaxia como mercenarios, siempre en busca de presas que nunca hayan probado.',
        adivina: {
          pregunta: '¿Qué crees que consiguen al comer una presa nueva?',
          opciones: ['Incorporar rasgos de la presa a su linaje', 'Conocer los recuerdos de la presa', 'Hablar el idioma de la presa'],
          cuenta: 'Su cuerpo aprovecha rasgos de lo que comen, y la dieta de un grupo puede cambiar el futuro de sus descendientes. Hay Kroot especializados en decidir qué conviene cazar. Una mala elección puede costarles muy cara durante generaciones.',
        },
        fuentes: ['fr-kroot', 'es-tau'],
      },
      {
        titulo: 'Los maestros de los T’au', plano: [0.28, 0.42, 1.7],
        texto: 'Unos mineros del centro de la galaxia enseñaron a los T’au a usar la tecnología de iones. Pertenecen a las [[votann|Ligas de los Votann]] y se llaman a sí mismos la Familia, o Kin. Son parientes lejanos de los humanos. Nacen por clonación a partir de tantas plantillas distintas que unos ven en infrarrojo y otros soportan una gravedad extrema.',
        fuentes: ['fr-iones', 'wc-kin', 'fr-familia'],
      },
      {
        titulo: 'Un hermano de metal', plano: [0.78, 0.57, 2],
        texto: 'Entre los Kin puedes encontrar a un minero que lleva el cerebro en una pequeña unidad dentro de un cuerpo mecánico. Es un Ferrofamiliar, una inteligencia artificial con los mismos derechos que sus compañeros de carne y hueso. Si su cuerpo sufre daños, la Familia se toma el trabajo de reparárselo. Para él es tan personal como el tuyo para ti.',
        fuentes: ['fr-ferrofamiliares', 'fr-ligas', 'fr-familia'],
      },
      {
        titulo: 'Una respuesta en cien años', plano: [0.54, 0.57, 1.1],
        texto: 'Las Ligas deben su nombre a los [[nucleos-ancestrales|Votann]], enormes ordenadores conscientes que guardan la memoria de la Familia y crean a los Ferrofamiliares. Llevan milenios acumulando datos. A algunos ya les cuesta tanto encontrar lo que buscan que una pregunta difícil que antes resolvían en segundos puede tardar siglos en recibir respuesta.',
        fuentes: ['fr-nucleos', 'fr-ligas', 'fr-ferrofamiliares'],
      },
    ],
    preguntas: [
      { id: 'ligas-1', escena: 1, pregunta: '¿Quiénes consiguieron que las tribus T’au hicieran las paces?', opciones: ['Los Etéreos', 'Los Kroot', 'Los Ferrofamiliares', 'Los primarcas'], porque: 'Los Etéreos las unieron en torno al [[bien-supremo|Bien Supremo]] y pasaron a gobernarlas.' },
      { id: 'ligas-2', escena: 2, pregunta: '¿Qué casta T’au se encarga de la diplomacia?', opciones: ['La del Agua', 'La del Fuego', 'La de la Tierra', 'La del Aire'], porque: 'El Agua negocia, la Tierra construye, el Aire pilota y el Fuego combate.' },
      { id: 'ligas-3', escena: 3, pregunta: '¿Por qué eligen los Kroot con tanto cuidado lo que comen?', opciones: ['Pueden heredar rasgos de sus presas', 'Lo exige la casta del Agua', 'Necesitan robar recuerdos para cazar', 'Solo digieren animales de Pech'], porque: 'La dieta influye en la evolución de cada grupo de [[kroot|Kroot]]. Sus cazadores buscan rasgos útiles para el futuro de su pueblo.' },
      { id: 'ligas-4', escena: 5, pregunta: '¿Qué lugar ocupa un Ferrofamiliar en las Ligas?', opciones: ['Tiene los mismos derechos que los demás Kin', 'Es propiedad de un minero', 'Gobierna una Liga por sí solo', 'Sirve como embajador T’au'], porque: 'La Familia reconoce como iguales a sus miembros de carne y hueso y a los de metal.' },
      { id: 'ligas-5', escena: 6, pregunta: '¿Qué son los Votann que dan nombre a las Ligas?', opciones: ['Ordenadores que conservan la memoria de la Familia', 'Los primeros clanes de mineros', 'Los mundos que habitan los Kin', 'Las naves que transportan los minerales'], porque: 'Estos [[nucleos-ancestrales|Núcleos ancestrales]] acumulan tantos datos que algunos tardan siglos en responder.' },
    ],
  },
  {
    id: 'gran-fisura-armageddon', titulo: 'De la Gran Fisura a Armageddon',
    escenas: [
      {
        titulo: 'Cadia se rompe', plano: [0.8, 0.18, 2.1],
        texto: 'Volvamos al mundo que cayó al principio de esta historia. Cadia vigilaba la salida del [[ojo-del-terror|Ojo del Terror]]. Durante la decimotercera Cruzada Negra de Abaddon, señor de la guerra del [[caos|Caos]], una fortaleza espacial se estrelló contra el planeta y lo partió hasta el núcleo. Sus soldados seguían luchando cuando el suelo se abrió bajo sus pies.',
        fuentes: ['wc-cadia', 'fr-ojo'],
      },
      {
        titulo: 'La mitad a oscuras', plano: [0.54, 0.21, 1.4],
        texto: 'Tras la caída de Cadia, una tormenta de [[disformidad|disformidad]] atravesó la galaxia. A un lado de la [[gran-fisura|Gran Fisura]] quedó el Imperium Sanctus, donde aún se veía el faro de [[terra|Terra]]. Al otro, en el Imperium Nihilus, los navegantes perdieron de vista el [[astronomicon|Astronomicón]]. Imagina pedir refuerzos y que la flota que viene a salvarte tenga que navegar a ciegas.',
        fuentes: ['fr-ojo', 'fr-armageddon', 'bl-astro'],
      },
      {
        titulo: 'El hijo que volvió', plano: [0.66, 0.71, 2.2],
        texto: 'En el planeta Macragge, [[guilliman|Roboute Guilliman]] llevaba diez mil años suspendido en el tiempo, al borde de la muerte. Un tecnosacerdote de Marte, Belisarius Cawl, y una [[aeldari|Aeldari]], Yvraine, consiguieron devolverlo a la vida. El primarca despertó en mitad de un ataque. Tras abrirse paso hasta Terra, lanzó la Cruzada Indomitus para socorrer a los mundos del [[imperium|Imperium]].',
        fuentes: ['fr-guilliman', 'fr-indomitus', 'pcg'],
      },
      {
        titulo: 'El aire de Armageddon', plano: [0.19, 0.44, 1.8],
        texto: 'En los desiertos de ceniza de [[armageddon|Armageddon]], quitarse la máscara puede costarte la vida en minutos. Sus enormes ciudades, llamadas colmenas, fabrican tanques y municiones para mundos enteros. El caudillo orko [[ghazghkull|Ghazghkull Thraka]] ya había intentado conquistarlas. Esta vez, para sorprender a los defensores, sus ingenieros teletransportaron la flota al corazón del sistema.',
        fuentes: ['fr-superficie', 'fr-armageddon', 'fr-plan'],
      },
      {
        titulo: 'Una voz entre las cenizas', plano: [0.42, 0.58, 2.1],
        texto: 'Al comisario [[yarrick|Sebastian Yarrick]], viejo rival de Ghazghkull, lo daban por muerto. Sobrevivió y regresó a Armageddon. Se abrió paso entre los orkos hasta la colmena Ciénaga Mortal. Allí quedaba un grupo de [[psiquicos|psíquicos]] capaz de enviar una llamada de socorro. Esta vez alguien la oyó. Marneus Calgar reunió a varios capítulos de [[marines-espaciales|Marines Espaciales]] para romper el cerco. Así empezó la Operación Imperator.',
        fuentes: ['fr-yarrick', 'fr-imperator', 'fr-operacion'],
      },
      {
        titulo: 'La última tirada', plano: [0.5, 0.5, 1.05],
        texto: 'El [[asedio-cienaga-mortal|asedio de Ciénaga Mortal]] se decidió fuera de los libros. Durante tres semanas, jugadores de todo el mundo enviaron los resultados de sus partidas. Games Workshop se comprometió a incorporar el desenlace a la historia oficial. Los Marines contuvieron a los orkos en las murallas y ganaron en los Claustros. Quedaban dos zonas en disputa.',
        adivina: {
          pregunta: '¿Qué crees que pasó al terminar el asedio?',
          opciones: ['Cada bando ganó dos zonas', 'Los Marines ganaron las cuatro zonas', 'Los orkos ganaron solo una zona'],
          cuenta: 'Los orkos tomaron el corazón de la colmena y la estación espacial Horca. Dos victorias para cada bando. El 15 de julio de 2026 se anunció el empate. En [[armageddon|Armageddon]], el grueso de las fuerzas imperiales supervivientes quedó a las afueras de la ciudad. Se acabaron las partidas. La guerra sigue.',
        },
        fuentes: ['fr-asedio', 'fr-resultado'],
      },
    ],
    preguntas: [
      { id: 'armageddon-1', escena: 1, pregunta: '¿Qué golpe terminó por destruir Cadia?', opciones: ['El impacto de una fortaleza espacial', 'La llegada de la flota Leviatán', 'Una invasión de Ghazghkull', 'El despertar de un mundo necrópolis'], porque: 'Los defensores aún resistían el asalto de Abaddon cuando la fortaleza se estrelló contra el planeta.' },
      { id: 'armageddon-2', escena: 2, pregunta: '¿Qué perdieron de vista los navegantes del Imperium Nihilus?', opciones: ['El Astronomicón', 'El Ojo del Terror', 'La Gran Fisura', 'Las naves de Leviatán'], porque: 'La [[gran-fisura|Gran Fisura]] dejó a esa mitad del Imperium sin el faro que guía los viajes por la disformidad.' },
      { id: 'armageddon-3', escena: 3, pregunta: '¿Qué campaña lanzó Guilliman tras regresar a Terra?', opciones: ['La Cruzada Indomitus', 'La Gran Cruzada', 'La decimotercera Cruzada Negra', 'La Operación Imperator'], porque: 'La Cruzada Indomitus llevó auxilio a los mundos del Imperium tras la apertura de la Gran Fisura.' },
      { id: 'armageddon-4', escena: 5, pregunta: '¿Para qué se abrió paso Yarrick hasta Ciénaga Mortal?', opciones: ['Para pedir ayuda a través de sus psíquicos', 'Para capturar a Ghazghkull', 'Para destruir el teletransportador orko', 'Para evacuar las fábricas de tanques'], porque: 'La llamada llegó a Marneus Calgar, que reunió a varios capítulos de Marines para socorrer a [[armageddon|Armageddon]].' },
      { id: 'armageddon-5', escena: 6, pregunta: '¿Cómo acabó la campaña mundial de Ciénaga Mortal?', opciones: ['En empate, con dos zonas para cada bando', 'Con el control imperial de las cuatro zonas', 'Con la conquista orka de todo Armageddon', 'Con una tregua entre Yarrick y Ghazghkull'], porque: 'Los orkos vencieron en las dos últimas zonas. El empate pasó a la historia oficial y el combate por la ciudad continúa.' },
    ],
  },
];

export const fichasFronteras = [
  {
    id: 'waaagh', nombre: '¡Waaagh!', en: 'Waaagh!', tipo: 'concepto',
    resumen: 'El grito de guerra de los orkos y la gran campaña que reúne a sus clanes.',
    texto: 'Un jefe con suficiente fuerza y astucia puede conseguir que los [[orkos|orkos]] dejen de pelearse un rato entre ellos. Conforme la horda crece, cada victoria atrae a más guerreros y hace falta un enemigo mayor para mantenerlos ocupados. [[ghazghkull|Ghazghkull]] aspira a reunir a toda su especie en una de estas campañas.',
    ver: ['orkos', 'ghazghkull', 'armageddon'], fuentes: ['es-ork', 'fr-armageddon'],
  },
  {
    id: 'mente-colmena', nombre: 'Mente Colmena', en: 'Hive Mind', tipo: 'concepto',
    resumen: 'La inteligencia que mueve a los tiránidos como si fueran un solo cuerpo.',
    texto: 'Coordina a los [[tiranidos|tiránidos]] por medio de una red de criaturas que transmiten sus órdenes. Algunas, como el Neurotirano, funcionan como puestos de mando vivientes. Pueden intensificar la Sombra en la [[disformidad|disformidad]], la presión mental que llena de terror a los enemigos del enjambre.',
    ver: ['tiranidos', 'disformidad', 'octarius'], fuentes: ['es-tir', 'fr-sombra'],
  },
  {
    id: 'octarius', nombre: 'Sector Octarius', en: 'Octarius Sector', tipo: 'lugar',
    resumen: 'Región dominada por los orkos a la que Kryptman atrajo a la flota colmena Leviatán.',
    texto: 'El inquisidor Kryptman usó como cebo unas criaturas [[tiranidos|tiránidas]] que había capturado. Esperaba que los invasores y los [[orkos|orkos]] acabaran unos con otros. La pelea alcanzó tales proporciones que el Imperium levantó un cordón de sistemas fortificados alrededor de la zona de guerra.',
    ver: ['orkos', 'tiranidos', 'mente-colmena'], fuentes: ['fr-kryptman', 'fr-cordon', 'fr-guerras'],
  },
  {
    id: 'bien-supremo', nombre: 'Bien Supremo', en: 'Greater Good, T’au’va', tipo: 'concepto',
    resumen: 'Ideal que une a los T’au bajo la autoridad de los Etéreos.',
    texto: 'Cada miembro del [[tau|Imperio T’au]] debe poner sus dones al servicio de todos. Los Etéreos deciden qué exige ese ideal y dirigen las otras cuatro castas. Hay sitio para pueblos enteros de otras especies. Quienes prefieren quedarse fuera pueden acabar recibiendo la visita de un ejército.',
    ver: ['tau', 'kroot', 'votann'], fuentes: ['es-tau', 'fr-etereos'],
  },
  {
    id: 'kroot', nombre: 'Kroot', en: 'Kroot', tipo: 'faccion',
    resumen: 'Cazadores y mercenarios de Pech que adquieren rasgos de las criaturas que comen.',
    texto: 'Muchos combaten junto a los [[tau|T’au]], aunque también hay comunidades independientes. Los Kroot viajan en busca de presas que aporten rasgos útiles a su linaje. Los guías de cada grupo eligen con cuidado la dieta de los suyos, porque también pueden adquirir rasgos que les perjudiquen.',
    ver: ['tau', 'bien-supremo'], fuentes: ['fr-kroot', 'es-tau'],
  },
  {
    id: 'nucleos-ancestrales', nombre: 'Núcleos ancestrales', en: 'Ancestor Cores, Votann', tipo: 'concepto',
    resumen: 'Los ordenadores conscientes que dan nombre a las Ligas de los Votann.',
    texto: 'Los Kin confían a estos ordenadores sus historias familiares, sus conocimientos científicos y hasta sus [[plantillas|plantillas de construcción estándar]]. Un Núcleo puede crear una inteligencia artificial y darle un cuerpo propio. Los [[votann|Kin]] llaman Ferrofamiliares a estas máquinas y les reconocen los mismos derechos que a sus parientes de carne y hueso.',
    ver: ['votann', 'plantillas', 'hombres-de-hierro'], fuentes: ['fr-nucleos', 'fr-ferrofamiliares', 'fr-familia'],
  },
  {
    id: 'ghazghkull', nombre: 'Ghazghkull Thraka', en: 'Ghazghkull Thraka', tipo: 'personaje',
    resumen: 'Caudillo orko, profeta de Gorko y Morko y enemigo del comisario Yarrick.',
    texto: 'Tras recibir un disparo en la cabeza empezó a tener visiones. Ha crecido tanto en fuerza e influencia que sueña con reunir a todos los [[orkos|orkos]] en un solo [[waaagh|¡Waaagh!]]. Una de sus grandes obsesiones es [[armageddon|Armageddon]], donde el comisario [[yarrick|Yarrick]] le plantó cara en la ciudad de Hades.',
    ver: ['orkos', 'waaagh', 'yarrick', 'armageddon'], fuentes: ['fr-armageddon', 'fr-superficie', 'fr-plan'],
  },
  {
    id: 'yarrick', nombre: 'Sebastian Yarrick', en: 'Commissar Yarrick', tipo: 'personaje',
    resumen: 'Comisario imperial que defendió la colmena Hades frente a Ghazghkull Thraka.',
    texto: 'Cuando [[ghazghkull|Ghazghkull]] dejó [[armageddon|Armageddon]], Yarrick salió en su persecución. Estuvo tan cerca de morir en el planeta Icaria que sus propios aliados lo dieron por perdido. Lo rescataron los Lobos Espaciales. A su regreso consiguió enviar desde Ciénaga Mortal la llamada de auxilio que puso en marcha la Operación Imperator.',
    ver: ['ghazghkull', 'armageddon', 'marines-espaciales'], fuentes: ['fr-yarrick', 'fr-superficie', 'fr-imperator'],
  },
  {
    id: 'armageddon', nombre: 'Armageddon', en: 'Armageddon', tipo: 'lugar',
    resumen: 'Mundo industrial de grandes ciudades colmena donde se enfrentan Yarrick y Ghazghkull.',
    texto: 'Sus fábricas producen tanques y municiones para el [[imperium|Imperium]]. En los desiertos que separan sus ciudades, la ceniza y los residuos de milenios de industria hacen que un ser humano necesite una máscara para sobrevivir. Los [[orkos|orkos]] resisten mejor ese aire. Para desgracia de los defensores, también disfrutan mucho de la pelea.',
    ver: ['yarrick', 'ghazghkull', 'asedio-cienaga-mortal'], fuentes: ['fr-superficie', 'fr-armageddon', 'fr-resultado'],
  },
];

const oficial = (nombre, ruta, idioma = 'en-gb') => ({
  nombre: `Warhammer Community: ${nombre}`, url: `https://www.warhammer-community.com/${idioma}/articles/${ruta}/`, tipo: 'oficial',
});

export const fuentesFronteras = {
  'fr-guerras': oficial('A Brief and Bloody History of the Tyrannic Wars', 'gsgP4Jht/a-brief-and-bloody-history-of-the-tyrannic-wars'),
  'fr-sombra': oficial('Unleash the Shadow in the Warp With the Neurotyrant', 'issvAoxB/unleash-the-shadow-in-the-warp-with-the-neurotyrant'),
  'fr-kryptman': oficial('The Octarius Sector is Hell and It’s All Inquisitor Kryptman’s Fault', 'k26Fa4Xt/the-octarius-sector-is-hell-and-its-all-inquisitor-kryptmans-fault'),
  'fr-cordon': oficial('War Zone Octarius, Rising Tide', 'cuxMotEb/prepare-yourself-for-the-mayhem-of-war-zone-octarius-with-a-sneak-peek-inside-rising-tide'),
  'fr-etereos': oficial('T’au Ethereals', 'op39R0BA/tau-ethereals-are-these-mysterious-leaders-benevolent-visionaries-or-sinister-tyrants'),
  'fr-kroot': oficial('The Kroot Are the Galaxy’s Premier Hunters', 'wSlCp25Y/birds-of-a-feather-feast-together-the-kroot-are-the-galaxys-premier-hunters'),
  'fr-iones': oficial('Lore of the Leagues, tecnología y armas', 'xASHGiPG/lore-of-the-leagues-ancient-quasi-divine-machine-intellects-make-for-decent-gunsmiths-it-turns-out'),
  'fr-ligas': oficial('Starting a Leagues of Votann Army', 'w7eootuv/starting-a-leagues-of-votann-army-in-warhammer-40000-everything-you-need-to-know-from-painting-to-lore'),
  'fr-ferrofamiliares': oficial('Lore of the Ironkin', 'hj7fodsl/lore-of-the-ironkin-are-these-robotic-citizens-truly-regarded-as-equals'),
  'fr-nucleos': oficial('What Actually Is a Votann?', '6cRI4JU4/the-leagues-of-votann-are-coming-but-what-actually-is-a-votann'),
  'fr-familia': oficial('Todo queda en Familia', 'azss6wms/reservas-del-sabado-todo-queda-en-familia', 'es-es'),
  'fr-ojo': oficial('Eye of Terror, The Reign of Iron Begins', 'jgwkothg/eye-of-terror-the-reign-of-iron-begins'),
  'fr-guilliman': oficial('5 Times the Imperium Would Have Been Doomed Without Roboute Guilliman', '1BHx3iuB/5-times-the-imperium-would-have-been-doomed-without-roboute-guilliman'),
  'fr-indomitus': oficial('35 Years of Only War', 'FgwXqRIK/warhammer-day-35-years-of-only-war'),
  'fr-armageddon': oficial('The Lore of Armageddon', 'wmgvv3rx/new40k-round-table-the-lore-of-armageddon'),
  'fr-superficie': oficial('The Surface of Armageddon', 'uhmcsz3s/lore-of-armageddon-part-2-the-surface-of-armageddon'),
  'fr-plan': oficial('Ghazghkull’s Grand Plan', '0gmcnp9x/lore-of-armageddon-part-3-ghazghkulls-grand-plan'),
  'fr-yarrick': oficial('Where Has Commissar Yarrick Been Lately?', 'z9key2tp/lore-where-has-commissar-yarrick-been-lately'),
  'fr-imperator': oficial('What Is Operation Imperator?', 'hfd3qxcr/warhammer-40000-lore-what-is-operation-imperator'),
  'fr-operacion': oficial('El libro Operación Imperator', 'fow4v06z/warhammer-40000-armageddon-el-libro-operacion-imperator', 'es-es'),
  'fr-asedio': oficial('The Siege of Death Mire Begins', 'zzci8mep/the-siege-of-death-mire-begins-submit-your-results'),
  'fr-resultado': oficial('Termina el asedio de Ciénaga Mortal', 'qbmycfzj/termina-el-asedio-de-cienaga-mortal-quien-logro-prevalecer', 'es-es'),
};
