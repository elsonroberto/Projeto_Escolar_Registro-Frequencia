function rotaSegura(controller) {
  return async (req, res, next) => {
    try {
      await controller(req, res, next);
    } catch (erro) {
      if (erro.code === 'P2002') {
        return res.status(409).json({ erro: 'Ja existe um registro com estes dados unicos' });
      }
      if (erro.code === 'P2003' || erro.code === 'P2014') {
        return res.status(409).json({ erro: 'Operacao impedida por relacionamento com outro registro' });
      }
      if (erro.code === 'P2025') {
        return res.status(404).json({ erro: 'Registro nao encontrado' });
      }
      return next(erro);
    }
  };
}
module.exports = rotaSegura;