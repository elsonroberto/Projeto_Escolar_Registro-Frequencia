const router = require('express').Router();
const controller = require('../controllers/justificativas.controller');
const rotaSegura = require('../lib/rotaSegura');

router.post('/', rotaSegura(controller.criar));
router.get('/', rotaSegura(controller.listar));
router.get('/:id', rotaSegura(controller.buscar));
router.patch('/:id', rotaSegura(controller.atualizar));
router.delete('/:id', rotaSegura(controller.remover));
module.exports = router;
