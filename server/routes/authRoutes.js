const express = require('express');
const router = express.Router();
const { login, registerRestaurant, getMe } = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');

router.post('/login', login);
router.post('/register', registerRestaurant);
router.get('/me', verifyToken, getMe);

module.exports = router;
