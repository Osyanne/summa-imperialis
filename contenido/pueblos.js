// Los círculos políticos pueden cruzar especies. Cada grupo conserva también sus vecinos y aliados.
export const pueblos = [
  ['Humanidad', 'imperium', 'Gobierno, culto y fuerzas imperiales', [
    ['El Imperium', 'imperium eclesiarquia mechanicum'],
    ['Defensores', 'astra-militarum marines-espaciales custodes hermanas-de-batalla'],
    ['Ejércitos del pasado', 'guerreros-del-trueno legiones-quebradas'],
  ]],
  ['Aeldari', 'aeldari', 'Mundos astronave, Commorragh y el culto de Ynnead', [
    ['Pueblo y ramas', 'aeldari asur drukhari'], ['Una alianza entre ramas', 'ynnari'],
  ]],
  ['Necrones', 'necrones', 'Dinastías enfrentadas por el mando', [
    ['Origen', 'necrontyr necrones biotransferencia'], ['Dinastías', 'sautekh szarekhan'], ['Soberanos', 'imotekh rey-silente trazyn'],
  ]],
  ['Orkos', 'orkos', 'Clanes y grandes campañas', [
    ['Pueblo y campañas', 'orkos waaagh'], ['Clanes', 'goffs lunas-malvadas'], ['Caudillo', 'ghazghkull'],
  ]],
  ['Tiránidos', 'tiranidos', 'Organismos de una inteligencia común', [
    ['Enjambre', 'tiranidos mente-colmena'], ['Flotas colmena', 'behemoth leviatan'],
  ]],
  ['T’au', 'tau', 'Del Bien Supremo a la ruptura de Farsight', [
    ['Imperio y doctrina', 'tau bien-supremo'], ['Enclaves independientes', 'farsight'], ['Pueblo aliado', 'kroot'],
  ]],
  ['Kroot', 'kroot', 'Un pueblo de cazadores de Pech', [
    ['Pueblo', 'kroot'], ['Aliados', 'tau'],
  ]],
  ['Kin y Ligas de los Votann', 'votann', 'La Familia, sus aliados sintéticos y su memoria', [
    ['La Familia', 'votann ferrofamiliares'], ['Memoria colectiva', 'nucleos-ancestrales'],
  ]],
  ['Pueblos y entidades antiguas', 'ancestrales', 'Los rivales de la Guerra en el Cielo', [
    ['Orígenes', 'ancestrales ctan'], ['Conflicto', 'guerra-en-el-cielo gran-sueno'],
  ]],
  ['Caos y sus seguidores', 'caos', 'Poderes que reúnen a distintas especies', [
    ['La disformidad y sus fuerzas', 'caos legion-negra'], ['Dioses', 'khorne nurgle tzeentch slaanesh'],
    ['Campeones y hechiceros', 'abaddon erebus ahriman'],
  ]],
].map(([nombre, id, resumen, bloques]) => ({ nombre, id, resumen,
  bloques: bloques.map(([titulo, ids]) => ({ titulo, ids: ids.split(' ') })),
}));

