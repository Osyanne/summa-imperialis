// Temas VII a IX. Las claves de las fuentes y de las fichas se comparten con el resto del archivo.
const comunidad = (nombre, ruta) => ({
  nombre: `Warhammer Community: ${nombre}`, url: `https://www.warhammer-community.com/${ruta}/`, tipo: 'oficial',
});

export const fuentesEjercitos = {
  'ej-guardia': comunidad('guía del Astra Militarum', 'en-gb/articles/mveiuxck/starting-an-astra-militarum-army-in-warhammer-40000-everything-you-need-to-know-from-painting-to-lore'),
  'ej-custodes': comunidad('guía de los Adeptus Custodes (en español)', 'es-es/articles/LRraZYf4/como-crear-un-ejercito-de-adeptus-custodes-en-warhammer-40000-todo-lo-que-necesitas-saber-de-la-pintura-al-trasfondo'),
  'ej-seleccion': comunidad('cómo se crea un Custodio (en español)', 'es-es/articles/kcuvmezh/nuevos-custodes-respondemos-a-tus-preguntas'),
  'ej-sororitas': comunidad('guía de las Adepta Sororitas (en español)', 'es-es/articles/PFyXcQCJ/como-crear-un-ejercito-de-las-adepta-sororitas-en-warhammer-40000-todo-lo-que-necesitas-saber-de-la-pintura-al-trasfondo'),
  'ej-fe': comunidad('Faction Focus: Adepta Sororitas', 'en-gb/articles/e6hdtglp/warhammer-40000-faction-focus-adepta-sororitas'),
  'ej-asuryani': comunidad('los Aeldari y las almas de sus muertos', 'en-gb/articles/ZeFixwxN/everything-you-need-to-know-to-start-collecting-an-aeldari-army'),
  'ej-circuito': { nombre: 'Wargamer: el códex Aeldari de la décima edición', url: 'https://www.wargamer.com/warhammer-40k/codex-aeldari-10th-edition', tipo: 'prensa' },
  'ej-drukhari': comunidad('guía de los Drukhari', 'en-gb/articles/fiqetk3h/starting-a-drukhari-army-in-warhammer-40000-everything-you-need-to-know-from-painting-to-lore'),
  'ej-commorragh': comunidad('incursiones desde Commorragh (en español)', 'es-es/articles/dsuxn3oq/reservas-del-sabado-cerrad-las-puertas-que-vienen-los-drukhari'),
  'ej-criptas': comunidad('el despertar de un mundo necrópolis', 'en-gb/articles/j7JvjWOy/awaken-your-tomb-world-on-crusade-with-codex-necrons'),
  'ej-dinastias': comunidad('Ancient Dynasties of the Necrons', 'en-gb/articles/5Sz5J6wE/ancient-dynasties-of-the-necrons'),
  'ej-nexo': comunidad('la guerra civil en el Nexo Paria', 'en-gb/articles/QIdVW6Hv/the-adeptus-mechanicus-have-their-ocular-arrays-fixed-on-the-pariah-nexus-in-the-upcoming-crusade-book'),
  'ej-senores': comunidad('Welcome Your New Necron Overlords', 'en-gb/articles/PB264l6v/welcome-your-new-necron-overlords'),
  'ej-museo': { nombre: 'Robert Rath, War in the Museum (relato oficial, PDF)', url: 'https://assets.warhammer-community.com/war-in-the-museum-egc4n7lkmi-w5idc6hljz.pdf', tipo: 'oficial' },
};

