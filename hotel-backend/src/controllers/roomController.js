// src/controllers/roomController.js
const prisma = require('../config/db');

exports.getAllRooms = async (req, res) => {
    try {
        const rooms = await prisma.room.findMany({ include: { roomType: true } });
        res.json(rooms);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createRoom = async (req, res) => {
    try {
        const { roomNumber, roomTypeId } = req.body;
        const room = await prisma.room.create({
            data: { roomNumber, roomTypeId }
        });
        res.json(room);
    } catch (error) {
        res.status(400).json({ error: "Cannot create room" });
    }
};

exports.getAvailableRooms = async (req, res) => {
    try {
        const { checkIn, checkOut } = req.query; // รับค่าจาก Query String (?checkIn=...&checkOut=...)

        if (!checkIn || !checkOut) {
            return res.status(400).json({ error: "กรุณาระบุวันที่เช็คอินและเช็คเอาต์ให้ครบถ้วน" });
        }

        const start = new Date(checkIn);
        const end = new Date(checkOut);

        // ค้นหาห้องที่ "ไม่มี" (none) การจองที่ทับซ้อนในช่วงเวลานี้
        const availableRooms = await prisma.room.findMany({
            where: {
                reservations: {
                    none: {
                        status: { not: 'CANCELLED' }, // ไม่นับรายการที่ยกเลิกไปแล้ว
                        AND: [
                            { checkInDate: { lt: end } },  // วันเริ่มจองเดิม < วันเช็คเอาต์ใหม่
                            { checkOutDate: { gt: start } } // วันสิ้นสุดจองเดิม > วันเช็คอินใหม่
                        ]
                    }
                }
            },
            include: {
                roomType: true // ดึงข้อมูลประเภทห้องและราคามาด้วย
            },
            orderBy: { roomNumber: 'asc' } // เรียงลำดับห้องตามหมายเลข
        });

        res.json({
            count: availableRooms.length,
            rooms: availableRooms
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};