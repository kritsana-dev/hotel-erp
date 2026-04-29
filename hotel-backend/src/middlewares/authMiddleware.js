const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
    // 1. ขอดูบัตรผ่านจาก Header ที่ชื่อว่า Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: "ไม่มีสิทธิ์เข้าถึง: กรุณาแนบ Token" });
    }

    // 2. ตัดคำว่า "Bearer " ออก เพื่อเอาแต่ตัวอักษร Token ล้วนๆ
    const token = authHeader.split(' ')[1];

    try {
        // 3. เอา Token มาตรวจสอบกับกุญแจลับของเรา
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 4. ถ้าผ่าน ให้เก็บข้อมูลคนที่ล็อกอินไว้ใน req.user แล้วปล่อยให้ไปทำงานต่อ (next)
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: "ไม่มีสิทธิ์เข้าถึง: Token ไม่ถูกต้องหรือหมดอายุ" });
    }
};

exports.verifyAdmin = (req, res, next) => {
    // ตรวจสอบว่า req.user มีข้อมูลและ role เป็น 'ADMIN' หรือไม่
    if (req.user && req.user.role === 'ADMIN') {
        next(); // ถ้าใช่ ให้ไปทำงานต่อ
    } else {
        res.status(403).json({ error: "ไม่มีสิทธิ์เข้าถึง: ต้องเป็นผู้ดูแลระบบเท่านั้น" });
    }
};