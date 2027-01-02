"""Recorre la vista ligera con un perfil de Chrome vacío. Uso: npm run test:navegador."""
import json
import subprocess
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

RAIZ = Path(__file__).resolve().parents[1]


def arte_local(pagina):
    # Las pruebas de interacción no dependen del CDN. La prueba del error
    # usa una respuesta fallida para comprobar la recuperación de la lámina.
    pagina.route("https://assets.warhammer-community.com/**",
                 lambda r: r.fulfill(path=RAIZ / "recursos/arte/galaxia.jpg"))


def visor(navegador, url):
    pagina = navegador.new_page(viewport={"width": 360, "height": 740}, is_mobile=True,
                                has_touch=True, reduced_motion="reduce")
    arte_local(pagina)
    pagina.goto(url + "/?movil#herejia-de-horus/5")
    ver = pagina.locator
    ver(".lamina.grande").tap()
    expect(ver(".visor strong")).to_contain_text("Horus")
    assert ver(".visor a").get_attribute("href").startswith("https://www.warhammer-community.com/")
    ver(".visor img").evaluate("img => img.decode()")
    ver(".detalle button").tap()
    pagina.wait_for_function("document.querySelector('.detalle').scrollLeft > 0")
    ver(".detalle button").tap()
    expect(ver(".detalle button")).to_have_attribute("aria-pressed", "false")
    pagina.keyboard.press("Escape")
    expect(ver(".visor")).to_have_count(0)
    expect(ver(".panel h2")).to_have_text("Escudos abajo")
    pagina.goto(url + "/?movil#archivo/legiones")
    pagina.wait_for_function("document.querySelector('.legiones img').naturalWidth > 0")
    assert ver(".legiones img[src]").count() < 18
    ver(".legiones a").last.scroll_into_view_if_needed()
    pagina.wait_for_function("document.querySelector('.legiones li:last-child img').naturalWidth > 0")
    ver(".legiones a").first.tap()
    ver(".ficha-arte").tap()
    expect(ver(".visor strong")).to_contain_text("Lion")
    ver(".visor form button").tap()
    expect(ver(".ventana h2")).to_contain_text("Ángeles Oscuros")
    ver(".ventana form button").last.tap()
    pagina.route("https://assets.warhammer-community.com/**", lambda r: r.abort())
    pagina.goto(url + "/?movil#necrones/4")
    expect(ver(".lamina.grande img")).to_have_attribute("src", "recursos/arte/galaxia.jpg")
    ver(".lamina.grande").tap()
    expect(ver(".visor .sin-arte")).to_be_visible()
    pagina.close()
    print("Ilustraciones, zoom, retorno a la ficha y fallo de red verificados.", flush=True)


def cronicas(navegador, url):
    pagina = navegador.new_page(viewport={"width": 360, "height": 740}, is_mobile=True,
                                has_touch=True, reduced_motion="reduce")
    arte_local(pagina)
    ver = pagina.locator
    pagina.goto(url + "/?movil#archivo/legiones")
    ver('.nota-legiones [data-ficha="primarcas"]').tap()
    expect(ver(".ventana .pasaje")).to_contain_text(["La II y la XI"])
    ver(".ventana form button").last.tap()
    ver('main .legiones [data-ficha="legion-lion"]').tap()
    expect(ver(".ventana h2")).to_have_text("Ángeles Oscuros")
    ver('.expediente-tabs [data-ficha="lion"]').tap()
    expect(ver(".ventana .pasaje")).to_have_count(3)
    etapas = ver(".etapas button")
    etapas.nth(2).tap()
    expect(etapas.nth(2)).to_have_attribute("aria-current", "location")
    expect(ver(".ventana .pasaje h3").nth(1)).to_be_in_viewport()
    posicion = ver(".ventana").evaluate("v => v.scrollTop")
    ver('.ventana .pasaje [data-ficha="curze"]').first.tap()
    expect(ver(".ventana h2")).to_contain_text("Curze")
    ver(".volver-ficha").tap()
    expect(ver(".ventana h2")).to_contain_text("Lion")
    assert abs(ver(".ventana").evaluate("v => v.scrollTop") - posicion) < 2
    etapas.last.tap()
    expect(etapas.last).to_have_attribute("aria-current", "location")
    ver(".ventana .sigue-historia a").first.tap()
    expect(ver(".ventana h2")).to_contain_text("Fulgrim")
    ver(".ventana form button").last.tap()
    pagina.goto(url + "/?movil#epocas/gran-sueno")
    expect(ver(".suceso .pasaje")).to_have_count(4)
    expect(ver(".tiempo select option")).to_have_count(16)
    ver(".suceso .pasaje").last.scroll_into_view_if_needed()
    expect(ver(".tiempo select")).to_be_in_viewport()
    ver(".tiempo select").select_option("9")
    expect(ver(".suceso h2")).to_contain_text("Terra")
    assert pagina.url.endswith("#epocas/asedio-terra")
    assert pagina.evaluate("document.body.scrollTop") == 0
    ver(".tiempo button").last.tap()
    expect(ver(".suceso h2")).to_contain_text("Purga")
    assert pagina.evaluate("document.body.scrollWidth <= innerWidth")
    pagina.close()
    print("Etapas de las Legiones, retorno al párrafo y selector de las 16 épocas verificados.", flush=True)


