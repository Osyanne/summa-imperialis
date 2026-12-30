// Las introducciones se leen antes del relato original. La pista de voz sigue
// correspondiendo al texto de apertura que se grabó para la escena.
export const contexto = {
  'guerra-en-el-cielo': 'Los [[necrontyr|necrontyr]] eran seres de carne y hueso. Su sol dañaba sus cuerpos y ni sus mejores médicos podían concederles una vida larga. Los [[ancestrales|Ancestrales]], viajeros capaces de moldear la vida y cruzar la galaxia por la [[telarana|Telaraña]], vivían tanto que parecían inmortales. ¿Qué ocurriría si se negaban a compartir ese secreto?',
  'gran-sueno': 'Los [[ctan|C’tan]] eran seres de energía que se alimentaban de las estrellas. Los necrontyr les dieron cuerpos de metal para hablar con ellos. A cambio recibieron cuerpos que duraban eternamente. La [[biotransferencia|biotransferencia]] dejó a la mayoría sin voluntad y a los C’tan saciados con las almas de un pueblo entero.',
  'era-oscura': 'Muchísimo después de que los [[necrones|necrones]] sellaran sus tumbas, los humanos salieron de [[terra|Terra]], la Tierra. Aún no había un Imperio que abasteciera sus colonias. Una expedición debía poder construir tractores o centrales eléctricas con los minerales que encontrara al llegar.',
  'era-conflictos': 'Las colonias dependían de rutas a través de la [[disformidad|disformidad]], una dimensión que permite recorrer distancias inmensas en poco tiempo. Imagina un planeta colmena que compra todos sus alimentos fuera. Una tormenta en esa ruta podía matarlo de hambre sin que nadie disparara.',
  unificacion: 'En una Tierra dividida entre señores de la guerra, el [[emperador|Emperador]], un humano con un poder psíquico extraordinario, conquistó el planeta. En sus laboratorios creó veinte líneas de [[primarcas|primarcas]], hijos de diseño genético destinados a mandar ejércitos. Una irrupción de la disformidad dispersó las cápsulas de los pequeños por mundos distintos. Quién provocó la dispersión es objeto de relatos enfrentados.',
  'caida-aeldari': 'Mientras la humanidad luchaba por sobrevivir, los [[aeldari|aeldari]], un pueblo de larga vida y gran sensibilidad psíquica, dominaban un imperio donde las máquinas atendían sus necesidades. Algunos huyeron en naves del tamaño de mundos. Desde allí vieron cómo los excesos de su civilización tomaban forma en la disformidad.',
  'gran-cruzada': 'Los hijos perdidos eran los [[primarcas|primarcas]] dispersados en su infancia. Cada uno creció bajo las leyes de otro mundo. Con las muestras genéticas que quedaron en Terra, el Emperador ya había creado las [[legiones-astartes|Legiones de marines]]. Encontrar a un hijo significaba también entregarle un ejército que llevaba su herencia en la sangre.',
  ullanor: 'Una gran concentración de [[orkos|orkos]], guerreros que se reúnen en enormes migraciones armadas, bloqueaba la expansión imperial. La campaña para destruir su imperio en Ullanor reunió a tantos jefes militares que la victoria ofrecía una ocasión única para anunciar quién mandaría en adelante.',
  herejia: '[[horus|Horus]] podía dar órdenes a sus hermanos en nombre de su padre. [[erebus|Erebus]], capellán de los Portadores de la Palabra, explotó esa confianza para llevarlo al [[caos|Caos]]. Cuando dos Legiones recibían la orden de reunirse, ninguna sabía si su aliada seguía obedeciendo al Emperador.',
  'asedio-terra': 'En [[terra|Terra]] se alzaba el Palacio Imperial, una ciudad fortificada que protegía al Emperador y el acceso a su proyecto de la [[telarana|Telaraña]]. El defensor, [[dorn|Rogal Dorn]], tenía que ganar tiempo hasta la llegada de los ejércitos leales que aún estaban lejos.',
  purga: 'La muerte de Horus dejó a sus generales sin un mando común. Los supervivientes de las Legiones leales debían decidir entre perseguir a los fugitivos y proteger los mundos liberados. Algunos, como [[dorn|Dorn]], tenían una deuda personal con los asaltantes del Palacio.',
  'segunda-fundacion': 'Una sola orden de un primarca había bastado para lanzar mundos enteros a la guerra. Para limitar aquel poder, [[guilliman|Guilliman]] propuso repartir los ejércitos leales entre mandos independientes. El [[codex-astartes|Codex Astartes]] explicaba cómo podrían combatir juntos cuando hiciera falta.',
  apostasia: 'Siglos después, el culto al Emperador se había convertido en la religión oficial. La [[eclesiarquia|Eclesiarquía]] controlaba la fe y el Administratum gestionaba los impuestos y recursos del Imperio. ¿Quién podía frenar a un hombre que controlase ambos?',
  cadia: '[[ojo-del-terror|El Ojo del Terror]] era una herida entre la realidad y la disformidad. Cerca de su salida más estable, la fortaleza de Cadia vigilaba la ruta hacia el corazón del Imperio. El planeta ocultaba además estructuras capaces de contener la propia herida.',
  'gran-fisura': 'Un navegante imperial se orienta por el [[astronomicon|Astronomicón]], un faro psíquico de Terra. La caída de [[cadia|Cadia]] dejó paso a una tormenta de escala galáctica. Al otro lado, millones de viajeros tenían ahora el mismo problema que un barco en la niebla sin brújula.',
  'asedio-cienaga-mortal': 'Armageddon es un mundo industrial de ciudades gigantescas. Sus fábricas abastecen a muchos otros frentes. Tras años de guerra contra los orkos, sus defensores tuvieron que reconocer un peligro distinto en los guerreros que avanzaban en nombre de [[khorne|Khorne]], el dios de la matanza.',
};

