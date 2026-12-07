const REDUCIR_MOVIMIENTO = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function leerStorage(clave) {
  try { return localStorage.getItem(clave); } catch (e) { return null; }
}
function guardarStorage(clave, valor) {
  try { localStorage.setItem(clave, valor); } catch (e) { }
}
function borrarStorage(clave) {
  try { localStorage.removeItem(clave); } catch (e) { }
}

function obtenerAcceso() {
  const texto = leerStorage('acceso23');
  if (!texto) return null;
  try { return JSON.parse(texto); } catch (e) { return null; }
}

function esperar(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

let sonidoActivo = leerStorage('sonido23') === 'on';
let ctxAudio = null;

function contextoAudio() {
  if (!ctxAudio) {
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return null;
    ctxAudio = new Contexto();
  }
  if (ctxAudio.state === 'suspended') ctxAudio.resume();
  return ctxAudio;
}

let audioDesbloqueado = false;
function desbloquearAudio() {
  if (audioDesbloqueado) return;
  const ctx = contextoAudio();
  if (!ctx) return;
  try {
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch (e) {}
  try {
    const mudo = document.createElement('audio');
    mudo.setAttribute('playsinline', '');
    mudo.loop = true;
    mudo.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    const p = mudo.play();
    if (p && p.catch) p.catch(function () {});
  } catch (e) {}
  if (ctx.state === 'running') audioDesbloqueado = true;
}
['touchend', 'pointerdown', 'click', 'keydown'].forEach(function (ev) {
  document.addEventListener(ev, desbloquearAudio, { passive: true });
});

function ruidoBlanco(ctx, segundos) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * segundos, ctx.sampleRate);
  const datos = buffer.getChannelData(0);
  for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
  const fuente = ctx.createBufferSource();
  fuente.buffer = buffer;
  return fuente;
}

function tono(ctx, tipo, frecuencia, inicio, duracion, volumen) {
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(frecuencia, inicio);
  vol.gain.setValueAtTime(volumen, inicio);
  vol.gain.exponentialRampToValueAtTime(0.001, inicio + duracion);
  osc.connect(vol).connect(ctx.destination);
  osc.start(inicio);
  osc.stop(inicio + duracion);
  return osc;
}

function sonar(nombre) {
  if (!sonidoActivo) return;
  const ctx = contextoAudio();
  if (!ctx) return;
  const t = ctx.currentTime;

  if (nombre === 'pique') {
    const osc = tono(ctx, 'sine', 140, t, 0.18, 0.5);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.15);
  }

  if (nombre === 'click') {
    tono(ctx, 'square', 880, t, 0.05, 0.08);
  }

  if (nombre === 'error') {
    tono(ctx, 'square', 130, t, 0.35, 0.12);
    tono(ctx, 'square', 98, t + 0.12, 0.35, 0.12);
  }

  if (nombre === 'barrido' || nombre === 'swish') {
    const ruido = ruidoBlanco(ctx, 0.5);
    const filtro = ctx.createBiquadFilter();
    const vol = ctx.createGain();
    filtro.type = 'bandpass';
    filtro.Q.value = nombre === 'swish' ? 6 : 1.5;
    filtro.frequency.setValueAtTime(nombre === 'swish' ? 5000 : 600, t);
    filtro.frequency.exponentialRampToValueAtTime(nombre === 'swish' ? 1200 : 3000, t + 0.35);
    vol.gain.setValueAtTime(0.001, t);
    vol.gain.exponentialRampToValueAtTime(nombre === 'swish' ? 0.6 : 0.25, t + 0.06);
    vol.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    ruido.connect(filtro).connect(vol).connect(ctx.destination);
    ruido.start(t);
  }

  if (nombre === 'bocina') {
    tono(ctx, 'sawtooth', 196, t, 1.1, 0.12);
    tono(ctx, 'sawtooth', 233, t, 1.1, 0.12);
    tono(ctx, 'square', 98, t, 1.1, 0.06);
  }

  if (nombre === 'tribuna') {
    const ruido = ruidoBlanco(ctx, 2.4);
    const filtro = ctx.createBiquadFilter();
    const vol = ctx.createGain();
    filtro.type = 'lowpass';
    filtro.frequency.value = 1400;
    vol.gain.setValueAtTime(0.001, t);
    vol.gain.exponentialRampToValueAtTime(0.3, t + 0.6);
    vol.gain.exponentialRampToValueAtTime(0.001, t + 2.3);
    ruido.connect(filtro).connect(vol).connect(ctx.destination);
    ruido.start(t);
  }
}

function tocarFelizCumple() {
  if (!sonidoActivo) return false;
  const ctx = contextoAudio();
  if (!ctx) return false;

  const G = 392, A = 440, B = 494, C = 523, D = 587, E = 659, F = 698, G2 = 784;
  const negra = 0.32;
  const notas = [
    [G, .75], [G, .25], [A, 1], [G, 1], [C, 1], [B, 2],
    [G, .75], [G, .25], [A, 1], [G, 1], [D, 1], [C, 2],
    [G, .75], [G, .25], [G2, 1], [E, 1], [C, 1], [B, 1], [A, 2],
    [F, .75], [F, .25], [E, 1], [C, 1], [D, 1], [C, 2.5]
  ];

  let t = ctx.currentTime + 0.05;
  notas.forEach(function (nota) {
    const duracion = nota[1] * negra;
    tono(ctx, 'triangle', nota[0], t, duracion * 0.95, 0.18);
    tono(ctx, 'sine', nota[0] * 2, t, duracion * 0.6, 0.04);
    t += duracion;
  });
  return true;
}

document.addEventListener('DOMContentLoaded', function () {
  const btnSonido = document.getElementById('btnSonido');
  if (!btnSonido) return;

  function pintarBoton() {
    btnSonido.setAttribute('aria-pressed', sonidoActivo ? 'true' : 'false');
    btnSonido.querySelector('.btn-sonido-texto').textContent = sonidoActivo ? 'Con sonido' : 'Sin sonido';
  }

  btnSonido.addEventListener('click', function () {
    sonidoActivo = !sonidoActivo;
    guardarStorage('sonido23', sonidoActivo ? 'on' : 'off');
    pintarBoton();
    sonar('click');
  });

  pintarBoton();
});
