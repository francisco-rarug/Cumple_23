document.addEventListener('DOMContentLoaded', function () {

  const body = document.body;
  const pantallas = document.querySelectorAll('.pantalla');
  const escenaAcceso = document.getElementById('escenaAcceso');
  const invitacion = document.getElementById('invitacion');
  const barrido = document.getElementById('barrido');
  const cine = document.getElementById('cine');
  const destello = document.getElementById('destello');

  const formAcceso = document.getElementById('formAcceso');
  const campoNombre = document.getElementById('campoNombre');
  const inputNombre = document.getElementById('inputNombre');
  const listaNombres = document.getElementById('listaNombres');
  const btnEntrar = document.getElementById('btnEntrar');
  const mensajeAcceso = document.getElementById('mensajeAcceso');
  const verificandoNombre = document.getElementById('verificandoNombre');

  const quizJugador = document.getElementById('quizJugador');
  const quizNumero = document.getElementById('quizNumero');
  const quizTotal = document.getElementById('quizTotal');
  const quizAciertos = document.getElementById('quizAciertos');
  const progreso = document.getElementById('progreso');
  const quizTitulo = document.getElementById('quizTitulo');
  const quizDescripcion = document.getElementById('quizDescripcion');
  const tarjetaPregunta = document.getElementById('tarjetaPregunta');
  const preguntaNum = document.getElementById('preguntaNum');
  const preguntaTexto = document.getElementById('preguntaTexto');
  const opcionesBox = document.getElementById('opciones');
  const feedback = document.getElementById('feedback');
  const tiroQuiz = document.getElementById('tiroQuiz');
  const tiroTexto = document.getElementById('tiroTexto');

  const pantallaUnlocked = document.getElementById('pantallaUnlocked');
  const marcador23 = document.getElementById('marcador23');
  const paseNombre = document.getElementById('paseNombre');
  const btnVerInvitacion = document.getElementById('btnVerInvitacion');

  const invNombre = document.getElementById('invNombre');
  const btnIrConfirmar = document.getElementById('btnIrConfirmar');
  const btnIrConfirmarTexto = document.getElementById('btnIrConfirmarTexto');

  const NO_INVITADO = [
    'Ese nombre no figura en la lista. Revisá cómo lo escribiste o hablá con Fran.',
    'Falta técnica: no encontramos ese nombre en la lista. Probá con tu nombre como te conoce Fran.',
    'Ni con un tiro sobre la bocina: ese nombre no está en la lista de invitados.'
  ];
  let invitado = null;      
  let preguntaActual = 0;
  let aciertos = 0;
  let ocupado = false;
  let sugerencias = [];
  let sugerenciaActiva = -1;
  let timerBusqueda = null;

  const textoConfirmar = document.getElementById('textoConfirmar');

  const accesoGuardado = obtenerAcceso();

  if (accesoGuardado) {
    body.classList.add('intro-lista');
    mostrarInvitacion(accesoGuardado, false);
  } else {
    escenaAcceso.dataset.pantalla = 'pantallaIntro';
    iniciarIntro();
  }

  function iniciarIntro() {
    if (REDUCIR_MOVIMIENTO) {
      body.classList.add('intro-lista');
      return;
    }
    [460, 1090, 1460, 1650].forEach(function (ms) {
      setTimeout(function () { sonar('pique'); }, ms);
    });
    setTimeout(function () { body.classList.add('intro-lista'); }, 2700);
  }

  function activarPantalla(id) {
    pantallas.forEach(function (p) {
      p.classList.toggle('activa', p.id === id);
    });
    escenaAcceso.dataset.pantalla = id;
    window.scrollTo(0, 0);
  }

  function mostrarPantalla(id) {
    return new Promise(function (resolve) {
      if (REDUCIR_MOVIMIENTO) {
        activarPantalla(id);
        resolve();
        return;
      }
      barrido.classList.remove('activo');
      void barrido.offsetWidth; 
      barrido.classList.add('activo');
      sonar('barrido');

      setTimeout(function () { activarPantalla(id); }, 500);
      setTimeout(function () {
        barrido.classList.remove('activo');
        resolve();
      }, 1050);
    });
  }

  inputNombre.addEventListener('input', function () {
    campoNombre.classList.remove('seleccionado');
    mensajeAcceso.textContent = '';
    clearTimeout(timerBusqueda);

    const texto = inputNombre.value.trim();
    if (texto.length < 2) {
      cerrarLista();
      return;
    }
    timerBusqueda = setTimeout(function () { buscarNombres(texto); }, 180);
  });

  async function buscarNombres(texto) {
    try {
      const respuesta = await fetch('/api/buscar?q=' + encodeURIComponent(texto));
      const datos = await respuesta.json();
      if (inputNombre.value.trim() !== texto) return;
      sugerencias = datos.nombres || [];
      dibujarLista();
    } catch (error) {
      cerrarLista();
    }
  }

  function dibujarLista() {
    listaNombres.innerHTML = '';
    sugerenciaActiva = -1;

    if (sugerencias.length === 0) {
      cerrarLista();
      return;
    }

    sugerencias.forEach(function (nombre, i) {
      const li = document.createElement('li');
      li.id = 'sugerencia-' + i;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false');
      li.textContent = nombre;
      li.addEventListener('mousedown', function (e) {
        e.preventDefault();
        elegirNombre(nombre);
      });
      listaNombres.appendChild(li);
    });

    listaNombres.hidden = false;
    inputNombre.setAttribute('aria-expanded', 'true');
  }

  function cerrarLista() {
    listaNombres.hidden = true;
    listaNombres.innerHTML = '';
    sugerencias = [];
    sugerenciaActiva = -1;
    inputNombre.setAttribute('aria-expanded', 'false');
    inputNombre.removeAttribute('aria-activedescendant');
  }

  function marcarSugerencia(indice) {
    const items = listaNombres.querySelectorAll('li');
    items.forEach(function (li, i) {
      li.setAttribute('aria-selected', i === indice ? 'true' : 'false');
    });
    sugerenciaActiva = indice;
    if (items[indice]) {
      inputNombre.setAttribute('aria-activedescendant', items[indice].id);
      items[indice].scrollIntoView({ block: 'nearest' });
    }
  }

  function elegirNombre(nombre) {
    inputNombre.value = nombre;
    cerrarLista();
    campoNombre.classList.remove('seleccionado');
    void campoNombre.offsetWidth;
    campoNombre.classList.add('seleccionado');
    mensajeAcceso.textContent = '';
    sonar('click');
  }

  inputNombre.addEventListener('keydown', function (e) {
    if (listaNombres.hidden) return;
    const total = sugerencias.length;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      marcarSugerencia((sugerenciaActiva + 1) % total);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      marcarSugerencia((sugerenciaActiva - 1 + total) % total);
    } else if (e.key === 'Enter' && sugerenciaActiva >= 0) {
      e.preventDefault();
      elegirNombre(sugerencias[sugerenciaActiva]);
    } else if (e.key === 'Escape') {
      cerrarLista();
    }
  });

  inputNombre.addEventListener('blur', function () {
    setTimeout(cerrarLista, 120);
  });

  function mostrarErrorAcceso(texto) {
    mensajeAcceso.textContent = texto;
    formAcceso.classList.remove('rechazado');
    void formAcceso.offsetWidth;
    formAcceso.classList.add('rechazado');
    sonar('error');
  }

  formAcceso.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (ocupado) return;

    const nombre = inputNombre.value.trim();
    if (nombre === '') {
      mostrarErrorAcceso('Escribí tu nombre para entrar a la cancha.');
      inputNombre.focus();
      return;
    }

    ocupado = true;
    btnEntrar.disabled = true;
    cerrarLista();
    inputNombre.blur();
    verificandoNombre.textContent = nombre;

    await mostrarPantalla('pantallaVerificando');

    try {
      const resultados = await Promise.all([
        fetch('/api/preguntas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre: nombre })
        }),
        esperar(REDUCIR_MOVIMIENTO ? 0 : 1400)
      ]);
      const respuesta = resultados[0];

      if (respuesta.status === 404) {
        await mostrarPantalla('pantallaIntro');
        mostrarErrorAcceso(NO_INVITADO[Math.floor(Math.random() * NO_INVITADO.length)]);
      } else if (!respuesta.ok) {
        throw new Error('Error ' + respuesta.status);
      } else {
        invitado = await respuesta.json();
        await empezarCuestionario();
      }
    } catch (error) {
      console.error(error);
      await mostrarPantalla('pantallaIntro');
      mostrarErrorAcceso('No pudimos conectar con el servidor. Revisá tu conexión y probá de nuevo.');
    }

    ocupado = false;
    btnEntrar.disabled = false;
  });

  function textoVerdadero() {
    return (invitado.femenino ? 'la verdadera ' : 'el verdadero ') + invitado.nombre;
  }

  async function empezarCuestionario() {
    preguntaActual = 0;
    aciertos = 0;

    const total = invitado.preguntas.length;
    quizJugador.textContent = invitado.nombre;
    quizTotal.textContent = total;
    quizTitulo.textContent = '¿Realmente sos ' + invitado.nombre + '?';
    quizDescripcion.textContent = 'Tenemos tus datos, pero antes de dejarte entrar a la cancha necesitamos comprobar que sos ' + textoVerdadero() + '.';

    progreso.innerHTML = '';
    for (let i = 0; i < total; i++) {
      progreso.appendChild(document.createElement('span'));
    }

    dibujarPregunta();
    await mostrarPantalla('pantallaQuiz');
  }

  function actualizarMarcador(conAnimacion) {
    quizNumero.textContent = preguntaActual + 1;
    quizAciertos.textContent = aciertos;

    if (conAnimacion) {
      quizAciertos.classList.remove('tick');
      void quizAciertos.offsetWidth;
      quizAciertos.classList.add('tick');
    }

    progreso.querySelectorAll('span').forEach(function (seg, i) {
      seg.classList.toggle('hecho', i < aciertos);
      seg.classList.toggle('actual', i === preguntaActual && i >= aciertos);
    });
  }

  function dibujarPregunta() {
    const datos = invitado.preguntas[preguntaActual];
    const letras = ['A', 'B', 'C', 'D', 'E', 'F'];

    preguntaNum.textContent = 'Pregunta ' + (preguntaActual + 1) + ' de ' + invitado.preguntas.length;
    preguntaTexto.textContent = datos.pregunta;
    feedback.textContent = '';
    feedback.className = 'feedback';
    opcionesBox.innerHTML = '';

    datos.opciones.forEach(function (texto, i) {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'opcion';
      boton.style.setProperty('--i', i);

      const letra = document.createElement('span');
      letra.className = 'opcion-letra';
      letra.textContent = letras[i] || '•';

      const contenido = document.createElement('span');
      contenido.textContent = texto;

      boton.appendChild(letra);
      boton.appendChild(contenido);
      boton.addEventListener('click', function () { responder(boton, texto); });
      opcionesBox.appendChild(boton);
    });

    actualizarMarcador(false);
  }

  async function mostrarTiro(tipo) {
    const entra = tipo === 'ok';
    tiroTexto.textContent = entra ? '¡Adentro!' : '¡No entró!';
    tiroQuiz.className = 'tiro-quiz activo ' + tipo;

    if (REDUCIR_MOVIMIENTO) {
      await esperar(entra ? 500 : 1000);
    } else if (entra) {
      setTimeout(function () { sonar('swish'); }, 640);
      await esperar(1150);
    } else {
      setTimeout(function () { sonar('pique'); }, 780);
      setTimeout(function () { sonar('error'); }, 900);
      await esperar(1600);
    }
    tiroQuiz.className = 'tiro-quiz';
  }

  async function responder(boton, opcion) {
    if (ocupado || boton.disabled) return;
    ocupado = true;
    boton.classList.add('elegida');
    opcionesBox.querySelectorAll('.opcion').forEach(function (b) { b.disabled = true; });

    let correcta = false;
    try {
      const respuesta = await fetch('/api/validar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: invitado.id, numero: preguntaActual, respuesta: opcion })
      });
      if (!respuesta.ok) throw new Error('Error ' + respuesta.status);
      const datos = await respuesta.json();
      correcta = datos.correcta === true;
    } catch (error) {
      console.error(error);
      boton.classList.remove('elegida');
      opcionesBox.querySelectorAll('.opcion').forEach(function (b) { b.disabled = false; });
      feedback.textContent = 'No pudimos validar la respuesta. Revisá tu conexión y tocá de nuevo.';
      feedback.className = 'feedback error';
      ocupado = false;
      return;
    }

    boton.classList.remove('elegida');
    feedback.textContent = '';

    if (correcta) {
      aciertos++;
      boton.classList.add('correcta');
      actualizarMarcador(true);
      await esperar(REDUCIR_MOVIMIENTO ? 200 : 350);
      await mostrarTiro('ok');

      if (preguntaActual + 1 < invitado.preguntas.length) {
        await pasarPregunta();
      } else {
        await desbloquear();
      }
    } else {
      boton.classList.add('incorrecta');
      await esperar(REDUCIR_MOVIMIENTO ? 200 : 350);
      await mostrarTiro('fallo');
      await volverAPonerNombre();
    }

    ocupado = false;
  }

  async function volverAPonerNombre() {
    invitado = null;
    inputNombre.value = '';
    campoNombre.classList.remove('seleccionado');
    await mostrarPantalla('pantallaIntro');
    mostrarErrorAcceso('Fallaste el tiro. Para intentarlo de nuevo, poné tu nombre otra vez.');
  }

  function capitalizar(texto) {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  async function pasarPregunta() {
    if (!REDUCIR_MOVIMIENTO) {
      tarjetaPregunta.classList.remove('entrando', 'temblar');
      tarjetaPregunta.classList.add('saliendo');
      sonar('barrido');
      await esperar(300);
    }
    preguntaActual++;
    dibujarPregunta();
    tarjetaPregunta.classList.remove('saliendo');
    if (!REDUCIR_MOVIMIENTO) {
      void tarjetaPregunta.offsetWidth;
      tarjetaPregunta.classList.add('entrando');
    }
  }

  async function desbloquear() {
    const acceso = { id: invitado.id, nombre: invitado.nombre };
    guardarStorage('acceso23', JSON.stringify(acceso));
    paseNombre.textContent = invitado.nombre;
    marcador23.textContent = '00';

    await mostrarPantalla('pantallaUnlocked');
    celebrar();
  }

  function celebrar() {
    pantallaUnlocked.classList.remove('tirando');
    void pantallaUnlocked.offsetWidth;
    pantallaUnlocked.classList.add('tirando');

    const momentoEnceste = REDUCIR_MOVIMIENTO ? 0 : 1120;

    setTimeout(function () {
      sonar('swish');
      if (!REDUCIR_MOVIMIENTO) {
        destello.classList.remove('activo');
        void destello.offsetWidth;
        destello.classList.add('activo');
      }
      contarHasta(marcador23, 23, REDUCIR_MOVIMIENTO ? 0 : 700);
      setTimeout(function () { sonar('bocina'); }, 250);
      tirarChispas();
    }, momentoEnceste);
  }

  function contarHasta(elemento, final, duracion) {
    if (duracion === 0) {
      elemento.textContent = String(final);
      return;
    }
    const inicio = performance.now();
    function paso(ahora) {
      const avance = Math.min(1, (ahora - inicio) / duracion);
      const valor = Math.round(final * avance);
      elemento.textContent = String(valor).padStart(2, '0');
      if (avance < 1) {
        requestAnimationFrame(paso);
      } else {
        elemento.classList.remove('tick');
        void elemento.offsetWidth;
        elemento.classList.add('tick');
      }
    }
    requestAnimationFrame(paso);
  }

  function tirarChispas() {
    if (typeof confetti !== 'function') return;
    const opciones = {
      particleCount: 70,
      spread: 55,
      startVelocity: 58,
      ticks: 160,
      gravity: 1.1,
      scalar: .9,
      shapes: ['square'],
      colors: ['#ff6b1a', '#ffc21a', '#ffffff'],
      disableForReducedMotion: true
    };
    confetti(Object.assign({}, opciones, { angle: 60, origin: { x: 0, y: .85 } }));
    confetti(Object.assign({}, opciones, { angle: 120, origin: { x: 1, y: .85 } }));
  }

  btnVerInvitacion.addEventListener('click', function () {
    mostrarInvitacion(obtenerAcceso() || { nombre: invitado.nombre }, true);
  });

  function mostrarInvitacion(acceso, conCine) {
    const nombre = acceso.nombre;
    invNombre.textContent = nombre;
    actualizarBotonConfirmar(nombre, acceso.id);

    function abrir() {
      escenaAcceso.hidden = true;
      invitacion.hidden = false;
      body.classList.remove('modo-acceso');
      body.classList.add('modo-invitacion');
      window.scrollTo(0, 0);
    }

    if (!conCine || REDUCIR_MOVIMIENTO) {
      abrir();
      return;
    }

    cine.classList.add('cerrar');
    sonar('tribuna');
    setTimeout(function () {
      abrir();
      cine.classList.add('abrir');
    }, 1500);
    setTimeout(function () {
      cine.classList.remove('cerrar', 'abrir');
    }, 2500);
  }

  function actualizarBotonConfirmar(nombre, id) {
    const yaConfirmo = leerStorage('confirmado23_' + id) === 'true';

    if (yaConfirmo) {
      btnIrConfirmarTexto.textContent = 'Ya confirmaste, te espero';
      btnIrConfirmar.disabled = true;
      btnIrConfirmar.classList.add('confirmado-ok');
      btnIrConfirmar.onclick = null;
      textoConfirmar.textContent = 'Tu lugar está reservado. ¡Nos vemos el 19 de diciembre!';
      return;
    }

    btnIrConfirmarTexto.textContent = 'Confirmar asistencia';
    btnIrConfirmar.onclick = function () {
      window.location.href = 'confirmar.html?nombre=' + encodeURIComponent(nombre);
    };
  }

  document.querySelectorAll('.toggle-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const bloque = btn.closest('.bloque');
      const details = bloque.querySelector('.details');
      if (!details) return;

      const abierto = btn.getAttribute('aria-expanded') === 'true';
      if (abierto) {
        details.classList.remove('expanded');
        details.classList.add('collapsed');
        btn.setAttribute('aria-expanded', 'false');
        btn.textContent = btn.dataset.abrir;
      } else {
        const iframe = details.querySelector('iframe[data-src]');
        if (iframe && !iframe.src) iframe.src = iframe.dataset.src;
        details.classList.remove('collapsed');
        details.classList.add('expanded');
        btn.setAttribute('aria-expanded', 'true');
        btn.textContent = btn.dataset.cerrar;
      }
    });
  });

  const torta = document.getElementById('torta');
  const btnSoplar = document.getElementById('btnSoplar');
  const btnSoplarTexto = document.getElementById('btnSoplarTexto');
  const mensajeTorta = document.getElementById('mensajeTorta');
  const notaTorta = document.getElementById('notaTorta');

  btnSoplar.addEventListener('click', function () {
    const apagadas = torta.classList.contains('apagada');

    if (apagadas) {
      torta.classList.remove('apagada');
      mensajeTorta.textContent = '';
      notaTorta.textContent = '';
      btnSoplarTexto.textContent = 'Soplar las velas';
      return;
    }

    torta.classList.add('apagada');
    sonar('barrido');
    btnSoplarTexto.textContent = 'Volver a prenderlas';

    const sono = tocarFelizCumple();
    mensajeTorta.textContent = '¡Que los cumplas feliz, Fran!';
    notaTorta.textContent = sono ? '' : 'Activá el sonido (arriba a la derecha) para escuchar la canción.';

    if (typeof confetti === 'function') {
      const caja = torta.getBoundingClientRect();
      confetti({
        particleCount: 90,
        spread: 70,
        startVelocity: 35,
        origin: {
          x: (caja.left + caja.width / 2) / window.innerWidth,
          y: (caja.top + caja.height * 0.2) / window.innerHeight
        },
        shapes: ['square'],
        colors: ['#ff6b1a', '#ffc21a', '#ffffff'],
        disableForReducedMotion: true
      });
    }
  });

  const fechaCumple = new Date('2026-12-19T19:00:00-03:00');
  const elDias = document.getElementById('days');
  const elHoras = document.getElementById('hours');
  const elMinutos = document.getElementById('minutes');
  const elSegundos = document.getElementById('seconds');
  const gameTime = document.getElementById('gameTime');
  const countdown = document.getElementById('countdown');

  function dosDigitos(n) {
    return String(n).padStart(2, '0');
  }

  function actualizarCuentaRegresiva() {
    let diferencia = Math.max(0, Math.floor((fechaCumple - new Date()) / 1000));

    if (diferencia === 0) {
      countdown.hidden = true;
      gameTime.hidden = false;
      return;
    }

    const dias = Math.floor(diferencia / 86400); diferencia -= dias * 86400;
    const horas = Math.floor(diferencia / 3600); diferencia -= horas * 3600;
    const minutos = Math.floor(diferencia / 60);
    const segundos = diferencia % 60;

    elDias.textContent = dosDigitos(dias);
    elHoras.textContent = dosDigitos(horas);
    elMinutos.textContent = dosDigitos(minutos);
    elSegundos.textContent = dosDigitos(segundos);
  }

  actualizarCuentaRegresiva();
  setInterval(actualizarCuentaRegresiva, 1000);
});
