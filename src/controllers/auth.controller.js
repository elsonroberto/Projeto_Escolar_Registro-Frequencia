// Cadastro, login JWT e recuperacao de senha.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { randomBytes, createHash } = require('node:crypto');
const { z } = require('zod');
const prisma = require('../lib/prisma');

// Cadastro nao permite escolher o perfil. O banco usa PROFESSOR por padrao.
const cadastroSchema = z.object({
  nome: z.string().trim().min(2, 'Nome muito curto').max(120),
  email: z.string().trim().email('E-mail invalido').max(254).transform(v => v.toLowerCase()),
  senha: z.string().min(8, 'A senha precisa ter ao menos 8 caracteres').max(72)
}).strict();

const loginSchema = z.object({
  email: z.string().trim().email().transform(v => v.toLowerCase()),
  senha: z.string().min(1)
}).strict();

const solicitarSchema = z.object({
  email: z.string().trim().email().transform(v => v.toLowerCase())
}).strict();

const redefinirSchema = z.object({
  token: z.string().min(32),
  novaSenha: z.string().min(8).max(72)
}).strict();

function entradaValida(schema, body, res) {
  const resultado = schema.safeParse(body);
  if (!resultado.success) {
    res.status(400).json({ erro: 'Dados invalidos', detalhes: resultado.error.flatten().fieldErrors });
    return null;
  }
  return resultado.data;
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

exports.register = async (req, res, next) => {
  const dados = entradaValida(cadastroSchema, req.body, res);
  if (!dados) return;
  try {
    const senhaHash = await bcrypt.hash(dados.senha, 12);
    const usuario = await prisma.usuario.create({
      data: { nome: dados.nome, email: dados.email, senhaHash },
      select: { id: true, nome: true, email: true, perfil: true }
    });
    return res.status(201).json(usuario);
  } catch (erro) {
    if (erro.code === 'P2002') return res.status(409).json({ erro: 'E-mail ja cadastrado' });
    return next(erro);
  }
};

exports.login = async (req, res, next) => {
  const dados = entradaValida(loginSchema, req.body, res);
  if (!dados) return;
  try {
    const usuario = await prisma.usuario.findUnique({ where: { email: dados.email } });
    const ok = usuario && (await bcrypt.compare(dados.senha, usuario.senhaHash));
    if (!ok) return res.status(401).json({ erro: 'E-mail ou senha invalidos' });

    const token = jwt.sign(
      { sub: String(usuario.id) },
      process.env.JWT_SECRET,
      {
        algorithm: 'HS256',
        expiresIn: process.env.JWT_EXPIRES_IN || '1h',
        issuer: 'frequencia-escolar',
        audience: 'frequencia-api'
      }
    );
    return res.json({
      token,
      tipo: 'Bearer',
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil }
    });
  } catch (erro) {
    return next(erro);
  }
};

exports.forgotPassword = async (req, res, next) => {
  const dados = entradaValida(solicitarSchema, req.body, res);
  if (!dados) return;
  try {
    const usuario = await prisma.usuario.findUnique({ where: { email: dados.email } });
    if (usuario) {
      const token = randomBytes(32).toString('hex');
      const resetTokenHash = hashToken(token);
      const resetTokenExpira = new Date(Date.now() + 30 * 60 * 1000); // 30 minutos
      await prisma.usuario.update({
        where: { id: usuario.id },
        data: { resetTokenHash, resetTokenExpira }
      });

      // Apenas para os testes da atividade; nunca exponha em producao.
      if (process.env.NODE_ENV !== 'production') {
        console.log(`[RECUPERACAO - APENAS DESENVOLVIMENTO] E-mail: ${usuario.email} | Token: ${token}`);
      }
    }
    // Resposta generica para nao informar se uma conta existe.
    return res.json({ mensagem: 'Se a conta existir, as instrucoes de recuperacao foram geradas.' });
  } catch (erro) {
    return next(erro);
  }
};

exports.resetPassword = async (req, res, next) => {
  const dados = entradaValida(redefinirSchema, req.body, res);
  if (!dados) return;
  try {
    const resetTokenHash = hashToken(dados.token);
    const agora = new Date();
    const usuario = await prisma.usuario.findFirst({
      where: { resetTokenHash, resetTokenExpira: { gt: agora } },
      select: { id: true }
    });
    if (!usuario) return res.status(400).json({ erro: 'Token invalido ou expirado' });

    const senhaHash = await bcrypt.hash(dados.novaSenha, 12);
    const atualizado = await prisma.usuario.updateMany({
      where: { id: usuario.id, resetTokenHash, resetTokenExpira: { gt: new Date() } },
      data: { senhaHash, resetTokenHash: null, resetTokenExpira: null }
    });
    if (atualizado.count !== 1) return res.status(400).json({ erro: 'Token invalido ou expirado' });
    return res.json({ mensagem: 'Senha redefinida. Faca login com a nova senha.' });
  } catch (erro) {
    return next(erro);
  }
};