export const fichasEjercitos = [
  {
    id: 'astra-militarum', nombre: 'Guardia Imperial', en: 'Imperial Guard (Astra Militarum)', tipo: 'faccion',
    resumen: 'El gran ejército de soldados humanos que el Imperium recluta en sus mundos.',
    texto: 'Casi todos los planetas del [[imperium|Imperium]] tienen que entregar tropas, entrenadas y equipadas, para combatir en otros mundos. Cada regimiento lleva consigo las costumbres de su tierra. Los de Catachán se mueven como en casa en la jungla. Los de Cadia siguen luchando aunque su planeta haya quedado hecho pedazos.',
    ver: ['imperium', 'marines-espaciales', 'gran-fisura'], fuentes: ['ej-guardia', 'wc-cadia'],
  },
  {
    id: 'custodes', nombre: 'Adeptus Custodes', en: 'Adeptus Custodes (The Ten Thousand)', tipo: 'faccion',
    resumen: 'Los Custodios, la escolta de armadura dorada del Emperador.',
    texto: 'En [[terra|Terra]], las casas nobles se disputan el honor de entregar a sus hijos a los Custodios. Transformar a un solo aspirante lleva décadas. Los que sobreviven dedican la vida a proteger al [[emperador|Emperador]]. A menudo luchan junto a las Hermanas del Silencio, capaces de anular los poderes de los [[psiquicos|psíquicos]].',
    ver: ['trono-dorado', 'emperador', 'terra', 'hermanas-de-batalla'], fuentes: ['ej-custodes', 'ej-seleccion'],
  },
  {
    id: 'hermanas-de-batalla', nombre: 'Hermanas de Batalla', en: 'Sisters of Battle (Adepta Sororitas)', tipo: 'faccion',
    resumen: 'Las guerreras de las Adepta Sororitas, capaces de obrar milagros en combate.',
    texto: 'Las Hermanas de Batalla forman las órdenes militares de las Adepta Sororitas. Custodian santuarios y persiguen a quienes consideran herejes. Su devoción al [[emperador|Emperador]] llega a producir milagros. Otras órdenes de la misma hermandad atienden a los heridos o recuperan reliquias perdidas.',
    ver: ['emperador', 'custodes', 'marines-espaciales'], fuentes: ['ej-sororitas', 'ej-fe'],
  },
  {
    id: 'mundos-astronave', nombre: 'Mundos astronave', en: 'Craftworlds', tipo: 'lugar',
    resumen: 'Naves inmensas en las que viven los Asuryani, supervivientes de la Caída.',
    texto: 'Muchos [[aeldari|Aeldari]] huyeron en estas naves antes de que naciera [[slaanesh|Slaanesh]]. Cada una lleva a cuestas a su pueblo entero, incluidos los muertos. En el corazón de la nave hay una red de cristales, el circuito infinito, donde se reúnen las almas que han salvado sus [[piedras-espirituales|piedras espirituales]].',
    ver: ['aeldari', 'caida-aeldari', 'piedras-espirituales'], fuentes: ['es-ael', 'ej-asuryani', 'ej-circuito'],
  },
  {
    id: 'piedras-espirituales', nombre: 'Piedras espirituales', en: 'Spirit Stones (Soulstones)', tipo: 'concepto',
    resumen: 'Gemas que recogen el alma de un Aeldari al morir para ponerla a salvo de Slaanesh.',
    texto: 'Cada Asuryani lleva una consigo. Si muere en combate, recuperar la piedra permite llevar su alma de vuelta al [[mundos-astronave|mundo astronave]]. En una situación desesperada, los vivos pueden colocar una piedra en un cuerpo de hueso espectral y pedirle al muerto que luche otra vez.',
    ver: ['mundos-astronave', 'slaanesh', 'aeldari'], fuentes: ['ej-asuryani', 'ej-circuito', 'es-ael'],
  },
  {
    id: 'drukhari', nombre: 'Drukhari', en: 'Drukhari (Dark Eldar)', tipo: 'faccion',
    resumen: 'Saqueadores aeldari que se alimentan del sufrimiento de sus cautivos.',
    texto: 'Los Drukhari viven en Commorragh, la Ciudad Siniestra, oculta en la [[telarana|Telaraña]]. Hasta allí los alcanza [[slaanesh|Slaanesh]], que les va robando el alma poco a poco. Para reponer lo que pierden necesitan el dolor ajeno. De ahí que en sus incursiones se esfuercen tanto por llevarse vivos a sus prisioneros.',
    ver: ['aeldari', 'slaanesh', 'telarana', 'caida-aeldari'], fuentes: ['ej-drukhari', 'ej-commorragh'],
  },
  {
    id: 'mundos-necropolis', nombre: 'Mundos necrópolis', en: 'Tomb Worlds', tipo: 'lugar',
    resumen: 'Planetas con ejércitos necrones dormidos en sus criptas subterráneas.',
    texto: 'Los [[necrones|necrones]] se encerraron en estas tumbas al empezar el [[gran-sueno|Gran Sueño]]. Despertar un mundo entero lleva tiempo. Hay que repartir la energía entre los sistemas que transmiten órdenes, reparan los cuerpos de los guerreros y los llevan de un sitio a otro. Arriba puede haber ciudades cuyos habitantes ni sospechan lo que tienen bajo los pies.',
    ver: ['gran-sueno', 'necrones', 'rey-silente'], fuentes: ['es-nec', 'ej-criptas'],
  },
  {
    id: 'imotekh', nombre: 'Imotekh, el Señor de la Tormenta', en: 'Imotekh the Stormlord', tipo: 'personaje',
    resumen: 'El soberano de la dinastía Sautekh que desafió al Rey Silente.',
    texto: 'Imotekh manda sobre los Sautekh, una de las dinastías más poderosas y conquistadoras de los [[necrones|necrones]]. Cuando el [[rey-silente|Rey Silente]] volvió a la galaxia, Imotekh rechazó su autoridad. Otras dinastías se pusieron de su lado y la disputa acabó en guerra abierta.',
    ver: ['rey-silente', 'necrones', 'mundos-necropolis'], fuentes: ['ej-dinastias', 'ej-nexo'],
  },
  {
    id: 'trazyn', nombre: 'Trazyn el Infinito', en: 'Trazyn the Infinite', tipo: 'personaje',
    resumen: 'El coleccionista necrón que guarda batallas enteras en su museo de Solemnace.',
    texto: 'Trazyn conserva la historia de la galaxia robando todo lo que le parece interesante, incluidos los protagonistas. En sus galerías de Solemnace expone hasta una fuerza de invasión [[tiranidos|tiránida]]. Y si algún ejemplar se escapa y lo mata, Trazyn puede trasladar su mente al cuerpo de otro [[necrones|necrón]].',
    ver: ['necrones', 'tiranidos', 'mundos-necropolis'], fuentes: ['ej-senores', 'ej-museo'],
  },
];

