// Informes ficticios del escriba. Los datos para resolverlos están en las fichas citadas.
export const encargos = [
  {
    id: 'cadia', titulo: 'El último parte de Cadia', fuentes: ['cadia', 'abaddon'],
    informe: 'Un informe asegura que Cadia ha caído. Otro dice que sus soldados siguen luchando. Consulta los registros y dime cómo pueden ser ciertos los dos.',
    audio: 'recursos/sonido/escriba.mp3',
    pregunta: '¿Qué vas a consignar en el archivo?',
    opciones: [
      'El planeta se quebró. Los regimientos supervivientes conservaron su identidad.',
      'El ataque fracasó. Cadia sigue intacta detrás de sus pilones.',
      'La Legión Negra adoptó el nombre de los regimientos que había vencido.',
    ],
    pista: 'Lee «Los cadianos después de Cadia». Busca qué heredaron los hijos de los refugiados.',
    fallo: 'Abaddon sacrificó una fortaleza estelar para quebrar el mundo. Quedaron soldados fuera del planeta y supervivientes evacuados. Con ellos viajaron sus colores, su instrucción y el nombre de Cadia.',
  },
  {
    id: 'magnus', titulo: 'Una advertencia en Terra', fuentes: ['magnus', 'telarana'],
    informe: 'Un mensajero quiso prevenir al Emperador de la traición de Horus. Los custodios registraron una invasión en el instante en que llegó su aviso.',
    pregunta: '¿Qué abrió la brecha bajo el Palacio?',
    opciones: [
      'Magnus atravesó las defensas psíquicas que protegían la obra del Emperador.',
      'Horus hizo descender su nave hasta las puertas del Palacio.',
      'Los Lobos Espaciales abrieron un portal desde Prospero.',
    ],
    pista: 'Reconstruye el camino que siguió la advertencia y qué barrera encontró.',
    fallo: 'El hechizo de Magnus rompió las protecciones de la Telaraña imperial. Los demonios irrumpieron por la brecha y el Emperador quedó atado a la defensa del acceso.',
  },
  {
    id: 'gran-sueno', titulo: 'La orden del rey ausente', fuentes: ['gran-sueno', 'rey-silente'],
    informe: 'Las dinastías obedecieron la orden de dormir. Cuando el Rey Silente regresó, tuvo que negociar con soberanos que antes obedecían su voluntad.',
    pregunta: '¿Por qué podía una dinastía negarle obediencia?',
    opciones: [
      'Szarekh destruyó los protocolos de mando antes de partir al exilio.',
      'Los C’tan recuperaron el control de todas las necrópolis.',
      'El Gran Sueño borró los recuerdos de todos los nobles.',
    ],
    pista: 'Consulta el último mandato de Szarekh. Hay un acto voluntario tras la orden de dormir.',
    fallo: 'Szarekh renunció al control que había ejercido sobre su pueblo. Podía volver con su título, pero reunir a las dinastías exigiría alianzas, persuasión y fuerza.',
  },
  {
    id: 'dorn', titulo: 'Dos escudos, un solo padre', fuentes: ['dorn', 'segunda-fundacion'],
    informe: 'Un Templario Negro y un Puño Carmesí llaman padre a Rogal Dorn. Sus juramentos, sus colores y sus cadenas de mando son distintos.',
    pregunta: '¿Dónde debes registrar el parentesco?',
    opciones: [
      'En el linaje genético de la Séptima Legión, repartido entre varios Capítulos.',
      'En la adscripción de ambos a una sola compañía de Ultramarines.',
      'En la fusión de los dos Capítulos durante el asedio de Terra.',
    ],
    pista: 'Busca la diferencia entre heredar la semilla genética y obedecer al mismo comandante.',
    fallo: 'La Segunda Fundación distribuyó a los hijos de Dorn entre Capítulos autónomos. La semilla genética preservó un parentesco que la nueva organización militar ya no mostraba.',
  },
  {
    id: 'monarchia', titulo: 'La fe que mereció castigo', fuentes: ['monarchia', 'lorgar'],
    informe: 'En el Imperio actual se reza al Emperador. En una antigua orden de castigo, el propio Emperador condena a una Legión por propagar ese culto.',
    pregunta: '¿Qué doctrina regía cuando cayó Monarchia?',
    opciones: [
      'La Verdad Imperial rechazaba la adoración del Emperador como dios.',
      'El Credo Imperial ya exigía que cada mundo construyera templos.',
      'Los Portadores de la Palabra ya obedecían a Abaddon.',
    ],
    pista: 'Sitúa la destrucción de la ciudad antes de la Herejía. ¿Qué predicaba Lorgar entonces?',
    fallo: 'Los Portadores de la Palabra convirtieron Monarchia en una ciudad de fieles. Su destrucción castigó la fe que Lorgar había difundido. Milenios después, adorar al Emperador se convirtió en una obligación imperial.',
  },
  {
    id: 'alpharius', titulo: 'La segunda muerte de Alpharius', fuentes: ['alpharius', 'primarcas'],
    informe: 'El archivo conserva dos relatos de la muerte de Alpharius. Uno nombra a Dorn en Plutón. El otro, a Guilliman en Eskrador. El sello de la Hidra figura en ambos expedientes.',
    pregunta: '¿Qué permite afirmar la documentación?',
    opciones: [
      'El relato de Plutón identifica a un gemelo. El destino del otro queda abierto.',
      'Los dos relatos prueban que Guilliman mató a ambos hermanos.',
      'Ambos documentos demuestran que nunca existió Omegon.',
    ],
    pista: 'Revisa quién compartía el nombre y qué dudas plantea el origen de la segunda crónica.',
    fallo: 'En Plutón, el relato identifica a Alpharius y describe la reacción de Omegon. La fuente de Eskrador es discutida. El expediente queda sellado con una duda expresa sobre el segundo gemelo.',
  },
];
