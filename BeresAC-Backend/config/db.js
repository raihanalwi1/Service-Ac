const { Pool } = require('pg');
require('dotenv').config();

// Buat koneksi pool ke PostgreSQL
const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
});

// Tes Koneksi saat aplikasi jalan
pool.on('connect', () => {
  console.log('✅ Terhubung ke database PostgreSQL!');
});

pool.on('error', (err) => {
  console.error('❌ Terjadi kesalahan pada database:', err);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};