// prisma/seed.js
require('dotenv').config(); // ต้องมีบรรทัดนี้เพื่ออ่านค่าจาก .env
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

// ตั้งค่าการเชื่อมต่อ (เหมือนใน src/config/db.js)
const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

// ส่ง adapter เข้าไปใน PrismaClient
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("กำลังเริ่มลบข้อมูลเก่า...");
    // ลบข้อมูลเก่าออกก่อนเพื่อป้องกัน ID ซ้ำตอนรัน seed ซ้ำ
    await prisma.reservation.deleteMany();
    await prisma.room.deleteMany();
    await prisma.roomType.deleteMany();

    console.log("กำลังสร้างข้อมูลใหม่...");

    // 1. สร้าง Room Types
    const deluxe = await prisma.roomType.create({
        data: {
            title: 'Deluxe Ocean View',
            pricePerNight: 2500,
            capacity: 2,
            description: 'ห้องพักสุดหรู วิวทะเล'
        }
    });

    const standard = await prisma.roomType.create({
        data: {
            title: 'Standard City View',
            pricePerNight: 1200,
            capacity: 2,
            description: 'ห้องพักมาตรฐาน วิวเมือง'
        }
    });

    // 2. ปั๊มห้องพัก 10 ห้อง (101-105 เป็น Deluxe, 201-205 เป็น Standard)
    for (let i = 101; i <= 105; i++) {
        await prisma.room.create({
            data: { roomNumber: i.toString(), roomTypeId: deluxe.id }
        });
    }

    for (let i = 201; i <= 205; i++) {
        await prisma.room.create({
            data: { roomNumber: i.toString(), roomTypeId: standard.id }
        });
    }

    console.log("✅ Seed ข้อมูลสำเร็จ: สร้างประเภทห้อง 2 แบบ และห้องพัก 10 ห้อง");
}

main()
    .catch((e) => {
        console.error("เกิดข้อผิดพลาดขณะ Seed:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end(); // ปิด Pool ของ pg ด้วย
    });