import axios from 'axios';

// ตั้งค่า URL ตั้งต้นของ Backend เรา
const api = axios.create({
    baseURL: 'http://localhost:3001/api',
});

api.interceptors.request.use((config) => {
  // ไปค้นดูว่าในเครื่องมี Token เก็บไว้ไหม
  const token = localStorage.getItem('hotel_token');
  if (token) {
    // ถ้ามี ให้หยิบมาแนบใน Header อัตโนมัติ!
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getAvailableRooms = async (checkIn, checkOut) => {
    try {
        const response = await api.get(`/rooms/available?checkIn=${checkIn}&checkOut=${checkOut}`);

        // เปลี่ยนบรรทัดนี้! เจาะเข้าไปเอา response.data.rooms
        return response.data.rooms || [];

    } catch (error) {
        console.error("เกิดข้อผิดพลาดในการค้นหาห้อง:", error);
        return [];
    }
};

export const createBooking = async (bookingData) => {
    try {
        // ยิง POST ไปที่ /reservations พร้อมส่งข้อมูลการจอง
        const response = await api.post('/reservations', bookingData);
        return response.data;
    } catch (error) {
        console.error("เกิดข้อผิดพลาดในการจอง:", error);
        throw error; // โยน error กลับไปให้หน้าเว็บจัดการ
    }
};

export const loginUser = async (email, password) => {
    try {
        const response = await api.post('/auth/login', { email, password });
        return response.data;
    } catch (error) {
        console.error("เกิดข้อผิดพลาดในการเข้าสู่ระบบ:", error);
        throw error;
    }
};

export default api;