def movil(navegador, url):
    contexto = navegador.new_context(viewport={"width": 360, "height": 740}, is_mobile=True,
                                     has_touch=True, reduced_motion="reduce")
    pagina = contexto.new_page()
    arte_local(pagina)
    pagina.goto(url)
    ver = pagina.locator
    expect(ver(".siguiente h2")).to_have_text("Una galaxia en guerra")
    assert not pagina.evaluate("performance.getEntriesByType('resource').some(r => r.name.includes('/three/'))")
    ver(".siguiente .boton").first.tap()
    ver("[data-cambia]:not(.discreto)").tap()
    expect(ver("h2")).to_have_text("Un millón de mundos")
    ver(".marca").tap()
    expect(ver(".siguiente .boton").first).to_have_text("Continuar")
    ver(".descarga").tap()
    ver(".descargar").tap()
    expect(ver(".estado-descarga")).to_contain_text("Listo", timeout=45000)
    pagina.wait_for_function("navigator.serviceWorker.controller !== null")
    pagina.close()
    contexto.set_offline(True)
    pagina = contexto.new_page()
    errores = []
    pagina.on("pageerror", lambda error: errores.append(str(error)))
    pagina.on("requestfailed", lambda r: errores.append(r.url))
    ver = pagina.locator
    pagina.goto(url + "/?movil")
    expect(ver(".siguiente .portada")).to_have_attribute("src", "recursos/arte/galaxia.jpg")
    expect(ver(".siguiente .subtitulo")).to_have_text("Un millón de mundos")
    expect(ver(".descarga small")).to_contain_text("Disponible")
    ver(".minutos").tap()
    ver(".narrar").tap()
    posicion = ver(".posicion-voz input")
    expect(posicion).to_be_enabled()
    posicion.fill("8")
    pagina.wait_for_function("Number(document.querySelector('.posicion-voz input').value) > 8")
    ver(".opcion").first.tap()
    expect(ver(".veredicto")).to_be_visible()
    pagina.reload()
    expect(ver(".opcion.bien")).to_have_count(1)
    ver("[data-cambia]").tap()
    expect(ver(".panel h2")).to_have_text("El hombre del Trono")
    expect(ver(".cuenta")).to_be_empty()
    ver(".opcion").last.tap()
    expect(ver(".cuenta")).to_contain_text("Cada día")
    expect(ver(".posicion-voz")).to_have_count(1)
    ver(".salir").tap()
    expect(ver(".minutos b")).to_have_text("2 / 60")
    expect(ver(".siguiente .subtitulo")).to_have_text("Un millón de mundos")
    ver(".brujula").tap()
    expect(ver(".disco canvas.lista")).to_be_visible(timeout=18000)
    ver(".cambio select").select_option("cadia")
    ver(".viaje").tap()
    expect(ver(".profundizar")).to_contain_text("Cadia")
    expect(ver(".acciones .boton").last).to_have_text("Retomar curso")
    ver(".profundizar").tap()
    expect(ver(".ventana h2")).to_have_text("Cadia")
    ver(".ventana [data-ficha=abaddon]").first.tap()
    expect(ver(".ventana h2")).to_contain_text("Abaddon")
    ver(".volver-ficha").tap()
    expect(ver(".ventana h2")).to_have_text("Cadia")
    ver(".ventana form button").last.tap()
    pagina.reload()
    ver(".salir").tap()
    expect(ver("article h2")).to_have_text("Cadia")
    ver('.menu a[href="#archivo"]').tap()
    ver('.colecciones a[href="#archivo/legiones"]').tap()
    expect(ver(".legiones li")).to_have_count(18)
    ver(".legiones li a").first.tap()
    ver(".etapas button").last.tap()
    expect(ver(".ventana .pasaje h3").last).to_be_in_viewport()
    ver(".ventana form button").last.tap()
    ver(".busca input").fill("Ahriman")
    expect(ver(".fichas b").first).to_have_text("Ahzek Ahriman")
    ver('.fichas [data-ficha^="escena-"]').first.tap()
    expect(ver(".ventana h2")).to_have_text("El hechizo de Ahriman")
    ver(".ventana form button").last.tap()
    ver('.colecciones a[href="#archivo/historia"]').tap()
    expect(ver(".fichas [data-ficha]")).to_have_count(20)
    ver(".menu .inicio").tap()
    expect(ver(".siguiente")).to_be_visible()
    expect(ver(".siguiente .subtitulo")).to_have_text("Un millón de mundos")
    # Una tanda breve actualiza solo tres tarjetas aunque haya cinco vencidas.
    pagina.evaluate("""() => {
      const p = JSON.parse(localStorage.umbral);
      for (let i=1; i<=5; i++) p.tarjetas['galaxia-'+i] = {nivel:0, toca:1};
      localStorage.umbral = JSON.stringify(p);
    }""")
    pagina.reload()
    ver('[href="#repaso/breve"]').tap()
    for n in range(3):
        expect(ver(".cuantas")).to_have_text(f"{n+1} de 3")
        ver(".frente").tap()
        ver(".acciones .boton:not(.discreto)").tap()
    expect(ver(".panel h2")).to_have_text("Tanda terminada")
    expect(ver(".toca")).to_contain_text("2")
    ver(".menu .inicio").tap()
    contexto.set_offline(False)
    ver(".descarga").tap()
    ver(".borrar-descarga").tap()
    expect(ver(".descargar")).to_be_visible()
    assert pagina.evaluate("Object.keys(JSON.parse(localStorage.umbral).minutos).length") == 2
    assert not errores, errores
    contexto.close()
    print("Inicio móvil, descarga, reapertura sin red, audio, lecturas breves y tanda de repaso verificados.", flush=True)


