const http = require('http');
const fs = require('fs');
const path = require('path');

const PUERTO = process.env.PORT || 3000;
const CARPETA_PUBLICA = path.join(__dirname, 'public');

const rutasApi = {
  '/api/buscar': require('./api/buscar'),
  '/api/preguntas': require('./api/preguntas'),
  '/api/validar': require('./api/validar')
};

const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg'
};

http.createServer(function (req, res) {
  let ruta;
  try {
    ruta = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch (e) {
    res.statusCode = 400;
    return res.end('URL invalida');
  }

  if (rutasApi[ruta]) {
    return rutasApi[ruta](req, res);
  }

  const archivo = path.join(CARPETA_PUBLICA, ruta === '/' ? 'index.html' : ruta);
  if (!archivo.startsWith(CARPETA_PUBLICA)) {
    res.statusCode = 403;
    return res.end();
  }

  fs.stat(archivo, function (err, info) {
    if (err || !info.isFile()) {
      res.statusCode = 404;
      return res.end('No encontrado');
    }

    const tipo = tipos[path.extname(archivo).toLowerCase()] || 'application/octet-stream';
    res.setHeader('Content-Type', tipo);
    res.setHeader('Accept-Ranges', 'bytes');

    const rango = req.headers.range;
    if (rango) {
      const partes = rango.replace('bytes=', '').split('-');
      const inicio = parseInt(partes[0], 10) || 0;
      const fin = partes[1] ? parseInt(partes[1], 10) : info.size - 1;
      res.statusCode = 206;
      res.setHeader('Content-Range', 'bytes ' + inicio + '-' + fin + '/' + info.size);
      res.setHeader('Content-Length', fin - inicio + 1);
      return fs.createReadStream(archivo, { start: inicio, end: fin }).pipe(res);
    }

    res.setHeader('Content-Length', info.size);
    fs.createReadStream(archivo).pipe(res);
  });
}).listen(PUERTO, function () {
  console.log('THE 23 EXPERIENCE corriendo en http://localhost:' + PUERTO);
});
