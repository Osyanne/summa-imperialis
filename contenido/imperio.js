// IV–VI. De la guerra civil a la vida cotidiana en el Imperium.
export const temasImperio = [
  {
    id: 'herejia-de-horus', titulo: 'La Herejía de Horus',
    escenas: [
      {
        titulo: 'El sueño de Horus', plano: [0.83, 0.31, 2.15],
        texto: 'En una luna de Davin, una espada maldita dejó a [[horus|Horus]] al borde de la muerte. Sus hombres lo llevaron a un templo. Allí, un sacerdote del [[caos|Caos]] llamado Erebus tomó el aspecto de un amigo muerto y le mostró un futuro en el que su padre reinaba como un dios y había desechado a sus hijos. Horus aceptó el poder de los dioses para impedirlo.',
        fuentes: ['imp-davin', 'wc-hijos'],
      },
      {
        titulo: 'El aviso de Magnus', plano: [0.21, 0.22, 1.95],
        texto: '[[magnus|Magnus el Rojo]], otro de los [[primarcas|primarcas]], descubrió la traición. Para avisar a su padre cuanto antes, envió su mente a [[terra|Terra]]. Atravesó de golpe las defensas del palacio y destrozó la entrada secreta a la [[telarana|Telaraña]]. Por la brecha se colaron los demonios. Ahora el Emperador tenía una guerra debajo de su propia casa.',
        fuentes: ['imp-magnus', 'imp-mil', 'wg-emp'],
      },
      {
        titulo: 'Fuego sobre los propios', plano: [0.16, 0.84, 2.1],
        texto: 'Aun en las Legiones que se sumaron a la rebelión quedaban [[marines-espaciales|Marines Espaciales]] fieles al Emperador. Horus los mandó a combatir en [[isstvan|Isstvan III]] y luego bombardeó el planeta desde sus propias naves. Algunos sobrevivieron y resistieron semanas. Un capitán, Nathaniel Garro, logró escapar para dar la alarma.',
        fuentes: ['imp-isstvan', 'imp-garro', 'imp-tarvitz'],
      },
      {
        titulo: 'Llegan los refuerzos', plano: [0.45, 0.68, 2.2],
        texto: 'Siete Legiones acudieron a castigar a Horus en otro mundo del mismo sistema, [[isstvan|Isstvan V]]. Tres desembarcaron primero y se lanzaron contra sus fortificaciones. Tras horas de combate, los supervivientes vieron aterrizar a las otras cuatro a sus espaldas. Por fin podrían replegarse y dejar que sus hermanos tomaran el relevo.',
        adivina: {
          pregunta: '¿Qué crees que hicieron las cuatro Legiones recién llegadas?',
          opciones: ['Abrir fuego contra las tres primeras', 'Asaltar la fortaleza de Horus', 'Evacuar a los heridos'],
          cuenta: 'Las cuatro ya servían a Horus. Atrapadas entre dos fuegos, las tres Legiones leales quedaron destrozadas. En plena batalla, el primarca Fulgrim mató a su hermano Ferrus Manus. Aquel día pasó a la historia como la Masacre del Desembarco.',
        },
        fuentes: ['imp-isstvan', 'imp-garro', 'wc-hh'],
      },
      {
        titulo: 'Escudos abajo', plano: [0.71, 0.41, 2.0],
        texto: 'Nueve Legiones se rebelaron en la [[herejia|Herejía de Horus]]. Tras años de guerra, sus ejércitos abrieron brecha en los muros del palacio de Terra. Entonces Horus supo que venían refuerzos imperiales. Le quedaban días. Bajó los escudos de su nave para tentar a su padre a subir a bordo y decidir la guerra en un duelo.',
        fuentes: ['wc-hh', 'wc-terra'],
      },
      {
        titulo: 'El futuro que quiso evitar', plano: [0.5, 0.5, 1.05],
        texto: '[[sanguinius|Sanguinius]] llegó antes que su padre. Horus mató a su hermano y luego hirió de muerte al [[emperador|Emperador]]. Su padre aún tuvo fuerzas para vencerlo. Horus murió y los leales llevaron al Emperador de vuelta a Terra, al [[trono-dorado|Trono Dorado]]. Con el tiempo, la humanidad empezó a rezarle. La rebelión de Horus había hecho realidad la visión de Davin.',
        fuentes: ['imp-angel', 'wc-hh', 'wc-hijos'],
      },
    ],
    preguntas: [
      { id: 'herejia-1', escena: 1, pregunta: '¿Qué futuro le mostró Erebus a Horus en Davin?', opciones: ['Su padre gobernaba como un dios y había apartado a sus hijos', 'Magnus ocupaba el Trono Dorado', 'Horus y sus hermanos gobernaban juntos', 'Los orkos habían conquistado Terra'], porque: 'Erebus aprovechó el temor de [[horus|Horus]] a que el Emperador se deshiciera de sus hijos cuando ya no le hicieran falta.' },
      { id: 'herejia-2', escena: 2, pregunta: '¿Qué rompió Magnus al intentar dar la alarma?', opciones: ['La entrada del palacio a la Telaraña', 'Los escudos de la nave de Horus', 'El faro que guía a las naves', 'Las murallas de Isstvan V'], porque: 'Al abrirse paso hasta su padre, [[magnus|Magnus]] dejó una brecha por la que pudieron entrar los demonios.' },
      { id: 'herejia-3', escena: 3, pregunta: '¿Por qué bombardeó Horus a sus propias tropas en Isstvan III?', opciones: ['Para eliminar a quienes seguían fieles al Emperador', 'Para impedir que capturaran a Magnus', 'Para ocultar la llegada de sus refuerzos', 'Para destruir una entrada a la Telaraña'], porque: 'Las Legiones rebeldes aún tenían hombres leales a Terra. Horus los envió a la superficie para deshacerse de ellos.' },
      { id: 'herejia-4', escena: 4, pregunta: '¿Qué trampa esperaba a las tres primeras Legiones en Isstvan V?', opciones: ['Sus refuerzos estaban del lado de Horus', 'Sus naves se habían quedado sin escudos', 'El planeta estaba vacío', 'Los defensores habían huido a Terra'], porque: 'Las cuatro Legiones de la segunda oleada dispararon contra las tres primeras. En [[isstvan|Isstvan V]] los leales quedaron entre dos fuegos.' },
      { id: 'herejia-5', escena: 5, pregunta: '¿Por qué bajó Horus los escudos de su nave sobre Terra?', opciones: ['Para provocar un duelo antes de que llegaran refuerzos imperiales', 'Para que su flota pudiera retirarse', 'Para ofrecer su rendición', 'Para abrir un paso a la Telaraña'], porque: 'Horus tenía poco tiempo. El Emperador aceptó el desafío y la guerra se decidió a bordo de la nave.' },
    ],
  },
  {
    id: 'disformidad-caos', titulo: 'La disformidad y el Caos',
    escenas: [
      {
        titulo: 'El tercer ojo', plano: [0.44, 0.38, 1.65],
        texto: 'Sube a una nave imperial. En cuanto el motor abre paso a la [[disformidad|disformidad]], el navegante abre un tercer ojo. Con él ve las corrientes de esa dimensión y traza el rumbo guiándose por la luz del [[astronomicon|Astronomicón]]. Cuando la nave vuelve al espacio real, puedes estar a años luz de donde entraste.',
        fuentes: ['imp-viajes', 'imp-navegantes'],
      },
      {
        titulo: 'Al otro lado del casco', plano: [0.77, 0.22, 2.25],
        texto: 'Mientras viajas, el [[campo-geller|campo Geller]] mantiene a los demonios fuera de la nave. ¿De dónde salen? En la disformidad, lo que sienten los vivos toma forma. Las emociones de incontables generaciones han dado vida a los cuatro grandes dioses del [[caos|Caos]]. Cada uno se ganó a una de las Legiones que se rebelaron contra el Emperador.',
        fuentes: ['imp-viajes', 'imp-geller', 'imp-dioses', 'es-caos'],
      },
      {
        titulo: 'Un instante sin dolor', plano: [0.67, 0.47, 2.2],
        texto: 'A los Devoradores de Mundos les implantaron en el cerebro los Clavos del Carnicero. Les provocaban un dolor que solo cedía cuando se dejaban llevar por la ira. Imagina lo que suponía para ellos que terminase una batalla. Acabaron entregados a [[khorne|Khorne]], el Dios de la Sangre, a quien alimenta la violencia de ambos bandos.',
        fuentes: ['imp-devoradores', 'imp-dioses'],
      },
      {
        titulo: 'La flota enferma', plano: [0.24, 0.87, 2.15],
        texto: 'Camino de Terra, la flota de la Guardia de la Muerte quedó atrapada en la disformidad. Una plaga se extendió de nave en nave. Desesperado por salvar a sus hombres, su primarca Mortarion se rindió a [[nurgle|Nurgle]], el dios de la enfermedad. Sus guerreros siguen pudriéndose dentro de la armadura. Lo que desapareció fue el dolor.',
        fuentes: ['imp-plaga', 'imp-guardia', 'imp-dioses'],
      },
      {
        titulo: 'El hechizo de Ahriman', plano: [0.19, 0.2, 2.3],
        texto: 'Los Mil Hijos, la Legión de [[magnus|Magnus]], cayeron en manos de [[tzeentch|Tzeentch]], dios del cambio y la hechicería. Sus cuerpos mutaban sin control. Uno de sus hechiceros, Ahriman, decidió salvar a sus hermanos con un hechizo tan poderoso que detendría para siempre las mutaciones.',
        adivina: {
          pregunta: '¿Qué crees que les pasó a muchos de los Mil Hijos?',
          opciones: ['Se volvieron polvo dentro de la armadura', 'Recuperaron su cuerpo de antes', 'Aprendieron a elegir sus mutaciones'],
          cuenta: 'El hechizo funcionó de la peor manera posible. Los hechiceros más poderosos conservaron sus cuerpos. Muchos de sus hermanos quedaron reducidos a polvo, con el alma atrapada en la armadura. Todavía marchan a la guerra cuando un hechicero se lo ordena.',
        },
        fuentes: ['imp-mil', 'imp-rubrica', 'imp-dioses'],
      },
      {
        titulo: 'El volumen perfecto', plano: [0.5, 0.48, 1.1],
        texto: 'Los Hijos del Emperador querían ser guerreros perfectos. [[slaanesh|Slaanesh]], el dios del exceso que nació de la [[caida-aeldari|Caída de los Aeldari]], les ofreció más fuerza, más velocidad y sensaciones cada vez más intensas. Algunos se hicieron sustituir la boca por un generador de sonido. Hoy sus Marines Ruidosos pueden romperte los huesos con una descarga de sus armas sónicas.',
        fuentes: ['imp-ruido', 'es-ael', 'imp-dioses'],
      },
    ],
    preguntas: [
      { id: 'caos-1', escena: 2, pregunta: '¿Qué protege a la tripulación de los demonios durante el viaje?', opciones: ['El campo Geller', 'El Astronomicón', 'El tercer ojo del navegante', 'El motor de la nave'], porque: 'El faro y el navegante sirven para orientarse. El [[campo-geller|campo Geller]] mantiene a los depredadores al otro lado del casco.' },
      { id: 'caos-2', escena: 3, pregunta: '¿Qué empujaba a los Devoradores de Mundos hacia Khorne?', opciones: ['La ira aliviaba el dolor de sus implantes', 'Buscaban una cura para las mutaciones', 'Querían dominar la hechicería', 'Les habían prometido la inmortalidad'], porque: 'Los Clavos del Carnicero los empujaban a pelear. Cada batalla daba más poder a [[khorne|Khorne]].' },
      { id: 'caos-3', escena: 4, pregunta: '¿A quién se rindió Mortarion cuando enfermó su flota?', opciones: ['A Nurgle', 'A Khorne', 'A Slaanesh', 'A Tzeentch'], porque: '[[nurgle|Nurgle]] libró del sufrimiento a la Guardia de la Muerte. Sus hombres siguen llevando la enfermedad a todas partes.' },
      { id: 'caos-4', escena: 5, pregunta: '¿Qué quedó de muchos Mil Hijos tras el hechizo de Ahriman?', opciones: ['Polvo y un alma encerrada en la armadura', 'Un cuerpo libre de toda mutación', 'Una mente capaz de controlar la flota', 'Un tercer ojo para ver la disformidad'], porque: 'La Legión de [[tzeentch|Tzeentch]] dejó de sufrir aquellas mutaciones. Muchos de sus guerreros perdieron el cuerpo en el proceso.' },
      { id: 'caos-5', escena: 6, pregunta: '¿Qué ambición aprovechó Slaanesh para atraer a los Hijos del Emperador?', opciones: ['Ser guerreros perfectos', 'Vengarse de los Aeldari', 'Escapar de una plaga', 'Acabar con la hechicería'], porque: 'La búsqueda de la perfección se convirtió en una obsesión por sensaciones cada vez más intensas. Ese es el terreno de [[slaanesh|Slaanesh]].' },
    ],
  },
  {
    id: 'imperio-hoy', titulo: 'El Imperio hoy',
    escenas: [
      {
        titulo: 'La ciudad vertical', plano: [0.45, 0.48, 1.15],
        texto: 'Vuelve al presente. En el planeta Necromunda, miles de millones de personas viven y trabajan en una sola ciudad colmena, la Colmena Primus. Sus fábricas producen desde piezas para rifles láser hasta cucharas. Por encima de las nubes tóxicas viven los nobles. Un muro separa su barrio del resto de la ciudad. Acercarte sin permiso puede costarte la vida.',
        fuentes: ['imp-colmena', 'imp-puerto'],
      },
      {
        titulo: 'El dios que prohibió los dioses', plano: [0.71, 0.35, 2.2],
        texto: 'En una plaza de la colmena, una estatua gigantesca sostiene la cúpula. Se supone que representa al [[emperador|Emperador]]. Hace diez mil años, la [[verdad-imperial|Verdad Imperial]] enseñaba que los dioses no existían. Hoy, la Iglesia del Imperium, la [[eclesiarquia|Eclesiarquía]], predica que el hombre que mandó enseñar aquello es un dios.',
        fuentes: ['imp-colmena', 'imp-fe', 'wc-hh'],
      },
      {
        titulo: 'El credo de Marte', plano: [0.17, 0.25, 2.1],
        texto: 'En un taller del [[mechanicum|Adeptus Mechanicus]], el encargado de cuidar las máquinas es un sacerdote. Sigue ritos para que todo funcione y adora al Dios Máquina. ¿Cómo lo consiente la Iglesia? La vieja alianza con Marte sigue en pie. La Eclesiarquía acepta que el Omnissiah, la encarnación del Dios Máquina, es el propio Emperador.',
        fuentes: ['es-mec', 'imp-ritos', 'sp-marte'],
      },
      {
        titulo: 'La cuenta de Terra', plano: [0.24, 0.76, 1.95],
        texto: '¿Cuánto le debe tu planeta a Terra? El Administratum, la enorme burocracia del [[imperium|Imperium]], calcula qué puede aportar cada mundo a la guerra. A uno le exige mineral, a otro alimentos, a otro soldados. Si el gobernador incumple la entrega de ese tributo, el [[diezmo|diezmo imperial]], puede pagarlo con la vida.',
        fuentes: ['imp-diezmo', 'imp-deposito', 'wc-hh'],
      },
      {
        titulo: 'El almacén lleno', plano: [0.88, 0.74, 2.25],
        texto: 'Hay un planeta que sirve de almacén, el depósito AN06.01. Durante años llegaron allí suministros que otras flotas recogían para llevar al frente. Un día esas flotas dejaron de venir. Las entregas siguieron durante siglos, hasta que las cajas cubrieron el planeta. En la serie «The Tithes» llega un cargamento de munición.',
        adivina: {
          pregunta: '¿Qué crees que hacen los funcionarios con la munición?',
          opciones: ['Registrar la entrega y destruirla', 'Devolverla al mundo que la envió', 'Repartirla entre los soldados del planeta'],
          cuenta: 'Anotan que se pagó el diezmo, dan las gracias y destruyen la carga. También dejan constancia de la destrucción. En el frente escasea la munición. En los registros del depósito, todo está en orden.',
        },
        fuentes: ['imp-deposito', 'imp-balas'],
      },
      {
        titulo: 'Cuando llega la Nave Negra', plano: [0.62, 0.74, 1.85],
        texto: 'Hay otro diezmo que puedes pagar en persona. Si descubren que eres [[psiquicos|psíquico]], pueden encerrarte hasta que llegue una Nave Negra a llevarte a [[terra|Terra]]. Algunos reciben instrucción para transmitir mensajes entre las estrellas o combatir en el frente. Otros acaban alimentando el [[trono-dorado|Trono Dorado]]. Así mantiene vivo el Imperium al dios al que reza.',
        fuentes: ['imp-naves', 'imp-balas', 'wc-hh', 'wk-en'],
      },
    ],
    preguntas: [
      { id: 'imperio-1', escena: 1, pregunta: '¿Qué separa el muro de la Colmena Primus?', opciones: ['El barrio de los nobles y el resto de la ciudad', 'Las fábricas de armas y las de utensilios', 'Dos planetas del Imperium', 'Los templos de los cuarteles'], porque: 'En Necromunda, los nobles viven en lo alto. El muro mantiene lejos a los trabajadores de la colmena.' },
      { id: 'imperio-2', escena: 2, pregunta: '¿Qué enseña hoy la Eclesiarquía sobre el Emperador?', opciones: ['Que es un dios', 'Que los dioses no existen', 'Que fue el primer primarca', 'Que lo creó el Dios Máquina'], porque: 'La Iglesia convirtió en dios a quien había ordenado difundir la [[verdad-imperial|Verdad Imperial]].' },
      { id: 'imperio-3', escena: 3, pregunta: '¿Por qué tolera la Iglesia el culto de Marte?', opciones: ['Acepta que el Omnissiah es el Emperador', 'Cree que todos los dioses son iguales', 'Marte abandonó sus ritos', 'Los tecnosacerdotes gobiernan la Iglesia'], porque: 'Esta interpretación permite que los sacerdotes del [[mechanicum|Mechanicus]] conserven su culto dentro del Imperium.' },
      { id: 'imperio-4', escena: 4, pregunta: '¿Quién calcula lo que debe aportar cada planeta a la guerra?', opciones: ['El Administratum', 'La Eclesiarquía', 'Los navegantes', 'Los nobles de Necromunda'], porque: 'El [[diezmo|diezmo]] varía según la capacidad del mundo. Puede pagarse con alimentos, mineral o incluso reclutas.' },
      { id: 'imperio-5', escena: 6, pregunta: '¿A quiénes recogen las Naves Negras?', opciones: ['A los psíquicos', 'A los nobles de las colmenas', 'A los gobernadores que no pagan', 'A los tecnosacerdotes de Marte'], porque: 'Los llevan a Terra. A algunos los entrenan para servir al Imperium y a otros los sacrifican en el [[trono-dorado|Trono Dorado]].' },
    ],
  },
];