def cronista(pagina, url):
    arte_local(pagina)
    errores = []
    pagina.on("pageerror", lambda error: errores.append(str(error)))
    pagina.on("response", lambda r: errores.append(r.url) if r.status >= 400 else None)
    # Las grabaciones tienen que funcionar sin voces instaladas.
    pagina.add_init_script("""
        Object.defineProperty(window, 'speechSynthesis', {value: undefined});
        window.pistas = [];
        window.Audio = class extends Audio {
          constructor() { super(); pistas.push(this); }
        };
    """)
    ver = pagina.locator
    pagina.goto(url + "/?ligero")
    ver(".sonido").click()
    expect(ver("#locutor")).to_have_value("cronista")
    ver(".probar-voz").click()
    pagina.wait_for_function("pistas.at(-1)?.currentTime > 0")
    ver("dialog form button").click()
    pagina.wait_for_function("pistas.every(p => p.paused)")
    # Una voz de navegador guardada puede haber dejado de estar disponible.
    pagina.evaluate("""localStorage.setItem('umbral.sonido', JSON.stringify({voz: 'auto', volumen: 32}))""")
    pagina.reload()
    ver(".sonido").click()
    expect(ver("#locutor")).to_have_value("cronista")
    expect(ver("#volumen")).to_have_value("32")
    ver("dialog form button").click()
    pagina.goto(url + "/?ligero#galaxia-en-guerra/3")
    expect(ver(".narrar")).to_have_text("Escuchar")
    ver(".narrar").click()
    pagina.wait_for_function("pistas.at(-1)?.currentTime > 0")
    assert pagina.evaluate("pistas.at(-1).src.endsWith('cronista-1-3.mp3')")
    ver(".posicion-voz input").fill("12")
    pagina.wait_for_function("pistas.at(-1).currentTime >= 12")
    ver(".narrar").click()
    assert pagina.evaluate("pistas.at(-1).paused")
    ver(".sonido").click()
    ver("#ritmo").select_option("1.25")
    ver("dialog form button").click()
    ver(".narrar").click()
    pagina.wait_for_function("!pistas.at(-1).paused && pistas.at(-1).currentTime > 12")
    assert pagina.evaluate("pistas.at(-1).playbackRate") == 1.25
    assert not pagina.evaluate("pistas.some(p => p.src.endsWith('-r.mp3'))")
    ver(".opcion").first.click()
    pagina.wait_for_function("pistas.at(-1).src.endsWith('cronista-1-3-r.mp3') && pistas.at(-1).currentTime > 0")
    pagina.evaluate("pistas.at(-1).currentTime = pistas.at(-1).duration - .05")
    expect(ver(".narrar")).to_have_text("Repetir")
    ver(".narrar").click()
    pagina.wait_for_function("pistas.at(-1).src.endsWith('cronista-1-3.mp3') && pistas.at(-1).currentTime > 0")
    pagina.evaluate("pistas.at(-1).currentTime = pistas.at(-1).duration - .05")
    pagina.wait_for_function("pistas.at(-1).src.endsWith('cronista-1-3-r.mp3') && pistas.at(-1).currentTime > 0")
    ver(".salir").click()
    pagina.wait_for_function("pistas.every(p => p.paused)")
    pagina.goto(url + "/?ligero#galaxia-en-guerra/6")
    expect(ver(".narrar")).to_have_text("Escuchar fragmento")
    pagina.goto(url + "/?ligero#necrones/1")
    expect(ver(".aviso-voz")).to_contain_text("no tiene grabación")
    expect(ver(".narrar")).to_be_hidden()
    assert not errores, errores
    print("Grabaciones, avance, respuestas y pausas de El Escriba verificados.", flush=True)


