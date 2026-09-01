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

const buildAuthResponse = (technician, res, message) => {
  const safeMitra = {
    id: technician.id,
    name: technician.name,
    phone: technician.phone,
    role: 'TECHNICIAN',
    vehicle_plate: technician.vehicle_plate,
    rating: technician.rating,
  };

  const token = jwt.sign(
    safeMitra,
    process.env.JWT_SECRET || 'beresac_secret_key_2026',
    { expiresIn: '7d' }
  );

  return res.status(200).json({
    status: 'success',
    message,
    data: {
      user: safeMitra,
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
      const existingTech = await db.query(
        'SELECT * FROM technicians WHERE phone = $1 LIMIT 1',
        [normalizedPhone]
      );

      if (existingTech.rows.length > 0) {
        return res.status(409).json({
          status: 'error',
          message: 'Nomor HP sudah terdaftar',
        });
      }
    } else {
      const existingTech = await db.query(
        'SELECT * FROM technicians WHERE phone = $1 LIMIT 1',
        [normalizedPhone]
      );

      if (existingTech.rows.length === 0) {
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
    const { name, phone, otp, vehicle_plate } = req.body || {};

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

    const existingTech = await db.query(
      'SELECT * FROM technicians WHERE phone = $1 LIMIT 1',
      [normalizedPhone]
    );

    if (existingTech.rows.length > 0) {
      otpStore.delete(normalizedPhone);
      return res.status(409).json({
        status: 'error',
        message: 'Nomor HP sudah terdaftar',
      });
    }

    const newTech = await db.query(
      'INSERT INTO technicians (name, phone, vehicle_plate, rating) VALUES ($1, $2, $3, $4) RETURNING *',
      [name.trim(), normalizedPhone, vehicle_plate || 'B 0000 ABC', 0]
    );

    otpStore.delete(normalizedPhone);
    return buildAuthResponse(newTech.rows[0], res, 'Akun berhasil dibuat');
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

    const techResult = await db.query(
      'SELECT * FROM technicians WHERE phone = $1 LIMIT 1',
      [normalizedPhone]
    );

    if (techResult.rows.length === 0) {
      otpStore.delete(normalizedPhone);
      return res.status(404).json({
        status: 'error',
        message: 'Nomor HP tidak terdaftar',
      });
    }

    otpStore.delete(normalizedPhone);
    return buildAuthResponse(techResult.rows[0], res, 'Login berhasil');
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal login',
    });
  }
};

module.exports = { sendOtp, register, login };
