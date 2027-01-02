"""Recorrido móvil de consulta, lectura y regreso. No requiere acceder al CDN."""
import subprocess

from playwright.sync_api import sync_playwright, expect
from recorrido import RAIZ, arte_local


def prueba(browser, url):
    p = browser.new_page(viewport={"width": 360, "height": 746}, is_mobile=True,
                         has_touch=True, reduced_motion="reduce")
    p.set_default_timeout(5000)
    errores = []
    p.on("pageerror", lambda exc: errores.append(str(exc)))
    arte_local(p)
    v = p.locator
    p.goto(url + "/?movil#antes-del-imperio/2")
    expect(v(".panel h2")).to_have_text("El pacto")
    previo = p.evaluate("JSON.parse(localStorage.umbral).lecturas")
    p.context.set_offline(True)
    v(".cabecera .lupa").tap()
    campo = v(".buscador input")
    q = "¿Qué hizo Erebus en Calth?"
    campo.fill(q)
    v(".buscador select").select_option("batalla")
    primero = v(".buscador .hallazgos a").first
    expect(primero).to_have_attribute("href", "#campana/lorgar/calth")
    expect(primero).to_contain_text("Kor Phaeron y Erebus")
    primero.tap()
    expect(v("#parte-lorgar")).to_be_in_viewport()
    v("#parte-lorgar [data-ficha=erebus]").first.tap()
    expect(v(".ventana h2")).to_have_text("Erebus")
    p.keyboard.press("Escape")
    p.go_back()
    expect(campo).to_have_value(q)
    expect(v(".buscador select")).to_have_value("batalla")
    v(".buscador select").select_option("")
    campo.fill("Ultramarines")
    primero.tap()
    expect(v(".ventana h2")).to_have_text("Ultramarines")
    v('.ventana [data-valor="conozco"]').tap()
    v('.expediente-tabs [data-ficha="guilliman"]').tap()
    expect(v(".ventana h2")).to_have_text("Roboute Guilliman")
    expect(v('.ventana [data-valor="conozco"]')).to_have_attribute("aria-pressed", "false")
    v('.ventana [data-valor="repasar"]').tap()
    v(".volver-ficha").tap()
    expect(v('.ventana [data-valor="conozco"]')).to_have_attribute("aria-pressed","true")
    p.keyboard.press("Escape")
    expect(campo).to_have_value("Ultramarines")
    campo.fill("C'tan")
    primero.tap()
    v('.ventana [data-valor="repasar"]').tap()
    p.keyboard.press("Escape")
    p.keyboard.press("Escape")
    assert p.evaluate("JSON.parse(localStorage.umbral).marcas") == {
        "legion-guilliman":"conozco","guilliman":"repasar","ctan":"repasar"}
    print("Búsqueda sin red, Calth, regreso y marcas independientes verificados.", flush=True)
    p.context.set_offline(False)
    p.goto(url + "/?movil#academia/3")
    for titulo in ("Los necrontyr","C’tan"):
        expect(v(".leccion h2")).to_have_text(titulo)
        v("[data-siguiente]").tap()
    expect(v(".leccion h2")).to_have_text("El pacto")
    v(".leccion audio").evaluate("a => a.play()")
    p.wait_for_function("document.querySelector('.leccion audio').currentTime > 0")
    v(".pregunta-libre summary").tap()
    v(".pregunta-libre .opcion").first.tap()
    expect(v(".pregunta-libre [role=status]")).to_contain_text("necr")
    p.reload()
    expect(v(".leccion h2")).to_have_text("El pacto")
    v("[data-siguiente]").tap()
    expect(v(".leccion h2")).to_have_text("Biotransferencia")
    assert p.evaluate("JSON.parse(localStorage.umbral).lecturas") == previo
    p.goto(url + "/?movil#academia/guardados")
    v('.guardados [data-ficha="guilliman"]').tap()
    expect(v(".ventana h2")).to_have_text("Roboute Guilliman")
    p.keyboard.press("Escape")
    p.goto(url + "/?movil#escalas/3")
    expect(v(".dictamen")).to_contain_text("Encuentro histórico")
    v(".comparador select").nth(3).select_option("2")
    expect(v(".dictamen")).to_contain_text("Hipótesis")
    expect(v(".perfiles article").last).to_contain_text("Príncipe demonio")
    for width in (320,360,412,768):
        p.set_viewport_size({"width":width,"height":740})
        assert p.evaluate("document.querySelector('main').scrollWidth <= innerWidth"), width
    print("Academia, pregunta, audio, recuperación del marcador y comparador verificados.", flush=True)
    p.goto(url + "/?movil#tactica/isstvan-v/plan/ferrus")
    v(".reproduce").tap()
    expect(v(".urgall")).to_have_attribute("data-fase","descenso",timeout=2000)
    v(".ritmo-mapa").select_option("7000")
    expect(v(".perspectiva select")).to_have_value("ferrus")
    v(".cab-urgall .lupa").tap()
    expect(v(".reproduce")).to_have_attribute("aria-label","Reproducir batalla")
    p.keyboard.press("Escape")
    v(".ritmo-mapa").select_option("3000")
    v(".secuencia button").first.tap()
    tiempo, reconstrucciones = p.evaluate("""() => new Promise(resolve => {
      const comienzo = performance.now(), mapa = document.querySelector('.urgall'), fases = [];
      let cambios = 0;
      const estructura = new MutationObserver(lista => { cambios += lista.length; });
      estructura.observe(document.querySelector('.tactica'),{childList:true,subtree:true});
      const seguimiento = new MutationObserver(() => {
        fases.push([mapa.dataset.fase, Math.round(performance.now() - comienzo)]);
        if (mapa.dataset.fase === 'dispersion') {
          seguimiento.disconnect();
          estructura.disconnect();
          resolve([fases,cambios]);
        }
      });
      seguimiento.observe(mapa,{attributes:true,attributeFilter:['data-fase']});
      document.querySelector('.reproduce').click();
      setTimeout(() => resolve([fases,cambios]),21000);
    })""")
    assert not reconstrucciones, reconstrucciones
    assert len(tiempo) == 6 and 15500 <= tiempo[-1][1] <= 20000, tiempo
    assert not errores, errores
    print("Fases de Isstvan V y tiempo desde el inicio en ms", tiempo)
    p.close()


if __name__ == "__main__":
    with subprocess.Popen(["node", "herramientas/servidor.js", "0"], cwd=RAIZ,
                          stdout=subprocess.PIPE, text=True) as servidor:
        try:
            direccion = servidor.stdout.readline().strip().split()[-1]
            with sync_playwright() as pw:
                navegador = pw.chromium.launch(channel="chrome")
                prueba(navegador, direccion)
                navegador.close()
        finally:
            servidor.terminate()
