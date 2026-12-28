"""Mide el anillo en Chrome con entrada táctil. Las cifras son de la máquina de prueba."""
import statistics
import subprocess
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

RAIZ = Path(__file__).resolve().parents[1]


def vitrina(navegador, url):
    pagina = navegador.new_page(viewport={"width": 393, "height": 852}, device_scale_factor=2.75,
                                is_mobile=True, has_touch=True, reduced_motion="no-preference")
    errores = []
    pagina.on("pageerror", lambda e: errores.append(str(e)))
    pagina.add_init_script("""(() => {
      window.dibujos = 0;
      const gl = WebGL2RenderingContext.prototype;
      const clear = gl.clear;
      gl.clear = function () {
        if (this.canvas.closest('.objeto')) dibujos++;
        return clear.apply(this, arguments);
      };
    })()""")
    pagina.goto(url + "/?entrada")
    ver = pagina.locator
    ver(".omitir").tap()
    expect(ver(".portal-carta")).to_be_visible()
    assert not pagina.evaluate("""performance.getEntriesByType('resource')
        .some(r => r.name.includes('/escena/vitrina.js') || r.name.includes('/three.module'))""")
    ver("a.atajo[href='#reliquias']").tap()
    expect(ver(".pista-giro")).to_contain_text("Arrastra", timeout=20000)
    pieza = ver(".objeto canvas")
    pagina.wait_for_function("dibujos > 0")
    pagina.wait_for_timeout(900)
    antes = pagina.evaluate("dibujos")
    pagina.wait_for_timeout(450)
    assert pagina.evaluate("dibujos") == antes, "La vitrina sigue dibujando en reposo"
    caja = pieza.bounding_box()
    x, y = caja["x"] + caja["width"]/2, caja["y"] + caja["height"]/2
    pagina.mouse.move(x, y)
    pagina.mouse.down()
    pagina.mouse.move(x + 50, y + 12, steps=4)
    pagina.wait_for_function("n => dibujos > n", arg=antes)
    assert pieza.evaluate("c => c.width <= c.clientWidth * 1.5 + 1")
    pagina.mouse.up()
    pagina.wait_for_function("c => c.width > c.clientWidth * 2.5", arg=pieza.element_handle())
    vistos = set()
    for boton in ver(".rueda button").all():
        boton.tap()
        expect(boton).to_have_attribute("aria-pressed", "true")
        vistos.add(ver(".cartela h2").inner_text())
    assert len(vistos) == 12
    ver(".cartela .boton").tap()
    expect(pieza).to_have_count(0)
    assert not errores, errores
    pagina.close()
    print("Entrada, carga diferida de la vitrina, doce piezas, giro, nitidez y reposo verificados.")


