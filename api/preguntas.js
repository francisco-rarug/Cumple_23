const { buscarPorNombre, versionPublica, responder, leerBody } = require('../lib/invitados');

module.exports = async function (req, res) {
  if (req.method !== 'POST') {
    return responder(res, 405, { error: 'Usá POST' });
  }

  const body = await leerBody(req);
  const invitado = buscarPorNombre(body.nombre);

  if (!invitado) {
    return responder(res, 404, { error: 'no-invitado' });
  }

  responder(res, 200, versionPublica(invitado));
};
