const express = require('express');
const cors = require('cors');
const db = require('./config/db'); 
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Import Routes
const serviceRoutes = require('./routes/serviceRoutes');
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');

// Daftarkan Routes
app.use('/api/services', serviceRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);

// Endpoint Tes Dasar
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Backend BeresAC siap melayani! ❄️',
  });
});

// Jalankan Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server BeresAC running di http://192.168.2.4:${PORT}`);
});