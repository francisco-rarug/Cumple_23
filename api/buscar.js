const { sugerencias, responder } = require('../lib/invitados');

module.exports = function (req, res) {
  const url = new URL(req.url, 'http://localhost');
  const texto = url.searchParams.get('q') || '';
  responder(res, 200, { nombres: sugerencias(texto.slice(0, 40)) });
};