export const fichasImperio = [
  {
    id: 'magnus', nombre: 'Magnus el Rojo', en: 'Magnus the Red', tipo: 'personaje',
    resumen: 'Primarca de los Mil Hijos. Intentó delatar a Horus y acabó en su bando.',
    texto: 'Incluso entre los [[primarcas|primarcas]] destacaba por su poder mental. Al intentar avisar de la traición de Horus destrozó la entrada a la [[telarana|Telaraña]]. El Emperador mandó a los Lobos Espaciales a arrestarlo. En lugar de llevarlo a Terra, arrasaron su mundo, Prospero. Magnus y sus hombres huyeron a la disformidad. Hoy sirven a [[tzeentch|Tzeentch]].',
    ver: ['primarcas', 'psiquicos', 'telarana', 'tzeentch'], fuentes: ['imp-magnus', 'imp-mil', 'imp-garro'],
  },
  {
    id: 'sanguinius', nombre: 'Sanguinius', en: 'Sanguinius', tipo: 'personaje',
    resumen: 'Primarca de los Ángeles Sangrientos, muerto a manos de su hermano Horus.',
    texto: 'Defendió el palacio de [[terra|Terra]] y subió a la nave de [[horus|Horus]] para enfrentarse a él. El recuerdo de aquel duelo sigue vivo en la sangre de sus descendientes. Cuando un Ángel Sangriento sucumbe a la Rabia Negra, revive los últimos momentos de Sanguinius como si fueran suyos.',
    ver: ['horus', 'herejia', 'primarcas', 'marines-espaciales'], fuentes: ['imp-angel', 'imp-rabia', 'wc-terra'],
  },
  {
    id: 'isstvan', nombre: 'Sistema de Isstvan', en: 'Isstvan System, Istvaan', tipo: 'lugar',
    resumen: 'Dos planetas y dos traiciones al comienzo de la Herejía de Horus.',
    texto: 'En Isstvan III, [[horus|Horus]] intentó eliminar a los soldados de las Legiones rebeldes que aún obedecían al Emperador. Cuando se corrió la voz, preparó una trampa en Isstvan V. Allí los Manos de Hierro, los Salamandras y la Guardia del Cuervo perdieron a tantos guerreros que se los conoce como las Legiones Quebradas.',
    ver: ['horus', 'herejia', 'marines-espaciales'], fuentes: ['imp-isstvan', 'imp-garro', 'imp-tarvitz'],
  },
  {
    id: 'khorne', nombre: 'Khorne', en: 'Khorne, the Blood God', tipo: 'personaje',
    resumen: 'Dios del Caos de la ira y la violencia, venerado por los Devoradores de Mundos.',
    texto: 'Se lo representa en un trono de latón sobre una montaña de cráneos. Para complacerlo basta derramar sangre, incluso la de sus propios fieles. Angron y su Legión, los Devoradores de Mundos, encontraron en la furia de la batalla un alivio al dolor que les causaban sus implantes.',
    ver: ['caos', 'nurgle', 'tzeentch', 'slaanesh'], fuentes: ['imp-devoradores', 'imp-dioses'],
  },
  {
    id: 'nurgle', nombre: 'Nurgle', en: 'Nurgle, the Plague God', tipo: 'personaje',
    resumen: 'Dios del Caos de la enfermedad y la descomposición. La Guardia de la Muerte le sirve.',
    texto: 'Lo que sus enemigos llaman plagas, sus seguidores lo reciben como regalos. Los guerreros de la Guardia de la Muerte resisten heridas que matarían a cualquier otro soldado. Cubiertos de infecciones y mutaciones, avanzan encantados de compartir los dones de su dios.',
    ver: ['caos', 'khorne', 'tzeentch', 'slaanesh'], fuentes: ['imp-plaga', 'imp-guardia', 'imp-dioses'],
  },
  {
    id: 'tzeentch', nombre: 'Tzeentch', en: 'Tzeentch, the Changer of Ways', tipo: 'personaje',
    resumen: 'Dios del Caos del cambio, las intrigas y la hechicería, patrón de los Mil Hijos.',
    texto: 'Se alimenta de la esperanza de que mañana las cosas sean de otra manera. Sus seguidores buscan secretos con los que cambiar su destino. El hechicero Ahriman lleva milenios buscando la forma de devolver el cuerpo a los guerreros de [[magnus|Magnus]] que él mismo convirtió en polvo.',
    ver: ['caos', 'magnus', 'khorne', 'nurgle', 'slaanesh'], fuentes: ['imp-dioses', 'imp-mil', 'imp-rubrica'],
  },
  {
    id: 'campo-geller', nombre: 'Campo Geller', en: 'Geller Field, Gellar Field', tipo: 'concepto',
    resumen: 'La barrera que protege a una nave imperial de los seres de la disformidad.',
    texto: 'El [[astronomicon|Astronomicón]] puede brillar con toda su fuerza y la tripulación seguir en peligro. El faro sirve para encontrar el camino. Del generador del campo Geller depende que las criaturas de la [[disformidad|disformidad]] se queden fuera durante la travesía.',
    ver: ['disformidad', 'astronomicon', 'caos'], fuentes: ['imp-viajes', 'imp-geller'],
  },
  {
    id: 'diezmo', nombre: 'Diezmo imperial', en: 'Imperial Tithe', tipo: 'concepto',
    resumen: 'El tributo en recursos y personas que exige el Imperium a sus mundos.',
    texto: 'Las necesidades de la guerra dictan lo que el Administratum pide a cada planeta. Puede exigirle que llene las bodegas de una flota de transporte o que reúna soldados para el frente. Hasta los [[marines-espaciales|Marines Espaciales]], exentos de la mayoría de los tributos, deben entregar parte de su semilla genética.',
    ver: ['imperium', 'psiquicos', 'marines-espaciales'], fuentes: ['imp-diezmo', 'imp-balas', 'imp-naves'],
  },
  {
    id: 'eclesiarquia', nombre: 'Eclesiarquía', en: 'Ecclesiarchy, Adeptus Ministorum', tipo: 'faccion',
    resumen: 'La Iglesia del Imperium, encargada de predicar la fe en el Dios Emperador.',
    texto: 'A sus predicadores les toca difundir el culto al [[emperador|Emperador]]. A las Hermanas de Batalla, estrechamente ligadas a la Iglesia, les toca defender sus santuarios. En la [[gran-cruzada|Gran Cruzada]], creer lo que hoy predican los sacerdotes habría supuesto desafiar al propio Emperador.',
    ver: ['imperium', 'emperador', 'verdad-imperial', 'mechanicum'], fuentes: ['imp-fe', 'imp-hermanas', 'wc-hh'],
  },
];

