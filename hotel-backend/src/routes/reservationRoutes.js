const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');

const { verifyToken, verifyAdmin } = require('../middlewares/authMiddleware');


router.get('/revenue', verifyToken, verifyAdmin, reservationController.getRevenueReport);
router.get('/daily-report', verifyToken, verifyAdmin, reservationController.getDailyReport); // รายงานประจำวัน (ต้องไว้บนสุดก่อน ID)
router.patch('/:id/status', verifyToken, reservationController.updateReservationStatus); // อัปเดตสถานะการจอง
// ทางเข้า API: POST /api/reservations
router.post('/', verifyToken, reservationController.createReservation);// สร้างการจองใหม่
router.get('/', verifyToken, reservationController.getAllReservations); // ดูรายการจองทั้งหมด
router.get('/:id', verifyToken, reservationController.getReservationById);
router.patch('/:id/cancel', verifyToken, reservationController.cancelReservation);


router.patch('/:id/status', verifyToken, reservationController.updateReservationStatus); // อัปเดตสถานะการจอง
module.exports = router;