def atlas_historico(navegador, url):
    p = navegador.new_page(viewport={"width": 390, "height": 844}, is_mobile=True,
                           has_touch=True, reduced_motion="reduce")
    errores = []
    p.on("pageerror", lambda e: errores.append(str(e)))
    arte_local(p)
    v = p.locator
    p.goto(url + "/?movil")
    v(".acceso-atlas").tap()
    expect(v(".historica canvas.lista")).to_be_visible(timeout=15000)
    expect(v(".cicatriz")).to_have_count(1)
    fechas = v(".paso-atlas select")
    expect(fechas.locator("option")).to_have_count(21)
    fechas.select_option("herejia")
    expect(v(".cicatriz")).to_have_count(0)
    v(".insignia").filter(has_text="Leales").tap()
    expect(v(".mandos-atlas select")).to_have_value("imperium")
    v(".contrastar").tap()
    expect(v("#fecha-base")).to_have_value("ullanor")
    expect(v(".huella")).to_have_count(1)
    v(".localizar").tap()
    expect(v(".aumentos button").nth(1)).to_have_text("180 %")
    antes = v(".disco").evaluate("e => e.style.transform")
    v(".paso-atlas button").nth(1).tap()
    expect(fechas).to_have_value("asedio-terra")
    assert antes == v(".disco").evaluate("e => e.style.transform")
    assert p.url.endswith("#atlas/asedio-terra/imperium/ullanor")
    v(".aumentos button").nth(1).tap()
    v(".bitacora [data-notas]").tap()
    expect(v(".ventana .fuentes a").first).to_be_visible()
    p.keyboard.press("Escape")
    v(".bitacora [data-ficha]").tap()
    expect(v(".ventana h2")).to_contain_text("Imperium")
    p.keyboard.press("Escape")
    v(".menu .inicio").tap()
    v(".acceso-atlas").tap()
    expect(fechas).to_have_value("asedio-terra")
    expect(v("#fecha-base")).to_have_value("ullanor")
    v(".contrastar").tap()
    v(".mandos-atlas select").select_option("tau")
    v(".ir-fase").tap()
    expect(fechas).to_have_value("damocles")
    v(".reloj-atlas input").fill("19")
    expect(fechas).to_have_value("gran-fisura")
    v(".reproducir").tap()
    expect(fechas).to_have_value("asedio-cienaga-mortal", timeout=8000)
    expect(v(".reproducir")).to_have_attribute("aria-label", "Reproducir épocas")
    v(".cab-atlas a").tap()
    expect(v(".astro")).to_have_count(12)
    v(".al-atlas").tap()
    expect(fechas).to_have_value("asedio-cienaga-mortal")
    v(".enlaces-atlas a[href^='#epocas']").tap()
    expect(v(".tiempo input")).to_have_value("15")
    v(".suceso a[href^='#atlas']").tap()
    expect(fechas).to_have_value("asedio-cienaga-mortal")
    expect(v(".mandos-atlas select")).to_have_value("")
    for ancho, alto in [(320, 568), (390, 844), (844, 390), (1280, 768)]:
        p.set_viewport_size({"width": ancho, "height": alto})
        p.wait_for_function("w => innerWidth === w", arg=ancho)
        p.wait_for_timeout(100)
        # Al reducir el tamaño, los rótulos que no caben pasan a ser puntos.
        solapes = p.evaluate("""() => {
          const lista = document.querySelector('.paso-atlas select');
          const fallos = [];
          for (let i=0; i<lista.length; i++) {
            lista.selectedIndex = i;
            lista.dispatchEvent(new Event('change'));
            const marcas = [...document.querySelectorAll('.insignia:not([hidden],.abreviada)')];
            const zonas = marcas.map(m => m.getBoundingClientRect());
            zonas.forEach((a,j) => zonas.slice(j+1).forEach(b => {
              if (Math.min(a.right,b.right)-Math.max(a.left,b.left)>2 &&
                  Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>5) fallos.push(lista.value);
            }));
          }
          return fallos;
        }""")
        assert not solapes, (ancho, solapes)
    assert not errores, errores
    p.close()
    print("Atlas histórico, comparación, hitos, filtros, reproducción, zoom y 21 fechas en cuatro pantallas verificados.")