export const ramas = [
  {
    id: 'asur', tipo: 'faccion', nombre: 'Asuryani', en: 'Craftworld Aeldari',
    resumen: 'Los Aeldari que siguieron las Sendas en las ciudades errantes.',
    texto: 'Cada mundo astronave decide cómo proteger a los suyos. Los videntes de Ulthwé interpretan futuros posibles mientras que en Biel-Tan los templos de guerreros tienen una especial influencia. Una decisión tomada en una nave puede comprometer a sus vecinos sin que estos la hayan aprobado.',
    ver: ['aeldari', 'mundos-astronave', 'piedras-espirituales'], fuentes: ['ej-asuryani', 'es-ael'],
  },
  {
    id: 'ynnari', tipo: 'faccion', nombre: 'Ynnari', en: 'Ynnari',
    resumen: 'Seguidores de Ynnead, el dios aeldari de los muertos.',
    texto: 'Yvraine ha reunido a miembros de los mundos astronave y de Commorragh en torno a la promesa de librarse de Slaanesh. Llevar esa esperanza a sus antiguos rivales le ha ganado tantos enemigos como aliados. Su intervención en el despertar de Guilliman acercó a una parte del movimiento a los humanos.',
    ver: ['aeldari', 'drukhari', 'guilliman'], fuentes: ['arte-ynnari', 'es-ael'],
  },
  {
    id: 'sautekh', tipo: 'faccion', nombre: 'Dinastía Sautekh', en: 'Sautekh Dynasty',
    resumen: 'El poder de Imotekh se extiende por los antiguos dominios necrones.',
    texto: 'Imotekh aprovechó las luchas sucesorias de su dinastía para imponer orden y lanzar campañas de conquista. El regreso del Rey Silente ha puesto a prueba esa autoridad. Unirse a Szarekh obligaría a Imotekh a rendir cuentas a un soberano al que culpa del desastre de su pueblo.',
    ver: ['necrones', 'imotekh', 'rey-silente'], fuentes: ['ej-dinastias', 'ej-nexo'],
  },
  {
    id: 'szarekhan', tipo: 'faccion', nombre: 'Dinastía Szarekhan', en: 'Szarekhan Dynasty',
    resumen: 'La casa del Rey Silente y sus maestros de la piedra negra.',
    texto: 'Durante el exilio de su soberano, la dinastía perdió buena parte de su antigua influencia. Sus artesanos dominan el uso de la piedra negra para amortiguar las fuerzas de la disformidad. Con Szarekh de vuelta, ese conocimiento tiene valor para todas las cortes necronas.',
    ver: ['necrones', 'rey-silente', 'imotekh'], fuentes: ['ej-dinastias', 'ej-nexo'],
  },
  {
    id: 'goffs', tipo: 'faccion', nombre: 'Goffs', en: 'Goffs',
    resumen: 'El clan orko que busca la pelea más dura a la menor distancia.',
    texto: 'Los Goffs prefieren los golpes a los disparos y suelen vestir de negro con cuadros blancos. Ghazghkull procede de este clan. Su autoridad alcanza a muchos otros, capaces de poner temporalmente sus diferencias a un lado ante la perspectiva de una guerra gigantesca.',
    ver: ['orkos', 'ghazghkull', 'waaagh'], fuentes: ['es-ork', 'fr-plan'],
  },
  {
    id: 'lunas-malvadas', tipo: 'faccion', nombre: 'Lunas Malvadas', en: 'Bad Moons',
    resumen: 'Riqueza en dientes y afición a las armas más ostentosas.',
    texto: 'A estos orkos les crecen los dientes con rapidez. En una economía que paga con ellos, esa peculiaridad biológica financia un negocio próspero para los fabricantes de armas. El amarillo de sus armaduras y las enormes bocas de sus cañones anuncian su fortuna.',
    ver: ['orkos', 'waaagh'], fuentes: ['es-ork', 'am-moneda'],
  },
  {
    id: 'behemoth', tipo: 'faccion', nombre: 'Flota Behemoth', en: 'Hive Fleet Behemoth',
    resumen: 'La flota que devoró Tirán y atacó Macragge.',
    texto: 'El avance de Behemoth culminó en el hogar de los Ultramarines. Mientras las naves imperiales se enfrentaban a los bioorganismos en órbita, los veteranos de la Primera Compañía defendieron las fortalezas polares hasta el último hombre. Los mundos de Ultramar conservaron la memoria de esa primera gran invasión.',
    ver: ['tiranidos', 'mente-colmena', 'guilliman'], fuentes: ['fr-guerras', 'es-tir'],
  },
  {
    id: 'leviatan', tipo: 'faccion', nombre: 'Flota Leviatán', en: 'Hive Fleet Leviathan',
    resumen: 'Una flota enjambre que ataca por múltiples ramificaciones.',
    texto: 'Sus tentáculos llegaron desde debajo del plano galáctico y amenazaron regiones muy separadas. Los defensores que aniquilaban una de sus ramificaciones podían descubrir que otra ya estaba consumiendo mundos a sus espaldas. Una de ellas acabó desviada hacia Octarius.',
    ver: ['tiranidos', 'mente-colmena', 'octarius'], fuentes: ['fr-guerras', 'fr-kryptman'],
  },
  {
    id: 'farsight', tipo: 'faccion', nombre: 'Enclaves de Farsight', en: 'Farsight Enclaves',
    resumen: 'Colonias T’au al margen de la autoridad de los Etéreos.',
    texto: 'El comandante O’Shovah y sus seguidores fundaron enclaves en la frontera tras una expedición militar. Su ruptura con los Etéreos abrió una disputa sobre quién debe dirigir a los T’au. Los guerreros de las armaduras rojas todavía pueden socorrer a sus antiguos compatriotas frente a un enemigo común.',
    ver: ['tau', 'bien-supremo', 'kroot'], fuentes: ['es-tau', 'am-farsight'],
  },
  {
    id: 'ferrofamiliares', tipo: 'faccion', nombre: 'Ferrofamiliares', en: 'Ironkin',
    resumen: 'Compañeros de la Familia con cuerpo mecánico y mente artificial.',
    texto: 'Un Ferrofamiliar puede ser piloto, explorador o compañero de cuadrilla. Su unidad cerebral contiene una personalidad que sus compañeros intentarán recuperar si cae en combate. Los Kin aceptan a estos seres sintéticos como miembros de pleno derecho de sus comunidades.',
    ver: ['votann', 'nucleos-ancestrales', 'hombres-de-hierro'], fuentes: ['fr-ferrofamiliares', 'fr-familia'],
  },
  {
    id: 'legion-negra', tipo: 'faccion', nombre: 'Legión Negra', en: 'Black Legion',
    resumen: 'La fuerza que Abaddon reunió en torno a los supervivientes de la Herejía.',
    texto: 'Tras la caída de Horus, las bandas de guerra rivales luchaban entre sí en el Ojo del Terror. Abaddon ofreció un nuevo juramento a guerreros procedentes de distintas Legiones. Sus armaduras negras y ribetes dorados serían la señal de una nueva guerra contra Terra.',
    ver: ['caos', 'abaddon', 'horus', 'cadia'], fuentes: ['lex-legion-negra', 'hist-cadia'],
  },
];