const oficial = (nombre, ruta, idioma = 'en-gb') => ({
  nombre: `Warhammer Community: ${nombre}`, url: `https://www.warhammer-community.com/${idioma}/articles/${ruta}/`, tipo: 'oficial',
});
const prensa = (nombre, ruta) => ({
  nombre: `Bell of Lost Souls: ${nombre}`, url: `https://www.belloflostsouls.net/${ruta}.html`, tipo: 'prensa',
});

export const fuentesImperio = {
  'imp-davin': oficial('How Davin Put the Warmaster on the Path to Heresy', 'OtgmU492/the-horus-heresy-how-davin-put-the-warmaster-on-the-path-to-heresy'),
  'imp-magnus': oficial('The Thousand Sons Know More Than You', 'CgKQT7yy/legions-of-the-horus-heresy-the-thousand-sons-know-more-than-you'),
  'imp-isstvan': oficial('The Tragic Tale of the Dropsite Massacre', '5b3wkzet/the-horus-heresy-the-tragic-tale-of-the-dropsite-massacre'),
  'imp-garro': oficial('Traitor Lore – How the Trap Was Set', 'w3jmtzfv/traitor-lore-how-the-trap-was-set'),
  'imp-tarvitz': oficial('Saul Tarvitz, the First Loyalist', 'zl9wmpdq/saul-tarvitz-the-first-loyalist'),
  'imp-angel': oficial('Getting Started with Black Library – Blood Angels', 'ez25yiCb/getting-started-with-black-library-blood-angels'),
  'imp-rabia': oficial('Blood Angels Lore Focus – The Flaw', 'p6i3mtg0/blood-angels-lore-focus-the-flaw'),
  'imp-viajes': prensa('5 Methods of Space Travel in the Grimdark', '2026/01/warhammer-40k-5-methods-of-space-travel-in-the-grimdark'),
  'imp-navegantes': prensa('Brave the Warp with the Navigators', '2026/01/warhammer-40k-navigators-the-paternova'),
  'imp-geller': prensa('The Lore of Rogue Trader', '2018/09/40k-the-lore-of-rogue-trader'),
  'imp-dioses': prensa('The Gods of Chaos', '2026/01/warhammer-40k-chaos-gods-rundown'),
  'imp-devoradores': oficial('World Eaters, from Painting to Lore', 'xixjivoy/starting-a-world-eaters-army-in-warhammer-40000-everything-you-need-to-know-from-painting-to-lore'),
  'imp-plaga': oficial('Death Guard and Divination', 'uNuTJbvC/death-guard-and-divination'),
  'imp-guardia': oficial('Death Guard, from Painting to Lore', 'xixjivoy/starting-a-death-guard-army-in-warhammer-40000-everything-you-need-to-know-from-painting-to-lore'),
  'imp-mil': oficial('Thousand Sons, from Painting to Lore', 'jyv0zxf6/starting-a-thousand-sons-army-in-warhammer-40000-everything-you-need-to-know-from-painting-to-lore'),
  'imp-rubrica': oficial('Guía de facción de los Mil Hijos', 'ka6kjyka/guia-de-faccion-de-warhammer-40000-mil-hijos', 'es-es'),
  'imp-ruido': oficial('Guía de los Hijos del Emperador', 'hsqlxqbs/como-crear-un-ejercito-de-los-hijos-del-emperador-en-warhammer-40000-todo-lo-que-necesitas-saber-de-la-pintura-al-trasfondo', 'es-es'),
  'imp-colmena': oficial('Apocrypha Necromundus – Hive City', '4jhmfkvd/apocrypha-necromundus-hive-city'),
  'imp-puerto': oficial('Apocrypha Necromundus – Port Mad Dog', 'vMHWgJ1z/apocrypha-necromundus-port-mad-dog'),
  'imp-fe': oficial('Warhammer Art Through the Years – Adepta Sororitas', 'bxqtyr5v/warhammer-art-through-the-years-adepta-sororitas'),
  'imp-hermanas': oficial('Adepta Sororitas, from Painting to Lore', 'PFyXcQCJ/starting-an-adepta-sororitas-army-in-warhammer-40000-everything-you-need-to-know-from-painting-to-lore'),
  'imp-ritos': oficial('Warhammer Art Through the Years – Adeptus Mechanicus', 'vluhyona/warhammer-art-through-the-years-adeptus-mechanicus'),
  'imp-diezmo': oficial('Get a Taste of The Tithes', '5QhZkTjt/get-a-taste-of-the-tithes-the-next-animation-on-warhammer'),
  'imp-naves': oficial('The Tithes – Custodes Don’t Ask Twice', 'TBbxxG5O/the-tithes-episode-2-custodes-dont-ask-twice'),
  'imp-balas': oficial('The Tithes – Bullets', 'ihSPi17U/watch-the-trailer-for-the-tithes-episode-3'),
  'imp-deposito': oficial('The Tithes – Where Does the Tithe Go?', 'OUUCYSVP/the-tithes-episode-3-where-does-the-tithe-go'),
};