export const guias = [
  {
    id: 'kor-phaeron', nombre: 'Kor Phaeron', en: 'Kor Phaeron', tipo: 'personaje',
    resumen: 'Sacerdote de Colchis, padre adoptivo de Lorgar y primer capitán de la XVII Legión.',
    texto: 'Kor Phaeron recogió y educó al joven [[lorgar|Lorgar]] en la religión de su mundo. Cuando llegó el Emperador, ya era demasiado viejo para la transformación normal de un marine. Los tratamientos que recibió le permitieron seguir a su hijo a la guerra y conservar una enorme influencia sobre él.',
    mas: [['La elección de Calth', 'Compartió con [[erebus|Erebus]] la dirección del ataque a los Ultramarines. Cuando tuvo a Guilliman a su merced quiso convertirlo al Caos, igual que había sucedido con Horus. El tiempo que dedicó a tentarlo dio al primarca ocasión de contraatacar.']],
    ver: ['calth','lorgar','erebus'], fuentes: ['lex-kor','hh-calth'],
  },
  {
    id: 'ruina', nombre: 'Tormenta de la Ruina', en: 'Ruinstorm', tipo: 'concepto',
    resumen: 'Tormenta disforme que aisló Ultramar en tiempos de la Herejía.',
    texto: 'Los rituales de los Portadores de la Palabra y las matanzas de la Cruzada de la Sombra levantaron una barrera sobre las rutas de Ultramar. Unos refuerzos intactos, pero incapaces de llegar a tiempo al frente, eran casi tan útiles para Horus como un ejército destruido.',
    mas: [['Un imperio provisional', 'Sin noticias fiables de Terra, Guilliman temió que el Emperador hubiera muerto. Reunió a Lion y a Sanguinius para conservar un núcleo del Imperio en Ultramar. Cuando descubrieron que aún era posible socorrer a su padre, buscaron cómo atravesar la tormenta.']],
    ver: ['calth','guilliman','disformidad','gran-fisura'], fuentes: ['at-ruina','hh-calth'],
  },
  {
    id: 'orikan', nombre: 'Orikan el Adivino', en: 'Orikan the Diviner', tipo: 'personaje',
    resumen: 'Sabio necrón capaz de calcular futuros posibles y manipular el tiempo.',
    texto: 'Antes de que su pueblo tuviera cuerpos metálicos, Orikan se opuso al pacto con los C’tan. Aún hoy, las dinastías consultan sus cálculos antes de una campaña. Su conocimiento le permite incluso retroceder en el tiempo para intervenir en un resultado que contradice sus predicciones.',
    mas: [['El problema de conservar el pasado', 'Su rival [[trazyn|Trazyn]] quiere que la historia quede fijada en las vitrinas de Solemnace. Para Orikan, un pasado que puede modificarse es otra herramienta de trabajo. Su disputa en Serenade atraviesa milenios de historia de sus habitantes.']],
    ver: ['trazyn','biotransferencia','necrontyr'], fuentes: ['lex-orikan','ej-museo'],
  },
  {
    id: 'cawl', nombre: 'Belisarius Cawl', en: 'Belisarius Cawl', tipo: 'personaje',
    resumen: 'Archimagos del Adeptus Mechanicus que dirigió el desarrollo de los marines Primaris.',
    texto: 'Cawl ha vivido milenios gracias a sus modificaciones mecánicas. Por encargo de Guilliman trabajó en una nueva generación de marines espaciales. El proyecto dio al Imperio reservas de guerreros y armas cuando la apertura de la Gran Fisura hizo casi imposible enviar refuerzos a muchos frentes.',
    mas: [['Una colaboración impensable', 'En Cadia estudió pilones de piedra negra capaces de contener la disformidad. Trazyn podía explicarle cómo funcionaba aquella tecnología necrona. Los dos perseguían fines distintos, pero ambos querían que el Ojo del Terror dejara de crecer.']],
    ver: ['mechanicum','cadia','trazyn','indomitus'], fuentes: ['lex-cawl','hist-cadia'],
  },
  {
    id: 'dante', nombre: 'Comandante Dante', en: 'Commander Dante', tipo: 'personaje',
    resumen: 'Señor de los Ángeles Sangrientos y regente del Imperium Nihilus.',
    texto: 'Dante lleva más de un milenio combatiendo por el Imperio. En Baal reunió a los Capítulos descendientes de Sanguinius contra los tiránidos de la flota Leviatán. La batalla casi extingue a los defensores del mundo natal de los Ángeles Sangrientos.',
    mas: [['Regente en la oscuridad', 'Guilliman confió a Dante la defensa de los territorios al otro lado de la Gran Fisura. Para sostenerlos debe reunir fuerzas que han perdido contacto entre sí, con Baal como punto de referencia.']],
    ver: ['sanguinius','nihilus','leviatan'], fuentes: ['am-dante','hist-nihil'],
  },
  {
    id: 'necrontyr', nombre: 'Los necrontyr', en: 'Necrontyr', tipo: 'faccion',
    resumen: 'El pueblo mortal que se convertiría en los necrones.',
    texto: 'Vivían junto a una estrella cuya radiación enfermaba a sus hijos desde muy jóvenes. Sus ciudades reservaban más espacio y trabajo a los monumentos funerarios que a las viviendas. Un soberano podía esperar que su tumba durase mucho más que su dinastía.',
    mas: [
      ['Un imperio de vidas breves', 'Aprendieron a conservar viajeros en estasis, con sus funciones vitales suspendidas, para cruzar el vacío en naves lentas. Lejos de su sol tampoco se libraron de las enfermedades. Al extenderse perdieron cohesión y sus casas reales se disputaron la autoridad.'],
      ['Una guerra para unirlos', 'La Triarca, el gobierno de tres soberanos que presidía el [[rey-silente|Rey Silente]], intentó reunir a las dinastías contra los [[ancestrales|Ancestrales]]. Estos podían trasladar ejércitos por la Telaraña. Una flota necrontyr podía tardar generaciones en llegar y encontrar ya perdido su objetivo.'],
      ['El coste de la cura', 'Tras la derrota, la oferta de los [[ctan|C’tan]] parecía resolver dos problemas a la vez. La inmortalidad prometía vencer la enfermedad y proporcionar soldados incansables. Los que entraron en los hornos de [[biotransferencia|biotransferencia]] salieron convertidos en [[necrones|necrones]].'],
    ],
    ver: ['ancestrales', 'ctan', 'necrones', 'guerra-en-el-cielo'], fuentes: ['lex-origen', 'wc-bio', 'bl-nec'],
  },
  {
    id: 'biotransferencia', nombre: 'Biotransferencia', en: 'Biotransference', tipo: 'concepto',
    resumen: 'El proceso que trasladó las mentes necrontyr a cuerpos de metal viviente.',
    texto: 'Los [[ctan|C’tan]] enseñaron a fabricar hornos capaces de transferir una mente a una carcasa de necrodermis, un metal que puede repararse. Mientras las nuevas formas salían por un extremo, los dioses estelares se alimentaban de la energía vital liberada.',
    mas: [['¿Qué quedó de cada persona?', 'Los nobles conservaron buena parte de sus recuerdos y su carácter. Un guerrero corriente recibió un cuerpo mucho más simple y apenas voluntad propia. Así se explica que un coleccionista como [[trazyn|Trazyn]] pueda tener obsesiones mientras miles de sus soldados obedecen en silencio.'],
      ['La última orden', 'El [[rey-silente|Rey Silente]] podía imponer su voluntad mediante protocolos de mando. Al terminar la guerra ordenó el Gran Sueño, renunció a aquel control y se exilió. Las dinastías que despiertan hoy pueden volver a enfrentarse.']],
    ver: ['necrontyr', 'necrones', 'rey-silente', 'gran-sueno'], fuentes: ['wc-bio', 'lex-origen', 'es-nec'],
  },
  {
    id: 'legiones-astartes', nombre: 'Organización de las Legiones', en: 'Legiones Astartes', tipo: 'concepto',
    resumen: 'Cómo se repartían el mando y las tropas los marines de la Gran Cruzada.',
    texto: 'Una Legión reunía a los [[marines-espaciales|marines espaciales]] de una misma línea genética bajo su [[primarcas|primarca]]. Podía reunir decenas de miles de guerreros, a veces más de cien mil, con flota, blindados y especialistas propios. Había veinte números de Legión. Los registros de la II y la XI fueron borrados.',
    mas: [['Del primarca a la escuadra', 'En el modelo inicial, el primarca y sus oficiales repartían las fuerzas en grandes formaciones llamadas capítulos. Por debajo había batallones y compañías. Un capitán dirigía la compañía y los sargentos daban órdenes a las escuadras. El tamaño, los títulos y hasta los escalones cambiaban de una Legión a otra.'],
      ['Una fuerza de expedición', 'Imagina una campaña en tres planetas. Un comandante podía entregar compañías de infantería, carros y naves a un oficial para que conquistara uno de ellos. Las fuerzas humanas, los titanes y los marines de otras Legiones podían sumarse a la expedición sin pertenecer a su Legión.'],
      ['Dos significados de capítulo', 'Antes de la Herejía, un capítulo podía ser una división interna. Tras la [[segunda-fundacion|Segunda Fundación]], un Capítulo leal pasó a gobernarse por sí mismo. El nombre de los [[guilliman|Ultramarines]] sobrevivió, pero su señor ya no mandaba automáticamente a todos sus sucesores.']],
    ver: ['primarcas', 'marines-espaciales', 'codex-astartes', 'segunda-fundacion'], fuentes: ['wc-legiones', 'lex-codex', 'wc-hh'],
  },
  {
    id: 'codex-astartes', nombre: 'Codex Astartes', en: 'Codex Astartes', tipo: 'concepto',
    resumen: 'Tratado de Guilliman sobre organización, mando y tácticas de los marines espaciales.',
    texto: 'Después de la Herejía, [[guilliman|Roboute Guilliman]] reunió las lecciones de la guerra en un tratado. La idea política era repartir el poder militar. La idea práctica era que dos Capítulos que nunca habían luchado juntos pudiesen entender las señales, los rangos y las maniobras del otro.',
    mas: [['Diez compañías', 'El modelo clásico prevé unos mil hermanos de batalla. La primera compañía reúne veteranos, de la segunda a la quinta son compañías de batalla, de la sexta a la novena forman las reservas y la décima instruye exploradores. Mandos, pilotos, especialistas y personal de apoyo hacen que contar mil cuerpos exactos resulte engañoso.'],
      ['¿Quién da las órdenes?', 'El señor del Capítulo fija el objetivo. Un capitán decide cómo tomar un puerto orbital. Sus sargentos llevan a las escuadras por cubiertas distintas. Los bibliotecarios aportan poderes psíquicos, los capellanes sostienen la moral y los apotecarios recuperan la semilla genética de los caídos para formar nuevos marines.'],
      ['Una doctrina en discusión', 'La [[segunda-fundacion|Segunda Fundación]] llevó la reforma a la práctica. Los [[guilliman|Ultramarines]] hicieron del texto una referencia central. Los [[russ|Lobos Espaciales]] conservaron sus Grandes Compañías. Con los refuerzos Primaris, la décima compañía puede incluir también fuerzas de vanguardia permanentes.']],
    ver: ['legiones-astartes', 'guilliman', 'segunda-fundacion', 'russ'], fuentes: ['lex-codex', 'wc-legiones', 'leg-guilliman'],
  },
];

