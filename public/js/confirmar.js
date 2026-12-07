document.addEventListener('DOMContentLoaded', function () {

  const sinAcceso = document.getElementById('sinAcceso');
  const zonaConfirmar = document.getElementById('zonaConfirmar');
  const nombreConfirmar = document.getElementById('nombreConfirmar');
  const juego = document.getElementById('juego');
  const escena = document.getElementById('escena');
  const escenaTexto = document.getElementById('escenaTexto');
  const medidor = document.getElementById('medidor');
  const medidorZona = document.getElementById('medidorZona');
  const medidorMarca = document.getElementById('medidorMarca');
  const juegoMensaje = document.getElementById('juegoMensaje');
  const btnTirar = document.getElementById('btnTirar');
  const confirmado = document.getElementById('confirmado');
  const mensaje = document.getElementById('mensajeRockero');
  const entradaNombre = document.getElementById('entradaNombre');
  const backBtn = document.getElementById('backBtn');

  backBtn.addEventListener('click', function () {
    window.location.href = 'index.html';
  });

  const acceso = obtenerAcceso();
  if (!acceso) {
    sinAcceso.hidden = false;
    zonaConfirmar.hidden = true;
    return;
  }

  const nombre = acceso.nombre;
  const claveConfirmado = 'confirmado23_' + acceso.id;
  nombreConfirmar.textContent = nombre;

  if (leerStorage(claveConfirmado) === 'true') {
    mostrarConfirmado(false);
    return;
  }

  const SEGUNDOS_POR_TRAMO = REDUCIR_MOVIMIENTO ? 2.4 : 1.5;
  let posicion = 0;         
  let sentido = 1;
  let ultimo = null;
  let corriendo = true;
  let fallos = 0;
  let zonaInicio = 0.35;
  let zonaAncho = 0.3;

  function anchoDeZona() {
    return Math.min(0.6, 0.3 + fallos * 0.08);
  }

  function nuevaZona() {
    zonaAncho = anchoDeZona();
    zonaInicio = 0.15 + Math.random() * (0.7 - zonaAncho);
    medidorZona.style.left = (zonaInicio * 100) + '%';
    medidorZona.style.width = (zonaAncho * 100) + '%';
  }

  function moverMarca(ahora) {
    if (ultimo !== null && corriendo) {
      const segundos = (ahora - ultimo) / 1000;
      posicion += sentido * segundos / SEGUNDOS_POR_TRAMO;
      if (posicion >= 1) { posicion = 1; sentido = -1; }
      if (posicion <= 0) { posicion = 0; sentido = 1; }
      medidorMarca.style.left = (posicion * 100) + '%';
    }
    ultimo = ahora;
    requestAnimationFrame(moverMarca);
  }

  nuevaZona();
  requestAnimationFrame(moverMarca);

  let tirando = false;

  btnTirar.addEventListener('click', async function () {
    if (tirando) return;
    tirando = true;
    corriendo = false;
    btnTirar.disabled = true;

    const entra = posicion >= zonaInicio && posicion <= zonaInicio + zonaAncho;
    juegoMensaje.textContent = '';

    await animarTiro(entra);

    if (entra) {
      guardarStorage(claveConfirmado, 'true');
      mostrarConfirmado(true);
      return;
    }

    fallos++;
    nuevaZona();
    juegoMensaje.textContent = fallos >= 2
      ? 'No entró. Te agrandamos la zona dorada, probá de nuevo.'
      : 'No entró. Probá de nuevo.';
    btnTirar.disabled = false;
    tirando = false;
    corriendo = true;
  });

  async function animarTiro(entra) {
    escenaTexto.textContent = entra ? '¡Adentro!' : '¡No entró!';
    escena.className = 'escena activa ' + (entra ? 'ok' : 'fallo');

    if (REDUCIR_MOVIMIENTO) {
      await esperar(700);
    } else if (entra) {
      setTimeout(function () { sonar('swish'); }, 640);
      await esperar(1300);
    } else {
      setTimeout(function () { sonar('pique'); }, 780);
      setTimeout(function () { sonar('error'); }, 900);
      await esperar(1700);
    }

    if (!entra) escena.className = 'escena';
  }

  function mostrarConfirmado(festejar) {
    juego.hidden = true;
    confirmado.hidden = false;
    entradaNombre.textContent = nombre;
    mensaje.textContent = 'Gracias por aceptar ' + nombre + ', es muy importante que estes conmigo este dia❤️';
    mensaje.classList.add('visible');

    if (festejar) {
      sonar('bocina');
      if (typeof confetti === 'function') {
        confetti({
          particleCount: 140,
          spread: 80,
          origin: { y: 0.6 },
          shapes: ['square'],
          colors: ['#ff6b1a', '#ffc21a', '#ffffff'],
          disableForReducedMotion: true
        });
      }
    }
  }
});
