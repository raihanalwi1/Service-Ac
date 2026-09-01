// File: controllers/serviceController.js
const db = require('../../config/db');

const getServices = async (req, res) => {
  try {
    // Ambil semua data layanan dari PostgreSQL dan urutkan berdasarkan ID
    const { rows } = await db.query('SELECT * FROM service_types ORDER BY id ASC');
    
    // Kirim response format JSON
    res.json({
      status: 'success',
      data: rows,
    });
  } catch (error) {
    console.error('Error saat mengambil data services:', error);
    res.status(500).json({ 
      status: 'error', 
      message: 'Gagal mengambil data layanan dari database' 
    });
  }
};

module.exports = {
  getServices,
};