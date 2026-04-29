import { useState } from 'react';
import SearchForm from '../components/SearchForm';
import { getAvailableRooms, createBooking } from '../services/api'; // นำเข้า createBooking

function HomePage() {
    const [rooms, setRooms] = useState([]);
    const [isSearched, setIsSearched] = useState(false);

    // เพิ่ม state สำหรับจำวันที่ลูกค้าเลือก
    const [searchDates, setSearchDates] = useState({ checkIn: '', checkOut: '' });

    const handleSearchRooms = async (checkIn, checkOut) => {
        setSearchDates({ checkIn, checkOut }); // จดจำวันที่เอาไว้ใช้ตอนกดจอง
        const availableRooms = await getAvailableRooms(checkIn, checkOut);
        setRooms(availableRooms);
        setIsSearched(true);
    };

    // 🔥 ฟังก์ชันจัดการเมื่อลูกค้ากดปุ่มจอง
    const handleBookRoom = async (roomId) => {
        // ถามย้ำเพื่อความชัวร์ (ถ้าใช้ในระบบจริงอาจจะเด้ง Modal สวยๆ แทน)
        const confirmBooking = window.confirm('ยืนยันการจองห้องพักนี้ใช่ไหม?');
        if (!confirmBooking) return;

        try {
            const bookingData = {
                userId: currentUser?.userId, // ใช้ User ID จาก state ของผู้ใช้งาน
                roomId: roomId,
                checkIn: searchDates.checkIn,
                checkOut: searchDates.checkOut
            };

            // ส่งข้อมูลไปหลังบ้าน
            await createBooking(bookingData);

            alert('🎉 จองห้องพักสำเร็จแล้ว!');

            // อัปเดตหน้าจอโดยการค้นหาห้องว่างใหม่อีกรอบ (ห้องที่เพิ่งจองจะหายไปจากหน้าจอ)
            handleSearchRooms(searchDates.checkIn, searchDates.checkOut);

        } catch (error) {
            alert('❌ เกิดข้อผิดพลาดในการจอง กรุณาลองใหม่อีกครั้ง');
        }
    };

    return (
        <div style={{ padding: '40px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{ color: '#2c3e50', textAlign: 'center' }}>🏨 ระบบจองห้องพัก Hotel ERP</h1>

            <SearchForm onSearch={handleSearchRooms} />

            {isSearched && (
                <div style={{ marginTop: '30px' }}>
                    <h3>ผลการค้นหา ({rooms.length} ห้องว่าง):</h3>
                    {rooms.length > 0 ? (
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {rooms.map((room) => (
                                <li key={room.id} style={{ padding: '15px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <strong>ห้อง {room.roomNumber}</strong> - {room.roomType.title}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                        <div style={{ color: '#27ae60', fontWeight: 'bold' }}>
                                            ฿{room.roomType.pricePerNight} / คืน
                                        </div>
                                        {/* 🔥 เพิ่มปุ่มจองตรงนี้ */}
                                        <button
                                            onClick={() => handleBookRoom(room.id)}
                                            style={{ padding: '8px 15px', backgroundColor: '#2ecc71', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
                                        >
                                            จองห้องนี้
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p style={{ color: 'red' }}>ขออภัย ไม่มีห้องว่างในช่วงเวลานี้</p>
                    )}
                </div>
            )}
        </div>
    );
}

export default HomePage;