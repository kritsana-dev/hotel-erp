const prisma = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 1. สมัครสมาชิก (Register)
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // 1. ดักข้อมูลว่างเปล่า (Best Practice)
        if (!name || !email || !password) {
            return res.status(400).json({ error: "กรุณากรอกข้อมูลให้ครบทุกช่อง" });
        }

        // 2. ตรวจสอบอีเมลซ้ำ
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: "อีเมลนี้ถูกใช้งานแล้ว" });
        }

        // 3. เข้ารหัสและสร้างผู้ใช้ใหม่
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: await bcrypt.hash(password, 12)
            },
            // 🔥 4. ทีเด็ดอยู่ตรงนี้: สั่งให้ Prisma ส่งกลับมาแค่ข้อมูลที่ปลอดภัย
            select: {
                id: true,
                name: true,
                email: true,
                role: true, //
                createdAt: true
                // สังเกตว่าเราไม่เขียน password: true มันเลยไม่ส่งรหัสผ่านกลับไป
            }
        });

        res.status(201).json({
            message: "สมัครสมาชิกสำเร็จ",
            data: user // ตอนนี้ user ไม่มี password ติดมาแล้ว ปลอดภัย 100%!
        });

    } catch (error) {
        console.error("🔥 Register Error:", error);
        res.status(500).json({ error: "เกิดข้อผิดพลาดในการสมัครสมาชิก" });
    }
};


// 2. ล็อกอิน (Login)
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // หา User จากอีเมล
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return res.status(401).json({ error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });

        // ตรวจสอบรหัสผ่าน
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });

        // ถ้าผ่านหมด สร้าง Token แจกให้ (บัตรผ่าน)
        const token = jwt.sign(
            { userId: user.id, role: user.role }, // ข้อมูลที่ฝังไว้ในบัตร
            process.env.JWT_SECRET,               // กุญแจลับสำหรับปั๊มตราประทับ
            { expiresIn: '1d' }                   // บัตรหมดอายุใน 1 วัน
        );

        res.json({ message: "ล็อกอินสำเร็จ", token });
    } catch (error) {
        res.status(500).json({ error: "เกิดข้อผิดพลาด" });
    }
};