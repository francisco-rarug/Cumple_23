// lib/invitados.js
// Funciones compartidas por las APIs. Este archivo NO es publico:
// la lista de invitados y las respuestas correctas nunca llegan al navegador.

const datos = require('../data/invitados.json');

// "  NICOLÁS  " -> "nicolas"
function normalizar(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

// Cargamos la lista sacando duplicados (mismo nombre o mismo id)
const invitados = [];
const nombresVistos = {};
const idsVistos = {};

datos.guests.forEach(function (invitado) {
  const clave = normalizar(invitado.name);
  const id = String(invitado.id);

  if (!clave || nombresVistos[clave] || idsVistos[id]) {
    console.warn('[invitados.json] Invitado repetido o sin nombre, se ignora:', invitado.name);
    return;
  }
  if (!Array.isArray(invitado.questions) || invitado.questions.length === 0) {
    console.warn('[invitados.json] ' + invitado.name + ' no tiene preguntas, se ignora');
    return;
  }

  nombresVistos[clave] = true;
  idsVistos[id] = true;
  invitados.push(invitado);
});

function buscarPorNombre(nombre) {
  const clave = normalizar(nombre);
  return invitados.find(function (inv) { return normalizar(inv.name) === clave; }) || null;
}

function buscarPorId(id) {
  return invitados.find(function (inv) { return String(inv.id) === String(id); }) || null;
}

// Devuelve como maximo 5 nombres que empiecen con lo que escribio la persona.
// Con menos de 2 letras no devuelve nada, asi no se puede listar a todos.
function sugerencias(texto) {
  const clave = normalizar(texto);
  if (clave.length < 2) return [];

  return invitados
    .filter(function (inv) {
      const nombre = normalizar(inv.name);
      const palabras = nombre.split(' ');
      return nombre.startsWith(clave) || palabras.some(function (p) { return p.startsWith(clave); });
    })
    .slice(0, 5)
    .map(function (inv) { return inv.name; });
}

// Lo que ve el navegador: preguntas y opciones, SIN la respuesta correcta
function versionPublica(invitado) {
  return {
    id: invitado.id,
    nombre: invitado.name,
    femenino: invitado.femenino === true,
    preguntas: invitado.questions.map(function (p) {
      return { pregunta: p.question, opciones: p.options };
    })
  };
}

function esCorrecta(invitado, numero, respuesta) {
  const pregunta = invitado.questions[numero];
  if (!pregunta) return false;
  return normalizar(pregunta.correctAnswer) === normalizar(respuesta);
}

// ---- helpers HTTP (sirven en Vercel y en server.js local) ----

function responder(res, estado, objeto) {
  res.statusCode = estado;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(objeto));
}

function leerBody(req) {
  // En Vercel req.body ya viene parseado
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      try { return Promise.resolve(JSON.parse(req.body)); } catch (e) { return Promise.resolve({}); }
    }
    return Promise.resolve(req.body || {});
  }
  // En server.js local lo leemos a mano
  return new Promise(function (resolve) {
    let texto = '';
    req.on('data', function (parte) {
      texto += parte;
      if (texto.length > 10000) req.destroy();
    });
    req.on('end', function () {
      try { resolve(JSON.parse(texto || '{}')); } catch (e) { resolve({}); }
    });
  });
}

module.exports = {
  normalizar,
  buscarPorNombre,
  buscarPorId,
  sugerencias,
  versionPublica,
  esCorrecta,
  responder,
  leerBody
};
