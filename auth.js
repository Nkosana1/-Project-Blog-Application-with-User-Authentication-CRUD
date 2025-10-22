const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validateRegister, checkValidationErrors } = require('../middleware/validationMiddleware');
const { storeReturnTo } = require('../middleware/authMiddleware');

// Register routes
router.get('/register', (req, res) => {
  res.render('auth/register', { title: 'Register' });
});

router.post('/register', validateRegister, checkValidationErrors, authController.register);

// Login routes
router.get('/login', storeReturnTo, (req, res) => {
  res.render('auth/login', { title: 'Login' });
});

router.post('/login', authController.login);

// Logout
router.post('/logout', authController.logout);

module.exports = router;