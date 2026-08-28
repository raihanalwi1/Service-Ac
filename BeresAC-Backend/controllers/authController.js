const db = require('../config/db');
const jwt = require('jsonwebtoken');

const normalizePhone = (value) => {
  if (!value) return '';
  return String(value).trim().replace(/\s+/g, '');
};

const buildAuthResponse = (user, res, message) => {
  const safeUser = {
    id: user.id,
    name: user.name,
    phone: user.phone,
    role: user.role || 'CUSTOMER',
  };

  const token = jwt.sign(
    safeUser,
    process.env.JWT_SECRET || 'beresac_secret_key_2026',
    { expiresIn: '7d' }
  );

  return res.status(200).json({
    status: 'success',
    message,
    data: {
      user: safeUser,
      token,
    },
  });
};

const register = async (req, res) => {
  try {
    const { name, phone, otp } = req.body || {};

    if (!name || !name.trim()) {
      return res.status(400).json({
        status: 'error',
        message: 'Nama wajib diisi',
      });
    }

    const normalizedPhone = normalizePhone(phone);
    if (!normalizedPhone) {
      return res.status(400).json({
        status: 'error',
        message: 'Nomor HP wajib diisi',
      });
    }

    const otpValue = otp ? String(otp).trim() : '';
    if (otpValue && otpValue.length < 4) {
      return res.status(400).json({
        status: 'error',
        message: 'Kode OTP minimal 4 digit',
      });
    }

    const existingUser = await db.query(
      'SELECT * FROM users WHERE phone = $1 LIMIT 1',
      [normalizedPhone]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'Nomor HP sudah terdaftar',
      });
    }

    const result = await db.query(
      'INSERT INTO users (name, phone, role, created_at) VALUES ($1, $2, $3, NOW()) RETURNING id, name, phone, role, created_at',
      [name.trim(), normalizedPhone, 'CUSTOMER']
    );

    const user = result.rows[0];
    return buildAuthResponse(user, res, 'Registrasi berhasil');
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal membuat akun',
    });
  }
};

const login = async (req, res) => {
  try {
    const { phone, otp } = req.body || {};
    const normalizedPhone = normalizePhone(phone);

    if (!normalizedPhone) {
      return res.status(400).json({
        status: 'error',
        message: 'Nomor HP wajib diisi',
      });
    }

    const otpValue = otp ? String(otp).trim() : '';
    if (otpValue && otpValue.length < 4) {
      return res.status(400).json({
        status: 'error',
        message: 'Kode OTP tidak valid',
      });
    }

    const result = await db.query(
      'SELECT * FROM users WHERE phone = $1 LIMIT 1',
      [normalizedPhone]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Nomor HP belum terdaftar',
      });
    }

    const user = result.rows[0];
    return buildAuthResponse(user, res, 'Login berhasil');
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal melakukan login',
    });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { phone } = req.body || {};
    const normalizedPhone = normalizePhone(phone);

    if (!normalizedPhone) {
      return res.status(400).json({
        status: 'error',
        message: 'Nomor HP wajib diisi',
      });
    }

    const result = await db.query(
      'SELECT * FROM users WHERE phone = $1 LIMIT 1',
      [normalizedPhone]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Nomor HP belum terdaftar',
      });
    }

    return buildAuthResponse(result.rows[0], res, 'OTP valid');
  } catch (error) {
    console.error('OTP verify error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal verifikasi OTP',
    });
  }
};

module.exports = {
  register,
  login,
  verifyOtp,
};
