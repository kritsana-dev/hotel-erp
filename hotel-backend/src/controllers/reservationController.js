const prisma = require('../config/db');

// 1. สร้างการจองใหม่ (Create Reservation)
exports.createReservation = async (req, res) => {
    try {
        const { userId, roomId, checkIn, checkOut } = req.body;

        // แปลงวันที่จาก String เป็น Date Object
        const startDate = new Date(checkIn);
        const endDate = new Date(checkOut);

        // ตรวจสอบเบื้องต้น: วันเช็คเอาต์ต้องหลังจากวันเช็คอิน
        if (endDate <= startDate) {
            return res.status(400).json({ error: "วันที่เช็คเอาต์ต้องอยู่หลังวันที่เช็คอิน" });
        }

        // --- Logic: ตรวจสอบห้องว่าง (Availability Check) ---
        // หาว่ามีรายการจองที่ "ซ้อนทับ" หรือไม่
        const isOccupied = await prisma.reservation.findFirst({
            where: {
                roomId: parseInt(roomId),
                status: { not: 'CANCELLED' }, // ไม่สนใจรายการที่ยกเลิกไปแล้ว
                AND: [
                    { checkInDate: { lt: endDate } }, // วันเช็คอินเดิม น้อยกว่า วันเช็คเอาต์ใหม่
                    { checkOutDate: { gt: startDate } } // วันเช็คเอาต์เดิม มากกว่า วันเช็คอินใหม่
                ]
            }
        });

        if (isOccupied) {
            return res.status(400).json({ error: "ห้องพักนี้ถูกจองแล้วในช่วงเวลาดังกล่าว" });
        }

        // --- Logic: คำนวณราคา ---
        // ดึงข้อมูลห้องและราคาต่อคืน (Price Per Night)
        const room = await prisma.room.findUnique({
            where: { id: parseInt(roomId) },
            include: { roomType: true }
        });

        if (!room) {
            return res.status(404).json({ error: "ไม่พบข้อมูลห้องพัก" });
        }

        const diffTime = Math.abs(endDate - startDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // แปลง ms เป็นจำนวนวัน
        const totalAmount = diffDays * room.roomType.pricePerNight;

        // --- บันทึกลงฐานข้อมูล ---
        const reservation = await prisma.reservation.create({
            data: {
                userId: parseInt(userId),
                roomId: parseInt(roomId),
                checkInDate: startDate,
                checkOutDate: endDate,
                totalPrice: totalAmount,
                status: "CONFIRMED" // ค่าเริ่มต้นเมื่อจองสำเร็จ
            },
            include: {
                room: { include: { roomType: true } },
                user: true
            }
        });

        res.status(201).json({
            message: "สร้างการสำรองห้องพักสำเร็จ",
            data: reservation
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "เกิดข้อผิดพลาดในการสร้างการจอง" });
    }
};

// 2. ดูรายการจองทั้งหมด (Get All Reservations)
exports.getAllReservations = async (req, res) => {
    try {
        const reservations = await prisma.reservation.findMany({
            include: {
                user: { select: { name: true, email: true } },
                room: { select: { roomNumber: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(reservations);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. ดูรายละเอียดการจองรายบุคคล (Get Reservation by ID)
exports.getReservationById = async (req, res) => {
    try {
        const { id } = req.params;
        const reservation = await prisma.reservation.findUnique({
            where: { id: parseInt(id) },
            include: {
                user: true,
                room: { include: { roomType: true } }
            }
        });
        if (!reservation) return res.status(404).json({ error: "ไม่พบรายการจอง" });
        res.json(reservation);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 4. ยกเลิกการจอง (Cancel Reservation)
exports.cancelReservation = async (req, res) => {
    try {
        const { id } = req.params;
        const updatedReservation = await prisma.reservation.update({
            where: { id: parseInt(id) },
            data: { status: "CANCELLED" }
        });
        res.json({ message: "ยกเลิกการจองเรียบร้อยแล้ว", data: updatedReservation });
    } catch (error) {
        res.status(400).json({ error: "ไม่สามารถยกเลิกการจองได้" });
    }
};

// --- [ข้อ 1] รายงานประจำวัน (Daily Report) ---
exports.getDailyReport = async (req, res) => {
    try {
        // รับค่าวันที่จาก Query (?date=2026-06-01) ถ้าไม่ส่งมาให้ใช้ "วันนี้"
        const targetDate = req.query.date ? new Date(req.query.date) : new Date();

        // ตั้งค่าเวลาให้เป็น 00:00:00 ถึง 23:59:59 เพื่อครอบคลุมทั้งวัน
        const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

        const arrivals = await prisma.reservation.findMany({
            where: {
                checkInDate: { gte: startOfDay, lte: endOfDay },
                status: "CONFIRMED"
            },
            include: { user: true, room: true }
        });

        const departures = await prisma.reservation.findMany({
            where: {
                checkOutDate: { gte: startOfDay, lte: endOfDay },
                status: { in: ["CONFIRMED", "CHECKED_IN"] }
            },
            include: { user: true, room: true }
        });

        res.json({
            date: startOfDay.toISOString().split('T')[0],
            arrivalsCount: arrivals.length,
            arrivals,
            departuresCount: departures.length,
            departures
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// --- [ข้อ 2] อัปเดตสถานะการจอง (Check-in, Check-out, Cancel) ---
exports.updateReservationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // รับสถานะใหม่เช่น "CHECKED_IN", "CANCELLED"

        const validStatuses = ["PENDING", "CONFIRMED", "CANCELLED", "CHECKED_IN", "CHECKED_OUT"];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: "สถานะไม่ถูกต้อง" });
        }

        const updated = await prisma.reservation.update({
            where: { id: parseInt(id) },
            data: { status: status }
        });

        res.json({ message: `อัปเดตสถานะเป็น ${status} เรียบร้อยแล้ว`, data: updated });
    } catch (error) {
        res.status(400).json({ error: "ไม่พบรายการจองหรืออัปเดตไม่สำเร็จ" });
    }
};

// --- [ระบบบัญชี] สรุปรายได้ประจำเดือน (Revenue Report) ---
exports.getRevenueReport = async (req, res) => {
    try {
        // 1. รับค่าเดือนและปีจาก Query (?month=4&year=2026) 
        // ถ้าไม่ส่งมา ให้ใช้เดือนและปี "ปัจจุบัน"
        const currentMonth = new Date().getMonth() + 1;
        const currentYear = new Date().getFullYear();

        const month = req.query.month ? parseInt(req.query.month) : currentMonth;
        const year = req.query.year ? parseInt(req.query.year) : currentYear;

        // 2. หาวันแรกและวันสุดท้ายของเดือนที่เลือก
        const startDate = new Date(year, month - 1, 1); // วันแรกของเดือน
        const endDate = new Date(year, month, 0, 23, 59, 59, 999); // วันสุดท้ายของเดือน

        // 3. ให้ Prisma ช่วยคำนวณยอดรวม (Sum) และนับจำนวน (Count)
        // โดยคิดเงินเฉพาะห้องที่สถานะไม่ใช่ PENDING หรือ CANCELLED
        const result = await prisma.reservation.aggregate({
            _sum: { totalPrice: true },
            _count: { id: true },
            where: {
                checkInDate: { gte: startDate, lte: endDate }, // ยึดตามวันที่เช็คอิน
                status: { in: ["CONFIRMED", "CHECKED_IN", "CHECKED_OUT"] }
            }
        });

        // 4. (แถม) ดึงรายการจองของเดือนนั้นมาโชว์ด้วย เผื่อผู้จัดการอยากดูรายละเอียด
        const details = await prisma.reservation.findMany({
            where: {
                checkInDate: { gte: startDate, lte: endDate },
                status: { in: ["CONFIRMED", "CHECKED_IN", "CHECKED_OUT"] }
            },
            select: {
                id: true,
                checkInDate: true,
                totalPrice: true,
                status: true,
                room: { select: { roomNumber: true } }
            }
        });

        res.json({
            period: `${month}/${year}`,
            totalRevenue: result._sum.totalPrice || 0, // ยอดเงินรวม
            totalBookings: result._count.id || 0,      // จำนวนรายการจอง
            details: details                           // รายละเอียดการจอง
        });

    } catch (error) {
        console.log("🔥 ERROR รายได้:", error);
        res.status(500).json({ error: "ไม่สามารถดึงข้อมูลรายได้ได้" });
    }
};