// src/routes/roomRoutes.js
const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');


// กำหนดเส้นทาง
router.get('/', roomController.getAllRooms);
router.post('/', roomController.createRoom);
router.get('/available', roomController.getAvailableRooms); // เพิ่มเส้นทางสำหรับเช็คห้องว่าง

module.exports = router;