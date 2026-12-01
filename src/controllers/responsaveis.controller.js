const { z } = require('zod');
const prisma = require('../lib/prisma');
const { idDaRota, validar, parcial } = require('../lib/validacao');

const schema = z.object({
  nome: z.string().trim().min(2).max(120),
  telefone: z.string().trim().refine(v => {
    const digitos = v.replace(/\D/g, '');
    return /^[0-9()+\s-]+$/.test(v) && digitos.length >= 10 && digitos.length <= 13;
  }, 'Telefone deve conter DDD e 10 a 13 digitos'),
  parentesco: z.string().trim().min(2).max(50).nullable().optional()
}).strict();

exports.criar = async (req, res) => {
  const dados = validar(schema, req, res);
  if (!dados) return;
  res.status(201).json(await prisma.responsavel.create({ data: dados }));
};
exports.listar = async (_req, res) => {
  res.json(await prisma.responsavel.findMany({ orderBy: { id: 'asc' } }));
};
exports.buscar = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  const responsavel = await prisma.responsavel.findUnique({ where: { id } });
  res.status(responsavel ? 200 : 404).json(responsavel || { erro: 'Responsavel nao encontrado' });
};
exports.atualizar = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  const dados = validar(parcial(schema), req, res);
  if (!dados) return;
  res.json(await prisma.responsavel.update({ where: { id }, data: dados }));
};
exports.remover = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  await prisma.responsavel.delete({ where: { id } });
  res.status(204).send();
};
