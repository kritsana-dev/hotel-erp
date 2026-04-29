// src/app.js
const express = require('express');
const roomRoutes = require('./routes/roomRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const authRoutes = require('./routes/authRoutes');
const cors = require('cors');

const app = express();
app.use(cors()); // เปิดใช้งาน CORS เพื่อให้ Frontend สามารถเรียก API ได้
app.use(express.json());

// ใช้งาน Routes
app.use('/api/rooms', roomRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/auth', authRoutes);

module.exports = app;