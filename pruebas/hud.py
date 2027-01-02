"""Ejercita la interfaz móvil con movimiento activo y entrada multitáctil."""
import subprocess
from playwright.sync_api import sync_playwright, expect
from recorrido import RAIZ, arte_local


def hud(browser, url):
    p = browser.new_page(viewport={"width": 360, "height": 746}, is_mobile=True,
                         has_touch=True, reduced_motion="no-preference")
    p.set_default_timeout(7500)
    errores = []
    p.on("pageerror", lambda e: errores.append(str(e)))
    arte_local(p)
    p.add_init_script("""window.pulsos = []; window.clics = 0;
        navigator.vibrate = n => pulsos.push(n);
        const start = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function(...args) {
          clics++; return start.apply(this, args);
        };""")
    v = p.locator
    tactil = p.context.new_cdp_session(p)

    def toca(tipo, *puntos):
        tactil.send('Input.dispatchTouchEvent', {'type': 'touch' + tipo,
                    'touchPoints': [dict(x=x, y=y, id=i) for i,(x,y) in enumerate(puntos)]})

    def centro(selector):
        r = v(selector).bounding_box()
        return (r['x'] + r['width']/2, r['y'] + r['height']/2)

    def arrastra(selector, dx, dy):
        x, y = centro(selector)
        toca('Start', (x,y))
        for i in range(1, 7):
            toca('Move', (x + dx*i/6, y + dy*i/6))
        toca('End')
        p.wait_for_timeout(300)

    p.goto(url + '/?movil#campana/todas/isstvan-v')
    expect(v('.carta canvas.lista')).to_be_visible(timeout=20000)
    expect(v('.parte-hh')).to_have_count(11)
    x, y = centro('.carta')
    toca('Start', (x-40,y),(x+40,y))
    toca('Move', (x-68,y),(x+68,y))
    toca('End')
    assert v('.aumentos button').nth(1).text_content() != '100 %'
    vista = v('.disco').evaluate('e=>e.style.transform')
    arrastra('.tirador',0,-140)
    expect(v('.holomesa')).to_have_attribute('data-altura','1')
    v('[data-parte=ferrus]').tap()
    expect(v('.holomesa')).to_have_attribute('data-altura','2')
    p.wait_for_timeout(350)
    expect(v('#parte-ferrus h5')).to_be_in_viewport()
    v('.bitacora').evaluate('e=>e.scrollTop+=95')
    arriba = v('.bitacora').evaluate('e=>e.scrollTop')
    arrastra('.tirador',0,390)
    expect(v('.holomesa')).to_have_attribute('data-altura','0')
    v('.subir').tap()
    v('.subir').tap()
    assert arriba > 0 and v('.bitacora').evaluate('e=>e.scrollTop') == arriba
    assert v('.disco').evaluate('e=>e.style.transform') == vista
    print('Isstvan V conserva las once Legiones, el zoom y el párrafo de Ferrus Manus.')

    v('.tirador').tap()
    v('.a-tactica').tap()
    expect(v('.unidad')).to_have_count(11)
    expect(v('.accion-mando')).to_have_count(11)
    expect(v('.secuencia button')).to_have_count(7)
    expect(v('.unidad[data-color=oro]')).to_have_count(4)
    v('[data-unidad=ferrus]').tap()
    expect(v('.perspectiva select')).to_have_value('ferrus')
    parte_ferrus = v('[data-seleccion=ferrus]').element_handle()
    trazados = v('.trazado').element_handles()
    assert len(trazados) == 7
    marca = v('.version-parte [data-lectura]').element_handle()
    expect(v('.trazado.activa')).to_have_attribute('data-trazado','plan')
    v('.reproduce').tap()
    expect(v('.reproduce')).to_have_attribute('aria-label','Pausar batalla')
    pulso = v('.trazado.activa .trazadores i').first
    expect(pulso).to_be_visible()
    assert pulso.evaluate('e=>e.getAnimations().length===1')
    expect(v('.urgall')).to_have_attribute('data-fase','descenso',timeout=12500)
    expect(v('.trazado.activa')).to_have_attribute('data-trazado','descenso')
    assert v('.trazado:not(.activa) .trazadores i').evaluate_all(
        'ls=>ls.every(e=>!e.getAnimations().length)')
    v('.reproduce').tap()
    assert pulso.evaluate('e=>!e.getAnimations().length')
    assert v('.unidad').evaluate_all('bs=>bs.every(b=>!b.style.willChange)')
    assert v('.secuencia [aria-current] i').evaluate("e=>e.getAnimations()[0].playState") == 'paused'
    v('.reproduce').tap()
    v('.subir').tap()
    expect(v('.reproduce')).to_have_attribute('aria-label','Reproducir batalla')
    v('.bajar').tap()
    v('.secuencia button').nth(3).tap()
    expect(v('.unidad[data-color=oro]')).to_have_count(4)
    v('.proxima').tap()
    expect(v('.unidad[data-color=rojo]')).to_have_count(8)
    expect(v('.claves span').nth(1)).to_have_text('8 con Horus')
    expect(v('.claves span').last).to_be_hidden()
    expect(v('.claves strong')).to_have_text('Cerco cerrado')
    expect(v('.bengala')).to_be_visible()
    assert marca.get_attribute('data-marca') == 'fase-bengala-ferrus'
    marca.query_selector('[data-valor=repasar]').evaluate('b=>b.click()')
    v('.proxima').tap()
    assert all(t.evaluate('e=>e.isConnected') for t in trazados)
    assert marca.get_attribute('data-marca') == 'fase-duelos-ferrus'
    expect(v('.version-parte [data-lectura] [data-valor=repasar]')).to_have_attribute('aria-pressed','false')
    v('.previa').tap()
    expect(v('.version-parte [data-lectura] [data-valor=repasar]')).to_have_attribute('aria-pressed','true')
    v('.proxima').tap()
    expect(v('.version-parte')).to_contain_text('espada de Laer')
    assert parte_ferrus.evaluate("e=>e.isConnected && e.parentNode.textContent.includes('espada de Laer')")
    assert p.url.endswith('#tactica/isstvan-v/duelos/ferrus')
    p.reload()
    expect(v('[data-unidad=ferrus]')).to_have_attribute('aria-pressed','true')
    # Interrumpir el retorno al inicio sin esperar al reloj de la máquina.
    # Un nuevo destino debe conservar el punto visible de las once fichas.
    salto = p.evaluate("""() => {
      const pasos = document.querySelectorAll('.secuencia button');
      const fichas = [...document.querySelectorAll('.unidad')];
      pasos[0].click();
      const animaciones = fichas.flatMap(b=>b.getAnimations());
      if (!animaciones.length) throw Error('No hay maniobras');
      for (const a of animaciones) a.currentTime = 115;
      const posiciones = () => fichas.map(b=>b.getBoundingClientRect());
      const antes = posiciones();
      pasos[5].click();
      return Math.max(...posiciones().map((r,i) => Math.hypot(r.x-antes[i].x,r.y-antes[i].y)));
    }""")
    assert salto < 1, salto
    v('.reproduce').tap()
    v('.secuencia [aria-current] i').evaluate("e=>e.getAnimations()[0].finish()")
    expect(v('.reproduce')).to_have_attribute('aria-label','Repetir batalla')
    assert v('.unidad').evaluate_all('bs=>bs.every(b=>!b.style.willChange)')
    expect(v('.proxima')).to_be_disabled()
    v('.reproduce').tap()
    expect(v('.urgall')).to_have_attribute('data-fase','plan')
    v('.once').tap()
    expect(v('.holomesa')).to_have_attribute('data-altura','2')
    expect(v('.reproduce')).to_have_attribute('aria-label','Reproducir batalla')
    v('[data-seleccion=corax]').tap()
    expect(v('.holomesa')).to_have_attribute('data-altura','0')
    expect(v('.perspectiva select')).to_have_value('corax')
    v('.cab-urgall button', has_text='Fuentes').tap()
    expect(v('.ventana .fuentes a')).to_have_count(3)
    p.keyboard.press('Escape')
    expect(v('.ventana')).to_be_hidden()
    for w,h in [(320,568),(746,360),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(300)
        assert v('.unidad').evaluate_all("""bs=>bs.every(b=>{
            const r=b.getBoundingClientRect()
            return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })"""), (w,h)
    v('.cab-urgall a').tap()
    expect(v('.paso-atlas select')).to_have_value('isstvan-v')
    v('.mandos-atlas select').select_option('vulkan')
    v('.a-tactica').tap()
    expect(v('.perspectiva select')).to_have_value('vulkan')
    p.keyboard.press('ArrowRight')
    expect(v('.urgall')).to_have_attribute('data-fase','descenso')
    p.keyboard.press('Escape')
    expect(v('.mandos-atlas select')).to_have_value('vulkan')
    print('Siete fases, once mandos, reproducción, pausa, enlace de fase y vuelta a la Legión verificados.')

    p.goto(url + '/?movil#herejia-de-horus/1')
    v('.narrar').tap()
    expect(v('.narrar')).to_have_attribute('data-estado','leyendo')
    v('.abrir-sello').tap()
    expect(v('.abanico')).to_be_visible()
    p.keyboard.press('Escape')
    expect(v('.abanico')).to_be_hidden()
    expect(v('.narrar')).to_have_attribute('data-estado','leyendo')
    v('.narrar').tap()
    x, y = centro('.abrir-sello')
    toca('Start', (x,y))
    toca('Move', (x,y-65))
    expect(v('.abanico')).to_be_visible()
    toca('Move', (x,y))
    toca('End')
    expect(v('.abanico')).to_be_hidden()
    assert p.url.endswith('#herejia-de-horus/1')
    assert p.evaluate('[pulsos.length,clics]') == [0,0]
    toca('Start', (x,y))
    toca('Move', (x,y-65))
    p.wait_for_timeout(320)
    toca('Move', centro('.abanico a[href="#atlas"]'))
    expect(v('.abanico .elegida')).to_have_attribute('href','#atlas')
    toca('End')
    expect(v('.reproducir')).to_be_visible()
    assert p.evaluate('[pulsos.length,clics]') == [1,1]
    print('Abrir y cancelar conserva la narración. Arrastrar al atlas confirma una sola vez.')

    v('.paso-atlas select').select_option('herejia')
    v('.reproducir').tap()
    v('.tirador').tap()
    expect(v('.reproducir')).to_have_attribute('aria-label','Reproducir épocas')
    p.wait_for_timeout(5750)
    expect(v('.paso-atlas select')).to_have_value('herejia')
    v('.bajar').tap()
    p.wait_for_timeout(5750)
    expect(v('.paso-atlas select')).to_have_value('herejia')
    v('.reproducir').tap()
    expect(v('.paso-atlas select')).to_have_value('asedio-terra',timeout=8000)
    v('.reproducir').tap()
    v('.sonido').tap()
    v('#clic').uncheck()
    v('.ventana form button').last.tap()
    v('.abrir-sello').tap()
    v('.abanico a[href="#explorar"]').tap()
    expect(v('.travesia')).to_be_visible()
    assert p.evaluate('[pulsos.length,clics]') == [2,1]
    v('.sonido').tap()
    v('#vibracion').uncheck()
    v('#clic').check()
    v('.ventana form button').last.tap()
    v('.abrir-sello').tap()
    v('.abanico a[href="#epocas"]').tap()
    expect(v('.tiempo')).to_be_visible()
    assert p.evaluate('[pulsos.length,clics]') == [2,2]
    p.reload()
    v('.sonido').tap()
    expect(v('#vibracion')).not_to_be_checked()
    expect(v('#clic')).to_be_checked()
    v('.ventana form button').last.tap()
    print('Pausa automática del atlas, reanudación manual y ajustes de vibración y clic verificados.')

    p.goto(url + '/?movil#historiador')
    expect(v('.medallas a')).to_have_count(6)
    for w,h in [(320,568),(746,360),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.goto(url + '/?movil#campana/todas/isstvan-v')
        v('.abrir-sello').tap()
        for a in v('.abanico a').all():
            expect(a).to_be_in_viewport(ratio=.99)
        v('.abanico button').tap()
        expect(v('.abanico')).to_be_hidden()
        assert v('.carta').bounding_box()['height'] > 80
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errores, errores
    p.close()
    print('HUD verificado en vertical y horizontal.')


def tactica_sin_movimiento(browser, url):
    for ancho, alto in [(360,746), (1440,900)]:
        p = browser.new_page(viewport={'width':ancho,'height':alto}, reduced_motion='reduce')
        arte_local(p)
        p.goto(url + '/?ligero#tactica/isstvan-v/plan/ferrus')
        expect(p.locator('.unidad')).to_have_count(11)
        estados = p.locator('.urgall').evaluate("""mapa => {
          const pasos = document.querySelectorAll('.secuencia button');
          return [...pasos].map(paso => {
            paso.click();
            const capas = [...mapa.querySelectorAll('.maniobras')].filter(
              svg => getComputedStyle(svg).visibility === 'visible');
            return capas.length === 1 &&
              capas[0].parentElement.dataset.trazado === mapa.dataset.fase &&
              !mapa.getAnimations({subtree:true}).length;
          });
        }""")
        assert estados == [True] * 7, (ancho, estados)
        p.close()
    print('Cambio inmediato de fase con movimiento reducido en móvil y escritorio.')


if __name__ == '__main__':
    with subprocess.Popen(['node','herramientas/servidor.js','0'], cwd=RAIZ,
                          stdout=subprocess.PIPE, text=True) as server:
        try:
            url = server.stdout.readline().strip().split()[-1]
            with sync_playwright() as pw:
                browser = pw.chromium.launch(channel='chrome')
                hud(browser, url)
                tactica_sin_movimiento(browser, url)
                browser.close()
        finally:
            server.terminate()
