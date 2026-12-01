const router = require('express').Router();
const { autenticar } = require('../middlewares/auth.middleware');

router.use('/auth', require('./auth.routes'));
for (const nome of ['turmas', 'responsaveis', 'alunos', 'frequencias', 'justificativas']) {
  router.use(`/${nome}`, autenticar, require(`./${nome}.routes`));
}
module.exports = router;
