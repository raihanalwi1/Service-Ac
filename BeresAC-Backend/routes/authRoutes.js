const express = require('express');
const router = express.Router();
const { register, login, sendOtp, verifyOtp } = require('../controllers/costumer/authController');

router.post('/send-otp', sendOtp);
router.post('/register', register);
router.post('/login', login);
router.post('/otp/verify', verifyOtp);

module.exports = router;
