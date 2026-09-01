const db = require('../../config/db');
const jwt = require('jsonwebtoken');

const otpStore = new Map();

const normalizePhone = (value) => {
  if (!value) return '';
  return String(value).trim().replace(/\s+/g, '');
};

const generateOtp = () => {
  return String(Math.floor(100000 + Math.random() * 900000));
};

const ensureOtpValid = (phone, otp) => {
  const normalizedPhone = normalizePhone(phone);
  const entry = otpStore.get(normalizedPhone);
  if (!entry) return false;

  const now = Date.now();
  if (now > entry.expiresAt) {
    otpStore.delete(normalizedPhone);
    return false;
  }

  return entry.code === String(otp).trim();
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

const sendOtp = async (req, res) => {
  try {
    const { phone, mode } = req.body || {};
    const normalizedPhone = normalizePhone(phone);

    if (!normalizedPhone) {
      return res.status(400).json({
        status: 'error',
        message: 'Nomor HP wajib diisi',
      });
    }

    if (mode === 'register') {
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
    } else {
      const existingUser = await db.query(
        'SELECT * FROM users WHERE phone = $1 LIMIT 1',
        [normalizedPhone]
      );

      if (existingUser.rows.length === 0) {
        return res.status(404).json({
          status: 'error',
          message: 'Nomor HP belum terdaftar',
        });
      }
    }

    const code = generateOtp();
    otpStore.set(normalizedPhone, {
      code,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    return res.status(200).json({
      status: 'success',
      message: 'OTP berhasil dibuat',
      data: {
        phone: normalizedPhone,
        otp: code,
        expiresInSeconds: 300,
      },
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal mengirim OTP',
    });
  }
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

    if (!otp || !ensureOtpValid(normalizedPhone, otp)) {
      return res.status(400).json({
        status: 'error',
        message: 'Kode OTP tidak valid atau sudah expired',
      });
    }

    const existingUser = await db.query(
      'SELECT * FROM users WHERE phone = $1 LIMIT 1',
      [normalizedPhone]
    );

    if (existingUser.rows.length > 0) {
      otpStore.delete(normalizedPhone);
      return res.status(409).json({
        status: 'error',
        message: 'Nomor HP sudah terdaftar',
      });
    }

    const result = await db.query(
      'INSERT INTO users (name, phone, role, created_at) VALUES ($1, $2, $3, NOW()) RETURNING id, name, phone, role, created_at',
      [name.trim(), normalizedPhone, 'CUSTOMER']
    );

    otpStore.delete(normalizedPhone);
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

    if (!otp || !ensureOtpValid(normalizedPhone, otp)) {
      return res.status(400).json({
        status: 'error',
        message: 'Kode OTP tidak valid atau sudah expired',
      });
    }

    const result = await db.query(
      'SELECT * FROM users WHERE phone = $1 LIMIT 1',
      [normalizedPhone]
    );

    if (result.rows.length === 0) {
      otpStore.delete(normalizedPhone);
      return res.status(404).json({
        status: 'error',
        message: 'Nomor HP belum terdaftar',
      });
    }

    otpStore.delete(normalizedPhone);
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
    const { phone, otp } = req.body || {};
    const normalizedPhone = normalizePhone(phone);

    if (!normalizedPhone) {
      return res.status(400).json({
        status: 'error',
        message: 'Nomor HP wajib diisi',
      });
    }

    if (!otp || !ensureOtpValid(normalizedPhone, otp)) {
      return res.status(400).json({
        status: 'error',
        message: 'Kode OTP tidak valid atau sudah expired',
      });
    }

    const result = await db.query(
      'SELECT * FROM users WHERE phone = $1 LIMIT 1',
      [normalizedPhone]
    );

    if (result.rows.length === 0) {
      otpStore.delete(normalizedPhone);
      return res.status(404).json({
        status: 'error',
        message: 'Nomor HP belum terdaftar',
      });
    }

    otpStore.delete(normalizedPhone);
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
  sendOtp,
  verifyOtp,
};
