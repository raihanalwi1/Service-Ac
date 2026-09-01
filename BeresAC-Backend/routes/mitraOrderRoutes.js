const express = require('express');
const router = express.Router();
const { updateMitraLocation, getNearbyOrders, acceptOrder, rejectOrder } = require('../controllers/mitra/orderController');

router.post('/location', updateMitraLocation);
router.post('/nearby-orders', getNearbyOrders);
router.post('/accept', acceptOrder);
router.post('/reject', rejectOrder);

module.exports = router;
