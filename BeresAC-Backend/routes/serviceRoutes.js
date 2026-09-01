// File: routes/serviceRoutes.js
const express = require('express');
const router = express.Router();
const { getServices } = require('../controllers/costumer/serviceController');

// Route untuk ngambil semua daftar layanan
router.get('/', getServices);

module.exports = router;