// Validacoes compartilhadas pelos cinco CRUDs.
function idDaRota(req, res) {
  const texto = req.params.id;
  const id = Number(texto);
  if (!/^\d+$/.test(texto) || !Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({ erro: 'ID invalido' });
    return null;
  }
  return id;
}

function validar(schema, req, res) {
  const resultado = schema.safeParse(req.body);
  if (!resultado.success) {
    res.status(400).json({ erro: 'Dados invalidos', detalhes: resultado.error.flatten() });
    return null;
  }
  return resultado.data;
}

function parcial(schema) {
  return schema.partial().refine(
    dados => Object.keys(dados).length > 0,
    'Informe ao menos um campo para atualizar'
  );
}

module.exports = { idDaRota, validar, parcial };
