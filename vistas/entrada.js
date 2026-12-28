// El reloj de la animación no depende de que el navegador permita el sonido.
export function entrada({ volumen, mecanismo }) {
  const caja = document.createElement('div');
  caja.className = 'umbral-archivo';
  caja.innerHTML = `<canvas aria-hidden="true"></canvas>
    <div class="sello-archivo">
      <img src="recursos/iconos/aquila.png" alt="">
      <strong>Summa Imperialis</strong><small>Archivo del Imperium</small>
    </div>
    <button type="button" class="oir-entrada" hidden>Activar sonido</button>
    <button type="button" class="omitir">Omitir ›</button>`;
  document.body.append(caja);
  const lienzo = caja.querySelector('canvas'), c = lienzo.getContext('2d');
  const oir = caja.querySelector('.oir-entrada');
  const efecto = mecanismo && volumen ? new Audio('recursos/sonido/mecanismo.mp3') : null;
  if (efecto) {
    efecto.volume = volumen / 100;
    efecto.play().catch(e => { if (e.name === 'NotAllowedError') oir.hidden = false; });
    oir.onclick = () => {
      oir.hidden = true;
      efecto.play().catch(() => {});
    };
  }
  const motas = Array.from({ length: innerWidth < 650 ? 84 : 150 }, () => ({
    x: Math.random(), y: Math.random(), radio: .45 + 1.5 * Math.random(),
    velocidad: 22 + Math.random() * 60, fase: Math.random() * 6.28,
  }));
  function ajusta() {
    const d = Math.min(1.5, devicePixelRatio);
    lienzo.width = innerWidth * d;
    lienzo.height = innerHeight * d;
    c?.scale(d, d);
  }
  ajusta();
  const inicio = performance.now();
  let cuadro, ultimo = -50;
  function polvo(ahora) {
    cuadro = requestAnimationFrame(polvo);
    if (ahora - ultimo < 32) return;
    ultimo = ahora;
    const t = (ahora - inicio) / 1000;
    c.clearRect(0, 0, innerWidth, innerHeight);
    for (const m of motas) {
      const x = m.x * innerWidth + 15 * Math.sin(t + m.fase);
      const y = ((m.y * innerHeight - t * m.velocidad) % innerHeight + innerHeight) % innerHeight;
      const luz = Math.min(1, t * 1.8) * (.48 + .38 * Math.cos(m.fase + t * 2));
      c.globalAlpha = luz * .15;
      c.fillStyle = '#e48021';
      c.beginPath(); c.arc(x, y, 3 * m.radio, 0, 6.29); c.fill();
      c.globalAlpha = luz;
      c.fillStyle = '#ffcb74';
      c.fillRect(x, y, m.radio, m.radio * 1.6);
    }
  }
  if (c) cuadro = requestAnimationFrame(polvo);
  return new Promise(fin => {
    const tecla = e => {
      if (e.target === oir && e.key !== 'Escape') return;
      if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); cierra(); }
    };
    const limite = setTimeout(cierra, 4100);
    function cierra() {
      clearTimeout(limite);
      cancelAnimationFrame(cuadro);
      removeEventListener('resize', ajusta);
      removeEventListener('keydown', tecla);
      removeEventListener('hashchange', cierra);
      document.removeEventListener('visibilitychange', cierra);
      efecto?.pause();
      caja.remove();
      fin();
    }
    caja.querySelector('.omitir').onclick = cierra;
    addEventListener('resize', ajusta);
    addEventListener('hashchange', cierra);
    addEventListener('keydown', tecla);
    document.addEventListener('visibilitychange', cierra);
  });
}
