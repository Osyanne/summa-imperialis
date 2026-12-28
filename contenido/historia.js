// La ruta enlaza fichas ya disponibles y lecturas nuevas. No cambia el orden
// de los temas ni añade pasos obligatorios a los cuestionarios.
export const historia = [
  ['Antes de la Herejía', ['unificacion', 'gran-cruzada', 'primarcas', 'monarchia', 'ullanor']],
  ['La guerra entre hermanos', ['erebus', 'magnus', 'isstvan', 'legiones-quebradas', 'calth', 'asedio-terra']],
  ['Después del asedio', ['purga', 'segunda-fundacion', 'eclesiarquia', 'apostasia']],
  ['La galaxia dividida', ['abaddon', 'cadia', 'gran-fisura', 'nihilus', 'indomitus']],
];

export const fichasHistoria = [
  {
    id: 'monarchia', nombre: 'La ceniza de Monarchia', en: 'The Razing of Monarchia', tipo: 'suceso', fecha: 'Gran Cruzada',
    resumen: 'La ciudad que el Emperador mandó destruir por rendirle culto.',
    texto: 'Imagina volver a la ciudad que edificaste en honor de tu padre y descubrir que él mismo ordenó arrasarla. Eso encontró [[lorgar|Lorgar]] en Monarchia. Para los Portadores de la Palabra era la prueba de que un mundo conquistado podía amar al Emperador. Para el Emperador era la prueba de que su hijo lo desobedecía.',
    mas: [
      ['¿Quién ejecutó la orden?', 'Los [[guilliman|Ultramarines]]. La [[verdad-imperial|Verdad Imperial]] rechazaba el culto a cualquier dios. Al emplear a otra Legión para dar esa lección, el Emperador convirtió una disputa religiosa en una humillación que los hijos de Lorgar recordarían en [[calth|Calth]].'],
      ['¿Qué hizo Lorgar con su fe?', 'Buscó seres dispuestos a recibirla. Con [[erebus|Erebus]] y Kor Phaeron a su lado, descubrió que en la disformidad había poderes que sí respondían a sus plegarias. Cuando Horus cayó herido en Davin, la rebelión ya llevaba años preparándose.'],
    ],
    ver: ['lorgar', 'verdad-imperial', 'erebus', 'calth'], fuentes: ['leg-lorgar', 'leg-guilliman', 'imp-davin'],
  },
  {
    id: 'erebus', nombre: 'Erebus', en: 'Erebus', tipo: 'personaje', fecha: 'Davin',
    resumen: 'El capellán de los Portadores de la Palabra que guio a Horus hacia el Caos.',
    texto: 'En Davin, los guerreros se reunían en logias para hablar como iguales. La costumbre gustó a los soldados de la Gran Cruzada. Un capitán podía hablar con un subordinado sin que los separara el rango. También se podía jurar lealtad en secreto, a espaldas de la cadena de mando.',
    mas: [
      ['La trampa en la luna', 'Erebus pidió ayuda a [[horus|Horus]] para sofocar la rebelión de un gobernador. El Señor de la Guerra fue en persona a enfrentarse a él y cayó herido por una hoja corrupta. Cuando sus médicos se quedaron sin respuestas, el propio Erebus propuso un remedio.'],
      ['¿Por qué le hicieron caso?', 'La alternativa era ver morir a su padre. Los Hijos de Horus lo entregaron al templo de la Logia de la Serpiente. En las visiones del ritual, Horus vio al Emperador adorado como un dios y se sintió traicionado. El hombre que le había preparado la trampa pudo elegir también qué futuro mostrarle.'],
    ],
    ver: ['horus', 'lorgar', 'herejia', 'monarchia'], fuentes: ['imp-davin', 'wc-hijos', 'leg-lorgar'],
  },
  {
    id: 'legiones-quebradas', nombre: 'Las Legiones Quebradas', en: 'Shattered Legions', tipo: 'faccion', fecha: 'Isstvan V',
    resumen: 'Tres Legiones quedaron destrozadas al desembarcar. Sus supervivientes cambiaron de táctica.',
    texto: 'En [[isstvan|Isstvan III]], Horus intentó eliminar a los leales de sus propias filas. En Isstvan V tendió una emboscada a quienes acudían a castigarlo. Son dos planetas del mismo sistema. El aviso que escapó del primero hizo posible el envío de la fuerza que entró en la trampa del segundo.',
    mas: [
      ['¿Quién esperaba a quién?', 'Los [[ferrus|Manos de Hierro]], las [[vulkan|Salamandras]] y la [[corax|Guardia del Cuervo]] contaban con cuatro Legiones de refuerzo. A sus espaldas desembarcaron los Guerreros de Hierro, los Amos de la Noche, los Portadores de la Palabra y la Legión Alfa. Los cuatro ya habían escogido a Horus.'],
      ['¿Cómo se combate después de eso?', 'Los que alcanzaron las naves se reagruparon como pudieron. En lugar de esperar a que su Legión volviera a estar entera, combatieron en bandas mixtas. Un destacamento podía reunir a especialistas en infiltración, artífices y guerreros acorazados que antes obedecían a tres mandos diferentes.'],
    ],
    ver: ['isstvan', 'corax', 'ferrus', 'vulkan'], fuentes: ['imp-isstvan', 'hist-shattered'],
  },
  {
    id: 'calth', nombre: 'La traición de Calth', en: 'Betrayal at Calth', tipo: 'lugar', fecha: 'Herejía de Horus',
    resumen: 'Un ataque a los Ultramarines que cambió el destino de todo un planeta.',
    texto: 'Los [[guilliman|Ultramarines]] se reunieron en Calth para combatir junto a los [[lorgar|Portadores de la Palabra]]. Cuando empezó el ataque, el enemigo ya tenía sus naves entre las de sus víctimas. Para los hijos de Lorgar había llegado el momento de cobrarse la destrucción de [[monarchia|Monarchia]].',
    mas: [
      ['¿Qué quedó tras la defensa?', 'El capitán Remus Ventanus ayudó a organizar la resistencia. Los leales lograron expulsar a sus enemigos, pero estos habían convertido el propio sol del sistema en un arma. La radiación volvió inhabitable la superficie.'],
      ['Un mundo a dos alturas', 'Miles de años después, los astilleros de Calth siguen equipando a las naves de los Ultramarines. Debajo, la población vive bajo tierra. La industria orbital y los refugios subterráneos cuentan dos partes de la misma batalla.'],
    ],
    ver: ['guilliman', 'lorgar', 'monarchia'], fuentes: ['hist-calth', 'hist-calth2', 'leg-guilliman'],
  },
  {
    id: 'asedio-terra', nombre: 'El asedio de Terra', en: 'Siege of Terra', tipo: 'suceso', fecha: 'Final de la Herejía',
    resumen: 'Las dos carreras contra el tiempo que decidieron la guerra.',
    texto: 'Para [[dorn|Rogal Dorn]], cada muralla que resistía compraba tiempo. Para Horus, cada hora aumentaba el riesgo de que los refuerzos imperiales lo atraparan entre el Palacio y una nueva flota. Un asedio podía estar a punto de triunfar sobre el terreno y acercarse al desastre en órbita.',
    mas: [
      ['El puerto y la muralla', 'La artillería de [[perturabo|Perturabo]] podía abrir brechas, pero por ellas todavía había que introducir hombres, munición y máquinas. Cada puerto espacial cambiaba la cantidad de tropas que podían desembarcar. El [[khan|Khan]] apostó la vida de su Legión a recuperar el de la Puerta del León. En la Puerta de la Eternidad, el Ángel sostuvo el último acceso al Palacio interior.'],
      ['El último servicio de Malcador', 'Para que el Emperador pudiera abandonar el Trono, alguien debía sentarse en él y contener la brecha abierta bajo el Palacio. Malcador, el Sigilita, aceptó ocupar su lugar. El esfuerzo consumió al regente. Mientras padre e hijo se enfrentaban en órbita, la supervivencia de la capital dependía de la resistencia del Sigilita.'],
      ['¿Por qué bajar los escudos?', 'La caída de los escudos ofreció a Horus la oportunidad de resolver la guerra en un duelo. El [[emperador|Emperador]] y sus guerreros pudieron abordar la nave insignia, el Espíritu Vengativo. A bordo, [[sanguinius|Sanguinius]] se enfrentó a su hermano y murió. Después, el Emperador mató a Horus y quedó herido de muerte.'],
      ['La victoria que cambió el Imperio', 'El [[trono-dorado|Trono Dorado]] sostuvo al Emperador. Los defensores habían salvado Terra, pero el soberano que había dirigido la conquista quedó inmóvil. Otros tendrían que decidir cómo castigar a los rebeldes y quién podría mandar semejante ejército en el futuro.'],
    ],
    canon: 'La llegada de refuerzos explica el riesgo militar. Las crónicas difieren al atribuir intenciones a Horus y al relatar el duelo final.',
    ver: ['dorn', 'sanguinius', 'horus', 'purga'], fuentes: ['wc-hh', 'wc-terra', 'imp-angel', 'leg-dorn', 'lex-terra', 'lex-tela', 'leg-khan', 'leg-perturabo'],
  },
  {
    id: 'purga', nombre: 'La Gran Purga', en: 'The Scouring', tipo: 'suceso', fecha: 'Tras la Herejía',
    resumen: 'La guerra siguió después de morir Horus. Ahora los sitiados salían en persecución de los sitiadores.',
    texto: 'Muerto Horus, seguían existiendo las naves que lo habían llevado hasta Terra, los ejércitos que habían combatido por él y los mundos que los abastecían. Los supervivientes del Palacio debían recuperar primero el control de su propio sistema solar.',
    mas: [
      ['Marte antes que la venganza', 'Desde los primeros días de la Herejía, los partidarios de Horus controlaban buena parte de las forjas marcianas. Recuperar Marte devolvía al Imperio los talleres que necesitaba para reparar sus naves. También planteaba una pregunta incómoda a cada administrador, sacerdote o soldado que había pasado la ocupación trabajando para los vencedores de entonces.'],
      ['El enemigo en retirada', '[[dorn|Dorn]] quiso llevar la guerra a los traidores. En la Gran Cruzada, las Legiones partían a reunir a la humanidad dispersa. Ahora debían reconquistar mundos que ya habían jurado fidelidad al Imperio. Y a menudo combatían contra los mismos guerreros que los habían ayudado a conquistarlos.'],
      ['Donde la guerra aún no había acabado', 'En [[calth|Calth]] continuaba una guerra en los refugios subterráneos después de la muerte de Horus. En Isstvan V volvieron a desembarcar fuerzas imperiales en una operación de castigo. Para los supervivientes de la primera masacre significaba regresar al escenario donde habían perdido a sus hermanos. La retirada de los traidores dejó cientos de guerras locales.'],
      ['Un refugio para los vencidos', 'Muchos rebeldes se refugiaron en el [[ojo-del-terror|Ojo del Terror]]. Allí la frontera entre la realidad y la disformidad se deshace. La dificultad de perseguirlos les dio tiempo para reagruparse. Desde ese refugio [[abaddon|Abaddon]] volvería a amenazar la galaxia.'],
    ],
    ver: ['asedio-terra', 'ojo-del-terror', 'segunda-fundacion', 'abaddon'], fuentes: ['hist-scour', 'hist-cadia', 'lex-purga', 'lex-cage', 'leg-perturabo'],
  },
  {
    id: 'segunda-fundacion', nombre: 'La Segunda Fundación', en: 'Second Founding', tipo: 'suceso', fecha: 'Tras la Herejía',
    resumen: 'Cómo nacieron los Capítulos sucesores y por qué importa el linaje.',
    texto: 'Antes de la Herejía, un primarca podía arrastrar a toda una Legión a la guerra. Tras ella, los leales se repartieron en fuerzas menores con mandos propios, los Capítulos. Uno podía conservar el nombre y los colores antiguos. Otros escogieron una heráldica nueva sin perder su parentesco.',
    mas: [
      ['El desacuerdo entre dos hermanos', 'Guilliman veía en las Legiones un riesgo que el Imperio no podía volver a correr. Dorn temía perder la herramienta con la que aún perseguía a los rebeldes. Durante un tiempo pareció posible otra guerra entre los vencedores. La experiencia de los Puños Imperiales en la Jaula de Hierro precedió a su aceptación de la reforma.'],
      ['De un puño nacieron otros', 'Los Puños Carmesíes descienden de los [[dorn|Puños Imperiales]]. Un miembro de cualquiera de los dos Capítulos puede llamar padre genético a Rogal Dorn. Eso explica por qué dos Marines de colores distintos comparten un antepasado y obedecen a señores diferentes.'],
      ['¿Cómo se vigila un Capítulo?', 'El Codex Astartes de [[guilliman|Guilliman]] estableció pautas de organización. Los Capítulos también entregan parte de la semilla genética que necesitan para crear nuevos Marines. Ese diezmo permite comprobar la pureza del linaje y pone límites a la expansión clandestina de un ejército.'],
      ['La distancia entre un libro y un ejército', 'El modelo del Codex propone diez compañías y en torno a un millar de Marines por Capítulo. En la práctica, los Lobos Espaciales conservaron sus grandes compañías y los Templarios Negros se repartieron entre cruzadas lejanas. Para reconocer un linaje ayuda preguntar por la semilla genética. Para saber quién manda, hay que mirar al Capítulo.'],
    ],
    ver: ['marines-espaciales', 'dorn', 'guilliman', 'diezmo'], fuentes: ['hist-crimson', 'hist-tithe', 'hist-calth', 'wk-sm', 'lex-fundacion', 'lex-punos', 'lex-azules'],
  },
  {
    id: 'apostasia', nombre: 'La Era de la Apostasía', en: 'Age of Apostasy', tipo: 'suceso', fecha: 'Reinado de la Sangre',
    resumen: 'Goge Vandire controló la administración y la Iglesia. Su guardia acabó con él.',
    texto: 'El Administratum mueve órdenes y recursos entre mundos. La [[eclesiarquia|Eclesiarquía]] dicta cómo venerar al Emperador. Goge Vandire reunió las dos potestades. Una orden suya podía llegar a un gobernador con el peso del Estado y la autoridad de un mandato religioso.',
    mas: [
      ['Un predicador contra el señor de Terra', 'En el milenio 36, el predicador Sebastian Thor denunció los abusos de Vandire. Su Confederación de la Luz reunió a poblaciones y ejércitos que rechazaban al gobernante sin renunciar al culto imperial. La resistencia se extendió hasta que fuerzas del Mechanicus y varios Capítulos de Marines Espaciales marcharon sobre Terra.'],
      ['Un asedio dentro de la capital', 'En Terra, los enemigos de Vandire chocaron contra su guardia, las Novias del Emperador. Aquellas guerreras estaban convencidas de que defendían la voluntad divina. Meses de combates acabaron en un punto muerto. Un [[custodes|custodio]] propuso llevar a su jefa, Alicia Dominica, ante el Trono.'],
      ['¿Qué vio Alicia?', 'Ese encuentro sigue siendo un secreto. Lo que se conoce es su decisión al salir. Dominica regresó y ejecutó al hombre al que había jurado proteger. Las guerreras que habían sostenido su régimen se convirtieron en el núcleo de las [[hermanas-de-batalla|Hermanas de Batalla]].'],
      ['El límite a los ejércitos de la Iglesia', 'Tras la caída de Vandire, Thor asumió la dirección de la Iglesia y emprendió reformas para impedir otra concentración de poder. El Decreto Pasivo le prohibía mantener hombres en armas. La redacción permitió conservar a las órdenes femeninas. Así se explica que la misma institución que perdió sus ejércitos disponga todavía de las poderosas Adepta Sororitas.'],
    ],
    ver: ['eclesiarquia', 'custodes', 'hermanas-de-batalla'], fuentes: ['wc-terra', 'imp-hermanas', 'ej-sororitas', 'lex-apostas', 'imp-fe'],
  },
  {
    id: 'ahriman', nombre: 'Ahzek Ahriman', en: 'Ahzek Ahriman', tipo: 'personaje',
    resumen: 'El hechicero de los Mil Hijos que lleva milenios intentando deshacer su mayor obra.',
    texto: 'La mutación estaba deshaciendo a los [[magnus|Mil Hijos]]. Ahriman reunió a otros hechiceros y lanzó la Rúbrica. El conjuro detuvo la transformación, pero a los guerreros con menos poder psíquico los redujo a polvo dentro de sus armaduras. Sus almas quedaron ligadas a aquellas corazas.',
    mas: [
      ['¿Por qué sigue buscando libros?', 'Ahriman quiere devolver el cuerpo a sus hermanos. Entre sus objetivos está la Biblioteca Negra, donde los [[aeldari|Aeldari]] custodian saberes prohibidos. Cada secreto que conquista para corregir su error lo empuja más lejos por el camino de [[tzeentch|Tzeentch]], el dios del cambio.'],
    ],
    ver: ['magnus', 'tzeentch', 'aeldari'], fuentes: ['hist-ahriman', 'imp-mil', 'imp-rubrica'],
  },
  {
    id: 'abaddon', nombre: 'Abaddon el Saqueador', en: 'Abaddon the Despoiler', tipo: 'personaje',
    resumen: 'El antiguo lugarteniente de Horus que lanzó las Cruzadas Negras.',
    texto: 'Ezekyle Abaddon había sido la mano derecha de [[horus|Horus]]. Sobrevivió a la guerra que mató a su primarca. Desde el [[ojo-del-terror|Ojo del Terror]] consiguió que guerreros de distintas Legiones, enfrentados entre sí por viejas rivalidades, volvieran a combatir con un objetivo común.',
    mas: [
      ['¿Por dónde saldría una flota?', 'El mismo territorio que protegía a los vencidos complicaba sus salidas. La Puerta de [[cadia|Cadia]] ofrecía una ruta relativamente estable vigilada por el Imperio. La decimotercera Cruzada Negra de Abaddon acabó con aquel mundo fortaleza.'],
    ],
    ver: ['horus', 'purga', 'cadia', 'gran-fisura'], fuentes: ['hist-cadia', 'wc-hijos', 'wc-cadia'],
  },
  {
    id: 'cadia', nombre: 'Cadia', en: 'Cadia', tipo: 'lugar', fecha: 'Decimotercera Cruzada Negra',
    resumen: 'El mundo fortaleza que vigilaba la puerta del Ojo del Terror.',
    texto: 'Imagina que tienes que sacar una flota del [[ojo-del-terror|Ojo del Terror]]. Las tormentas pueden separar tus naves o hacer que lleguen con años de diferencia. Hay un paso bastante fiable. Y junto a él hay un planeta entero preparado para detenerte.',
    mas: [
      ['¿Por qué defender un solo planeta?', 'La Puerta de Cadia concentraba el tráfico en un paso que el Imperio podía fortificar. Por eso una guarnición apostada allí podía proteger a tantos mundos. En el paisaje se alzaban enormes monolitos negros de origen alienígena, los pilones, vinculados a la extraña calma de la ruta.'],
      ['La alianza de los pilones', 'El archimagos Belisarius Cawl trató de activar la red de pilones. Quien acudió a ayudarle conocía aquella tecnología de primera mano. Era [[trazyn|Trazyn el Infinito]], un necrón con motivos propios para frenar al Caos. Por unos instantes la influencia de la disformidad retrocedió. Incluso los milagros de la santa Celestine empezaron a desvanecerse.'],
      ['¿Qué relación tenía Abaddon con Horus?', '[[abaddon|Abaddon]] había sido su lugarteniente. Miles de años después de la muerte de su primarca, lanzó la decimotercera Cruzada Negra. En plena batalla, los restos de una fortaleza espacial impactaron en Cadia. El planeta se partió mientras sus regimientos aún luchaban.'],
      ['¿Por qué se sintió tan lejos?', 'La destrucción de los pilones contribuyó a que se abriera la [[gran-fisura|Gran Fisura]]. En [[nihilus|Imperium Nihilus]] se perdió de vista el faro de Terra. Un comandante podía tener los soldados y las naves para socorrer a un mundo asediado y carecer de una ruta segura para llegar.'],
      ['Los cadianos después de Cadia', 'Los transportes de evacuación se llevaron a una parte de los supervivientes. Además, había regimientos cadianos destinados en otros frentes cuando se quebró el planeta. Para los reclutas nacidos en el exilio, ser de Cadia significa aprender una disciplina, vestir los colores del regimiento y heredar la defensa de un hogar que jamás pisarán.'],
    ],
    ver: ['abaddon', 'gran-fisura', 'nihilus', 'astra-militarum'], fuentes: ['hist-cadia', 'wc-cadia', 'hist-nihil', 'lex-cadia', 'arte-abaddon'],
  },
  {
    id: 'nihilus', nombre: 'Imperium Nihilus', en: 'Imperium Nihilus', tipo: 'lugar',
    resumen: 'Qué significa organizar un rescate en la mitad de la galaxia que perdió el faro de Terra.',
    texto: 'El [[astronomicon|Astronomicón]] sirve de referencia a los navegantes que atraviesan la disformidad. La [[gran-fisura|Gran Fisura]] tapa esa referencia a los mundos de Nihilus. Siguen existiendo naves, soldados y planetas leales. Lo incierto es que puedan auxiliarse a tiempo.',
    mas: [
      ['La decisión en Chalnath', 'En una reunión de mandos imperiales se discute cómo hacer frente a los [[tau|T’au]] en Volkus. Ya se han perdido dos cruceros en un sabotaje. Una ruta casi se ha cerrado. Sin la luz del faro, la oficial de la flota considera demasiado peligroso enviar una fuerza lo bastante grande.'],
      ['¿Qué cambió en la práctica?', 'Cuenta las naves sobre el mapa y parecerá que el Imperio aún puede ganar. Cuenta solo las que pueden llegar juntas al mismo lugar y a tiempo. Esa segunda cifra explica por qué una colonia puede enfrentarse sola a una invasión.'],
    ],
    ver: ['astronomicon', 'cadia', 'indomitus', 'tau'], fuentes: ['hist-nihil', 'hist-cadia', 'fr-ojo'],
  },
  {
    id: 'indomitus', nombre: 'La Cruzada Indomitus', en: 'Indomitus Crusade', tipo: 'suceso', fecha: 'Era Indomitus',
    resumen: 'La respuesta de Guilliman al desastre de Cadia y la apertura de la Gran Fisura.',
    texto: 'Al regresar, [[guilliman|Guilliman]] encontró miles de mundos amenazados al mismo tiempo. Reunió flotas con soldados de la Guardia, Marines Espaciales y fuerzas de muchas instituciones imperiales. Belisarius Cawl aportó una nueva generación de guerreros, los Marines Primaris.',
    mas: [
      ['La primera batalla es de suministros', 'Enviar un ejército salva un mundo solo si la flota llega con combustible, municiones y tropas de relevo. A medida que avanzaban, las flotas de la Cruzada necesitaban que los territorios recuperados también pudieran abastecerlas. La habilidad de Guilliman para administrar mundos volvía a ser un arma.'],
      ['Dos cruzadas, dos propósitos', 'En la [[gran-cruzada|Gran Cruzada]], el Emperador salió de Terra a reunir a la humanidad dispersa. Diez mil años después, su hijo intenta sostener lo que queda de aquel proyecto. Entre ambos se interponen la Herejía y un Imperio que ahora adora a su fundador.'],
    ],
    ver: ['guilliman', 'nihilus', 'gran-cruzada', 'marines-espaciales'], fuentes: ['hist-plan', 'hist-dawn', 'fr-indomitus', 'wc-hh'],
  },
];
