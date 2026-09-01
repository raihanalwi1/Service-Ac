// server.js
const express = require('express');
const cors = require('cors');
const http = require('http'); // Tambahan untuk membungkus server
const { Server } = require('socket.io'); // Tambahan Socket.io
const db = require('./config/db'); 
require('dotenv').config();

const app = express();
const server = http.createServer(app); // Bungkus express dengan HTTP server agar Socket.io bisa nempel
const PORT = process.env.PORT || 5000;

// Inisialisasi Socket.io
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(cors());
app.use(express.json());

// Inject `io` ke setiap request HTTP agar controller bisa memanggil Socket.io
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Import Routes
const serviceRoutes = require('./routes/serviceRoutes');
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');
const mitraAuthRoutes = require('./routes/mitraAuthRoutes');
const mitraOrderRoutes = require('./routes/mitraOrderRoutes');

// Daftarkan Routes
app.use('/api/services', serviceRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/mitra/auth', mitraAuthRoutes);
app.use('/api/mitra/orders', mitraOrderRoutes);
app.use('/api/orders', orderRoutes);

// Endpoint Tes Dasar
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Backend BeresAC siap melayani! ❄️',
  });
});

// Handling Connection Socket.io
io.on('connection', (socket) => {
  console.log('User connected dengan Socket ID:', socket.id);

  // Mitra menyalakan status Online
  socket.on('mitra_online', (mitraId) => {
    socket.join('mitra_room');
    console.log('Mitra masuk ke room: mitra_room');
  });

  // Customer & Mitra masuk ke room order yang sama
  socket.on('join_order_room', (orderId) => {
    socket.join(`order_${orderId}`);
    console.log(`User join ke room: order_${orderId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Jalankan Server (Gunakan server.listen, bukan app.listen)
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server BeresAC running di http://192.168.2.4:${PORT}`);
});