"""Hornea las texturas de recursos/texturas. Uso: python herramientas/texturas.py

Todas se repiten sin costura. Los mapas de relieve llevan R = altura, G = rugosidad, B = metal,
que es el reparto de canales que leen los materiales de three.js.
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

SALIDA = Path(__file__).resolve().parent.parent / "recursos" / "texturas"


def ruido(n, beta, semilla, corte=0, estira=(1, 1)):
    """Ruido 1/f que se repite sin costura. `corte` quita las manchas más grandes que n/corte."""
    f = np.fft.fft2(np.random.default_rng(semilla).standard_normal((n, n)))
    y, x = np.meshgrid(np.fft.fftfreq(n) * n * estira[0], np.fft.fftfreq(n) * n * estira[1], indexing="ij")
    r = np.hypot(x, y)
    f *= np.where(r > corte, 1 / np.maximum(r, 1) ** (beta / 2), 0)
    a = np.fft.ifft2(f).real
    return (a - a.mean()) / a.std()


def paso(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def grietas(n, semilla, ancho, cuantas):
    """Líneas finas donde un ruido suave cruza el cero, solo en algunas zonas."""
    linea = 1 - paso(0, ancho, np.abs(ruido(n, 3.2, semilla) + ruido(n, 1.6, semilla + 1, 6) * 0.12))
    return linea * paso(cuantas, cuantas + 0.6, ruido(n, 3, semilla + 2))


def mezcla(a, b, t):
    return a + (np.asarray(b) - a) * t[..., None]


def color(hexa):
    return np.array([int(hexa[i:i + 2], 16) for i in (1, 3, 5)]) / 255


def guarda(nombre, a, calidad=86):
    a = np.dstack(a) if isinstance(a, (list, tuple)) else a
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(SALIDA / nombre, quality=calidad)
    print(f"{(SALIDA / nombre).stat().st_size // 1024:4d} KB  {nombre}")


def piedra(n=1024):
    grande, medio, grano = ruido(n, 2.8, 1), ruido(n, 2, 2, 8), ruido(n, 0.9, 3, 40)
    picado = paso(1.1, 2.1, ruido(n, 1.5, 4, 26))
    cincel = ruido(n, 1.6, 5, 10, estira=(0.25, 2.2)) * paso(-0.2, 1, ruido(n, 3, 6))
    grieta = grietas(n, 7, 0.028, 0.35)
    altura = 0.6 + grande * 0.05 + medio * 0.055 + grano * 0.022 + cincel * 0.025 - picado * 0.24 - grieta * 0.4
    guarda("piedra-relieve.jpg", [altura, 0.86 + grano * 0.05 - medio * 0.03, np.zeros((n, n))])
    c = np.ones((n, n, 3)) * color("#7d766b")
    c = mezcla(c, color("#5b574f"), paso(-0.6, 1.4, grande))
    c = mezcla(c, color("#8f8474"), paso(0.5, 1.8, medio) * 0.7)
    c = mezcla(c, color("#5a4636"), paso(0.7, 2.2, ruido(n, 2.6, 8)) * 0.55)  # óxido que ha chorreado
    c = mezcla(c, color("#23201d"), np.clip(picado * 0.75 + grieta * 0.9, 0, 1))
    guarda("piedra-color.jpg", c * (1 + grano * 0.055 + cincel * 0.04)[..., None])


def metal(n=512):
    grande, medio, grano = ruido(n, 2.6, 11), ruido(n, 1.9, 12, 6), ruido(n, 0.8, 13, 30)
    rayas = np.maximum(ruido(n, 0.9, 14, 12, estira=(0.04, 3)), 0) + np.maximum(ruido(n, 0.9, 15, 12, estira=(3, 0.05)), 0)
    picado = paso(1.3, 2.3, ruido(n, 1.3, 16, 18))
    costra = paso(0.35, 1.3, grande * 0.75 + medio * 0.55 + grano * 0.12)  # donde se ha comido el metal
    altura = 0.55 + medio * 0.03 + grano * 0.02 - rayas * 0.03 - picado * 0.25 + costra * (0.1 + grano * 0.06)
    rugoso = 0.36 + medio * 0.05 + rayas * 0.07 + picado * 0.25 + costra * 0.5
    guarda("metal-relieve.jpg", [altura, rugoso, 1 - costra * 0.85 - picado * 0.3])
    for nombre, limpio, sombra, oxido, oxido2 in [
        ("hierro-color.jpg", "#6f6c69", "#3d3b3a", "#6b3218", "#2c1a12"),
        ("laton-color.jpg", "#b78a45", "#6d4b20", "#3f3322", "#4b5a48"),
    ]:
        c = np.ones((n, n, 3)) * color(limpio)
        c = mezcla(c, color(sombra), paso(-0.4, 1.6, medio) * 0.8)
        c = mezcla(c, mezcla(np.ones((n, n, 3)) * color(oxido), color(oxido2), paso(-0.5, 1, ruido(n, 1.7, 17, 4))), costra)
        guarda(nombre, c * (1 + grano * 0.05 - picado * 0.35)[..., None])


def humo(n=512):
    """Cuatro volutas en una rejilla de 2 x 2."""
    m, hoja = n // 2, np.zeros((n, n))
    y, x = np.mgrid[-1:1:m * 1j, -1:1:m * 1j]
    for i in range(4):
        a = ruido(m, 3.1, 30 + i) * 0.5 + ruido(m, 2.1, 40 + i, 4) * 0.22
        borde = np.hypot(x + a * 0.16, y + ruido(m, 3, 50 + i) * 0.12)
        v = paso(0.92, 0.1, borde) * paso(-1.1, 1.3, a + 0.25)
        hoja[(i // 2) * m:(i // 2 + 1) * m, (i % 2) * m:(i % 2 + 1) * m] = v * paso(1, 0.86, np.maximum(abs(x), abs(y)))
    guarda("humo.jpg", hoja, 88)


def neblina(n=256):
    """Tres ruidos para los sombreadores: suave, fino y de vetas."""
    capa = lambda a: a * 0.19 + 0.5
    vetas = 1 - np.clip(np.abs(gaussian_filter(ruido(n, 2.4, 63), 1, mode="wrap")) * 1.5, 0, 1)
    guarda("ruido.jpg", [capa(ruido(n, 3, 61)), capa(ruido(n, 2, 62, 3)), vetas], 92)


def urgall(n=1200):
    """Relieve de la depresión. El móvil recibe una sola textura ya iluminada."""
    y, x = np.mgrid[-1:1:complex(n), -1:1:complex(n)]
    fractura = ruido(n, 3.4, 51, 3)
    borde = np.abs(x + .055 * fractura) + .24 * (y - .15)**2
    crestas = np.clip((borde - .52) * 3.1, 0, 1)
    cumbre = np.exp(-((x * 2)**2 + ((y + 1) * 5)**2))
    roca = np.abs(ruido(n, 3.3, 21, 3, (1.6, 1)))
    lomas = .23 * fractura - .36 * roca + .14 * ruido(n, 3.6, 2, 8)
    z = (.025 + crestas + cumbre) * (1.3 + lomas)
    z += .032 * ruido(n, 3.8, 39, 8) + .002 * ruido(n, 2.4, 40, 12)
    rng = np.random.default_rng(31)
    for _ in range(95):
        a, b = rng.uniform(-.88, .88, 2)
        r = rng.uniform(.007, .052)
        i, j = int((b + 1) * n/2), int((a + 1) * n/2)
        h = int(r*n)
        s = np.s_[i-h:i+h, j-h:j+h]
        d = np.hypot(x[s] - a, y[s] - b) / r
        z[s] += r * (1.8 * np.exp(-((d - 1)*5)**2) - 3 * np.exp(-d**2))
    # Una luz rasante perfila los acantilados. Las curvas unen alturas iguales.
    dy, dx = np.gradient(gaussian_filter(z, 1.9))
    luz = (dx * .82 + dy * .46 + .003) / np.sqrt(dx**2 + dy**2 + .013**2)
    cota = gaussian_filter(z, 5)
    curvas = np.clip(1 - np.abs((cota/.18 % 1) - .5)*14, 0, 1)
    v = .073 + .26 * np.maximum(0, luz)**2 + .04 * z + .13 * curvas
    v += .055 * (luz - gaussian_filter(luz, 6)) + .012 * rng.standard_normal(z.shape)
    guarda("urgall.jpg", [v*1.27, v*.83 + .014, v*.52 + .04], 85)


if __name__ == "__main__":
    SALIDA.mkdir(parents=True, exist_ok=True)
    piedra(); metal(); humo(); neblina(); urgall()
