const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

async function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization || '';
  const partes = cabecalho.split(' ');
  if (partes.length !== 2 || partes[0] !== 'Bearer' || !partes[1]) {
    return res.status(401).json({ erro: 'Token JWT ausente' });
  }
  try {
    const payload = jwt.verify(partes[1], process.env.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'frequencia-escolar',
      audience: 'frequencia-api'
    });
    if (typeof payload !== 'object' || typeof payload.sub !== 'string') {
      return res.status(401).json({ erro: 'Token JWT invalido' });
    }
    const id = Number(payload.sub);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(401).json({ erro: 'Token JWT invalido' });

    // Verificar existencia atual da conta no banco.
    const usuario = await prisma.usuario.findUnique({
      where: { id },
      select: { id: true, nome: true, email: true, perfil: true }
    });
    if (!usuario) return res.status(401).json({ erro: 'Usuario nao encontrado' });
    req.usuario = usuario;
    return next();
  } catch (erro) {
    if (erro.name === 'TokenExpiredError' || erro.name === 'JsonWebTokenError' || erro.name === 'NotBeforeError') {
      return res.status(401).json({ erro: 'Token JWT invalido ou expirado' });
    }
    return next(erro);
  }
}

module.exports = { autenticar };
