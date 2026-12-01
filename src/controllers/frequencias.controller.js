const { z } = require('zod');
const prisma = require('../lib/prisma');
const { idDaRota, validar, parcial } = require('../lib/validacao');

const schema = z.object({
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  disciplina: z.string().trim().min(2).max(100),
  status: z.enum(['PRESENTE', 'FALTA']),
  alunoId: z.number().int().positive()
}).strict();

// Normaliza a data para evitar frequencias duplicadas no mesmo dia/disciplina.
function normalizarData(dados, res) {
  if (dados.data === undefined) return dados;
  const data = new Date(`${dados.data}T00:00:00.000Z`);
  if (Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== dados.data) {
    res.status(400).json({ erro: 'Data invalida (YYYY-MM-DD)' });
    return null;
  }
  return { ...dados, data };
}

async function conferirAluno(alunoId, res) {
  if (alunoId !== undefined && !(await prisma.aluno.findUnique({ where: { id: alunoId } }))) {
    res.status(400).json({ erro: 'alunoId nao existe' });
    return false;
  }
  return true;
}

exports.criar = async (req, res) => {
  const dados = validar(schema, req, res);
  if (!dados) return;
  const finais = normalizarData(dados, res);
  if (!finais || !(await conferirAluno(finais.alunoId, res))) return;
  res.status(201).json(await prisma.frequencia.create({
    data: { ...finais, usuarioId: req.usuario.id }
  }));
};
exports.listar = async (_req, res) => {
  res.json(await prisma.frequencia.findMany({ orderBy: { id: 'asc' } }));
};
exports.buscar = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  const frequencia = await prisma.frequencia.findUnique({ where: { id } });
  res.status(frequencia ? 200 : 404).json(frequencia || { erro: 'Frequencia nao encontrada' });
};
exports.atualizar = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  const dados = validar(parcial(schema), req, res);
  if (!dados) return;
  const finais = normalizarData(dados, res);
  if (!finais || !(await conferirAluno(finais.alunoId, res))) return;
  const atual = await prisma.frequencia.findUnique({
    where: { id }, include: { justificativa: { select: { id: true } } }
  });
  if (!atual) return res.status(404).json({ erro: 'Frequencia nao encontrada' });
  // Para manter o fluxo simples, retire a justificativa antes de editar a frequencia.
  if (atual.justificativa) return res.status(409).json({ erro: 'Remova a justificativa antes de alterar esta frequencia' });
  res.json(await prisma.frequencia.update({ where: { id }, data: finais }));
};
exports.remover = async (req, res) => {
  const id = idDaRota(req, res);
  if (id === null) return;
  await prisma.frequencia.delete({ where: { id } });
  res.status(204).send();
};
