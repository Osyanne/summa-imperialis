"""Comprueba el APK sin depender del SDK ni de un teléfono conectado."""
import hashlib
import json
import mimetypes
import re
from pathlib import Path
from urllib.parse import urlsplit
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright

RAIZ = Path(__file__).resolve().parents[1]
ORIGEN = "https://appassets.androidplatform.net"
URL = ORIGEN + "/index.html?movil"


def prueba(z, navegador):
    entradas = {e.orig_filename for e in z.infolist()}
    assert {"assets/base.json", "assets/publica.der", "classes.dex", "AndroidManifest.xml"} <= entradas
    base = json.loads(z.read("assets/base.json"))
    assert not any(n.endswith((".pem", ".p12", ".jks")) for n in entradas)
    for ruta, huella in base["archivos"].items():
        recurso = "assets/sitio/" + ruta
        assert recurso in entradas, recurso
        assert hashlib.sha256(z.read(recurso)).hexdigest() == huella, ruta
    assert len([r for r in base["archivos"] if r.endswith(".mp3")]) == 66
    fallos, pulsos = [], []
    estado = {"actual": base["edicion"], "base": base["edicion"], "aplicacion": "1.6",
              "nueva": False, "estado": "inicio", "laminas": []}
    wifi = False
    intentos = []

    def local(peticion):
        r = peticion.request
        if not r.url.startswith(ORIGEN + "/"):
            return peticion.abort("internetdisconnected")
        ruta = urlsplit(r.url).path[1:] or "index.html"
        if ruta.startswith("__galeria/"):
            obra = ruta[len("__galeria"):]
            if r.method == "POST":
                if not wifi or len(estado["laminas"]) >= limite:
                    return peticion.fulfill(body="wifi")
                intentos.append(obra)
                estado["laminas"].append(obra)
                return peticion.fulfill(body="lista")
            assert obra in estado["laminas"], obra
            return peticion.fulfill(body=z.read("assets/sitio/recursos/arte/galaxia.jpg"), content_type="image/jpeg")
        if ruta == "__pulso":
            pulsos.append(r.method)
            return peticion.fulfill(body="")
        if ruta in ("__estado", "__buscar"):
            return peticion.fulfill(json={**estado, "estado": "error" if ruta == "__buscar" else estado["estado"]})
        if ruta not in base["archivos"]:
            fallos.append(ruta)
            return peticion.abort()
        datos = z.read("assets/sitio/" + ruta)
        mime = "text/javascript" if ruta.endswith(".js") else mimetypes.guess_type(ruta)[0]
        rango = re.fullmatch(r"bytes=(\d+)-(\d*)", r.headers.get("range", ""))
        if rango and ruta.endswith(".mp3"):
            inicio, fin = int(rango[1]), int(rango[2] or len(datos) - 1)
            return peticion.fulfill(status=206, content_type="audio/mpeg", body=datos[inicio:fin + 1],
                                    headers={"Accept-Ranges": "bytes",
                                             "Content-Range": f"bytes {inicio}-{fin}/{len(datos)}"})
        peticion.fulfill(content_type=mime, body=datos)

    ctx = navegador.new_context(viewport={"width": 360, "height": 746}, is_mobile=True, has_touch=True,
                                service_workers="block", reduced_motion="reduce")
    ctx.route("**/*", local)
    ctx.add_init_script("Object.defineProperty(navigator, 'onLine', {value:false});")
    p = ctx.new_page()
    p.on("pageerror", lambda e: fallos.append(str(e)))
    v = p.locator
    p.goto(URL)
    expect(v(".siguiente img")).to_have_attribute("src", "recursos/arte/galaxia.jpg")
    v('.atajo[href="#tactica/isstvan-v"]').tap()
    expect(v('.unidad')).to_have_count(11)
    v('.secuencia button').nth(4).tap()
    v('[data-unidad=horus]').tap()
    expect(v('.version-parte')).to_contain_text('señal')
    assert "urgall.jpg" in v('.urgall').evaluate('e=>getComputedStyle(e).backgroundImage')
    p.goto(URL)
    v(".abrir-sello").tap()
    v('.abanico a[href="#atlas"]').tap()
    expect(v(".historica canvas.lista")).to_be_visible(timeout=15000)
    assert pulsos == ["POST"]
    v(".mandos-atlas select").select_option("imperium")
    v(".contrastar").tap()
    v("#fecha-base").select_option("herejia")
    expect(v(".huella")).to_have_count(1)
    p.reload()
    expect(v("#fecha-base")).to_have_value("herejia")
    expect(v(".cicatriz")).to_have_count(1)
    p.goto(URL)
    v(".portal-carta").tap()
    expect(v(".otro-rumbo")).to_be_visible()
    assert v(".carta").bounding_box()["height"] > 200
    destino = p.url
    v(".otro-rumbo").tap()
    p.wait_for_function("anterior => location.href !== anterior", arg=destino)
    p.goto(URL + "#archivo")
    v(".pueblo summary").filter(has_text="Necrones").tap()
    v(".pueblo [data-ficha=sautekh]").tap()
    expect(v(".ventana h2")).to_contain_text("Sautekh")
    p.goto(URL + "#reliquias")
    expect(v(".rueda button")).to_have_count(12)
    v(".rueda button").nth(7).tap()
    expect(v(".cartela h2")).to_have_text("Piedra espiritual")
    p.goto(URL)
    v(".descarga").tap()
    v(".comprobar").tap()
    expect(v(".estado-descarga")).to_contain_text("sin conexión")
    v(".ventana form button").last.tap()
    v(".credencial").tap()
    expect(v(".linaje-imperial h2")).to_have_text("Copista")
    v(".legajo summary").tap()
    v("#nombre-imperial").fill("Selene")
    v(".legajo form button").tap()
    v(".legajo summary").tap()
    v(".escuchar-parte").tap()
    p.wait_for_function("document.querySelector('.encargo audio').currentTime > 0")
    v(".escuchar-parte").tap()
    v(".pruebas [data-ficha=cadia]").tap()
    expect(v(".ventana h2")).to_have_text("Cadia")
    v(".ventana form button").last.tap()
    v(".dictamen button").filter(has_text="El ataque fracasó").tap()
    expect(v(".pista-caso")).to_contain_text("cadianos")
    v(".dictamen button").filter(has_text="El planeta se quebró").tap()
    expect(v(".ascenso")).to_contain_text("Escriba")
    expect(v(".medallas .otorgada")).to_have_count(1)
    expect(v(".condecoracion")).to_contain_text("Escriba")
    p.goto(URL + "#historiador/cadia")
    p.reload()
    expect(v(".refrendo .signatario")).to_have_text("Selene")
    expect(v(".condecoracion")).to_have_count(0)
    expect(v(".medallas .otorgada")).to_have_count(1)
    p.goto(URL)
    v(".siguiente .boton").first.tap()
    v(".narrar").tap()
    expect(v(".posicion-voz input")).to_be_enabled()
    v(".posicion-voz input").fill("6")
    p.wait_for_function("Number(document.querySelector('.posicion-voz input').value) > 6")
    v("[data-cambia]:not(.discreto)").tap()
    # Dejar que el cambio de hash guarde la segunda escena antes de salir.
    expect(v(".panel h2")).to_have_text("Un millón de mundos")
    p.goto(URL + "#archivo/horus")
    v(".etapas button").last.tap()
    expect(v(".ventana .pasaje h3").last).to_be_in_viewport()
    p.goto(URL + "#epocas/gran-sueno")
    expect(v(".tiempo select option")).to_have_count(16)
    p.goto(URL)
    p.reload()
    expect(v(".siguiente .subtitulo")).to_have_text("Un millón de mundos")
    expect(v(".novedad")).to_have_count(0)
    v('.atajo[href="#campana"]').tap()
    v(".campana .mandos-atlas select").select_option("sanguinius")
    v(".paso-atlas select").select_option("eternidad")
    expect(v(".parte-hh h5 a")).to_have_text("Sanguinius")
    expect(v(".palacio")).to_be_visible()
    nueva = base["edicion"] + 1
    estado.update(nueva=True, proxima=nueva, estado="actual")
    p.evaluate("dispatchEvent(new Event('umbral-edicion'))")
    expect(v(".novedad .boton")).to_have_text("Actualizar ahora")
    v(".novedad .enlace").tap()
    expect(v(".novedad")).to_have_count(0)
    expect(v(".paso-atlas select")).to_have_value("eternidad")
    p.reload()
    expect(v(".novedad .boton")).to_be_in_viewport()
    estado.update(nueva=False, actual=nueva)
    with p.expect_navigation():
        v(".novedad .boton").tap()
    expect(v(".novedad strong")).to_have_text(f"Edición {nueva} instalada")
    expect(v(".paso-atlas select")).to_have_value("eternidad")
    v(".novedad .boton").tap()
    expect(v(".novedad")).to_have_count(0)
    expect(v(".urgall")).to_have_attribute("data-fase", "plan")
    p.goto(URL + "#historiador/cadia")
    p.reload()
    expect(v(".refrendo .signatario")).to_have_text("Selene")
    expect(v(".novedad")).to_have_count(0)
    # Las versiones 1.2 y 1.3 carecen de los campos nuevos en /__estado.
    # Simulamos el contrato del almacén nativo, desconexión a mitad de cola y reinicio.
    p.goto(URL)
    v(".descarga").tap()
    expect(v(".estado-arte")).to_contain_text("0 de 100")
    limite, wifi = 13, True
    p.evaluate("window.dispatchEvent(new Event('online'))")
    expect(v(".estado-arte")).to_contain_text("13 de 100")
    expect(v(".estado-arte")).to_contain_text("espera de Wi-Fi")
    limite = 100
    p.evaluate("window.dispatchEvent(new Event('online'))")
    expect(v(".estado-arte")).to_contain_text("100 de 100", timeout=20000)
    assert len(set(intentos)) == len(intentos) == 100
    wifi = False
    p.goto(URL + "#archivo/trazyn")
    p.reload()
    expect(v(".ficha-arte img")).to_have_attribute("src", re.compile("^/__galeria/"))
    v(".ficha-arte").tap()
    expect(v(".visor img")).to_have_attribute("src", re.compile("^/__galeria/"))
    v(".visor img").evaluate("img => img.decode()")
    v(".detalle button").tap()
    expect(v(".detalle button")).to_have_attribute("aria-pressed","true")
    print("Galería privada simulada, interrupción, reanudación y ampliación sin red verificadas.")
    estado.pop("laminas")
    estado.pop("aplicacion")
    estado.pop("base")
    estado.update(actual=nueva + 1)
    p.reload()
    expect(v(".novedad .boton")).to_have_text("Actualizar APK")
    expect(v(".novedad .boton")).to_have_attribute("href", re.compile(r"^https://github.com/.*/Summa-Imperialis\.apk$"))
    assert not fallos, fallos
    print("APK validado. Inicio sin internet, encargo, firma, ascenso, audio, archivo, épocas y progreso verificados en Chrome.")
    ctx.close()


if __name__ == "__main__":
    with ZipFile(RAIZ / "output/Summa-Imperialis.apk") as z, sync_playwright() as p:
        chrome = p.chromium.launch(channel="chrome")
        prueba(z, chrome)
        chrome.close()