def campana(navegador, url):
    p = navegador.new_page(viewport={"width": 390, "height": 844}, is_mobile=True,
                           has_touch=True, reduced_motion="reduce")
    errores = []
    p.on("pageerror", lambda e: errores.append(str(e)))
    arte_local(p)
    v = p.locator
    p.goto(url + "/?movil#atlas/herejia")
    v(".campana-enlace").tap()
    filtro = v(".campana .mandos-atlas select")
    paso = v(".paso-atlas select")
    expect(filtro.locator("optgroup option")).to_have_count(18)
    todos = paso.locator("option").count()
    assert todos >= 35
    for opcion in filtro.locator("optgroup option").all():
        legion = opcion.get_attribute("value")
        filtro.select_option(legion)
        expect(v(".parte-hh")).to_have_count(1)
        expect(v(".parte-hh h5 a")).to_have_attribute("data-ficha", legion)
        paso.select_option(index=0)
        expect(v(".paso-atlas button").first).to_be_disabled()
        v(".paso-atlas button").last.tap()
        expect(v(".reloj-atlas input")).to_have_value("1")
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    v(".cab-atlas .todos").tap()
    expect(paso.locator("option")).to_have_count(todos)
    paso.select_option("isstvan-v")
    expect(v(".parte-hh")).to_have_count(11)
    v("[data-parte=ferrus]").tap()
    expect(v(".holomesa")).to_have_attribute("data-altura", "2")
    v("[data-seguir=ferrus]").tap()
    expect(paso).to_have_value("isstvan-v")
    v(".ir-mando").tap()
    expect(v(".parte-hh h5 a")).to_be_in_viewport()
    v(".parte-hh h5 a").tap()
    expect(v(".ventana h2")).to_contain_text("Ferrus")
    v(".ventana form button").last.tap()
    v(".tirador").tap()
    expect(v(".holomesa")).to_have_attribute("data-altura", "0")
    filtro.select_option("sanguinius")
    paso.select_option("eternidad")
    expect(v(".palacio")).to_be_visible()
    v(".localizar").tap()
    expect(v(".palacio")).to_have_count(0)
    v(".localizar").tap()
    expect(v(".palacio")).to_be_visible()
    p.goto(url + "/?movil#campana")
    p.reload()
    expect(paso).to_have_value("eternidad")
    expect(filtro).to_have_value("sanguinius")
    v(".bitacora [data-notas]").tap()
    expect(v(".ventana a[href^='https://']").first).to_be_visible()
    assert not errores, errores
    p.close()