def prueba(navegador, url):
    pagina = navegador.new_page(viewport={"width": 393, "height": 852}, device_scale_factor=2.75,
                                is_mobile=True, has_touch=True, reduced_motion="no-preference")
    errores = []
    pagina.on("pageerror", lambda e: errores.append(str(e)))
    pagina.on("console", lambda e: errores.append(e.text) if e.type == "error" else None)
    # Cada presentación termina con un plano a pantalla completa sobre el framebuffer
    # por defecto. No contar los dibujos a texturas intermedias ni el rAF sin dibujo.
    pagina.add_init_script("""(() => {
      window.tiempos = [];
      const gl = WebGL2RenderingContext.prototype;
      const bind = gl.bindFramebuffer;
      const dibuja = gl.drawElements;
      let principal = true;
      gl.bindFramebuffer = function (destino, objeto) {
        if (destino !== this.READ_FRAMEBUFFER) principal = objeto === null;
        return bind.apply(this, arguments);
      };
      gl.drawElements = function () {
        if (principal && this.canvas.id === 'escena') tiempos.push(performance.now());
        return dibuja.apply(this, arguments);
      };
    })()""")
    pagina.goto(url + "/?anillo")
    ver = pagina.locator
    expect(ver(".giro")).to_be_visible(timeout=30000)
    expect(ver(".menu .inicio")).to_be_visible()
    expect(ver(".giro select")).to_have_value("equilibrado")
    pagina.wait_for_function("tiempos.length >= 10")
    tactil = pagina.context.new_cdp_session(pagina)

    def toca(evento, x=None):
        puntos = [] if x is None else [{"x": x, "y": 375}]
        tactil.send("Input.dispatchTouchEvent", {"type": evento, "touchPoints": puntos})

    titulo = ver(".panel h2").inner_text()
    pagina.evaluate("tiempos.length = 0")
    toca("touchStart", 290)
    for paso in range(1, 16):
        toca("touchMove", 290 - paso * 12)
        pagina.wait_for_timeout(23)
    toca("touchEnd")
    expect(ver(".panel h2")).not_to_have_text(titulo)
    pagina.wait_for_timeout(1100)
    fin_arrastre = pagina.evaluate("tiempos.length")
    vistos = set()
    for _ in range(12):
        vistos.add(ver(".panel h2").inner_text())
        ver(".giro button").last.tap()
        pagina.wait_for_timeout(820)
    assert len(vistos) == 12, vistos
    tiempos = pagina.evaluate("tiempos.slice()")
    for etapa, muestra in [("Arrastre", tiempos[:fin_arrastre]), ("Doce temas", tiempos[fin_arrastre:])]:
        intervalos = [b - a for a, b in zip(muestra, muestra[1:])]
        assert intervalos, "No se detectaron fotogramas del anillo"
        print(f"{etapa} en Chrome emulado · {1000/statistics.mean(intervalos):.1f} fps · "
              f"{sum(d > 50 for d in intervalos)} intervalos mayores de 50 ms · máximo de {max(intervalos):.1f} ms")
    for ajuste in ("alto", "ahorro"):
        ver(".giro select").select_option(ajuste)
        pagina.wait_for_function("n => tiempos.length > n + 2", arg=len(tiempos))
        tiempos = pagina.evaluate("tiempos.slice()")
    ver(".acciones .boton").last.tap()
    expect(ver("body")).to_have_attribute("data-modo", "altar")
    ver(".acciones .boton").first.tap()
    expect(ver("#escena")).to_be_hidden()
    antes = pagina.evaluate("tiempos.length")
    pagina.wait_for_timeout(550)
    assert antes == pagina.evaluate("tiempos.length"), "El anillo sigue dibujando durante la lectura"
    ver(".salir").tap()
    pagina.wait_for_function("n => tiempos.length > n + 3", arg=antes)
    ver(".acciones .boton").last.tap()
    pagina.reload()
    expect(ver(".giro select")).to_have_value("ahorro", timeout=30000)
    assert not errores, errores
    print("Gesto, doce temas, tres perfiles, pausa, reanudación y preferencia verificados.")


def epocas(navegador, url):
    pagina = navegador.new_page(viewport={"width": 1440, "height": 780}, reduced_motion="reduce")
    errores = []
    pagina.on("pageerror", lambda e: errores.append(str(e)))
    pagina.goto(url + "/?anillo#epocas/gran-sueno")
    ver = pagina.locator
    seguir = ver(".sigue-epoca")
    expect(seguir).to_be_visible(timeout=20000)
    pagina.evaluate("document.fonts.ready")
    for _ in range(8):
        if "arriba" in seguir.inner_text():
            break
        seguir.click()
    expect(seguir).to_contain_text("arriba")
    seguir.click()
    expect(seguir).to_contain_text("Seguir")
    for i in range(16):
        ver(".tiempo select").select_option(str(i))
        expect(ver(".tiempo input")).to_have_value(str(i))
        expect(ver(".tiempo")).to_be_in_viewport(ratio=1)
        assert ver(".suceso .cuerpo").evaluate("c => c.clientHeight > 100 && c.scrollTop === 0")
    assert not errores, errores
    pagina.close()
    print("Lectura y navegación de las 16 épocas sobre la galaxia verificadas.")


if __name__ == "__main__":
    with subprocess.Popen(["node", "herramientas/servidor.js", "0"], cwd=RAIZ,
                          stdout=subprocess.PIPE, text=True) as servidor:
        try:
            direccion = servidor.stdout.readline().strip().split()[-1]
            with sync_playwright() as pw:
                chrome = pw.chromium.launch(channel="chrome")
                vitrina(chrome, direccion)
                prueba(chrome, direccion)
                epocas(chrome, direccion)
                chrome.close()
        finally:
            servidor.terminate()
