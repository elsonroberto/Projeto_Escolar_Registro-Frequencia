const { z } = require('zod');
const prisma = require('../lib/prisma');
const { idDaRota, validar, parcial } = require('../lib/validacao');

const schema = z.object({
  motivo: z.string().trim().min(3).max(2000),
  anexoUrl: z.string().trim().url().max(2048).nullable().optional(),
  frequenciaId: z.number().int().positive(),
  responsavelId: z.number().int().positive()
}).strict();

async function conferirFalta(frequenciaId, responsavelId, res) {
  const frequencia = await prisma.frequencia.findUnique({
    where: { id: frequenciaId },
    select: { status: true, aluno: { select: { responsavelId: true } } }
  });
  if (!frequencia) {
    res.status(400).json({ erro: 'Frequencia nao existe' });
    return false;
  }
  if (frequencia.status !== 'FALTA' || frequencia.aluno.responsavelId !== responsavelId) {
    res.status(400).json({ erro: 'Justificativa exige FALTA e responsavel vinculado ao aluno' });
    return false;
  }
  return true;
}

exports.criar = async (req, res) => {
  const dados = validar(schema, req, res);
  if (!dados || !(await conferirFalta(dados.frequenciaId, dados.responsavelId, res))) return;
  res.status(201).json(await prisma.justificativa.create({
    data: { ...dados, usuarioId: req.usuario.id }
  }));
};
exports.listar = async (_req, res) => {
  res.json(await prisma.justificativa.findMany({ orderBy: { id: 'asc' } }));
};
exports.buscar = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  const justificativa = await prisma.justificativa.findUnique({ where: { id } });
  res.status(justificativa ? 200 : 404).json(justificativa || { erro: 'Justificativa nao encontrada' });
};
exports.atualizar = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  const dados = validar(parcial(schema), req, res);
  if (!dados) return;
  const atual = await prisma.justificativa.findUnique({ where: { id } });
  if (!atual) return res.status(404).json({ erro: 'Justificativa nao encontrada' });
  if (!(await conferirFalta(dados.frequenciaId ?? atual.frequenciaId,
    dados.responsavelId ?? atual.responsavelId, res))) return;
  res.json(await prisma.justificativa.update({ where: { id }, data: dados }));
};
exports.remover = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  await prisma.justificativa.delete({ where: { id } });
  res.status(204).send();
};
