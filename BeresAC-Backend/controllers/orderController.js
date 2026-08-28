const db = require('../config/db');

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `
        SELECT o.*, st.title AS service_title, st.base_price
        FROM orders o
        LEFT JOIN service_types st ON st.id = o.service_type_id
        WHERE o.id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Order tidak ditemukan',
      });
    }

    return res.status(200).json({
      status: 'success',
      data: result.rows[0],
    });
  } catch (error) {
    console.error('Get order error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal mengambil data order',
    });
  }
};

const createOrder = async (req, res) => {
  try {
    const {
      customer_id,
      service_title,
      qty,
      total_price,
      address,
      latitude,
      longitude,
      payment_method,
      landmark,
    } = req.body || {};

    if (!customer_id) {
      return res.status(400).json({
        status: 'error',
        message: 'Customer ID wajib diisi',
      });
    }

    if (!service_title) {
      return res.status(400).json({
        status: 'error',
        message: 'Judul layanan wajib diisi',
      });
    }

    const normalizedQty = Number(qty || 1);
    const normalizedPrice = Number(total_price || 0);

    const serviceResult = await db.query(
      'SELECT * FROM service_types WHERE title = $1 LIMIT 1',
      [service_title]
    );

    if (serviceResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Jenis layanan tidak ditemukan',
      });
    }

    const service = serviceResult.rows[0];
    const finalTotal = normalizedPrice || normalizedQty * Number(service.base_price || 0);

    const result = await db.query(
      `
        INSERT INTO orders (
          customer_id,
          service_type_id,
          qty,
          total_price,
          status,
          address,
          latitude,
          longitude,
          created_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
        RETURNING *
      `,
      [
        Number(customer_id),
        service.id,
        normalizedQty,
        finalTotal,
        'pending',
        address || landmark || 'Alamat belum diisi',
        latitude ?? null,
        longitude ?? null,
      ]
    );

    const createdOrder = result.rows[0];

    return res.status(201).json({
      status: 'success',
      message: 'Order berhasil dibuat',
      data: {
        ...createdOrder,
        service_title: service.title,
        payment_method: payment_method || 'E-Wallet',
      },
    });
  } catch (error) {
    console.error('Create order error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal membuat order',
    });
  }
};

module.exports = {
  createOrder,
  getOrderById,
};
