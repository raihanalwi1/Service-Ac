const db = require('../../config/db');

// Calculate distance between two coordinates (km)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const updateMitraLocation = async (req, res) => {
  try {
    const { technician_id, latitude, longitude } = req.body || {};

    if (!technician_id || latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        status: 'error',
        message: 'technician_id, latitude, dan longitude wajib diisi',
      });
    }

    const techResult = await db.query(
      'UPDATE technicians SET latitude = $1, longitude = $2, updated_at = NOW() WHERE id = $3 RETURNING *',
      [latitude, longitude, technician_id]
    );

    if (techResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Teknisi tidak ditemukan',
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Lokasi teknisi berhasil diupdate',
      data: techResult.rows[0],
    });
  } catch (error) {
    console.error('Update location error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal update lokasi',
    });
  }
};

const getNearbyOrders = async (req, res) => {
  try {
    const { technician_id, radius = 3 } = req.body || {};

    if (!technician_id) {
      return res.status(400).json({
        status: 'error',
        message: 'technician_id wajib diisi',
      });
    }

    // Get technician location
    const techResult = await db.query('SELECT * FROM technicians WHERE id = $1', [technician_id]);

    if (techResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Teknisi tidak ditemukan',
      });
    }

    const technician = techResult.rows[0];
    const { latitude: techLat, longitude: techLon } = technician;

    if (!techLat || !techLon) {
      return res.status(400).json({
        status: 'error',
        message: 'Lokasi teknisi belum diset',
      });
    }

    // Get pending orders with location
    const ordersResult = await db.query(
      `SELECT o.*, u.name as customer_name, u.phone as customer_phone, s.title as service_title
       FROM orders o
       JOIN users u ON o.customer_id = u.id
       LEFT JOIN service_types s ON o.service_type_id = s.id
       WHERE o.status = 'pending' AND o.latitude IS NOT NULL AND o.longitude IS NOT NULL
       LIMIT 20`
    );

    // Filter by distance
    const nearbyOrders = ordersResult.rows
      .map((order) => {
        const distance = calculateDistance(techLat, techLon, order.latitude, order.longitude);
        return { ...order, distance_km: distance };
      })
      .filter((order) => order.distance_km <= radius)
      .sort((a, b) => a.distance_km - b.distance_km);

    return res.status(200).json({
      status: 'success',
      message: `Ditemukan ${nearbyOrders.length} order dalam radius ${radius} km`,
      data: nearbyOrders,
    });
  } catch (error) {
    console.error('Get nearby orders error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal ambil order terdekat',
    });
  }
};

const acceptOrder = async (req, res) => {
  try {
    const { order_id, technician_id } = req.body || {};

    if (!order_id || !technician_id) {
      return res.status(400).json({
        status: 'error',
        message: 'order_id dan technician_id wajib diisi',
      });
    }

    // Update order status to "confirmed"
    const orderResult = await db.query(
      `UPDATE orders SET status = 'confirmed', technician_id = $1, updated_at = NOW() 
       WHERE id = $2 RETURNING *`,
      [technician_id, order_id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Order tidak ditemukan',
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Order berhasil diterima',
      data: orderResult.rows[0],
    });
  } catch (error) {
    console.error('Accept order error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal menerima order',
    });
  }
};

const rejectOrder = async (req, res) => {
  try {
    const { order_id } = req.body || {};

    if (!order_id) {
      return res.status(400).json({
        status: 'error',
        message: 'order_id wajib diisi',
      });
    }

    // Reset order status back to "pending"
    const orderResult = await db.query(
      `UPDATE orders SET status = 'pending', technician_id = NULL, updated_at = NOW() 
       WHERE id = $1 RETURNING *`,
      [order_id]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        status: 'error',
        message: 'Order tidak ditemukan',
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Order ditolak',
      data: orderResult.rows[0],
    });
  } catch (error) {
    console.error('Reject order error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Gagal tolak order',
    });
  }
};

module.exports = { updateMitraLocation, getNearbyOrders, acceptOrder, rejectOrder };
