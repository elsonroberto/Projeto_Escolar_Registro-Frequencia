const { z } = require('zod');
const prisma = require('../lib/prisma');
const { idDaRota, validar, parcial } = require('../lib/validacao');

const schema = z.object({
  nome: z.string().trim().min(2).max(80),
  turno: z.string().trim().min(2).max(40),
  anoLetivo: z.number().int().min(2000).max(2100)
}).strict();

exports.criar = async (req, res) => {
  const dados = validar(schema, req, res);
  if (!dados) return;
  res.status(201).json(await prisma.turma.create({ data: dados }));
};
exports.listar = async (_req, res) => {
  res.json(await prisma.turma.findMany({ orderBy: { id: 'asc' } }));
};
exports.buscar = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  const turma = await prisma.turma.findUnique({ where: { id } });
  res.status(turma ? 200 : 404).json(turma || { erro: 'Turma nao encontrada' });
};
exports.atualizar = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  const dados = validar(parcial(schema), req, res);
  if (!dados) return;
  res.json(await prisma.turma.update({ where: { id }, data: dados }));
};
exports.remover = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  await prisma.turma.delete({ where: { id } });
  res.status(204).send();
};
