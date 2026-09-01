const express = require('express');
const router = express.Router();
const { createOrder, getOrderById, getOrdersByCustomer, updateOrderStatus } = require('../controllers/costumer/orderController');

router.post('/', createOrder);
router.get('/customer/:customerId', getOrdersByCustomer);
router.patch('/:id/status', updateOrderStatus);
router.get('/:id', getOrderById);

module.exports = router;
