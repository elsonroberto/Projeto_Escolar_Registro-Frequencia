require('dotenv/config');
const app = require('./app');
const prisma = require('./lib/prisma');

const porta = Number(process.env.PORT || 3000);

async function iniciar() {
  await prisma.$connect();
  const servidor = app.listen(porta, () => {
    console.log(`API em http://localhost:${porta}`);
    console.log(`Verificacao: http://localhost:${porta}/health`);
  });

  async function encerrar() {
    servidor.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  }

  process.on('SIGINT', encerrar);
  process.on('SIGTERM', encerrar);
}

iniciar().catch(async (erro) => {
  console.error('Falha ao iniciar a API (confira o .env e as migrations):', erro);
  await prisma.$disconnect();
  process.exit(1);
});