def explorar_y_escuchar(pagina, url):
    arte_local(pagina)
    errores = []
    pagina.on("pageerror", lambda error: errores.append(str(error)))
    pagina.on("response", lambda r: errores.append(r.url) if r.status >= 400 else None)
    # Se decodifican los MP3 reales. Se simula el servicio de voz para poder
    # controlar las pausas, las respuestas tardías y el fin de cada frase sin red.
    pagina.add_init_script("""
        window.voces = [];
        window.sonidos = [];
        window.ganancias = [];
        window.AudioContext = class extends AudioContext {
          createBufferSource() {
            const fuente = super.createBufferSource();
            sonidos.push(fuente);
            return fuente;
          }
          createGain() {
            const salida = super.createGain();
            ganancias.push(salida.gain);
            return salida;
          }
        };
        Object.defineProperty(window, 'speechSynthesis', {value: Object.assign(new EventTarget(), {
          speak(linea) { voces.push(linea); },
          cancel() { voces.at(-1).cancelada = true; },
          getVoices() { return []; }
        })});
    """)
    pagina.goto(url + "/?ligero")
    ver = pagina.locator
    ver(".brujula").tap()
    expect(ver(".astro")).to_have_count(12)
    expect(ver(".disco canvas.lista")).to_be_visible(timeout=15000)
    ver("#recorrido").select_option("2")
    expect(ver(".astro:visible")).to_have_count(4)
    ver(".astro").filter(has_text="Cadia").tap()
    expect(ver("article h2")).to_have_text("Cadia")
    assert pagina.url.endswith("#explorar/cadia")
    ver(".aumentos button").last.tap()
    expect(ver(".aumentos button").nth(1)).to_have_text("140 %")
    pagina.keyboard.press("0")
    expect(ver(".aumentos button").nth(1)).to_have_text("100 %")
    pagina.keyboard.press("ArrowRight")
    expect(ver("article h2")).to_have_text("Gran Fisura")
    ver(".referencias a").first.click()
    expect(ver(".ventana")).to_be_visible()
    pagina.keyboard.press("Escape")
    ver(".aumentos button").last.tap()
    ver(".viaje").tap()
    expect(ver(".panel h2")).to_have_text("La galaxia, partida en dos")
    ver(".salir").tap()
    expect(ver("article h2")).to_have_text("Gran Fisura")
    expect(ver(".astro:visible")).to_have_count(4)
    expect(ver(".aumentos button").nth(1)).to_have_text("140 %")
    assert pagina.evaluate("sonidos.length + voces.length") == 0

    ver(".sonido").tap()
    ver("#ambiente").check()
    ver("#volumen").fill("62")
    expect(ver("#locutor")).to_have_value("cronista")
    ver("#locutor").select_option("auto")
    ver("#ritmo").select_option("1.25")
    ver("#automatica").check()
    ver(".ventana form button").tap()
    pagina.wait_for_function("sonidos.length === 2 && sonidos.every(s => s.loop && s.buffer.duration > 38)")
    pagina.wait_for_function("ganancias.some(g => g.value > .45)")
    ver(".viaje").tap()
    expect(ver(".narrar")).to_have_text("Pausar")
    assert pagina.evaluate("voces[0].lang === 'es-ES' && voces[0].rate === 1.25")
    pagina.wait_for_function("ganancias.every(g => g.value < .22)")
    ver(".narrar").tap()
    expect(ver(".narrar")).to_have_text("Reanudar")
    ver(".narrar").tap()
    pagina.evaluate("voces[0].onend()")
    assert pagina.evaluate("voces.length") == 2
    ver(".salir").tap()
    expect(ver("article h2")).to_have_text("Gran Fisura")
    assert pagina.evaluate("voces.at(-1).cancelada")
    pagina.goto(url + "/?ligero#galaxia-en-guerra/3")
    pagina.reload()
    expect(ver(".narrar")).to_have_text("Escuchar")
    assert pagina.evaluate("sonidos.length + voces.length") == 0
    ver(".sonido").tap()
    expect(ver("#volumen")).to_have_value("62")
    expect(ver("#automatica")).to_be_checked()
    ver(".ventana form button").tap()
    ver(".narrar").tap()
    pagina.evaluate("for (let i=0; i<voces.length && i<30; i++) voces[i].onend()")
    expect(ver(".narrar")).to_have_text("Repetir")
    assert pagina.evaluate("voces.at(-1).text").startswith("¿Qué crees")
    ver(".opcion").first.tap()
    assert pagina.evaluate("voces.at(-1).text").startswith("Cada día")
    ver("[data-cambia]:not(.discreto)").tap()
    expect(ver(".panel h2")).to_have_text("La disformidad")
    assert pagina.evaluate("voces.at(-1).text") == "La disformidad."
    ver(".salir").tap()
    expect(ver(".narrar")).to_have_count(0)
    assert pagina.evaluate("voces.at(-1).cancelada")
    assert not errores, errores
    print("Exploración, audio, narración y preferencias verificados.", flush=True)


