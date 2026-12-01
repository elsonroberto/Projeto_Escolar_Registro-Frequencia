const express = require('express');
const prisma = require('./lib/prisma');
const routes = require('./routes');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

app.get('/health', async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', banco: 'conectado', mensagem: 'API de frequencia escolar ativa' });
  } catch (erro) { next(erro); }
});

app.use('/api', routes);
app.use((_req, res) => res.status(404).json({ erro: 'Rota nao encontrada' }));
app.use((erro, _req, res, _next) => {
  console.error('[API]', erro);
  res.status(500).json({ erro: 'Erro interno do servidor' });
});
module.exports = app;
