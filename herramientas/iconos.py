"""Exporta a PNG el dibujo vectorial del Aquila con el mismo motor de la aplicación."""
from pathlib import Path
from playwright.sync_api import sync_playwright

raiz = Path(__file__).resolve().parents[1]
svg = Path(__file__).with_name("icono.svg").read_text(encoding="utf-8")
with sync_playwright() as p:
    chrome = p.chromium.launch(channel="chrome")
    pagina = chrome.new_page()
    pagina.set_content('<style>body{margin:0}svg{display:block;width:100%;height:auto}</style>' + svg)
    for tipo, ancho in [('summa-192', 192), ('summa-512', 512), ('aquila', 960)]:
        pagina.set_viewport_size({"width": ancho, "height": ancho})
        if tipo == 'aquila':
            pagina.evaluate("""() => {
                document.getElementById('medallon').remove();
                document.querySelector('svg').setAttribute('viewBox', '16 125 480 264');
                document.getElementById('insignia').removeAttribute('transform');
            }""")
        pagina.locator('svg').screenshot(path=raiz / 'recursos' / 'iconos' / (tipo + '.png'), omit_background=True)
    chrome.close()
