const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { register, login, updateProfile, forgotPassword, resetPassword } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.put('/profile', auth, updateProfile);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:resetToken', resetPassword);

module.exports = router;