const router = require('express').Router();
const auth = require('../controllers/auth.controller');
const { autenticar } = require('../middlewares/auth.middleware');

router.post('/register', auth.register);
router.post('/login', auth.login);
router.post('/forgot-password', auth.forgotPassword);
router.post('/reset-password', auth.resetPassword);

// Rota extra e opcional para conferir se o JWT funciona.
router.get('/me', autenticar, (req, res) => res.json({ usuario: req.usuario }));

module.exports = router;