def recorrido(pagina, url):
    arte_local(pagina)
    temas = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        "import {temas} from './contenido/temas.js'; console.log(JSON.stringify(temas))",
    ], cwd=RAIZ))
    errores = []
    pagina.on("pageerror", lambda error: errores.append(str(error)))
    pagina.on("response", lambda r: errores.append(r.url) if r.status >= 400 else None)
    pagina.clock.install()
    pagina.goto(url + "/?ligero#temas")
    ver = pagina.locator
    titulo = ver(".panel h2")
    expect(ver(".tomo")).to_have_count(12)
    ver(".tomo").first.click()

    def tarjetas():
        return pagina.evaluate("JSON.parse(localStorage.umbral).tarjetas")

    def elegir(texto):
        pagina.get_by_role("button", name=texto, exact=True).click()

    for i, tema in enumerate(temas):
        expect(ver("body")).to_have_attribute("data-modo", "altar")
        ver(".acciones .boton").first.click()
        for escena in tema["escenas"]:
            expect(titulo).to_have_text(escena["titulo"])
            if "adivina" in escena:
                elegir(escena["adivina"]["opciones"][1])
                if i == 3:
                    pagina.reload()
                    expect(ver(".veredicto")).to_be_visible()
                    ver(".salir").click()
                    ver('.menu a[href="#temas"]').click()
                    ver(".tomo.empezado").click()
                    expect(titulo).to_have_text(escena["titulo"])
            ver("[data-cambia]:not(.discreto)").click()

        for n, pregunta in enumerate(tema["preguntas"]):
            expect(titulo).to_have_text(pregunta["pregunta"])
            # Un fallo conocido por tema permite verificar el repaso y la puntuación.
            elegir(pregunta["opciones"][1 if n == 3 else 0])
            if i == 5 and n == 3:
                pagina.reload()
                expect(ver(".opcion.mal")).to_have_count(1)
                ver(".marca").click()
                ver(".acciones .boton").first.click()
                expect(ver(".opcion.mal")).to_have_count(1)
            ver(".acciones button").click()

        expect(titulo).to_have_text("4 de 5")
        expect(ver(".repasar a")).to_have_count(1)
        if i == 3:
            pagina.reload()
            expect(titulo).to_have_text("4 de 5")
            antes = tarjetas()
            ver(".practica").click()
            expect(ver(".pregunta")).to_have_text(tema["preguntas"][3]["pregunta"])
            ver(".frente").click()
            elegir("La sabía")
            expect(ver("main")).to_contain_text("Recordaste 1 de 1")
            assert tarjetas() == antes
            ver(".acciones .enlace").click()
            expect(titulo).to_have_text("4 de 5")
        ver(".acciones .discreto").click()
        print(f"Tema {i + 1} completado", flush=True)

    expect(ver("main")).to_contain_text("mañana")
    assert len(tarjetas()) == 60
    pagina.clock.fast_forward("24:00:00")
    pagina.reload()
    expect(ver(".toca")).to_contain_text("60")
    for respuesta in ("La sabía", "No la sabía"):
        ver(".frente").click()
        elegir(respuesta)
        expect(ver(".carta.vuelta")).to_have_count(0)
    expect(ver(".toca")).to_contain_text("58")
    ver('.menu a[href="#archivo"]').click()
    ver("input").fill("tau")
    ver('[data-ficha="tau"]').click()
    expect(ver(".ventana")).to_be_visible()
    ver(".vecinas a").first.click()
    pagina.keyboard.press("Escape")
    ver(".abrir-sello").click()
    ver('.abanico a[href="#epocas"]').click()
    ver(".tiempo input").press("End")
    expect(ver("main")).to_contain_text("Ciénaga Mortal")
    ver('.menu a[href="#temas"]').click()
    expect(ver("main")).to_contain_text("12 de 12 terminados")
    assert not errores, errores
    print("Recorrido, marcadores, resultados, práctica, repaso, archivo y épocas verificados.")


