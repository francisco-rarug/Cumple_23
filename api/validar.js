const { buscarPorId, esCorrecta, responder, leerBody } = require('../lib/invitados');

module.exports = async function (req, res) {
  if (req.method !== 'POST') {
    return responder(res, 405, { error: 'Usá POST' });
  }

  const body = await leerBody(req);
  const invitado = buscarPorId(body.id);

  if (!invitado) {
    return responder(res, 404, { error: 'no-invitado' });
  }

  const numero = parseInt(body.numero, 10);
  responder(res, 200, { correcta: esCorrecta(invitado, numero, body.respuesta) });
};
