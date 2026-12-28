# Summa Imperialis

- El sitio usa módulos ES sin compilación. `npm start` sirve solo la aplicación en el puerto 8000. Si introduces otro formato de recurso, revisa las rutas y los tipos MIME de `herramientas/servidor.js`.
- `app.js` traduce el hash en una vista. Las vistas reciben el contexto de la aplicación y pueden devolver `tecla` y `ajusta`. La lógica de estudio vive en `logica.js` y se prueba sin abrir un navegador.
- El orden de `contenido/temas.js` coincide con los doce arcos, los números romanos y las zonas de la galaxia. Conserva los identificadores de temas y preguntas que usa el progreso guardado bajo `umbral`.
- El contenido se escribe en español. Las reglas sobre extensión, enlaces, opciones y fuentes se comprueban en `pruebas/contenido.test.js`. Las obras y sus encuadres se registran en `contenido/portadas.js`.
- Los modelos usan las utilidades de `escena/taller.js` y `escena/materiales.js`. Los JPG con sufijo `-capas` se producen con `herramientas/capas.py`.
- `npm test` cubre contenido y lógica. `npm run test:navegador` valida el recorrido sin 3D con Playwright para Python y Chrome. Para cambios de cámara o iluminación, comprueba también el mapa con WebGL.