def cabecera_escritorio(navegador, url):
    pagina = navegador.new_page(viewport={"width": 1366, "height": 768}, reduced_motion="reduce")
    pagina.goto(url + "/?ligero#historiador/cadia")
    expect(pagina.locator(".encargo h3")).to_have_text("El último parte de Cadia")
    pagina.evaluate("document.fonts.ready")
    for ancho in (1366, 1024, 690, 560, 390, 320):
        pagina.set_viewport_size({"width": ancho, "height": 768})
        cabecera = pagina.locator(".cabecera").bounding_box()
        menu = pagina.locator(".menu").bounding_box()
        assert cabecera["x"] + cabecera["width"] <= menu["x"], ancho
    pagina.locator('.menu a[href="#epocas"]').click()
    expect(pagina.locator(".tiempo")).to_be_visible()
    pagina.close()


if __name__ == "__main__":
    with subprocess.Popen(["node", "herramientas/servidor.js", "0"], cwd=RAIZ,
                          stdout=subprocess.PIPE, text=True) as servidor:
        try:
            direccion = servidor.stdout.readline().strip().split()[-1]
            with sync_playwright() as playwright:
                navegador = playwright.chromium.launch(channel="chrome")
                atlas_historico(navegador, direccion)
                campana(navegador, direccion)
                cabecera_escritorio(navegador, direccion)
                visor(navegador, direccion)
                cronicas(navegador, direccion)
                movil(navegador, direccion)
                cronista(navegador.new_page(viewport={"width": 390, "height": 844},
                                            reduced_motion="reduce"), direccion)
                explorar_y_escuchar(navegador.new_page(viewport={"width": 390, "height": 844},
                                                      has_touch=True, reduced_motion="reduce"), direccion)
                recorrido(navegador.new_page(viewport={"width": 390, "height": 844},
                                            reduced_motion="reduce"), direccion)
                navegador.close()
        finally:
            servidor.terminate()
