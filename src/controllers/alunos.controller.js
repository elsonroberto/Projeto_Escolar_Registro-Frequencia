const { z } = require('zod');
const prisma = require('../lib/prisma');
const { idDaRota, validar, parcial } = require('../lib/validacao');

const schema = z.object({
  nome: z.string().trim().min(2).max(120),
  matricula: z.string().trim().min(1).max(40),
  ativo: z.boolean().optional(),
  turmaId: z.number().int().positive(),
  responsavelId: z.number().int().positive()
}).strict();

async function conferirVinculos(dados, res) {
  for (const [campo, tabela] of [['turmaId', 'turma'], ['responsavelId', 'responsavel']]) {
    if (dados[campo] !== undefined && !(await prisma[tabela].findUnique({ where: { id: dados[campo] } }))) {
      res.status(400).json({ erro: `${campo} nao existe` });
      return false;
    }
  }
  return true;
}

exports.criar = async (req, res) => {
  const dados = validar(schema, req, res);
  if (!dados || !(await conferirVinculos(dados, res))) return;
  res.status(201).json(await prisma.aluno.create({ data: dados }));
};
exports.listar = async (_req, res) => {
  res.json(await prisma.aluno.findMany({ orderBy: { id: 'asc' } }));
};
exports.buscar = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  const aluno = await prisma.aluno.findUnique({ where: { id } });
  res.status(aluno ? 200 : 404).json(aluno || { erro: 'Aluno nao encontrado' });
};
exports.atualizar = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  const dados = validar(parcial(schema), req, res);
  if (!dados || !(await conferirVinculos(dados, res))) return;
  res.json(await prisma.aluno.update({ where: { id }, data: dados }));
};
exports.remover = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  await prisma.aluno.delete({ where: { id } });
  res.status(204).send();
};