const ampliaciones = {
  ancestrales: [
    ['Arquitectos de la vida', 'Los Ancestrales fueron una civilización anterior a la humanidad, con un dominio extraordinario de las fuerzas psíquicas. Sembraron vida en otros mundos y moldearon especies para combatir en su guerra. A ellos se vincula el origen de los krork, antepasados de los [[orkos|orkos]].'],
    ['La ventaja de un atajo', 'Desarrollaron la [[telarana|Telaraña]], una red de corredores protegidos entre el espacio real y la disformidad. Podían entrar por una puerta y salir a años luz del perseguidor. Los [[aeldari|aeldari]] heredaron y ampliaron partes de esa red.'],
    ['La guerra que los borró', 'Los [[necrontyr|necrontyr]] regresaron como ejércitos de metal. Al mismo tiempo, el uso masivo de poderes psíquicos agitó la disformidad. Las historias sobre el final de los Ancestrales son fragmentarias. Su desaparición dejó rutas que aún se usan millones de años después.'],
  ],
  ctan: [
    ['Antes de tener rostro', 'Un C’tan era una inteligencia de energía que se extendía sobre la superficie de una estrella y se nutría de ella. Los [[necrontyr|necrontyr]] construyeron envolturas de metal viviente donde aquellas conciencias pudieron concentrarse y percibir a los mortales que las rodeaban.'],
    ['El Engañador', 'Uno de ellos, conocido como el Engañador, ofreció al [[rey-silente|Rey Silente]] una alianza contra los Ancestrales. Los C’tan dominaban las leyes físicas del universo material. Eso los distingue de los dioses del [[caos|Caos]], ligados a la disformidad.'],
    ['¿Cómo se encierra a un dios?', 'Al rebelarse, los necrones usaron armas capaces de romper esas entidades en fragmentos. Un fragmento conserva una fracción de la voluntad y del poder del original. Sus captores lo encierran en laberintos dimensionales y a veces lo liberan como arma.'],
  ],
  trazyn: [
    ['El señor de Solemnace', 'Trazyn es un noble necrón de la dinastía Nihilakh. En el mundo tumba de Solemnace ha convertido galerías enteras en reconstrucciones históricas. Puede inmovilizar a seres vivos en campos de estasis. Para un soldado expuesto allí, entre su última carga y el despertar podrían pasar milenios en un parpadeo.'],
    ['Una pieza que aún respira', 'Para Trazyn, un arma sin su portador pierde parte de su historia. Esa pasión por el contexto explica por qué se arriesga a visitar batallas. También explica el horror de sus vitrinas. Los protagonistas rara vez han elegido convertirse en documentos históricos.'],
    ['Por qué lo llaman el Infinito', 'Si pierde un cuerpo, puede transferir su conciencia a determinados subordinados y remodelar el nuevo cuerpo a su imagen. Destruir al necrón que tienes delante puede costarle un servidor y unos instantes de desconcierto.'],
    ['Un rival que ve el futuro', 'Orikan es un cronometrista necrón que calcula futuros posibles y manipula el tiempo. La novela El Infinito y el Divino sigue su rivalidad por un secreto de Serenade. Uno quiere poseer el pasado. El otro cree que puede corregirlo.'],
    ['Cuando el museo salió a combatir', 'En [[cadia|Cadia]], Trazyn colaboró con el tecnosacerdote Belisarius Cawl para activar los pilones que contenían la disformidad. Liberó combatientes de su colección para defenderlos. Salvar el planeta humano importaba menos que impedir que el Caos devorase la galaxia que coleccionaba.'],
  ],
  erebus: [['Un capellán con dos lealtades', 'Los capellanes guiaban las creencias y la disciplina de sus hermanos. Erebus, primer capellán de los [[lorgar|Portadores de la Palabra]], servía en secreto a los dioses del Caos. Mediante logias de guerreros dentro de otras Legiones podía hablar en privado con oficiales que confiaban en él.'],
    ['De Davin a Calth', 'En Davin manipuló las visiones de Horus. En [[calth|Calth]] compartió con Kor Phaeron la dirección del ataque y usó la matanza como parte de un ritual. El objetivo era aislar a los leales que podían socorrer a Terra.']],
  calth: [['Por qué los recibieron como aliados', 'Horus ordenó a los [[guilliman|Ultramarines]] y los [[lorgar|Portadores de la Palabra]] reunirse para una campaña contra los orkos. Los primeros ignoraban la rebelión. Para los segundos, la humillación que habían sufrido a manos de sus invitados en [[monarchia|Monarchia]] seguía abierta.'],
    ['El golpe desde dentro', 'Una nave embistió los muelles. Los atacantes sabotearon comunicaciones y tomaron el control de defensas orbitales. [[erebus|Erebus]] y Kor Phaeron dirigían a los traidores mientras Lorgar operaba en otro frente. Guilliman tardó en entender por qué las señales de identificación amigas acompañaban al fuego enemigo.'],
    ['Un sol convertido en arma', 'Los rebeldes dispararon contra la estrella del sistema. Aunque los Ultramarines recuperaron el control orbital, la radiación volvió letal la superficie. Bajo tierra continuó otra guerra. La matanza alimentó la tormenta de la Ruina, que aisló Ultramar de Terra.']],
  nihilus: [['Dos mitades de un imperio', 'Imperium Nihilus es el nombre colectivo de los dominios imperiales al otro lado de la [[gran-fisura|Gran Fisura]] respecto a Terra. En el lado de Terra queda el Imperium Sanctus. Nihilus contiene miles de gobiernos locales con grados muy distintos de aislamiento.'],
    ['Un mensaje sin respuesta', 'Si una colonia pide auxilio, su mensaje psíquico puede perderse. Aunque llegue, las naves apenas distinguen el [[astronomicon|Astronomicón]] y deben hacer saltos cortos y arriesgados. Dante, señor de los Ángeles Sangrientos, recibió de Guilliman la regencia de esa mitad. Darle el título fue mucho más fácil que hacer llegar sus órdenes.']],
};

export function amplia(f) {
  const extra = ampliaciones[f.id];
  const fuentes = ({ trazyn: ['lex-trazyn', 'hist-cadia'], erebus: ['lex-erebus'], calth: ['hh-calth'], nihilus: ['lex-nihilus'], ancestrales: ['lex-origen'] })[f.id];
  const vecinas = ({ necrones: ['necrontyr', 'biotransferencia'], primarcas: ['legiones-astartes'], 'marines-espaciales': ['codex-astartes', 'legiones-astartes'], 'segunda-fundacion': ['codex-astartes'], trazyn: ['cadia'], erebus: ['calth'], calth: ['erebus'] })[f.id];
  return {
    ...f, ...(extra && { mas: [...extra, ...f.mas ?? []] }),
    ...(fuentes && { fuentes: [...new Set([...f.fuentes, ...fuentes])] }),
    ...(vecinas && { ver: [...new Set([...vecinas, ...f.ver])] }),
  };
}