export const temasEjercitos = [
  {
    id: 'defensores-del-imperio', titulo: 'Los defensores del Imperio',
    escenas: [
      {
        titulo: 'En la trinchera', plano: [0.44, 0.56, 1.25],
        texto: 'Imagina que te reclutan para defender el [[imperium|Imperium]]. Tu mundo te entrena, te da un fusil y te manda a luchar a otro planeta cuyo nombre acabas de aprender. Eres parte de la [[astra-militarum|Guardia Imperial]], también llamada Astra Militarum. En tu trinchera hay gente tan frágil como tú. Por suerte, detrás hay tanques y artillería.',
        fuentes: ['ej-guardia', 'es-mar'],
      },
      {
        titulo: 'Una bayoneta en Eydolim', plano: [0.2, 0.58, 2.2],
        texto: 'En el planeta Eydolim, un comandante del [[caos|Caos]] tenía a su merced a Cato Sicarius, un Marine Espacial herido. Un soldado de Cadia cargó contra el enemigo con la bayoneta. Murió, pero ganó los segundos que Sicarius necesitaba para matar al comandante. Del soldado ni siquiera quedó el nombre. Aun después de la [[gran-fisura|caída de Cadia]], los regimientos cadianos siguen luchando.',
        fuentes: ['wc-cadia', 'ej-guardia'],
      },
      {
        titulo: 'Los Ángeles de la Muerte', plano: [0.5, 0.44, 2],
        texto: 'La mayoría de los humanos nunca verá a un [[marines-espaciales|Marine Espacial]]. Los órganos que le implantan de joven le permiten sobrevivir a heridas terribles. Su servoarmadura tiene músculos artificiales que multiplican su fuerza. Hoy los Marines se agrupan en capítulos, hermandades de unos mil guerreros con sus propios colores. Sicarius lleva el azul de los Ultramarines.',
        fuentes: ['es-mar', 'wk-sm', 'wc-cadia'],
      },
      {
        titulo: 'Los guardianes de oro', plano: [0.63, 0.62, 2.4],
        texto: 'Acércate al [[trono-dorado|Trono Dorado]] y verás otra clase de gigante. Los [[custodes|Adeptus Custodes]] son la escolta personal del Emperador. Los eligen en la infancia y tardan décadas en transformar el cuerpo y la mente de cada uno. Una vez, para acabar con una guerra en [[terra|Terra]], uno de ellos abrió las puertas que tenía que guardar.',
        fuentes: ['ej-custodes', 'ej-seleccion', 'wc-terra'],
      },
      {
        titulo: 'Seis mujeres ante el Trono', plano: [0.31, 0.67, 2.4],
        texto: 'Hace miles de años, un tirano llamado Goge Vandire se hizo con el control de la Iglesia imperial y del gobierno. Cuando se alzaron contra él, una hermandad de guerreras lo defendió durante meses. Se cuenta que un Custodio llevó ante el [[emperador|Emperador]] a su jefa, Alicia Dominica, y a cinco compañeras.',
        adivina: {
          pregunta: '¿Qué crees que hizo Alicia al volver junto a Vandire?',
          opciones: ['Le cortó la cabeza', 'Lo ayudó a escapar de Terra', 'Le juró lealtad de por vida'],
          cuenta: 'Alicia entró en la sala del trono de Vandire y lo decapitó. Así terminó la guerra. Con el tiempo se formaron seis grandes órdenes en torno a las enseñanzas de aquellas seis mujeres.',
        },
        canon: 'Los relatos cuentan lo que hizo Alicia al salir. Sigue sin saberse qué ocurrió en presencia del Emperador.',
        fuentes: ['ej-sororitas', 'wc-terra'],
      },
      {
        titulo: 'Armadura y fe', plano: [0.7, 0.61, 1.45],
        texto: 'De aquella escolta nacieron las Adepta Sororitas. Sus [[hermanas-de-batalla|Hermanas de Batalla]] guardan santuarios y persiguen herejes. Llevan servoarmadura y bólter, un arma que dispara proyectiles explosivos. Bajo el metal hay una mujer sin los implantes de un Marine. Su fe en el Emperador es tan intensa que, en plena batalla, llega a obrar milagros.',
        fuentes: ['ej-sororitas', 'ej-fe', 'es-mar'],
      },
    ],
    preguntas: [
      { id: 'defensores-1', escena: 1, pregunta: '¿De dónde saca sus regimientos la Guardia Imperial?', opciones: ['De los mundos que entrenan y entregan tropas al Imperium', 'De los capítulos de Marines Espaciales', 'De la escolta personal del Emperador'], porque: 'La [[astra-militarum|Guardia Imperial]] o Astra Militarum reúne a soldados corrientes que suelen acabar luchando muy lejos de casa.' },
      { id: 'defensores-2', escena: 3, pregunta: '¿Qué es un capítulo de Marines Espaciales?', opciones: ['Una hermandad de unos mil guerreros', 'Un regimiento de soldados de Cadia', 'Una orden de la Iglesia imperial', 'La tripulación de un tanque'], porque: 'Cada capítulo tiene tradiciones y colores propios. Los Ultramarines se reconocen por sus armaduras azules.' },
      { id: 'defensores-3', escena: 4, pregunta: '¿Quién forma la escolta personal del Emperador?', opciones: ['Los Adeptus Custodes', 'Los Ultramarines', 'La Guardia Imperial', 'Las Hermanas de Batalla'], porque: 'Preparar a un solo [[custodes|Custodio]] para proteger al Emperador lleva décadas.' },
      { id: 'defensores-4', escena: 5, pregunta: '¿Cómo terminó Alicia Dominica la guerra contra Vandire?', opciones: ['Mató al tirano que había jurado proteger', 'Sacó a Vandire de Terra', 'Pidió refuerzos a los Ultramarines'], porque: 'Tras visitar el Trono Dorado con cinco compañeras, la jefa de la escolta volvió y decapitó a Vandire.' },
      { id: 'defensores-5', escena: 6, pregunta: '¿A qué se atribuyen los milagros de las Hermanas de Batalla?', opciones: ['A su fe en el Emperador', 'A los órganos de Marine que les implantan', 'A los músculos de su servoarmadura', 'A un pacto con el Caos'], porque: 'Las [[hermanas-de-batalla|Hermanas]] llevan armaduras y armas parecidas a las de los Marines, pero conservan su naturaleza humana.' },
    ],
  },
  {
    id: 'aeldari', titulo: 'Los Aeldari',
    escenas: [
      {
        titulo: 'Un pueblo a bordo', plano: [0.43, 0.56, 1.14],
        texto: 'Cuando nació [[slaanesh|Slaanesh]], miles de millones de [[aeldari|Aeldari]] murieron en un instante. Algunos habían visto venir la [[caida-aeldari|Caída]] y ya se habían marchado en naves tan grandes que las llaman [[mundos-astronave|mundos astronave]]. Sus habitantes se llaman Asuryani. Escaparon del primer grito de su enemigo, pero les queda un problema. Cuando mueran, Slaanesh estará esperando sus almas.',
        fuentes: ['es-ael', 'ej-asuryani'],
      },
      {
        titulo: 'Una vida para cada arte', plano: [0.27, 0.34, 1.85],
        texto: '¿Cómo evitas caer en los excesos que destruyeron tu civilización? Los Asuryani eligen una Senda y dedican décadas, a veces siglos, a una sola disciplina. Un artista puede dejar su oficio y empezar de cero como guerrero. Hasta en la guerra se especializan. Hay quienes aprenden a destruir tanques y quienes se entrenan para emboscar al enemigo desde la [[disformidad|disformidad]].',
        fuentes: ['es-ael', 'ej-asuryani'],
      },
      {
        titulo: 'Lo que hay que recuperar', plano: [0.54, 0.73, 2.5],
        texto: 'Imagina que un guerrero Asuryani cae en una emboscada y sus compañeros apenas tienen tiempo de recoger una cosa antes de retirarse.',
        adivina: {
          pregunta: '¿Qué crees que se llevarán para salvar su alma?',
          opciones: ['Una gema que lleva encima', 'El arma de su enemigo', 'Un trozo de la nave en que llegó'],
          cuenta: 'Al morir el guerrero, su alma queda atrapada en una [[piedras-espirituales|piedra espiritual]], fuera del alcance de Slaanesh. De vuelta en casa, sus compañeros pueden reunirla con las demás en el circuito infinito, una red de cristales en el corazón del mundo astronave.',
        },
        fuentes: ['ej-asuryani', 'ej-circuito'],
      },
      {
        titulo: 'Volver a llamar a los muertos', plano: [0.22, 0.56, 2.2],
        texto: 'En los [[mundos-astronave|mundos astronave]] hay más muertos que vivos. Cuando faltan brazos para defender la nave, los Asuryani ponen las almas de sus caídos en cuerpos de hueso espectral, un material que responde a la mente. Así, un guerrero muerto hace siglos puede volver a la batalla para defender a sus propios descendientes.',
        fuentes: ['es-ael', 'ej-asuryani', 'ej-circuito'],
      },
      {
        titulo: 'La Ciudad Siniestra', plano: [0.82, 0.61, 2.2],
        texto: 'Otros Aeldari viven en Commorragh, una ciudad oculta en la [[telarana|Telaraña]]. Son los [[drukhari|Drukhari]]. Slaanesh les va devorando el alma mientras aún viven. Descubrieron que el miedo y el dolor ajenos les devuelven parte de lo perdido. El alivio dura poco. Por eso salen una y otra vez a buscar cautivos y hacen cuanto pueden por mantenerlos vivos.',
        fuentes: ['ej-drukhari', 'ej-commorragh'],
      },
      {
        titulo: 'Un dios contra otro', plano: [0.54, 0.39, 1.65],
        texto: '¿Y si hubiera una forma de recuperar a los que Slaanesh ya devoró? Algunos Asuryani y Drukhari han unido fuerzas con esa esperanza. Se llaman Ynnari y veneran a Ynnead, el dios de los muertos, que aún no ha terminado de nacer. Creen que algún día podrá derrotar a [[slaanesh|Slaanesh]] y liberar a las víctimas de la Caída.',
        fuentes: ['es-ael', 'ej-asuryani'],
      },
    ],
    preguntas: [
      { id: 'aeldari-1', escena: 1, pregunta: '¿Dónde viven los Asuryani que escaparon de la Caída?', opciones: ['En naves gigantes llamadas mundos astronave', 'En las criptas de los necrones', 'En el palacio del Emperador', 'En Commorragh'], porque: 'Muchos habían partido en sus [[mundos-astronave|mundos astronave]] antes del nacimiento de Slaanesh. En Commorragh viven los Drukhari.' },
      { id: 'aeldari-2', escena: 2, pregunta: '¿Para qué siguen los Asuryani una Senda?', opciones: ['Para dominar sus impulsos concentrándose en una disciplina', 'Para cruzar la disformidad sin perderse', 'Para encontrar el planeta donde nació su especie'], porque: 'Una Senda puede ocupar siglos de una vida. Un Asuryani que ya domina un arte puede pasar a otro.' },
      { id: 'aeldari-3', escena: 3, pregunta: '¿Qué recoge una piedra espiritual al morir quien la lleva?', opciones: ['Su alma', 'Su última orden', 'La energía de su arma', 'La luz del Astronomicón'], porque: 'La [[piedras-espirituales|piedra]] mantiene el alma a salvo de Slaanesh. Después puede volver al circuito infinito de su nave.' },
      { id: 'aeldari-4', escena: 5, pregunta: '¿Por qué buscan cautivos los Drukhari?', opciones: ['Su sufrimiento repone parte del alma que les quita Slaanesh', 'Necesitan soldados para custodiar el Trono Dorado', 'Quieren enseñarles a seguir una Senda'], porque: 'Ni siquiera en la [[telarana|Telaraña]] están a salvo. El efecto del dolor ajeno es pasajero y pronto necesitan más víctimas.' },
      { id: 'aeldari-5', escena: 6, pregunta: '¿En quién confían los Ynnari para derrotar a Slaanesh?', opciones: ['En Ynnead, el dios de los muertos', 'En el Rey Silente', 'En el Emperador', 'En los C’tan'], porque: 'La esperanza de liberar las almas perdidas en la [[caida-aeldari|Caída]] ha reunido a Asuryani y Drukhari en un mismo culto.' },
    ],
  },
  {
    id: 'necrones', titulo: 'Los necrones',
    escenas: [
      {
        titulo: 'Debajo de tu ciudad', plano: [0.4, 0.43, 1.5],
        texto: 'Tu familia lleva generaciones en el mismo planeta. Un día se abren unas puertas bajo la ciudad y de ellas salen filas de esqueletos metálicos. Desde su punto de vista, el intruso eres tú. Vives en un [[mundos-necropolis|mundo necrópolis]]. Cuando los [[necrones|necrones]] se encerraron allí para el [[gran-sueno|Gran Sueño]], la humanidad ni siquiera existía.',
        fuentes: ['es-nec', 'ej-criptas', 'gh-nec'],
      },
      {
        titulo: 'Quién sigue ahí dentro', plano: [0.21, 0.76, 2.1],
        texto: 'La biotransferencia, el paso de la carne al metal, les costó el alma a todos. Pero el trato con los [[ctan|C’tan]] dejó una diferencia cruel. Los soldados rasos apenas conservan voluntad propia. Los nobles aún recuerdan quiénes eran y mandan sobre dinastías enteras. Tras millones de años de encierro, algunos se han despertado con obsesiones que rayan en la locura.',
        fuentes: ['wc-bio', 'es-nec'],
      },
      {
        titulo: 'El mismo soldado dos veces', plano: [0.86, 0.76, 2.2],
        texto: 'Logras abatir a un guerrero y, mientras apuntas al siguiente, el primero se levanta. El metal viviente repara los daños. Si el destrozo es demasiado grande, el cuerpo puede desvanecerse y regresar a la tumba para que lo reparen allí. El [[imperium|Imperium]] tardó años en hacerse con unos restos que pudiera estudiar.',
        fuentes: ['es-nec', 'ej-criptas'],
      },
      {
        titulo: 'Dos señores para una galaxia', plano: [0.5, 0.78, 2.35],
        texto: 'El [[rey-silente|Rey Silente]] ha vuelto de su exilio para reunir a los suyos. Pero [[imotekh|Imotekh]], el Señor de la Tormenta, ya manda sobre la poderosa dinastía Sautekh y se niega a reconocer su autoridad. Las demás dinastías han tomado partido. En la región llamada Nexo Paria, los ejércitos de ambos bandos se hacen la guerra.',
        fuentes: ['ej-dinastias', 'ej-nexo'],
      },
      {
        titulo: 'La última sala del museo', plano: [0.47, 0.57, 1.15],
        texto: 'A otro noble, [[trazyn|Trazyn el Infinito]], le obsesiona conservar la historia. En su museo de Solemnace puedes ver un enjambre de [[tiranidos|tiránidos]] a punto de arrasar un puesto imperial. Las garras están suspendidas en el aire. Ni una sola criatura se mueve.',
        adivina: {
          pregunta: '¿Qué crees que usó Trazyn para recrear la invasión?',
          opciones: ['Los propios invasores, atrapados en el tiempo', 'Estatuas de metal viviente', 'Los recuerdos de un soldado imperial'],
          cuenta: 'Trazyn capturó toda una fuerza de invasión y la dejó inmóvil en pleno desembarco. Hasta dedicó casi un siglo a rehidratar al enorme monstruo que la dirigía para poder exponerlo. En el siguiente tema conocerás a esas criaturas en movimiento.',
        },
        fuentes: ['ej-museo', 'ej-senores'],
      },
    ],
    preguntas: [
      { id: 'necrones-1', escena: 1, pregunta: '¿Qué esconde un mundo necrópolis bajo su superficie?', opciones: ['Criptas donde duermen ejércitos necrones', 'Un mundo astronave de los Aeldari', 'Una copia del Trono Dorado'], porque: 'Otros pueblos han colonizado [[mundos-necropolis|mundos necrópolis]] durante el Gran Sueño sin sospechar que ya tenían dueños.' },
      { id: 'necrones-2', escena: 2, pregunta: '¿Quiénes conservaron más voluntad propia tras la biotransferencia?', opciones: ['Los nobles necrones', 'Los soldados rasos', 'Todos por igual'], porque: 'Todos perdieron el alma. Los de mayor rango conservaron buena parte de su mente y siguen dando las órdenes.' },
      { id: 'necrones-3', escena: 3, pregunta: '¿Cómo puede volver al combate un guerrero necrón abatido?', opciones: ['Su cuerpo de metal viviente puede repararse', 'Un psíquico le devuelve el alma', 'Se alimenta del dolor del enemigo', 'Un compañero le presta su piedra espiritual'], porque: 'Si el daño es demasiado grave para repararlo en el campo de batalla, el cuerpo puede volver a la tumba.' },
      { id: 'necrones-4', escena: 4, pregunta: '¿Por qué lucha Imotekh contra el Rey Silente?', opciones: ['Rechaza su autoridad sobre las dinastías', 'Quiere devolver el mando a los C’tan', 'Quiere proteger a los Ancestrales'], porque: '[[imotekh|Imotekh]] ya gobierna la dinastía Sautekh. La disputa por el mando se convirtió en una guerra civil.' },
      { id: 'necrones-5', escena: 5, pregunta: '¿Qué hace tan peculiar el museo de Trazyn?', opciones: ['Expone a los protagonistas reales de las batallas', 'Solo conserva armas de los humanos', 'Guarda las almas que perdieron los necrones'], porque: '[[trazyn|Trazyn]] llegó a capturar una fuerza tiránida para exhibirla en pleno desembarco.' },
    ],
  },
];
